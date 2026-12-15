"""The view's data: the Snapshot of ``wakeup/subscribe`` and the pickers of ``wakeup/targets``.

The shapes are the contract in source-code/frontend/src/types.ts (ARCHITECTURE.md, "Websocket
commands"); tests/test_websocket.py checks their keys. Built from whatever hub is loaded when sent.
"""

from __future__ import annotations

import copy
from datetime import datetime
from typing import TYPE_CHECKING, Any

from homeassistant.auth.models import User
from homeassistant.config_entries import ConfigEntryState
from homeassistant.core import HomeAssistant
from homeassistant.helpers import area_registry as ar, device_registry as dr, entity_registry as er
from homeassistant.helpers.service import async_get_cached_service_description
from homeassistant.helpers.translation import async_get_cached_translations
from homeassistant.util import dt as dt_util
from homeassistant.util.hass_dict import HassKey

from . import engine, model, targets as target_lookup, ways
from .conditions import describe as describe_condition
from .const import (
    A_ENABLED,
    A_REPEAT,
    A_SOUND,
    A_TIME,
    ALARM_DAYS,
    ALARM_DEFAULTS,
    ALARM_ID,
    APPEARANCE_DEFAULT,
    CONF_HOME_ZONE,
    CONF_PANEL,
    CONF_SEE_EVERYONE,
    CONF_SOUNDS,
    CONF_TTS_ENGINE,
    DEFAULT_HOME_ZONE,
    DEFAULT_PANEL,
    DEV_ENTITY,
    DEV_ID,
    DEV_WAY,
    DOMAIN,
    KIND_CLOCK,
    KIND_TEST,
    KIND_TRIGGER,
    PERSON_DEFAULTS,
    S_ACTION_ON,
    S_DELETED,
    S_PLACE,
    S_RING_ON,
    S_RING_SOUND,
    S_SOUND_ON,
    SOUND_RANDOM,
    WEEKDAYS,
)
from .targets import device_ref
from .triggers import timer_value

if TYPE_CHECKING:
    from .controller import PersonController
    from .hub import WakeupHub

DATA_VERSION: HassKey[str] = HassKey(f"{DOMAIN}_version")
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


# ----- who sees what (RULES.md 18, #54) ------------------------------------------------------


def see_everyone_ids(hub: WakeupHub | None) -> list[str]:
    """The user ids of the hub's ``see_everyone`` list (shared screens)."""
    if hub is None:
        return []
    value = hub.entry.options.get(CONF_SEE_EVERYONE)
    return [str(v) for v in value] if isinstance(value, list) else []


def is_own(hass: HomeAssistant, c: PersonController, user: User | None) -> bool:
    """The person's Home Assistant person entity is linked to this user."""
    state = hass.states.get(c.person)
    return user is not None and state is not None and state.attributes.get("user_id") == user.id


def sees_everyone(hub: WakeupHub | None, user: User | None) -> bool:
    """Admins and the users of the hub's ``see_everyone`` list see every person."""
    return user is not None and (user.is_admin or user.id in see_everyone_ids(hub))


def may_see(hass: HomeAssistant, hub: WakeupHub, c: PersonController, user: User | None) -> bool:
    """The user sees this person (the snapshot, Stop and Snooze)."""
    return sees_everyone(hub, user) or is_own(hass, c, user)


def may_change(hass: HomeAssistant, c: PersonController, user: User | None) -> bool:
    """The user changes this person: an admin, or the person's own user (RULES.md 18)."""
    return user is not None and (user.is_admin or is_own(hass, c, user))


def visible_ids(hass: HomeAssistant, hub: WakeupHub, user: User | None) -> set[str]:
    """The subentry ids of the people this user sees."""
    return {sid for sid, c in hub.controllers.items() if may_see(hass, hub, c, user)}


# ----- the hub ----------------------------------------------------------------------------


