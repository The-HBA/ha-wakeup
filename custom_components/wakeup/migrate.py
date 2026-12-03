"""Config entry migrations: version 1 to 2 (#32), 2 to 3, 3 to 4 and 4 to 5 (ARCHITECTURE.md "Migration").

``plan_v3`` is pure: it takes a snapshot of the entry (options, every person's subentry data
and store values, the Islamic Prayer Times entries) and returns the version 3 shapes, so the
migration is tested without Home Assistant. ``async_migrate_v3`` reads that snapshot and
applies the plan; ``async_finish_v3`` runs at every setup and redoes what a power cut can leave
undone. ``plan_v4`` and ``async_migrate_v4`` do the same for version 3 to 4 (places as objects,
action entries with their time and gate, the condition library), and ``async_finish_v4`` drops a
leftover ``v3_backup``. ``plan_v5`` and ``async_migrate_v5`` do version 4 to 5 (v0.5: asleep
per place, default conditions, ``ring_asleep``, action places). RULES.md 8: the migration must
never lose an alarm.
"""

from __future__ import annotations

import copy
from datetime import datetime
import hashlib
import logging
import re
from typing import Any
import uuid

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er, issue_registry as ir
from homeassistant.util import slugify

from . import engine, fade, model, ways
from .const import (
    CONF_PANEL,
    CONF_PERSON,
    CONF_RING_DEVICES,
    CONF_RING_SCRIPT,
    CONF_WAKE_GROUPS,
    CONF_WAKE_SCRIPT,
    DEV_DEVICE_ID,
    DEV_ENTITY,
    DEV_ID,
    DEV_SCRIPT,
    DEV_WAY,
    DOMAIN,
    GRP_FADE,
    GRP_SCRIPT,
    GRP_WAY,
    GRP_WAY_LIGHTS,
    GRP_WAY_SCRIPT,
    PRAYER_DOMAIN,
    PRAYER_SENSOR_KEYS,
    SUBENTRY_PERSON,
)
from .store import SettingsStore

_LOGGER = logging.getLogger(__name__)


CURRENT_VERSION = 5
CURRENT_MINOR = 1


