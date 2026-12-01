"""The view's data: the Snapshot of ``wakeup/subscribe`` and the pickers of ``wakeup/targets``.

The shapes are the contract in source-code/frontend/src/types.ts (ARCHITECTURE.md, "Websocket
commands"); tests/test_websocket.py checks their keys. Built from whatever hub is loaded when sent.
"""

from __future__ import annotations

import copy
from datetime import datetime
from typing import TYPE_CHECKING, Any

from homeassistant.auth.models import User
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers import area_registry as ar, device_registry as dr, entity_registry as er
from homeassistant.util import dt as dt_util
from homeassistant.util.hass_dict import HassKey

from . import engine, targets as target_lookup, ways
from .const import (
    A_ENABLED,
    A_REPEAT,
    A_SOUND,
    A_TIME,
    ALARM_DAYS,
    ALARM_DEFAULTS,
    ALARM_ID,
    ALARM_NAME,
    APPEARANCE_DEFAULT,
    CONF_HOME_ZONE,
    CONF_PANEL,
    CONF_PRAYER_ENTRY,
    CONF_SOUNDS,
    CONF_TTS_ENGINE,
    DEFAULT_HOME_ZONE,
    DEFAULT_PANEL,
    DOMAIN,
    GRP_ID,
    PERSON_DEFAULTS,
    PRAYER_DOMAIN,
    S_DELETED,
    S_FADE,
    S_OFFSET_DHUHR,
    S_OFFSET_FAJR,
    S_OFFSET_JUMMAH,
    S_PRAYER_DHUHR,
    S_PRAYER_FAJR,
    S_PRAYER_JUMMAH,
    S_PRAYER_ON,
    S_RING_ON,
    S_RING_SOUND,
    S_USE_SENSOR,
    S_WAKE_ON,
    SOUND_RANDOM,
    WEEKDAYS,
)
from .targets import device_ref

if TYPE_CHECKING:
    from .controller import PersonController
    from .hub import WakeupHub

DATA_VERSION: HassKey[str] = HassKey(f"{DOMAIN}_version")
SETTINGS_MAPS = ("use_sensor", "ring_on", "ring_sound", "volume", "sound_on", "wake_on")
# Device.target from the target's domain ("device": a phone picked by device).
TARGETS = {"device": "phone", "person": "person", "media_player": "media_player", "siren": "siren"}
TARGETS |= {"script": "script", "notify": "notify"}


def _iso(value: datetime | None) -> str | None:
    return dt_util.as_local(value).isoformat() if value is not None else None


def hhmm(value: Any) -> str:
    """A stored time ("07:00:00") as "07:00"."""
    parsed = engine.parse_time(value)
    return parsed.strftime("%H:%M") if parsed else str(value or "")[:5]


def day_names(days: Any) -> list[str]:
    """Stored weekday numbers as names (Monday 0)."""
    names = []
    for day in days or []:
        try:
            names.append(WEEKDAYS[int(day)])
        except (TypeError, ValueError, IndexError):
            continue
    return names


def _picture(hass: HomeAssistant, entity_id: str) -> str | None:
    state = hass.states.get(entity_id)
    return state.attributes.get("entity_picture") if state else None


def _name(hass: HomeAssistant, entity_id: str) -> str:
    state = hass.states.get(entity_id)
    return state.name if state is not None and state.name else entity_id


# ----- the hub ----------------------------------------------------------------------------


def _cities(hass: HomeAssistant) -> list[ConfigEntry]:
    entries = [e for e in hass.config_entries.async_entries(PRAYER_DOMAIN) if e.disabled_by is None]
    return sorted(entries, key=lambda e: (e.title, e.entry_id))


def build_hub(hass: HomeAssistant, hub: WakeupHub | None) -> dict[str, Any]:
    """The hub part; from the entry's options while the hub is not loaded."""
    entries = hass.config_entries.async_entries(DOMAIN)
    options = dict(entries[0].options) if entries else {}
    typed = [s for s in options.get(CONF_SOUNDS) or [] if s]
    return {
        "sounds": hub.sounds if hub else typed,
        "typed": typed,
        "panel": bool(options.get(CONF_PANEL, DEFAULT_PANEL)),
        "tts_engine": options.get(CONF_TTS_ENGINE) or None,
        "media_ok": hub is not None and hub.media_reason is None,
        "prayer_entry": options.get(CONF_PRAYER_ENTRY) or None,
        "home_zone": options.get(CONF_HOME_ZONE) or DEFAULT_HOME_ZONE,
        "cities": [{"id": e.entry_id, "title": e.title} for e in _cities(hass)],
        "time_zone": hass.config.time_zone,
    }