def _used_by(hub: WakeupHub, trigger_id: str, visible: set[str]) -> list[dict[str, str]]:
    """The alarms that chose this trigger (before the place rule), of the people the user sees."""
    found = []
    for sid, c in hub.controllers.items():
        if sid not in visible:
            continue
        for alarm in c.alarms:
            when = c.alarm_when(alarm)
            if when.get("kind") == model.WHEN_TRIGGER and when.get("trigger") == trigger_id:
                found.append({"person": sid, "alarm": alarm[ALARM_ID], "name": c.alarm_name(alarm)})
    return found


def trigger_view(
    hass: HomeAssistant, hub: WakeupHub, trigger: dict[str, Any], now: datetime, visible: set[str] | None = None
) -> dict[str, Any]:
    """One TriggerView: the stored trigger, its shown name, its time now and who uses it."""
    view: dict[str, Any] = {
        "config": copy.deepcopy(trigger),
        "name": hub.triggers.name(trigger),
        "next": None,
        "estimated": False,
        "value": None,
        "error": hub.triggers.errors.get(trigger["id"]),
        "used_by": _used_by(hub, trigger["id"], set(hub.controllers) if visible is None else visible),
    }
    if model.is_timer_trigger(trigger):
        value, error = timer_value(hass, trigger)
        view["value"] = value
        view["error"] = view["error"] or error
        return view
    if trigger["kind"] != model.KIND_ENTITY_TIME:
        return view
    state = hass.states.get(trigger["entity"])
    value = hub.triggers.value(trigger, now)
    if value is None:
        if state is None:
            view["error"] = "entity not found"
        elif trigger.get("attribute") and trigger["attribute"] not in state.attributes:
            view["error"] = f"no attribute {trigger['attribute']}"
        else:
            view["error"] = view["error"] or f"no time ({state.state})"
        return view
    view["value"] = _iso(value)
    fire = engine.next_entity_time_fire(now, value, 0, range(7))
    if fire is not None:
        view["next"] = _iso(fire.fire)
        view["estimated"] = fire.days_ahead > 0
    return view


def place_views(hub: WakeupHub, visible: set[str]) -> list[dict[str, Any]]:
    """PlaceView per place: its triggers, the people there (of those the user sees), and the
    labels placed triggers in other places have and this place lacks (the "+ Add" hints)."""
    triggers = hub.triggers.triggers
    views = []
    for place in hub.triggers.places:
        # A counterpart has the same label and kind, as resolve_trigger compares them.
        here = {(model.label_key(t["label"]), t.get("kind")) for t in triggers if t.get("place") == place["id"]}
        missing: dict[str, str] = {}
        for t in triggers:
            key = model.label_key(t["label"])
            if t.get("place") and t["place"] != place["id"] and (key, t.get("kind")) not in here:
                missing.setdefault(key, str(t["label"]).strip())
        views.append(
            {
                "id": place["id"],
                "name": place["name"],
                "triggers": sum(1 for t in triggers if t.get("place") == place["id"]),
                "people": [c.name for sid, c in hub.controllers.items() if sid in visible and c.setting(S_PLACE) == place["id"]],
                "missing": list(missing.values()),
            }
        )
    return views


def build_hub(hass: HomeAssistant, hub: WakeupHub | None, user: User | None = None) -> dict[str, Any]:
    """The hub part; from the entry's options while the hub is not loaded (no trigger views then).

    ``user`` None: built for nobody in particular (every person counts as seen)."""
    entries = hass.config_entries.async_entries(DOMAIN)
    options = dict(entries[0].options) if entries else {}
    typed = [s for s in options.get(CONF_SOUNDS) or [] if s]
    now = dt_util.now()
    visible = (set(hub.controllers) if user is None else visible_ids(hass, hub, user)) if hub else set()
    return {
        "sounds": hub.sounds if hub else typed,
        "typed": typed,
        "typed_seconds": hub.sound_seconds if hub else {},
        "panel": bool(options.get(CONF_PANEL, DEFAULT_PANEL)),
        "tts_engine": options.get(CONF_TTS_ENGINE) or None,
        "media_ok": hub is not None and hub.media_reason is None,
        "home_zone": options.get(CONF_HOME_ZONE) or DEFAULT_HOME_ZONE,
        "time_zone": hass.config.time_zone,
        "triggers": [trigger_view(hass, hub, t, now, visible) for t in hub.triggers.triggers] if hub else [],
        "places": place_views(hub, visible) if hub else [],
        # Admins set the list in Settings; nobody else needs it.
        "see_everyone": list(options.get(CONF_SEE_EVERYONE) or []) if user is not None and user.is_admin else [],
    }