async def async_migrate_entry(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Bring an entry up to version 5 (v0.5), one version at a time."""
    if entry.version > CURRENT_VERSION:
        return False  # a newer Wake-up wrote this entry
    if entry.version == 1:
        migrate_v1_to_2(hass, entry)
    if entry.version == 2:
        await async_migrate_v3(hass, entry)
    if entry.version == 3:
        await async_migrate_v4(hass, entry)
    if entry.version == 4:
        await async_migrate_v5(hass, entry)
    return True


def _new_v3_alarm(name: str, when: dict[str, Any], alarm_id: str) -> dict[str, Any]:
    """A new alarm in the version 3 shape (``model.new_alarm`` without v0.5's ``ring_asleep``), so
    the later migrations read it as the old data it is."""
    new = model.new_alarm(name, when, alarm_id=alarm_id)
    new.pop("ring_asleep", None)
    return new


# ----- version 1 to 2 (#32), moved here from __init__.py unchanged -----


def _migrate_device(device: dict[str, Any], ring_script: str | None, platform_of: Any) -> dict[str, Any]:
    """A v0.1 ring device in the version 2 shape: the old ringing script, else the target's default way."""
    new = dict(device)
    new.setdefault(DEV_ID, uuid.uuid4().hex[:8])
    if ring_script:
        new[DEV_WAY] = ways.WAY_SCRIPT
        new[DEV_SCRIPT] = ring_script
    else:
        entity = new.get(DEV_ENTITY) or ""
        domain = entity.split(".", 1)[0] if entity else "device"
        new[DEV_WAY] = ways.default_way(domain, platform_of(entity) if entity else None)
        if new[DEV_WAY] == ways.WAY_SCRIPT:
            new[DEV_SCRIPT] = entity
    return new


def migrate_v1_to_2(hass: HomeAssistant, entry: ConfigEntry) -> None:
    """Version 1 to 2 (#32): devices and wake groups keep the old hub scripts, so nothing changes."""
    options = dict(entry.options)
    # v0.1 used these defaults when the option was missing; empty means none was chosen.
    ring_script = options.pop(CONF_RING_SCRIPT, "script.wake_up") or None
    wake_script = options.pop(CONF_WAKE_SCRIPT, "script.wake_lights") or None
    options.setdefault(CONF_PANEL, True)
    registry = er.async_get(hass)

    def platform_of(entity_id: str) -> str | None:
        reg = registry.async_get(entity_id)
        return reg.platform if reg else None

    for subentry in list(entry.subentries.values()):
        if subentry.subentry_type != SUBENTRY_PERSON:
            continue
        data = dict(subentry.data)
        devices = [dict(d) for d in data.get(CONF_RING_DEVICES) or [] if d.get(DEV_ENTITY) or d.get(DEV_DEVICE_ID)]
        if not devices:
            # v0.1 rang the person when no device was chosen; keep that through the script.
            devices = [{DEV_ID: slugify(data[CONF_PERSON]) or "person", DEV_ENTITY: data[CONF_PERSON]}]
        data[CONF_RING_DEVICES] = [_migrate_device(d, ring_script, platform_of) for d in devices]
        groups = []
        for group in data.get(CONF_WAKE_GROUPS) or []:
            group = {**group, GRP_FADE: False}
            if wake_script:
                group[GRP_WAY] = GRP_WAY_SCRIPT
                group[GRP_SCRIPT] = wake_script
            else:
                group[GRP_WAY] = GRP_WAY_LIGHTS
            groups.append(group)
        data[CONF_WAKE_GROUPS] = groups
        hass.config_entries.async_update_subentry(entry, subentry, data=data)
    hass.config_entries.async_update_entry(entry, options=options, version=2, minor_version=1)
    _LOGGER.info("Wake-up settings moved to version 2: devices and wake groups keep their scripts")


# ----- version 2 to 3: the pure plan -----

# The store keeps the v0.2 values of people not yet migrated under this key until the entry
# is version 3, so a retry after a stop between the store and the subentries loses nothing.
V2_BACKUP = "v2_backup"

# v0.2 store defaults (const.PERSON_DEFAULTS and ALARM_DEFAULTS of v0.2.0).
V2_PERSON_DEFAULTS: dict[str, Any] = {
    "city": None,
    "offset_fajr": 0,
    "offset_dhuhr": 0,
    "offset_jummah": 0,
    "lights_lead": 5,
    "prayer_fajr": False,
    "prayer_dhuhr": False,
    "prayer_jummah": False,
    "clock_alarms_on": True,
    "prayer_alarms_on": True,
}
V2_ALARM_DEFAULTS: dict[str, Any] = {"enabled": False, "time": "07:00:00", "repeat": "every_day", "sound": "random"}
V2_DATA_KEYS = ("asleep_sensors", "asleep_mode", "wake_groups")
REMOVED_STORE_KEYS = (
    "city",
    "offset_fajr",
    "offset_dhuhr",
    "offset_jummah",
    "lights_lead",
    "prayer_fajr",
    "prayer_dhuhr",
    "prayer_jummah",
    "use_sensor",
    "wake_on",
    "clock_alarms_on",
    "prayer_alarms_on",
    "lights_done",
)
# v0.2's "active" rule for a wake group's only_when entities, as a state condition.
INACTIVE = ["off", "unavailable", "unknown", "idle", "standby", "closed", "not_home"]
DHUHR_DAYS = [0, 1, 2, 3, 5, 6]
JUMMAH_DAYS = [engine.FRIDAY]
PRAYER_ALARMS = (
    # (alarm id, name, trigger label, offset key, switch key, repeat, days)
    ("fajr", "Fajr", "Fajr", "offset_fajr", "prayer_fajr", "every_day", []),
    ("dhuhr", "Dhuhr", "Dhuhr", "offset_dhuhr", "prayer_dhuhr", "custom", DHUHR_DAYS),
    ("jummah", "Jummah", "Dhuhr", "offset_jummah", "prayer_jummah", "custom", JUMMAH_DAYS),
)


def is_v2_person(data: dict[str, Any]) -> bool:
    """True while a person subentry still has the version 2 shape."""
    return any(key in data for key in V2_DATA_KEYS) or any("when" not in a for a in data.get("alarms") or [])


def _derived_id(*parts: str) -> str:
    """A stable 8-character hex ID, so a second run makes the same triggers and actions."""
    return hashlib.sha1(":".join(parts).encode()).hexdigest()[:8]


def _slug(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "_", text.lower()).strip("_")


def _resolve_city(chosen: Any, hub_entry: Any, entry_ids: list[str]) -> str | None:
    """Exactly what v0.2's PersonController.city gave: the person's, the home's, or the only city."""
    if chosen in entry_ids:
        return chosen
    if hub_entry in entry_ids:
        return hub_entry
    return sorted(entry_ids)[0] if len(entry_ids) == 1 else None


def _place_names(entries: list[dict[str, Any]]) -> dict[str, str]:
    """A place name per prayer entry: its title, numbered when two entries share one."""
    names: dict[str, str] = {}
    used: dict[str, int] = {}
    for entry in sorted(entries, key=lambda e: (str(e.get("title") or ""), e["entry_id"])):
        title = str(entry.get("title") or entry["entry_id"])
        used[title] = used.get(title, 0) + 1
        names[entry["entry_id"]] = title if used[title] == 1 else f"{title} ({used[title]})"
    return names


def _prayer_triggers(entry: dict[str, Any], place: str) -> dict[str, dict[str, Any]]:
    """The Fajr and Dhuhr triggers of one city (the expected entity ID when a sensor is gone)."""
    triggers = {}
    for key in PRAYER_SENSOR_KEYS:
        label = PRAYER_SENSOR_KEYS[key]
        entity = entry.get(key) or f"sensor.{_slug(str(entry.get('title') or ''))}_{key}_prayer"
        triggers[label] = {
            "id": _derived_id(entry["entry_id"], key),
            "label": label,
            "place": place,
            "kind": model.KIND_ENTITY_TIME,
            "entity": entity,
            "attribute": None,
        }
    return triggers


def _minutes(value: Any) -> int:
    try:
        return round(float(value or 0))
    except (TypeError, ValueError):
        return 0


def _hhmm(value: Any) -> str | None:
    parsed = engine.parse_time(str(value) if value is not None else None)
    return parsed.strftime("%H:%M") if parsed else None


def _days(days: Any) -> list[int]:
    return sorted(engine.repeat_days("custom", days or []))


def _conditions(data: dict[str, Any], store: dict[str, Any]) -> dict[str, Any]:
    """The person's default set from the asleep sensors in use (#6: none in use means asleep)."""
    use = store.get("use_sensor") or {}
    sensors = [s for s in data.get("asleep_sensors") or [] if use.get(s, True)]
    return {
        "condition": "and" if data.get("asleep_mode") == "all" else "or",
        "conditions": [{"condition": "state", "entity_id": s, "state": "on"} for s in sensors],
    }


def _at_home(person: Any, home_zone: str) -> dict[str, Any]:
    """v0.2's is_home as a condition: the person's state "home" for zone.home (HA's zone
    condition needs GPS, which a router tracker lacks), else the zone condition."""
    if home_zone == "zone.home":
        return {"condition": "state", "entity_id": person, "state": "home"}
    return {"condition": "zone", "entity_id": person, "zone": home_zone}


def _actions(
    sid: str, data: dict[str, Any], store: dict[str, Any], home_zone: str, lead: int, log: list[str]
) -> tuple[list[dict[str, Any]], dict[str, bool]]:
    """Wake groups as actions, and their action_on values (from wake_on)."""
    wake_on = store.get("wake_on") or {}
    actions: list[dict[str, Any]] = []
    action_on: dict[str, bool] = {}
    for group in data.get("wake_groups") or []:
        group_id = str(group.get("id") or _derived_id(sid, str(group.get("name") or "")))
        name = str(group.get("name") or group_id)
        items: list[dict[str, Any]] = [_at_home(data.get("person"), home_zone)]
        items += [
            {"condition": "not", "conditions": [{"condition": "state", "entity_id": e, "state": list(INACTIVE)}]}
            for e in group.get("only_when") or []
        ]
        base = {"offset": -lead, "when": model.ACTION_ASLEEP, "conditions": {"condition": "and", "conditions": items}}
        made: list[dict[str, Any]] = []
        if (group.get("way") or GRP_WAY_LIGHTS) == GRP_WAY_SCRIPT:
            if not group.get("script"):
                log.append(f"{sid}: wake group {name} has no script; it is left out")
                continue
            variables: dict[str, Any] = {
                "name": name,
                "lights": list(group.get("lights") or []),
                "light_areas": list(group.get("light_areas") or []),
                "turn_off": list(group.get("turn_off") or []),
            }
            for key in ("brightness_pct", "color_temp_kelvin", "transition"):
                if group.get(key) is not None:
                    variables[key] = group[key]
            made.append(
                {"id": group_id, "name": name, "kind": "script", "entities": [group["script"]], "areas": [], **base, "variables": variables}
            )
        else:
            lights = list(group.get("lights") or [])
            areas = list(group.get("light_areas") or [])
            if lights or areas:
                light: dict[str, Any] = {"id": group_id, "name": name, "kind": "light", "entities": lights, "areas": areas, **base}
                if group.get("fade"):
                    light["fade"] = {
                        "minutes": _minutes(fade.fade_minutes(group, lead)),
                        **{key: group.get(f"fade_{key}") or default for key, default in model.FADE_DEFAULTS.items()},
                    }
                else:
                    if group.get("brightness_pct") is not None:
                        light["brightness_pct"] = group["brightness_pct"]
                    for key in ("color_temp_kelvin", "transition"):
                        if group.get(key):
                            light[key] = group[key]
                made.append(light)
            if turn_off := list(group.get("turn_off") or []):
                made.append(
                    {"id": _derived_id(group_id, "off"), "name": f"{name} off", "kind": "off", "entities": turn_off, "areas": [], **copy.deepcopy(base)}
                )
            if not made:
                log.append(f"{sid}: wake group {name} has no lights and nothing to turn off; it is left out")
        for action in made:
            action["conditions"] = copy.deepcopy(action["conditions"])
            actions.append(action)
            action_on[action["id"]] = bool(wake_on.get(group_id, True))
    return actions, action_on


def _clock_alarm(
    alarm: dict[str, Any], values: dict[str, Any], clock_on: bool, chosen: list[dict[str, Any]]
) -> tuple[dict[str, Any], dict[str, Any], bool]:
    """A v0.2 clock alarm and its store values as version 3; True when only its master kept it off."""
    values = {**V2_ALARM_DEFAULTS, **values}
    time = _hhmm(values.get("time")) or "07:00"
    new = _new_v3_alarm(str(alarm.get("name") or ""), {"kind": model.WHEN_CLOCK, "time": time}, alarm_id=str(alarm["id"]))
    new["repeat"] = values.get("repeat") or "every_day"
    new["days"] = _days(alarm.get("days"))
    new["actions"] = copy.deepcopy(chosen)
    enabled = bool(values.get("enabled"))
    new_values = {**model.ALARM_STORE_DEFAULTS, **values, "enabled": enabled and clock_on, "trigger": None, "offset": 0}
    return new, new_values, enabled and not clock_on


def _v3_values(values: Any) -> dict[str, Any]:
    return {**model.ALARM_STORE_DEFAULTS, **V2_ALARM_DEFAULTS, **(values if isinstance(values, dict) else {})}


def _weekday(iso: Any) -> int | None:
    try:
        return datetime.fromisoformat(str(iso)).weekday()
    except ValueError:
        return None


def _move_keys(mapping: Any, has_prayers: bool) -> dict[str, Any]:
    """planned / last_fired: prayer sources become the prayer alarms' keys."""
    moved: dict[str, Any] = {}
    for key, iso in (mapping if isinstance(mapping, dict) else {}).items():
        if key == "prayer:fajr":
            if has_prayers:
                moved["alarm:fajr"] = iso
        elif key == "prayer:dhuhr":
            if has_prayers:
                moved["alarm:jummah" if _weekday(iso) == engine.FRIDAY else "alarm:dhuhr"] = iso
        else:
            moved[key] = iso
    return moved


def _plan_v2_person(
    sid: str,
    data: dict[str, Any],
    store: dict[str, Any],
    options: dict[str, Any],
    city_triggers: dict[str, dict[str, dict[str, Any]]],
    place_of: dict[str, str],
    city_ids: list[str],
    log: list[str],
) -> tuple[dict[str, Any], dict[str, Any], list[tuple[str, str]]]:
    values = {**V2_PERSON_DEFAULTS, **store}
    city = _resolve_city(values["city"], options.get("prayer_entry"), city_ids)
    place = place_of.get(city) if city else None
    lead = max(_minutes(values["lights_lead"]), 0)
    actions, action_on = _actions(sid, data, store, options.get("home_zone") or "zone.home", lead, log)
    chosen = [{"action": a["id"], "offset": None} for a in actions]
    clock_on = bool(values["clock_alarms_on"])
    prayer_on = bool(values["prayer_alarms_on"])

    alarms: list[dict[str, Any]] = []
    alarm_values: dict[str, dict[str, Any]] = {}
    old_values = store.get("alarms") if isinstance(store.get("alarms"), dict) else {}
    for alarm in data.get("alarms") or []:
        if "when" in alarm:  # already version 3
            alarms.append(copy.deepcopy(alarm))
            alarm_values[alarm["id"]] = _v3_values(old_values.get(alarm["id"]))
            continue
        new, new_values, master_off = _clock_alarm(alarm, old_values.get(alarm["id"]) or {}, clock_on, chosen)
        alarms.append(new)
        alarm_values[new["id"]] = new_values
        if master_off:
            log.append(f"{sid}: alarm {new['id']} ({new['name'] or new['when']['time']}) was on but the clock alarms master switch was off; it is switched off")

    moves: list[tuple[str, str]] = []
    if place and city:
        triggers = city_triggers[city]
        for alarm_id, name, label, offset_key, switch_key, repeat, days in PRAYER_ALARMS:
            trigger_id = triggers[label]["id"]
            offset = -_minutes(values[offset_key])
            new = _new_v3_alarm(name, {"kind": model.WHEN_TRIGGER, "trigger": trigger_id, "offset": offset}, alarm_id=alarm_id)
            new["repeat"], new["days"], new["actions"] = repeat, list(days), copy.deepcopy(chosen)
            alarms.append(new)
            switched_on = bool(values[switch_key])
            alarm_values[alarm_id] = {
                **model.ALARM_STORE_DEFAULTS,
                "enabled": switched_on and prayer_on,
                "repeat": repeat,
                "trigger": trigger_id,
                "offset": offset,
            }
            if switched_on and not prayer_on:
                log.append(f"{sid}: {name} was on but the prayer alarms master switch was off; it is switched off")
            moves.append((f"{sid}-{alarm_id}", f"{sid}-alarm_{alarm_id}"))
    else:
        log.append(f"{sid}: no Islamic Prayer Times entry to follow, so no prayer alarms (v0.2 could not ring them either)")
    for alarm_id, kept in old_values.items():
        if alarm_id not in alarm_values:  # values without an alarm: kept, in the new shape
            alarm_values[alarm_id] = _v3_values(kept)

    trash = []
    for item in store.get("deleted_alarms") or []:
        old = item.get("alarm") or {}
        if "when" in old or "id" not in old:
            trash.append(copy.deepcopy(item))
            continue
        new, new_values, _ = _clock_alarm(old, item.get("values") or {}, clock_on, chosen)
        trash.append({"alarm": new, "values": new_values})

    new_store = {k: copy.deepcopy(v) for k, v in store.items() if k not in REMOVED_STORE_KEYS}
    new_store.update(place=place, alarms_on=True, action_on=action_on, alarms=alarm_values)
    new_store.setdefault("snooze_on", True)
    if "deleted_alarms" in store:
        new_store["deleted_alarms"] = trash
    has_prayers = bool(moves)
    for key in ("planned", "last_fired"):
        if key in store:
            new_store[key] = _move_keys(store[key], has_prayers)
    if isinstance(store.get("fade"), dict):
        fires = {
            iso: key.split(":", 1)[1]
            for key, iso in [*new_store.get("last_fired", {}).items(), *new_store.get("planned", {}).items()]
            if key.startswith("alarm:")
        }
        action_ids = {a["id"] for a in actions}
        fades = {}
        for key, record in store["fade"].items():
            if key.startswith("action:"):
                fades[key] = copy.deepcopy(record)
            elif isinstance(record, dict) and record.get("fire") in fires and key in action_ids:
                fades[f"action:{fires[record['fire']]}:{key}"] = copy.deepcopy(record)
        new_store["fade"] = fades
    ring = new_store.get("ring")
    if isinstance(ring, dict) and not ring.get("alarm"):
        if ring.get("kind") == "prayer" and has_prayers and ring.get("prayer") in ("fajr", "dhuhr", "jummah"):
            ring["alarm"] = ring["prayer"]
        elif ring.get("kind") == "clock":
            named = [a["id"] for a in alarms if a["when"]["kind"] == model.WHEN_CLOCK and a["name"] and a["name"] == ring.get("name")]
            if len(named) == 1:
                ring["alarm"] = named[0]

    new_data = {k: copy.deepcopy(v) for k, v in data.items() if k not in V2_DATA_KEYS}
    new_data.update(conditions=_conditions(data, store), actions=actions, alarms=alarms)
    return new_data, new_store, moves


def plan_v3(snapshot: dict[str, Any]) -> dict[str, Any]:
    """The version 3 entry from a version 2 snapshot; running it on its own result changes nothing.

    ``snapshot``: ``{options, people: {subentry id: {data, store}}, prayer_entries: [{entry_id,
    title, fajr, dhuhr}]}`` (the enabled Islamic Prayer Times entries with their sensors' entity
    IDs, None when not found). Returns ``{options, people, unique_id_moves: [(old, new)], log}``.
    """
    snapshot = copy.deepcopy(snapshot)
    options: dict[str, Any] = snapshot.get("options") or {}
    entries: list[dict[str, Any]] = snapshot.get("prayer_entries") or []
    city_ids = [e["entry_id"] for e in entries]
    place_of = _place_names(entries)
    city_triggers = {e["entry_id"]: _prayer_triggers(e, place_of[e["entry_id"]]) for e in entries}
    log: list[str] = []
    people: dict[str, dict[str, Any]] = {}
    moves: list[tuple[str, str]] = []
    used_cities: set[str] = set()
    for sid, person in (snapshot.get("people") or {}).items():
        data, store = person.get("data") or {}, person.get("store") or {}
        if not is_v2_person(data):
            people[sid] = {"data": data, "store": {k: v for k, v in store.items() if k not in REMOVED_STORE_KEYS}}
            continue
        values = {**V2_PERSON_DEFAULTS, **store}
        city = _resolve_city(values["city"], options.get("prayer_entry"), city_ids)
        if city:
            used_cities.add(city)
        new_data, new_store, person_moves = _plan_v2_person(sid, data, store, options, city_triggers, place_of, city_ids, log)
        people[sid] = {"data": new_data, "store": new_store}
        moves += person_moves

    triggers = list(options.get("triggers") or [])
    known = {t.get("id") for t in triggers}
    for entry in entries:
        if entry["entry_id"] not in used_cities:
            continue
        for trigger in city_triggers[entry["entry_id"]].values():
            if trigger["id"] not in known:
                triggers.append(trigger)
                known.add(trigger["id"])
    new_options = {k: v for k, v in options.items() if k != "prayer_entry"}
    new_options["triggers"] = triggers
    return {"options": new_options, "people": people, "unique_id_moves": moves, "log": log}


# ----- version 2 to 3: applying the plan in Home Assistant -----


def _prayer_entries(hass: HomeAssistant) -> list[dict[str, Any]]:
    """The enabled Islamic Prayer Times entries with their Fajr and Dhuhr sensors (as hub.prayer_entity_id)."""
    registry = er.async_get(hass)
    found = []
    for entry in sorted(hass.config_entries.async_entries(PRAYER_DOMAIN), key=lambda e: (e.title, e.entry_id)):
        if entry.disabled_by is not None:
            continue
        sensors = {
            key: registry.async_get_entity_id("sensor", PRAYER_DOMAIN, f"{entry.entry_id}-{name}")
            for key, name in PRAYER_SENSOR_KEYS.items()
        }
        found.append({"entry_id": entry.entry_id, "title": entry.title, **sensors})
    return found


async def async_migrate_v3(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Apply ``plan_v3`` to the entry: options, store (before the subentries, L8), registry, subentries, version.

    Safe to run again after a stop at any point: the v0.2 store values stay in the store
    (``V2_BACKUP``) and ``prayer_entry`` in the options until the entry is version 3, and
    trigger and action IDs are stable.
    """
    store = SettingsStore(hass, entry.entry_id)
    await store.async_load()
    backup = store.data.get(V2_BACKUP)
    backup = backup if isinstance(backup, dict) else {}
    people: dict[str, dict[str, Any]] = {}
    for sid, subentry in entry.subentries.items():
        if subentry.subentry_type != SUBENTRY_PERSON:
            continue
        data = copy.deepcopy(dict(subentry.data))  # L4: never edit the live subentry
        stored = store.data["people"].get(sid) or {}
        if is_v2_person(data) and sid in backup:
            stored = backup[sid]
        people[sid] = {"data": data, "store": copy.deepcopy(stored)}
    old_options = copy.deepcopy(dict(entry.options))
    plan = plan_v3({"options": old_options, "people": people, "prayer_entries": _prayer_entries(hass)})
    for line in _named_lines(entry, plan["log"]):
        _LOGGER.info("Wake-up upgrade: %s", line)

    # 1. The triggers first; prayer_entry stays until the end, so a retry resolves cities the same way.
    staged = copy.deepcopy(plan["options"])
    if "prayer_entry" in old_options:
        staged["prayer_entry"] = old_options["prayer_entry"]
    if staged != old_options:
        hass.config_entries.async_update_entry(entry, options=staged)

    # 2. The store, keeping the v0.2 values of people still in the version 2 shape.
    for sid, person in people.items():
        if is_v2_person(person["data"]):
            backup[sid] = person["store"]
    if backup:
        store.data[V2_BACKUP] = backup
    for sid, person in plan["people"].items():
        store.data["people"][sid] = person["store"]
    await store.async_flush()

    # 3. The prayer switches become the prayer alarms' switches (their entity IDs stay).
    registry = er.async_get(hass)
    for old, new in plan["unique_id_moves"]:
        entity_id = registry.async_get_entity_id("switch", DOMAIN, old)
        if entity_id is None:
            continue
        if registry.async_get_entity_id("switch", DOMAIN, new):
            _LOGGER.warning("Wake-up upgrade: %s not moved, %s already exists", entity_id, new)
            continue
        registry.async_update_entity(entity_id, new_unique_id=new)

    # 4. The people.
    for sid, person in plan["people"].items():
        subentry = entry.subentries[sid]
        if dict(subentry.data) != person["data"]:
            hass.config_entries.async_update_subentry(entry, subentry, data=person["data"])

    # 5. The entry, then the backup is no longer needed.
    hass.config_entries.async_update_entry(entry, options=plan["options"], version=3, minor_version=1)
    if V2_BACKUP in store.data:
        store.data.pop(V2_BACKUP)
        await store.async_flush()
    _LOGGER.info("Wake-up settings moved to version 3: triggers, actions and per-alarm settings")
    return True


# Alarm IDs of the migrated prayer alarms; their v0.2 switches had these keys (``<sid>-fajr``).
PRAYER_ALARM_IDS = tuple(alarm_id for alarm_id, *_ in PRAYER_ALARMS)


async def async_finish_v3(hass: HomeAssistant, entry: ConfigEntry, store: SettingsStore) -> None:
    """At setup (review 35a): redo prayer switch moves still pending and drop a leftover backup.

    The entry is saved as version 3 in step 5; the registry (step 3) and the store's last write
    are separate files, so a power cut can leave either behind. Both are safe to redo.
    """
    registry = er.async_get(hass)
    for sid, subentry in entry.subentries.items():
        if subentry.subentry_type != SUBENTRY_PERSON:
            continue
        alarm_ids = {a.get("id") for a in subentry.data.get("alarms") or []}
        for alarm_id in PRAYER_ALARM_IDS:
            if alarm_id not in alarm_ids:
                continue
            old = registry.async_get_entity_id("switch", DOMAIN, f"{sid}-{alarm_id}")
            if old is None or registry.async_get_entity_id("switch", DOMAIN, f"{sid}-alarm_{alarm_id}"):
                continue
            _LOGGER.info("Wake-up: finishing the upgrade, %s becomes the %s alarm's switch", old, alarm_id)
            registry.async_update_entity(old, new_unique_id=f"{sid}-alarm_{alarm_id}")
    if V2_BACKUP in store.data:
        store.data.pop(V2_BACKUP)
        await store.async_flush()


# ----- version 3 to 4 (ARCHITECTURE.md "Migration (version 3 to 4)") -----

V3_BACKUP = "v3_backup"


def _v3_trigger_name(trigger: dict[str, Any]) -> str:
    """v0.3's shown name: the label, or "label - place" (the place was a name)."""
    label = str(trigger.get("label") or "")
    return f"{label} - {trigger['place']}" if trigger.get("place") else label


def _v3_places(triggers: list[dict[str, Any]]) -> list[str]:
    """v0.3's places: the distinct place names of the triggers, sorted."""
    return sorted({t["place"] for t in triggers if t.get("place")})


def _v3_resolve_trigger(
    triggers: list[dict[str, Any]], trigger_id: str | None, place: str | None
) -> dict[str, Any] | None:
    """v0.3's place rule (labels compared exactly; no counterpart: the chosen trigger)."""
    chosen = next((t for t in triggers if t.get("id") == trigger_id), None)
    if chosen is None:
        return None
    if chosen.get("place") and place and place != chosen["place"]:
        for other in triggers:
            if (
                other.get("place") == place
                and other.get("label") == chosen.get("label")
                and other.get("kind") == chosen.get("kind")
            ):
                return other
    return chosen


def is_v3_person(data: dict[str, Any]) -> bool:
    """True while a person subentry still has the version 3 shape (no condition library yet)."""
    return "condition_sets" not in data


def place_id(name: str) -> str:
    """A place's stable id from its v0.3 name, so a second run makes the same places."""
    return _derived_id("place", name)


def _plan_places(triggers: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """One place per distinct v0.3 place name of the triggers, sorted by name.

    Names are cut to ``model.NAME_MAX`` and made unique ignoring case ("City A (2)", as #47);
    the id comes from the original name, so it is the same on every run.
    """
    places: list[dict[str, Any]] = []
    taken: set[str] = set()
    for name in _v3_places(triggers):
        base = name.strip()[: model.NAME_MAX].strip() or "Place"
        shown, n = base, 1
        while model.label_key(shown) in taken:
            n += 1
            suffix = f" ({n})"
            shown = base[: model.NAME_MAX - len(suffix)].rstrip() + suffix
        taken.add(model.label_key(shown))
        places.append({"id": place_id(name), "name": shown})
    return places


def _unique_labels(triggers: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Copies whose labels are unique per place ignoring case and spaces (v0.3 compared them exactly).

    A later duplicate gets " (2)", " (3)", as place names do; ids and order stay.
    """
    taken: set[tuple[Any, str]] = set()
    unique = []
    for trigger in triggers:
        label = str(trigger.get("label") or "")
        shown, n = label, 1
        while (trigger.get("place"), model.label_key(shown)) in taken:
            n += 1
            shown = f"{label.strip()} ({n})"
        taken.add((trigger.get("place"), model.label_key(shown)))
        unique.append({**trigger, "label": shown})
    return unique


def _entry_v4(chosen: dict[str, Any], library: dict[str, dict[str, Any]]) -> dict[str, Any]:
    """An alarm's v0.3 action choice as a v0.4 entry: the alarm's override, else the action's own offset."""
    action = library.get(chosen.get("action")) or {}
    offset = chosen.get("offset")
    if offset is None:
        offset = int(action.get("offset") or 0)
    return {
        "action": chosen.get("action"),
        "offset": int(offset),
        "when": action.get("when"),
        "conditions": copy.deepcopy(action.get("conditions")),
    }


def _alarm_v4(alarm: dict[str, Any], library: dict[str, dict[str, Any]]) -> dict[str, Any]:
    new = copy.deepcopy(alarm)
    new["actions"] = [_entry_v4(chosen, library) for chosen in alarm.get("actions") or []]
    return new


def _plan_v3_person(
    sid: str,
    data: dict[str, Any],
    store: dict[str, Any],
    places: list[dict[str, Any]],
    log: list[str],
) -> tuple[dict[str, Any], dict[str, Any]]:
    library = {a.get("id"): a for a in data.get("actions") or []}
    conditions = data.get("conditions") or model.empty_set()
    new_data = {k: copy.deepcopy(v) for k, v in data.items() if k not in ("conditions", "actions", "alarms")}
    new_data["condition_sets"] = [
        {
            "id": model.DEFAULT_SET_ID,
            "name": model.DEFAULT_SET_NAME,
            "condition": conditions.get("condition", "and"),
            "conditions": copy.deepcopy(conditions.get("conditions") or []),
        }
    ]
    new_data["default_set"] = model.DEFAULT_SET_ID
    new_data["actions"] = [{k: copy.deepcopy(v) for k, v in a.items() if k not in model.TIMING_FIELDS} for a in data.get("actions") or []]
    new_data["alarms"] = [_alarm_v4(alarm, library) for alarm in data.get("alarms") or []]

    new_store = copy.deepcopy(store)
    old_place = store.get("place")
    ids = {p["id"] for p in places}
    new_place = place_id(old_place) if isinstance(old_place, str) and old_place else None
    if new_place not in ids:
        new_place = None
        if old_place:
            log.append(f"{sid}: the place {old_place} has no triggers, so the person has no place (v0.3 used the chosen triggers too)")
    if "place" in store:
        new_store["place"] = new_place
    if isinstance(store.get("deleted_alarms"), list):
        new_store["deleted_alarms"] = [
            {**copy.deepcopy(item), "alarm": _alarm_v4(item["alarm"], library)} if isinstance(item.get("alarm"), dict) else copy.deepcopy(item)
            for item in store["deleted_alarms"]
        ]
    return new_data, new_store


def _trigger_lines(
    sid: str,
    data: dict[str, Any],
    old_store: dict[str, Any],
    store: dict[str, Any],
    old_triggers: list[dict[str, Any]] | None,
    options: dict[str, Any],
) -> list[str]:
    """Alarms whose trigger the upgrade changes, for the log (warnings).

    Held (RULES.md 16: no counterpart in the person's place, where v0.3 rang the chosen trigger),
    or following another trigger because v0.4 compares labels ignoring case and spaces (review
    42a). ``old_triggers``: the v0.3 triggers, None when the options were already moved (a run
    resumed after a stop; the first run logged it before writing anything).
    """
    lines = []
    places = options.get("places") or []
    for alarm in data.get("alarms") or []:
        if (alarm.get("when") or {}).get("kind") != model.WHEN_TRIGGER:
            continue
        name = alarm.get("name") or alarm.get("id")
        values = (store.get("alarms") or {}).get(alarm.get("id")) or {}
        trigger_id = values.get("trigger") or alarm["when"].get("trigger")
        new, reason = model.resolve_trigger(options.get("triggers") or [], trigger_id, store.get("place"), places)
        if reason:
            lines.append(f"{sid}: the alarm {name} is held while the place is {model.place_name(places, store.get('place'))} ({reason})")
            continue
        if old_triggers is None or new is None:
            continue
        old = _v3_resolve_trigger(old_triggers, trigger_id, old_store.get("place"))
        if old is not None and old.get("id") != new.get("id"):
            lines.append(
                f"{sid}: the alarm {name} now follows {model.trigger_name(new, places)} (v0.3 rang on {_v3_trigger_name(old)})"
            )
    return lines


def plan_v4(snapshot: dict[str, Any]) -> dict[str, Any]:
    """The version 4 entry from a version 3 snapshot; running it on its own result changes nothing.

    ``snapshot``: ``{options, people: {subentry id: {data, store}}}``. Returns ``{options, people,
    log}``. Options that are already version 4 (a run stopped after writing them) are kept, and
    the people's place names map to the same ids, so the result is the same.
    """
    snapshot = copy.deepcopy(snapshot)
    options: dict[str, Any] = snapshot.get("options") or {}
    log: list[str] = []
    old_triggers: list[dict[str, Any]] | None = None
    if "places" in options:
        new_options = options
    else:
        old_triggers = options.get("triggers") or []
        places = _plan_places(old_triggers)
        new_options = dict(options)
        new_options["places"] = places
        new_options["triggers"] = [
            {**t, "place": place_id(t["place"]) if t.get("place") else None} for t in _unique_labels(old_triggers)
        ]
    people: dict[str, dict[str, Any]] = {}
    for sid, person in (snapshot.get("people") or {}).items():
        data, store = person.get("data") or {}, person.get("store") or {}
        if not is_v3_person(data):
            people[sid] = {"data": data, "store": store}
            continue
        new_data, new_store = _plan_v3_person(sid, data, store, new_options["places"], log)
        log += _trigger_lines(sid, new_data, store, new_store, old_triggers, new_options)
        people[sid] = {"data": new_data, "store": new_store}
    return {"options": new_options, "people": people, "log": log}


async def async_migrate_v4(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Apply ``plan_v4`` to the entry: options, store (before the subentries, L8), subentries, version.

    Safe to run again after a stop at any point (#47's pattern): the options are deterministic,
    each person's v0.3 store values stay in the store (``V3_BACKUP``) until the entry is
    version 4, and place ids are stable hashes of the v0.3 names.
    """
    store = SettingsStore(hass, entry.entry_id)
    await store.async_load()
    backup = store.data.get(V3_BACKUP)
    backup = backup if isinstance(backup, dict) else {}
    people: dict[str, dict[str, Any]] = {}
    for sid, subentry in entry.subentries.items():
        if subentry.subentry_type != SUBENTRY_PERSON:
            continue
        data = copy.deepcopy(dict(subentry.data))  # L4: never edit the live subentry
        stored = store.data["people"].get(sid) or {}
        if is_v3_person(data) and sid in backup:
            stored = backup[sid]
        people[sid] = {"data": data, "store": copy.deepcopy(stored)}
    plan = plan_v4({"options": copy.deepcopy(dict(entry.options)), "people": people})
    for line in _named_lines(entry, plan["log"]):
        _LOGGER.warning("Wake-up upgrade: %s", line)
    _raise_upgrade_issue(hass, entry, plan["log"])

    # 1. The options: places and the triggers' place ids.
    if plan["options"] != dict(entry.options):
        hass.config_entries.async_update_entry(entry, options=plan["options"])

    # 2. The store, keeping the v0.3 values of people still in the version 3 shape.
    for sid, person in people.items():
        if is_v3_person(person["data"]):
            backup[sid] = person["store"]
    if backup:
        store.data[V3_BACKUP] = backup
    for sid, person in plan["people"].items():
        store.data["people"][sid] = person["store"]
    await store.async_flush()

    # 3. The people.
    for sid, person in plan["people"].items():
        subentry = entry.subentries[sid]
        if dict(subentry.data) != person["data"]:
            hass.config_entries.async_update_subentry(entry, subentry, data=person["data"])

    # 4. The entry, then the backup is no longer needed.
    hass.config_entries.async_update_entry(entry, options=plan["options"], version=4, minor_version=1)
    if V3_BACKUP in store.data:
        store.data.pop(V3_BACKUP)
        await store.async_flush()
    _LOGGER.info("Wake-up settings moved to version 4: places, action times per alarm and the condition library")
    return True


UPGRADE_ISSUE = "upgrade_v4"


def _named_lines(entry: ConfigEntry, log: list[str]) -> list[str]:
    """The plan's log lines ("<subentry id>: ...") with the person's name in place of the id."""
    titles = {sid: sub.title for sid, sub in entry.subentries.items()}
    lines = []
    for line in log:
        sid, _, rest = line.partition(": ")
        lines.append(f"{titles[sid]}: {rest}" if rest and sid in titles else line)
    return lines


def upgrade_issue_id(entry: ConfigEntry) -> str:
    """The repair issue of an entry's 3 to 4 upgrade."""
    return f"{UPGRADE_ISSUE}_{entry.entry_id}"


def _raise_upgrade_issue(hass: HomeAssistant, entry: ConfigEntry, log: list[str]) -> None:
    """A repair issue listing the alarms the upgrade held or moved (#55), so the owner sees it the
    morning after; nothing held or moved: none. Persistent: it stays until dismissed, and a run
    resumed after a stop (whose log no longer has the v0.3 triggers) keeps the first run's text."""
    if not log:
        return
    lines = [f"- {line}" for line in _named_lines(entry, log)]
    if (
        "places" in entry.options
        and ir.async_get(hass).async_get_issue(DOMAIN, upgrade_issue_id(entry)) is not None
    ):
        return  # a run resumed after a stop: the first run's issue has the full list
    ir.async_create_issue(
        hass,
        DOMAIN,
        upgrade_issue_id(entry),
        is_fixable=False,
        is_persistent=True,
        severity=ir.IssueSeverity.WARNING,
        translation_key=UPGRADE_ISSUE,
        translation_placeholders={"alarms": "\n".join(lines)},
    )


async def async_finish_v4(hass: HomeAssistant, entry: ConfigEntry, store: SettingsStore) -> None:
    """At setup: drop a ``v3_backup`` the upgrade's last write left (a power cut after the entry
    was saved as version 4), as ``async_finish_v3`` does for ``v2_backup``."""
    if V3_BACKUP in store.data:
        store.data.pop(V3_BACKUP)
        await store.async_flush()


# ----- version 4 to 5 (v0.5: asleep per place, default conditions, action places; P5.S5) -----


def is_v4_person(data: dict[str, Any]) -> bool:
    """True while a person subentry still has the version 4 shape (no asleep entries yet)."""
    return "asleep" not in data


def split_default_set(conditions: dict[str, Any]) -> tuple[dict[str, Any], dict[str, Any] | None]:
    """v0.4's default set as ``(asleep Everywhere, the rest or None)``, so alarms ring as before.

    Entity states (``model.is_asleep_item``) become asleep with the set's and/or. Under ``and``
    the other items stay as the rest (and): asleep and the rest, each by the unknown rule, equal
    the one set (conditions.Check). Under ``or`` with other items the set cannot be split without
    changing when alarms ring, so asleep is empty and the whole set is the rest.
    """
    mode = "or" if conditions.get("condition") == "or" else "and"
    items = copy.deepcopy(conditions.get("conditions") or [])
    asleep = [item for item in items if model.is_asleep_item(item)]
    other = [item for item in items if not model.is_asleep_item(item)]
    if not other:
        return {"condition": mode, "conditions": asleep}, None
    if mode == "and":
        return {"condition": "and", "conditions": asleep}, {"condition": "and", "conditions": other}
    return {"condition": "or", "conditions": []}, {"condition": "or", "conditions": items}


def _alarm_v5(
    alarm: dict[str, Any], default_id: Any, full: dict[str, Any], library: set[str], *, trash: bool = False
) -> dict[str, Any]:
    """A v0.4 alarm as v0.5: on the default set (null, a reference to it, or to a set that is gone,
    which v0.4 read as the default set) it rings while asleep with the default conditions; on
    another set or its own copy it rings while that holds (``ring_asleep`` off). An action entry
    on the default set gets a copy of the whole set, as v0.4 ran it.

    A trash alarm that has ``ring_asleep`` was moved already (the store is written before the
    person, so a run resumed after a stop meets it); a person's own alarms are always moved while
    the person is version 4 (v0.4 never wrote ``ring_asleep``)."""
    if trash and "ring_asleep" in alarm:
        return copy.deepcopy(alarm)
    new = copy.deepcopy(alarm)
    value = alarm.get("conditions")
    reference = value.get("set") if isinstance(value, dict) and set(value) == {"set"} else None
    on_default = value is None or reference == default_id or (reference is not None and reference not in library)
    new["ring_asleep"] = on_default
    new["conditions"] = None if on_default else copy.deepcopy(value)
    entries = []
    for item in alarm.get("actions") or []:
        changed = copy.deepcopy(item)
        if item.get("conditions") == {"set": default_id}:
            changed["conditions"] = copy.deepcopy(full)
        entries.append(changed)
    new["actions"] = entries
    return new


def _plan_v4_person(sid: str, data: dict[str, Any], store: dict[str, Any], log: list[str]) -> tuple[dict[str, Any], dict[str, Any]]:
    sets = [s for s in data.get("condition_sets") or [] if isinstance(s, dict)]
    default_id = data.get("default_set")
    default = next((s for s in sets if s.get("id") == default_id), None)
    full = {
        "condition": (default or {}).get("condition", "and"),
        "conditions": copy.deepcopy((default or {}).get("conditions") or []),
    }
    library = {str(s.get("id")) for s in sets}
    if default is None:
        # Only a broken store: v0.4 read the empty set (asleep); the library stays as it is.
        asleep, rest = {"condition": "and", "conditions": []}, None
    else:
        asleep, rest = split_default_set(full)
    new_sets = []
    for item in sets:
        if item.get("id") != default_id:
            new_sets.append(copy.deepcopy(item))
        elif rest is not None:
            new_sets.append({"id": item["id"], "name": item.get("name"), **rest})
    if default is not None and rest is not None and not asleep["conditions"]:
        log.append(
            f"{sid}: the asleep set {default.get('name')} stays whole as a default condition and Asleep is empty "
            "(it has no entity states, or mixes them with other conditions under any); every alarm rings as before"
        )
    elif default is not None and rest is not None:
        log.append(
            f"{sid}: the asleep set {default.get('name')} is split: its entity states are Asleep, the rest stays a "
            "default condition; every alarm rings as before, and the asleep sensor now follows Asleep only"
        )
    new_data = {k: copy.deepcopy(v) for k, v in data.items() if k != "default_set"}
    new_data["asleep"] = {**asleep, "places": {}}
    new_data["condition_sets"] = new_sets
    new_data["default_conditions"] = [default_id] if default is not None and rest is not None else []
    new_data["actions"] = [{**copy.deepcopy(a), "places": copy.deepcopy(a.get("places"))} for a in data.get("actions") or []]
    new_data["alarms"] = [_alarm_v5(a, default_id, full, library) for a in data.get("alarms") or []]
    new_store = copy.deepcopy(store)
    if isinstance(store.get("deleted_alarms"), list):
        new_store["deleted_alarms"] = [
            {**copy.deepcopy(item), "alarm": _alarm_v5(item["alarm"], default_id, full, library, trash=True)}
            if isinstance(item, dict) and isinstance(item.get("alarm"), dict)
            else copy.deepcopy(item)
            for item in store["deleted_alarms"]
        ]
    return new_data, new_store


def plan_v5(snapshot: dict[str, Any]) -> dict[str, Any]:
    """The version 5 entry from a version 4 snapshot; running it on its own result changes nothing.

    ``snapshot``: ``{options, people: {subentry id: {data, store}}}``. Returns ``{options, people,
    log}``; the options do not change. People already in the version 5 shape (a run stopped
    between two people) are kept; a trash alarm already moved is kept.
    """
    snapshot = copy.deepcopy(snapshot)
    options: dict[str, Any] = snapshot.get("options") or {}
    log: list[str] = []
    people: dict[str, dict[str, Any]] = {}
    for sid, person in (snapshot.get("people") or {}).items():
        data, store = person.get("data") or {}, person.get("store") or {}
        if not is_v4_person(data):
            people[sid] = {"data": data, "store": store}
            continue
        new_data, new_store = _plan_v4_person(sid, data, store, log)
        people[sid] = {"data": new_data, "store": new_store}
    return {"options": options, "people": people, "log": log}


async def async_migrate_v5(hass: HomeAssistant, entry: ConfigEntry) -> bool:
    """Apply ``plan_v5``: the store (the trash; before the subentries, L8), the subentries, the version.

    Safe to run again after a stop at any point (#47's pattern): the plan reads each person's
    version 4 data, which stays until that person's subentry is written; the trash alarms it
    moved first are recognised (``ring_asleep``) and kept.
    """
    store = SettingsStore(hass, entry.entry_id)
    await store.async_load()
    people: dict[str, dict[str, Any]] = {}
    for sid, subentry in entry.subentries.items():
        if subentry.subentry_type != SUBENTRY_PERSON:
            continue
        data = copy.deepcopy(dict(subentry.data))  # L4: never edit the live subentry
        people[sid] = {"data": data, "store": copy.deepcopy(store.data["people"].get(sid) or {})}
    plan = plan_v5({"options": copy.deepcopy(dict(entry.options)), "people": people})
    for line in _named_lines(entry, plan["log"]):
        _LOGGER.warning("Wake-up upgrade: %s", line)

    # 1. The store: only the trash's alarms change.
    for sid, person in plan["people"].items():
        if person["store"] != people[sid]["store"]:
            store.data["people"][sid] = person["store"]
    await store.async_flush()

    # 2. The people.
    for sid, person in plan["people"].items():
        subentry = entry.subentries[sid]
        if dict(subentry.data) != person["data"]:
            hass.config_entries.async_update_subentry(entry, subentry, data=person["data"])

    # 3. The entry.
    hass.config_entries.async_update_entry(entry, version=CURRENT_VERSION, minor_version=CURRENT_MINOR)
    _LOGGER.info("Wake-up settings moved to version 5: asleep per place, default conditions and action places")
    return True