# ----- one person -------------------------------------------------------------------------


def _prayer_rows(c: PersonController, now: datetime) -> list[dict[str, Any]]:
    """Fajr, Dhuhr and Jummah: the next prayer time and when its alarm would ring."""
    city = c.city
    prayer_on = bool(c.setting(S_PRAYER_ON))
    rows = []
    for prayer, switch, offset_key, source in (
        ("fajr", S_PRAYER_FAJR, S_OFFSET_FAJR, "fajr"),
        ("dhuhr", S_PRAYER_DHUHR, S_OFFSET_DHUHR, "dhuhr"),
        ("jummah", S_PRAYER_JUMMAH, S_OFFSET_JUMMAH, "dhuhr"),
    ):
        enabled = bool(c.setting(switch))
        offset = float(c.setting(offset_key) or 0)

        def rule(minutes: float, prayer: str = prayer) -> Any:
            # Jummah is Friday's Dhuhr; Dhuhr is every other day's.
            if prayer == "fajr":
                return lambda _day: minutes
            friday = prayer == "jummah"
            return lambda day: minutes if (day.weekday() == engine.FRIDAY) == friday else None

        prayer_time = c.hub.prayer_time(city, source) if city else None
        nxt = engine.next_prayer_fire(now, prayer_time, rule(0)) if prayer_time else None
        alarm = (
            engine.next_prayer_fire(now, prayer_time, rule(offset))
            if prayer_time and enabled and prayer_on
            else None
        )
        estimated = alarm.estimated if alarm else bool(nxt and nxt.estimated)
        rows.append(
            {
                "prayer": prayer,
                "enabled": enabled,
                "offset": int(offset) if offset == int(offset) else offset,
                "prayer_time": _iso(nxt.prayer_time) if nxt else None,
                "alarm_time": _iso(alarm.fire) if alarm else None,
                "estimated": estimated,
            }
        )
    return rows


def _prayer_info(c: PersonController, now: datetime) -> dict[str, Any]:
    city = c.city
    home = c.hub.home_prayer_entry
    titles = {e.entry_id: e.title for e in c.hub.prayer_entries()}
    return {
        "city": city if city and city != home else None,
        "city_name": titles.get(city) if city else None,
        "home_city": c.in_home_city(),
        "rows": _prayer_rows(c, now),
    }


def _settings(c: PersonController) -> dict[str, Any]:
    values = {key: copy.deepcopy(c.setting(key)) for key in PERSON_DEFAULTS}
    for key in SETTINGS_MAPS:
        stored = c.setting(key)
        values[key] = dict(stored) if isinstance(stored, dict) else {}
    return values


def _alarms(c: PersonController) -> list[dict[str, Any]]:
    alarms = []
    for alarm in c.alarms:
        alarm_id = alarm[ALARM_ID]
        planned = c.planned.get(f"alarm:{alarm_id}")
        alarms.append(
            {
                "id": alarm_id,
                "name": c.alarm_name(alarm),
                "time": hhmm(c.alarm_setting(alarm_id, A_TIME)),
                "repeat": c.alarm_setting(alarm_id, A_REPEAT),
                "days": day_names(alarm.get(ALARM_DAYS)),
                "sound": c.alarm_setting(alarm_id, A_SOUND),
                "enabled": bool(c.alarm_setting(alarm_id, A_ENABLED)),
                "next": _iso(planned.fire) if planned else None,
            }
        )
    return alarms


def _trash(c: PersonController) -> list[dict[str, Any]]:
    trash = []
    for item in c.setting(S_DELETED) or []:
        alarm = item.get("alarm") or {}
        values = {**ALARM_DEFAULTS, **(item.get("values") or {})}
        trash.append(
            {
                "id": alarm.get(ALARM_ID),
                "name": alarm.get(ALARM_NAME) or "Alarm",
                "time": hhmm(values[A_TIME]),
                "repeat": values[A_REPEAT],
                "days": day_names(alarm.get(ALARM_DAYS)),
            }
        )
    return trash