# ----- words for the view -------------------------------------------------------------------


def conditions_text(hass: HomeAssistant, conditions: dict[str, Any] | None) -> str:
    """A condition set in words: "Alex bed is on and Bedroom is not off"."""
    items = (conditions or {}).get("conditions") or []
    if not items:
        return "No conditions: always counts as asleep"
    word = " or " if (conditions or {}).get("condition") == "or" else " and "
    return word.join(describe_condition(hass, item) for item in items)


def _names(hass: HomeAssistant, entities: list[str]) -> str:
    return ", ".join(_name(hass, e) for e in entities)


def extra_conditions_text(hass: HomeAssistant, extra: list[dict[str, Any]]) -> str:
    """An alarm's extra conditions in words (v0.5): "No extra conditions", one set's words, or
    several sets' words in brackets joined by "and"."""
    used = [item for item in extra if item.get("conditions")]
    if not used:
        return "No extra conditions"
    if len(used) == 1:
        return conditions_text(hass, used[0])
    return " and ".join(f"({conditions_text(hass, item)})" for item in used)


def entry_conditions_text(hass: HomeAssistant, conditions: dict[str, Any] | None) -> str:
    """An alarm action entry's resolved conditions in words (None: it has none)."""
    if conditions is None or not conditions.get("conditions"):
        return "No extra conditions"
    return conditions_text(hass, conditions)


def call_summary(hass: HomeAssistant, call: dict[str, Any]) -> str:
    """An "Any action" in words: "Speak on Bedroom speaker" (the action's own name when known,
    else its ``domain.service``)."""
    name = str(call.get("action") or "")
    domain, _, service = name.partition(".")
    # HA's descriptions carry no names since the services translations: the English name when a
    # frontend has loaded those translations, else the description's own name, else domain.service.
    translated = async_get_cached_translations(hass, "en", "services", domain).get(f"component.{domain}.services.{service}.name")
    described = async_get_cached_service_description(hass, domain, service) or {}
    label = str(translated or described.get("name") or name)
    target = call.get("target") or {}
    words = [_name(hass, e) for e in model.call_entities(call)]
    registry = ar.async_get(hass)
    words += [(registry.async_get_area(a).name if registry.async_get_area(a) else a) for a in target.get("area_id") or []]
    others = sum(len(target.get(k) or []) for k in ("device_id", "floor_id", "label_id"))
    if others:
        words.append(f"{others} more target{'s' if others > 1 else ''}")
    return f"{label} on {', '.join(words)}" if words else label


def action_summary(hass: HomeAssistant, action: dict[str, Any], offset: int = 0) -> str:
    """One action in words: "Bedside lamp on, fade 1 % to 100 % over 15 min".

    ``offset``: the alarm entry's, for a fade without its own minutes (the minutes before the alarm)."""
    kind = action.get("kind")
    if kind == model.ACTION_SERVICE:
        return call_summary(hass, action.get("call") or {})
    names = _names(hass, list(action.get("entities") or []))
    if action.get("areas"):
        registry = ar.async_get(hass)
        areas = [(registry.async_get_area(a).name if registry.async_get_area(a) else a) for a in action["areas"]]
        names = ", ".join(n for n in (names, "lights in " + ", ".join(areas)) if n)
    if kind == "light":
        parts = [f"{names} on"]
        if fading := action.get("fade"):
            minutes = model.fade_minutes(fading, offset)
            parts.append(f"fade {fading.get('start_pct')} % to {fading.get('end_pct')} % over {minutes} min")
        else:
            if action.get("brightness_pct") is not None:
                parts.append(f"{action['brightness_pct']} %")
            if action.get("color_temp_kelvin"):
                parts.append(f"{action['color_temp_kelvin']} K")
            elif action.get("rgb_color"):
                parts.append("colour #{:02X}{:02X}{:02X}".format(*action["rgb_color"]))
        return ", ".join(parts)
    if kind in ("on", "off"):
        return f"{names} {kind}"
    if kind == "climate":
        text = f"{names} to {action.get('hvac_mode')}"
        return text + (f" at {action['temperature']}°" if action.get("temperature") is not None else "")
    if kind == "cover":
        text = f"{names} to {action.get('position', 100)} %"
        return text + (f" over {action['ramp_minutes']} min" if action.get("ramp_minutes") else "")
    if kind == "press":
        return f"Press {names}"
    if kind == "script":
        return f"Run {names}"
    if kind == "scene":
        return f"Scene {names}"
    return names


def _device_word(c: PersonController, device: dict[str, Any]) -> str:
    if device.get("name"):
        return str(device["name"])  # Wake-up's own name (RULES.md 19)
    if device.get(DEV_ENTITY) == c.person and device.get(DEV_WAY) == ways.WAY_PHONE:
        return f"all of {c.name}'s devices"  # in a sentence: "Rings on all of Alex's devices"
    return target_lookup.device_label(c.hass, device)


def devices_text(c: PersonController, chosen: list[dict[str, Any]]) -> str:
    """The devices an alarm rings on, in words (#42): names, never "(1 on)"."""
    by_id = {d[DEV_ID]: d for d in c.ring_devices}
    words = [_device_word(c, by_id[d["device"]]) for d in chosen if d.get("device") in by_id]
    if not words:
        return "Rings on no device"
    if len(words) <= 2:
        return "Rings on " + " and ".join(words)
    return f"Rings on {len(words)} devices: " + ", ".join(words)


# ----- one person -------------------------------------------------------------------------


def _defaults(c: PersonController) -> dict[str, Any]:
    values = {key: copy.deepcopy(c.setting(key)) for key in PERSON_DEFAULTS}
    for key, default in PERSON_DEFAULTS.items():
        if values[key] is None and default is not None:
            values[key] = default
    values["ring_duration"] = str(values["ring_duration"])
    return values


def _alarms(c: PersonController) -> list[dict[str, Any]]:
    alarms = []
    for alarm in c.alarms:
        alarm_id = alarm[ALARM_ID]
        planned = c.planned.get(f"alarm:{alarm_id}")
        when = c.alarm_when(alarm)
        trigger = c.alarm_trigger(alarm)
        effective = c.effective(alarm)
        clock = when.get("kind") == model.WHEN_CLOCK
        on_trigger = when.get("kind") == model.WHEN_TRIGGER
        countdown = when.get("kind") == model.WHEN_COUNTDOWN
        ends = c.countdown_ends(alarm_id) if countdown else None
        asleep = c.alarm_set(alarm_id).evaluate(c.hass, c.frozen_items(alarm_id)).value
        alarms.append(
            {
                "config": copy.deepcopy(alarm),
                "enabled": bool(c.alarm_setting(alarm_id, A_ENABLED)),
                "time": hhmm(when["time"]) if clock else "",
                "repeat": c.alarm_setting(alarm_id, A_REPEAT),
                "days": day_names(alarm.get(ALARM_DAYS)),
                "sound": c.alarm_setting(alarm_id, A_SOUND),
                "trigger": when.get("trigger") if on_trigger else None,
                "offset": int(when.get("offset") or 0) if on_trigger else 0,
                "minutes": int(when["minutes"]) if countdown else None,
                "ends": _iso(ends) if ends is not None else None,
                "effective": {
                    "trigger": trigger["id"] if trigger else None,
                    "trigger_name": c.hub.triggers.name(trigger) if trigger else None,
                    "ring_minutes": effective["ring_minutes"],
                    "snooze": effective["snooze"],
                    "notify_every": effective["notify_every"],
                    "devices_text": devices_text(c, effective["devices"]),
                    "ring_asleep": effective["ring_asleep"],
                    "conditions_text": extra_conditions_text(c.hass, effective["extra"]),
                    "defaults": effective["defaults"],
                    "actions": _effective_actions(c, effective["actions"]),
                },
                "next": _iso(planned.fire) if planned else None,
                "estimated": bool(planned and planned.estimated),
                "skipped": _iso(skipped) if (skipped := c.skipped_shown(alarm_id, dt_util.now())) is not None else None,
                "asleep": asleep,
                "held": c.held.get(alarm_id),
                "error": c.errors.get(alarm_id) or c.alarm_set(alarm_id).error,
            }
        )
    return alarms