def phone_os(hass: HomeAssistant, device: dict[str, Any]) -> str | None:
    """The OS of a phone target (one OS for a person whose phones agree), else None."""
    if device.get("device_id"):
        phone = target_lookup.phone_from_device(hass, device["device_id"])
        return phone.os if phone else None
    entity = device.get("entity") or ""
    if entity.startswith("notify."):
        phone = target_lookup.phone_from_notify(hass, entity)
        return phone.os if phone else None
    if entity.startswith("person."):
        found = {p.os for p in target_lookup.phones_of_person(hass, entity)}
        return found.pop() if len(found) == 1 else None
    return None


def _devices(c: PersonController) -> list[dict[str, Any]]:
    hass = c.hass
    sounds = c.hub.sounds
    devices = []
    for device in c.ring_devices:
        ref = device_ref(device)
        target = TARGETS.get(target_lookup.target_domain(device), "person")
        sound = c.map_value(S_RING_SOUND, ref, SOUND_RANDOM)
        result = c.ring_results.get(device.get("id") or ref)
        devices.append(
            {
                "id": device["id"],
                "config": copy.deepcopy(device),
                "key": ref,
                "label": target_lookup.device_label(hass, device),
                "target": target,
                "os": phone_os(hass, device) if target in ("person", "phone", "notify") else None,
                "on": bool(c.map_value(S_RING_ON, ref, True)),
                "sound": sound if sound in sounds else SOUND_RANDOM,
                "volume": c.device_volume(ref),
                "result": result["result"] if result else None,
            }
        )
    return devices


def _groups(c: PersonController) -> list[dict[str, Any]]:
    fades = c.setting(S_FADE)
    fading = set(fades) if isinstance(fades, dict) else set()
    return [
        {
            "id": group[GRP_ID],
            "config": copy.deepcopy(group),
            "on": bool(c.map_value(S_WAKE_ON, group[GRP_ID], True)),
            "fading": group[GRP_ID] in fading,
        }
        for group in c.wake_groups
    ]


def _sensors(c: PersonController) -> dict[str, Any]:
    rows = []
    for sensor in c.asleep_sensors:
        state = c.hass.states.get(sensor)
        rows.append(
            {
                "entity": sensor,
                "name": _name(c.hass, sensor),
                "state": state.state if state else None,
                "use": bool(c.map_value(S_USE_SENSOR, sensor, True)),
            }
        )
    return {"asleep_mode": c.asleep_mode, "sensors": rows}


def _ring(c: PersonController) -> dict[str, Any] | None:
    ring = c.ring
    if ring is None:
        return None
    return {
        **c.ringing_attributes(),
        "snooze_minutes": ring.snooze_minutes,
        "devices": [r["label"] for r in c.ring_results.values() if r.get("rang")],
    }


def _device_labels(c: PersonController) -> list[str]:
    return [
        target_lookup.device_label(c.hass, d) for d in c.ring_devices if c.map_value(S_RING_ON, device_ref(d), True)
    ]


def _next(c: PersonController) -> dict[str, Any] | None:
    planned = c.next_alarm()
    if planned is None:
        return None
    return {
        "time": _iso(planned.fire),
        "name": planned.name,
        "kind": planned.kind,
        "prayer": planned.prayer,
        "alarm_id": planned.alarm_id,
        "estimated": planned.estimated,
        "devices": _device_labels(c),
    }


def build_person(c: PersonController, now: datetime) -> dict[str, Any]:
    """One person of the snapshot."""
    return {
        "id": c.subentry_id,
        "name": c.name,
        "person": c.person,
        "picture": _picture(c.hass, c.person),
        "state": c.alarm_state,
        "asleep": c.asleep if c.asleep_sensors else None,
        "asleep_assumed": c.asleep_assumed,
        "ring": _ring(c),
        "next": _next(c),
        "prayer": _prayer_info(c, now),
        "settings": _settings(c),
        "alarms": _alarms(c),
        "trash": _trash(c),
        "devices": _devices(c),
        "groups": _groups(c),
        "sensors": _sensors(c),
    }


# ----- the snapshot -----------------------------------------------------------------------


def me_of(hass: HomeAssistant, hub: WakeupHub | None, user: User | None) -> str | None:
    """The person subentry whose person entity is linked to this user."""
    if hub is None or user is None:
        return None
    for sid, c in hub.controllers.items():
        state = hass.states.get(c.person)
        if state is not None and state.attributes.get("user_id") == user.id:
            return sid
    return None