def _effective_actions(c: PersonController, runs: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """An alarm's action entries as they run, in words (EffectiveAction)."""
    library = {a["id"]: a for a in c.actions}
    return [
        {
            "action": run["action"],
            "name": library[run["action"]].get("name") or run["action"],
            "offset": run["offset"],
            "when": run["when"],
            "conditions_text": entry_conditions_text(c.hass, run["conditions"]),
            "summary": action_summary(c.hass, library[run["action"]], run["offset"]),
            "places": copy.deepcopy(library[run["action"]].get("places")),
        }
        for run in runs
        if run["action"] in library
    ]


def _condition_sets(c: PersonController) -> list[dict[str, Any]]:
    """ConditionSetView per library set, with the alarms and entries that use it (an alarm
    saying null uses the default conditions)."""
    views = []
    for item in c.condition_sets:
        set_id = item.get("id")
        is_default = set_id in c.default_condition_ids
        used_by: list[dict[str, Any]] = []
        for alarm in c.alarms:
            name = c.alarm_name(alarm)
            value = alarm.get("conditions")
            if value == {"set": set_id} or (value is None and is_default):
                used_by.append({"alarm": alarm[ALARM_ID], "name": name})
            for entry in alarm.get("actions") or []:
                if entry.get("conditions") == {"set": set_id}:
                    used_by.append({"alarm": alarm[ALARM_ID], "name": name, "action": entry.get("action")})
        views.append(
            {
                "config": copy.deepcopy(item),
                "text": conditions_text(c.hass, item),
                "error": c.set_errors.get(str(set_id)),
                "default": is_default,
                "used_by": used_by,
            }
        )
    return views


def _asleep(c: PersonController) -> dict[str, Any]:
    """AsleepView (v0.5): the entries as stored, each in words with its error, and the place whose
    own entry holds now (None: Everywhere's)."""
    def words(compiled: Any) -> dict[str, Any]:
        return {"text": compiled.describe(c.hass), "error": compiled.error}

    return {
        "config": copy.deepcopy(c.asleep_config),
        "place": c.asleep_place,
        **words(c.asleep_sets[None]),
        "places": {place: words(compiled) for place, compiled in c.asleep_sets.items() if place is not None},
    }


def _actions(c: PersonController) -> list[dict[str, Any]]:
    views = []
    for action in c.actions:
        action_id = action["id"]
        last = c.action_runner.last.get(action_id)
        views.append(
            {
                "config": copy.deepcopy(action),
                "on": bool(c.map_value(S_ACTION_ON, action_id, True)),
                "summary": action_summary(c.hass, action),
                "used_by": [
                    {"alarm": alarm[ALARM_ID], "name": c.alarm_name(alarm), "offset": int(entry.get("offset") or 0)}
                    for alarm in c.alarms
                    for entry in alarm.get("actions") or []
                    if entry.get("action") == action_id
                ],
                "last": {"at": last["at"], "result": last["result"]} if last else None,
            }
        )
    return views


def _trash(c: PersonController) -> list[dict[str, Any]]:
    trash = []
    for item in c.setting(S_DELETED) or []:
        alarm = item.get("alarm") or {}
        values = {**ALARM_DEFAULTS, A_TIME: None, **(item.get("values") or {})}
        if not values.get(A_TIME):
            values[A_TIME] = (alarm.get("when") or {}).get("time") or "07:00"
        trash.append({"config": copy.deepcopy(alarm), "time": hhmm(values[A_TIME]), "repeat": values[A_REPEAT]})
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


def _device_result(c: PersonController, key: str) -> str | None:
    """A ring device's last result: "ok", the error, or per phone "Alex Tablet: offline" for the
    phones of a device that stands for several (errors only, joined; "ok" when all rang)."""
    rows = [(k, r) for k, r in c.ring_results.items() if r.get("device", k) == key]
    if not rows:
        return None
    if len(rows) == 1 and rows[0][0] == key:
        return rows[0][1]["result"]
    errors = [f"{r['label']}: {r['result']}" for _k, r in rows if r["result"] != "ok"]
    return "; ".join(errors) if errors else "ok"


def _devices(c: PersonController) -> list[dict[str, Any]]:
    hass = c.hass
    sounds = c.hub.sounds
    devices = []
    for device in c.ring_devices:
        ref = device_ref(device)
        target = TARGETS.get(target_lookup.target_domain(device), "person")
        sound = c.map_value(S_RING_SOUND, ref, SOUND_RANDOM)
        result = _device_result(c, device.get("id") or ref)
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
                "result": result,
            }
        )
    return devices


def _ring(c: PersonController) -> dict[str, Any] | None:
    ring = c.ring
    if ring is None:
        return None
    return {
        "ring_id": ring.ring_id,
        "name": ring.name,
        "alarm": ring.alarm,
        "kind": ring.kind if ring.kind in (KIND_CLOCK, KIND_TEST) else KIND_TRIGGER,
        "detail": ring.detail,
        "started": _iso(ring.started),
        "deadline": _iso(ring.deadline),
        "snooze_on": ring.snooze_on,
        "snoozes": ring.snoozes,
        "snooze_limit": ring.snooze_limit,
        "snoozes_left": ring.snoozes_left,
        "snoozed_until": _iso(ring.snoozed_until),
        "snooze_minutes": ring.snooze_minutes,
        "devices": [r["label"] for r in c.ring_results.values() if r.get("rang")],
    }


def _device_labels(c: PersonController, alarm_id: str | None) -> list[str]:
    """The labels of the devices the alarm rings on (its own, else the person's enabled ones)."""
    by_id = {d[DEV_ID]: d for d in c.ring_devices}
    chosen = c.effective(c.alarm(alarm_id))["devices"]
    return [target_lookup.device_label(c.hass, by_id[d["device"]]) for d in chosen if d.get("device") in by_id]


def _next(c: PersonController) -> dict[str, Any] | None:
    planned = c.next_alarm()
    if planned is None:
        return None
    return {
        "time": _iso(planned.fire),
        "name": planned.name,
        "kind": planned.kind,
        "alarm_id": planned.alarm_id,
        "trigger": planned.trigger,
        "estimated": planned.estimated,
        "devices": _device_labels(c, planned.alarm_id),
    }