def build_snapshot(hass: HomeAssistant, hub: WakeupHub | None, user: User | None) -> dict[str, Any]:
    """The whole Snapshot for one user; ``hub`` None (not loaded) sends no people."""
    loaded = hub is not None and hub.loaded
    now = dt_util.now()
    user_id = user.id if user else None
    return {
        "loaded": loaded,
        "version": hass.data.get(DATA_VERSION, "0"),
        "admin": bool(user and user.is_admin),
        "me": me_of(hass, hub, user) if loaded else None,
        "hub": build_hub(hass, hub if loaded else None),
        "appearance": {
            "home": hub.store.appearance_home() if loaded and hub else dict(APPEARANCE_DEFAULT),
            "me": hub.store.appearance_user(user_id) if loaded and hub else None,
        },
        "people": [build_person(c, now) for c in hub.controllers.values()] if loaded and hub else [],
    }


def watched_entities(hass: HomeAssistant, hub: WakeupHub | None) -> set[str]:
    """Entities whose state the snapshot shows: persons, asleep sensors, prayer sensors."""
    if hub is None:
        return set()
    watched: set[str] = set()
    for c in hub.controllers.values():
        watched.add(c.person)
        watched.update(c.asleep_sensors)
    for entry in hub.prayer_entries():
        for prayer in ("fajr", "dhuhr"):
            if entity_id := hub.prayer_entity_id(entry.entry_id, prayer):
                watched.add(entity_id)
    return watched


# ----- the pickers (wakeup/targets) ---------------------------------------------------------


def _states(hass: HomeAssistant, domain: str) -> list[Any]:
    return sorted(hass.states.async_all(domain), key=lambda s: (s.name or s.entity_id).lower())


def _features(state: Any) -> int:
    return int(state.attributes.get("supported_features") or 0)


def _tones(state: Any) -> list[str]:
    tones = state.attributes.get("available_tones") or []
    if isinstance(tones, dict):
        return [str(t) for t in tones]
    return [str(t) for t in tones] if isinstance(tones, list) else []


def build_targets(hass: HomeAssistant, hub: WakeupHub) -> dict[str, Any]:
    """Choices for the device, group and sensor pickers."""
    entities = er.async_get(hass)
    added = {c.person for c in hub.controllers.values()}

    def plain(domain: str | None) -> list[dict[str, str]]:
        states = _states(hass, domain) if domain else sorted(
            hass.states.async_all(), key=lambda s: (s.name or s.entity_id).lower()
        )
        return [{"entity": s.entity_id, "name": s.name or s.entity_id} for s in states]

    phones = []
    devices = dr.async_get(hass)
    for app in hass.config_entries.async_entries("mobile_app"):
        for device in dr.async_entries_for_config_entry(devices, app.entry_id):
            phones.append(
                {
                    "device_id": device.id,
                    "name": device.name_by_user or device.name or app.title,
                    "os": ways.phone_os(app.data.get("os_name")),
                }
            )
    media = []
    for state in _states(hass, "media_player"):
        reg = entities.async_get(state.entity_id)
        features = _features(state)
        media.append(
            {
                "entity": state.entity_id,
                "name": state.name or state.entity_id,
                "alexa": bool(reg and reg.platform == target_lookup.ALEXA_PLATFORM),
                "announce": bool(features & target_lookup.MEDIA_ANNOUNCE),
                "volume": bool(features & target_lookup.MEDIA_VOLUME_SET),
            }
        )
    return {
        "people": [
            {
                "entity": s.entity_id,
                "name": s.name or s.entity_id,
                "picture": s.attributes.get("entity_picture"),
                "added": s.entity_id in added,
            }
            for s in _states(hass, "person")
        ],
        "phones": sorted(phones, key=lambda p: p["name"].lower()),
        "media_players": media,
        "sirens": [
            {"entity": s.entity_id, "name": s.name or s.entity_id, "tones": _tones(s)} for s in _states(hass, "siren")
        ],
        "scripts": plain("script"),
        "tts": plain("tts"),
        "lights": plain("light"),
        "areas": sorted(
            ({"id": a.id, "name": a.name} for a in ar.async_get(hass).async_list_areas()),
            key=lambda a: a["name"].lower(),
        ),
        # Asleep sensor choices; Wake-up's own (asleep, ringing) would be circular.
        "binary_sensors": [
            b
            for b in plain("binary_sensor")
            if not ((reg := entities.async_get(b["entity"])) and reg.platform == DOMAIN)
        ],
        "entities": plain(None),
    }