def build_person(c: PersonController, now: datetime) -> dict[str, Any]:
    """One person of the snapshot (Person)."""
    sound_on = c.setting(S_SOUND_ON)
    return {
        "id": c.subentry_id,
        "name": c.name,
        "person": c.person,
        "picture": _picture(c.hass, c.person),
        "state": c.alarm_state,
        "asleep": c.asleep,
        "asleep_assumed": c.asleep_assumed,
        "ring": _ring(c),
        "next": _next(c),
        "place": c.setting(S_PLACE),
        "defaults": _defaults(c),
        "asleep_config": _asleep(c),
        "condition_sets": _condition_sets(c),
        "default_conditions": list(c.default_condition_ids),
        "alarms": _alarms(c),
        "trash": _trash(c),
        "devices": _devices(c),
        "actions": _actions(c),
        "sound_on": dict(sound_on) if isinstance(sound_on, dict) else {},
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


FAILED_STATES = (
    ConfigEntryState.SETUP_ERROR,
    ConfigEntryState.SETUP_RETRY,
    ConfigEntryState.MIGRATION_ERROR,
    ConfigEntryState.FAILED_UNLOAD,
)


def failed_reason(hass: HomeAssistant) -> str | None:
    """Why the entry failed to load (its state's reason), or None while it loads, reloads or runs."""
    entries = hass.config_entries.async_entries(DOMAIN)
    if not entries or entries[0].state not in FAILED_STATES:
        return None
    entry = entries[0]
    return entry.reason or str(entry.state.value).replace("_", " ")


def build_snapshot(hass: HomeAssistant, hub: WakeupHub | None, user: User | None) -> dict[str, Any]:
    """The whole Snapshot for one user: only the people this user sees (RULES.md 18); ``hub``
    None (not loaded) sends no people."""
    loaded = hub is not None and hub.loaded
    now = dt_util.now()
    user_id = user.id if user else None
    shown = hub if loaded else None
    visible = visible_ids(hass, hub, user) if loaded and hub else set()
    return {
        "loaded": loaded,
        "failed": None if loaded else failed_reason(hass),
        "version": hass.data.get(DATA_VERSION, "0"),
        "admin": bool(user and user.is_admin),
        "me": {
            "person": me_of(hass, hub, user) if loaded else None,
            "setup": hub.store.setup_state(user_id) if loaded and hub else None,
            "see_everyone": sees_everyone(shown, user) if shown else bool(user and user.is_admin),
        },
        "hub": build_hub(hass, shown, user),
        "appearance": {
            "home": hub.store.appearance_home() if loaded and hub else dict(APPEARANCE_DEFAULT),
            "me": hub.store.appearance_user(user_id) if loaded and hub else None,
        },
        "people": [build_person(c, now) for sid, c in hub.controllers.items() if sid in visible] if loaded and hub else [],
    }


def watched_entities(hass: HomeAssistant, hub: WakeupHub | None) -> set[str]:
    """Entities whose state the snapshot shows: persons, the asleep entries' and condition sets'
    entities, trigger entities."""
    if hub is None:
        return set()
    watched: set[str] = set()
    for c in hub.controllers.values():
        watched.add(c.person)
        watched.update(c.asleep_entities)
        for extra in c.extra_sets.values():  # each alarm's own result
            for compiled in extra:
                watched.update(compiled.entities)
        watched.update(c.trigger_entities())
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
    """Choices for the device and light pickers (phones by device, media players' features)."""
    entities = er.async_get(hass)
    added = {c.person for c in hub.controllers.values()}

    def plain(domain: str) -> list[dict[str, str]]:
        return [{"entity": s.entity_id, "name": s.name or s.entity_id} for s in _states(hass, domain)]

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
    phone_ids = {p["device_id"] for p in phones}

    def own_phones(state: Any) -> list[str]:
        """The Companion phones of a person: the devices of their device trackers (the setup flow)."""
        found = []
        for tracker in state.attributes.get("device_trackers") or []:
            reg = entities.async_get(tracker)
            if reg and reg.device_id in phone_ids and reg.device_id not in found:
                found.append(reg.device_id)
        return found

    return {
        "people": [
            {
                "entity": s.entity_id,
                "name": s.name or s.entity_id,
                "picture": s.attributes.get("entity_picture"),
                "added": s.entity_id in added,
                "user_id": s.attributes.get("user_id"),
                "phones": own_phones(s),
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
        # v0.3: other entities are chosen with the view's searchable picker (RULES.md 12).
    }

