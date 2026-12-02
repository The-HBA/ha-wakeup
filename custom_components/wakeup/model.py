"""The v0.3 data shapes (ARCHITECTURE.md "Data shapes", "Defaults", "Places").

Pure: no Home Assistant imports, so the shapes are tested on their own. The ``validate_*``
functions check the shape only (HA's own trigger and condition validation runs later, in
triggers.py and conditions.py) and return a normalised deep copy; they raise ModelError.
``None`` in an alarm always means "the person's default" (Q3); ``effective`` fills it in.
"""

from __future__ import annotations

import copy
import re
import secrets
from typing import Any, Literal, NotRequired, TypedDict

from . import engine

# ----- limits and choices -----

OFFSET_LIMIT = 720  # minutes before or after a trigger or an alarm
RING_MINUTES = tuple(range(5, 61, 5))
INDEFINITE = engine.INDEFINITE
RANDOM = engine.RANDOM
SNOOZE_MINUTES_RANGE = (1, 30)
SNOOZE_COUNT_RANGE = (0, 10)
FADE_MINUTES_MAX = 240
RAMP_MINUTES_MAX = 240
REPEATS = (*engine.REPEAT_DAYS, "custom")

KIND_ENTITY_TIME = "entity_time"
KIND_EVENT = "event"
TRIGGER_KINDS = (KIND_ENTITY_TIME, KIND_EVENT)
# Event trigger platforms the view offers; others are refused in v0.3.
EVENT_PLATFORMS = ("state", "numeric_state")

WHEN_CLOCK = "clock"
WHEN_TRIGGER = "trigger"

ACTION_ASLEEP = "asleep"
ACTION_ALWAYS = "always"
ACTION_KINDS = ("light", "on", "off", "climate", "cover", "press", "script", "scene")
# Entity domains each action kind accepts (None: any entity with turn_on and turn_off).
ACTION_DOMAINS: dict[str, tuple[str, ...] | None] = {
    "light": ("light",),
    "on": None,
    "off": None,
    "climate": ("climate",),
    "cover": ("cover",),
    "press": ("button", "input_button"),
    "script": ("script",),
    "scene": ("scene",),
}
# The sunrise fade (#26): warm and dim to cool and bright.
FADE_DEFAULTS: dict[str, int] = {"start_pct": 1, "end_pct": 100, "start_kelvin": 2200, "end_kelvin": 5000}
FADE_DEFAULT_MINUTES = 15

# Fields of an alarm that use the person's default when None, in the order the view lists them.
DEFAULT_FIELDS = ("ring_minutes", "snooze", "conditions", "devices")

# Store values per person (entity-backed, RULES.md 5, Q4) and per alarm.
PERSON_DEFAULTS: dict[str, Any] = {
    "place": None,
    "ring_duration": "30",
    "snooze_on": True,
    "snooze_minutes": 5,
    "snooze_limit": 3,
    "ring_when_unknown": True,
    "alarms_on": True,
}
ALARM_STORE_DEFAULTS: dict[str, Any] = {
    "enabled": False,
    "time": "07:00:00",
    "repeat": "every_day",
    "sound": RANDOM,
    "trigger": None,
    "offset": 0,
}

_ENTITY_ID = re.compile(r"^[a-z0-9_]+\.[a-z0-9_]+$")
_ITEM_ID = re.compile(r"^[a-z0-9_]{1,32}$")
_HHMM = re.compile(r"^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$")


# ----- shapes -----


class EntityTimeTrigger(TypedDict):
    """A time read from an entity's state or attribute."""

    id: str
    label: str
    place: str | None
    kind: Literal["entity_time"]
    entity: str
    attribute: str | None


class EventTrigger(TypedDict):
    """A Home Assistant trigger (state or numeric_state) whose firing starts the alarm."""

    id: str
    label: str
    place: str | None
    kind: Literal["event"]
    trigger: dict[str, Any]


Trigger = EntityTimeTrigger | EventTrigger


class ConditionSet(TypedDict):
    """Home Assistant condition configs combined with and or or."""

    condition: Literal["and", "or"]
    conditions: list[dict[str, Any]]


class Action(TypedDict):
    """One action of the person's library; kind fields as ARCHITECTURE.md "Actions"."""

    id: str
    name: str
    kind: str
    entities: list[str]
    areas: list[str]
    offset: int
    when: Literal["asleep", "always"] | None
    conditions: ConditionSet | None
    brightness_pct: NotRequired[int | None]
    color_temp_kelvin: NotRequired[int | None]
    transition: NotRequired[float | None]
    fade: NotRequired[dict[str, Any] | None]
    hvac_mode: NotRequired[str]
    temperature: NotRequired[float | None]
    position: NotRequired[int]
    ramp_minutes: NotRequired[int]
    variables: NotRequired[dict[str, Any]]


class AlarmDevice(TypedDict):
    """A ring device chosen by an alarm, with its own sound and volume (None: the device's)."""

    device: str
    sound: str | None
    volume: float | None


class Snooze(TypedDict):
    """Snooze of one alarm."""

    enabled: bool
    minutes: int
    count: int


class AlarmAction(TypedDict):
    """An action chosen by an alarm; offset None: the action's own."""

    action: str
    offset: int | None


class Alarm(TypedDict):
    """One alarm in the person subentry (its sound, enabled, time, trigger and offset are store values)."""

    id: str
    name: str
    when: dict[str, Any]
    repeat: str
    days: list[int]
    window: dict[str, str] | None
    conditions: ConditionSet | None
    devices: list[AlarmDevice] | None
    ring_minutes: int | str | None
    snooze: Snooze | None
    actions: list[AlarmAction]


class ModelError(ValueError):
    """A shape that cannot be stored; the message names the field."""


# ----- small checks -----


def new_id() -> str:
    """A random 8-character hex ID."""
    return secrets.token_hex(4)


def _fail(where: str, message: str) -> ModelError:
    return ModelError(f"{where}: {message}")


def _mapping(value: Any, where: str) -> dict[str, Any]:
    if not isinstance(value, dict):
        raise _fail(where, "must be an object")
    return value


def _item_id(value: Any, where: str) -> str:
    if not isinstance(value, str) or not _ITEM_ID.match(value):
        raise _fail(where, f"bad id {value!r}")
    return value


def _text(value: Any, where: str, *, empty: bool = False) -> str:
    if not isinstance(value, str) or (not empty and not value.strip()):
        raise _fail(where, "must be a non-empty text" if not empty else "must be a text")
    return value


def _entity(value: Any, where: str, domains: tuple[str, ...] | None = None) -> str:
    if not isinstance(value, str) or not _ENTITY_ID.match(value):
        raise _fail(where, f"bad entity ID {value!r}")
    if domains is not None and value.split(".", 1)[0] not in domains:
        raise _fail(where, f"{value} is not one of {', '.join(domains)}")
    return value


def _int(value: Any, where: str, low: int, high: int) -> int:
    if isinstance(value, bool) or not isinstance(value, int) or not low <= value <= high:
        raise _fail(where, f"must be a whole number from {low} to {high}")
    return value


def _number(value: Any, where: str, low: float, high: float) -> float:
    if isinstance(value, bool) or not isinstance(value, (int, float)) or not low <= value <= high:
        raise _fail(where, f"must be a number from {low} to {high}")
    return value


def _hhmm(value: Any, where: str) -> str:
    if not isinstance(value, str) or not _HHMM.match(value):
        raise _fail(where, f"bad time {value!r} (HH:MM)")
    return value[:5]


def _offset(value: Any, where: str) -> int:
    return _int(value, where, -OFFSET_LIMIT, OFFSET_LIMIT)


def _unique(ids: list[str], where: str) -> None:
    seen: set[str] = set()
    for item in ids:
        if item in seen:
            raise _fail(where, f"{item} is there twice")
        seen.add(item)


# ----- triggers and places -----


def trigger_name(trigger: dict[str, Any]) -> str:
    """The shown name: the label, or "label - place" when a place is set."""
    label = str(trigger.get("label") or "")
    return f"{label} - {trigger['place']}" if trigger.get("place") else label


def places(triggers: list[dict[str, Any]]) -> list[str]:
    """The distinct places of all triggers, sorted."""
    return sorted({t["place"] for t in triggers if t.get("place")})


def resolve_trigger(triggers: list[dict[str, Any]], trigger_id: str | None, place: str | None) -> dict[str, Any] | None:
    """The place rule: the trigger an alarm uses while the person is in ``place``.

    A chosen trigger with a place, while the person's place is a different one, gives way
    to the trigger with the same label (and kind) in the person's place, if one exists.
    """
    chosen = next((t for t in triggers if t.get("id") == trigger_id), None)
    if chosen is None:
        return None
    if chosen.get("place") and place and place != chosen["place"]:
        for other in triggers:
            if other.get("place") == place and other.get("label") == chosen.get("label") and other.get("kind") == chosen.get("kind"):
                return other
    return chosen


def validate_trigger(trigger: Any) -> dict[str, Any]:
    """Check one trigger's shape (HA validates an event trigger's config later)."""
    data = _mapping(trigger, "trigger")
    trigger_id = _item_id(data.get("id"), "trigger id")
    where = f"trigger {trigger_id}"
    label = _text(data.get("label"), f"{where} label")
    place = data.get("place")
    if place is not None:
        place = _text(place, f"{where} place")
    kind = data.get("kind")
    if kind == KIND_ENTITY_TIME:
        attribute = data.get("attribute")
        if attribute is not None:
            attribute = _text(attribute, f"{where} attribute")
        return {
            "id": trigger_id,
            "label": label,
            "place": place,
            "kind": kind,
            "entity": _entity(data.get("entity"), f"{where} entity"),
            "attribute": attribute,
        }
    if kind == KIND_EVENT:
        config = _mapping(data.get("trigger"), f"{where} trigger")
        platform = config.get("platform", config.get("trigger"))
        if platform not in EVENT_PLATFORMS:
            raise _fail(where, f"only {' and '.join(EVENT_PLATFORMS)} triggers are offered, not {platform!r}")
        entity_ids = config.get("entity_id")
        if isinstance(entity_ids, str):
            entity_ids = [entity_ids]
        if not isinstance(entity_ids, list) or not entity_ids:
            raise _fail(where, "the trigger needs an entity_id")
        for entity_id in entity_ids:
            _entity(entity_id, f"{where} entity_id")
        return {"id": trigger_id, "label": label, "place": place, "kind": kind, "trigger": copy.deepcopy(config)}
    raise _fail(where, f"unknown kind {kind!r}")


def validate_triggers(triggers: Any) -> list[dict[str, Any]]:
    """Check the hub's trigger list: each trigger, unique IDs and unique shown names."""
    if not isinstance(triggers, list):
        raise _fail("triggers", "must be a list")
    checked = [validate_trigger(t) for t in triggers]
    _unique([t["id"] for t in checked], "trigger ids")
    _unique([trigger_name(t) for t in checked], "trigger names")
    return checked


# ----- conditions -----


def validate_condition_set(conditions: Any, where: str = "conditions") -> dict[str, Any]:
    """Check a ConditionSet's shape; each item is a Home Assistant condition config."""
    data = _mapping(conditions, where)
    if data.get("condition") not in ("and", "or"):
        raise _fail(where, "condition must be and or or")
    items = data.get("conditions")
    if not isinstance(items, list):
        raise _fail(where, "conditions must be a list")
    for item in items:
        if not isinstance(item, dict) or not isinstance(item.get("condition"), str):
            raise _fail(where, f"bad item {item!r}")
    return {"condition": data["condition"], "conditions": copy.deepcopy(items)}


def _optional_set(value: Any, where: str) -> dict[str, Any] | None:
    return None if value is None else validate_condition_set(value, where)


# ----- actions -----


def action_when(action: dict[str, Any], offset: int) -> str:
    """When an action may run: its own ``when``, else asleep up to the alarm, always after it."""
    when = action.get("when")
    if when in (ACTION_ASLEEP, ACTION_ALWAYS):
        return when
    return ACTION_ASLEEP if offset <= 0 else ACTION_ALWAYS


def fade_minutes(fade: dict[str, Any], offset: int) -> int:
    """A light fade's minutes: its own, else the time before the alarm, else 15."""
    minutes = fade.get("minutes")
    if minutes is not None:
        return int(minutes)
    return -offset if offset < 0 else FADE_DEFAULT_MINUTES


def _fade(value: Any, where: str) -> dict[str, Any]:
    data = _mapping(value, where)
    minutes = data.get("minutes")
    fade = {"minutes": None if minutes is None else _int(minutes, f"{where} minutes", 0, FADE_MINUTES_MAX)}
    for key, default in FADE_DEFAULTS.items():
        raw = data.get(key, default)
        if key.endswith("_pct"):
            fade[key] = _int(raw, f"{where} {key}", 1, 100)
        else:
            fade[key] = _int(raw, f"{where} {key}", 1000, 10000)
    return fade


def validate_action(action: Any) -> dict[str, Any]:
    """Check one action's shape and fill its kind's defaults."""
    data = _mapping(action, "action")
    action_id = _item_id(data.get("id"), "action id")
    where = f"action {action_id}"
    kind = data.get("kind")
    if kind not in ACTION_KINDS:
        raise _fail(where, f"unknown kind {kind!r}")
    entities = data.get("entities") or []
    areas = data.get("areas") or []
    if not isinstance(entities, list) or not isinstance(areas, list):
        raise _fail(where, "entities and areas must be lists")
    domains = ACTION_DOMAINS[kind]
    entities = [_entity(e, f"{where} entities", domains) for e in entities]
    areas = [_text(a, f"{where} areas") for a in areas]
    if kind != "light" and areas:
        raise _fail(where, "only light actions take areas")
    if not entities and not areas:
        raise _fail(where, "choose at least one entity")
    when = data.get("when")
    if when not in (None, ACTION_ASLEEP, ACTION_ALWAYS):
        raise _fail(where, f"when must be asleep or always, not {when!r}")
    checked: dict[str, Any] = {
        "id": action_id,
        "name": _text(data.get("name"), f"{where} name"),
        "kind": kind,
        "entities": entities,
        "areas": areas,
        "offset": _offset(data.get("offset", 0), f"{where} offset"),
        "when": when,
        "conditions": _optional_set(data.get("conditions"), f"{where} conditions"),
    }
    if kind == "light":
        for key, low, high in (("brightness_pct", 0, 100), ("color_temp_kelvin", 1000, 10000)):
            if key in data:
                checked[key] = None if data[key] is None else _int(data[key], f"{where} {key}", low, high)
        if "transition" in data:
            checked["transition"] = None if data["transition"] is None else _number(data["transition"], f"{where} transition", 0, 3600)
        if "fade" in data:
            checked["fade"] = None if data["fade"] is None else _fade(data["fade"], f"{where} fade")
    elif kind == "climate":
        checked["hvac_mode"] = _text(data.get("hvac_mode"), f"{where} hvac_mode")
        temperature = data.get("temperature")
        checked["temperature"] = None if temperature is None else _number(temperature, f"{where} temperature", -50, 100)
    elif kind == "cover":
        checked["position"] = _int(data.get("position", 100), f"{where} position", 0, 100)
        checked["ramp_minutes"] = _int(data.get("ramp_minutes", 0), f"{where} ramp_minutes", 0, RAMP_MINUTES_MAX)
    elif kind == "script" and "variables" in data:
        checked["variables"] = copy.deepcopy(_mapping(data["variables"], f"{where} variables"))
    return checked


def validate_actions(actions: Any) -> list[dict[str, Any]]:
    """Check a person's action library: each action and unique IDs."""
    if not isinstance(actions, list):
        raise _fail("actions", "must be a list")
    checked = [validate_action(a) for a in actions]
    _unique([a["id"] for a in checked], "action ids")
    return checked


# ----- alarms -----


def new_alarm(name: str, when: dict[str, Any], alarm_id: str | None = None) -> dict[str, Any]:
    """A new alarm: every setting the person's default, no actions (Defaults, Q3)."""
    return {
        "id": alarm_id or new_id(),
        "name": name,
        "when": copy.deepcopy(when),
        "repeat": "every_day",
        "days": [],
        "window": None,
        "conditions": None,
        "devices": None,
        "ring_minutes": None,
        "snooze": None,
        "actions": [],
    }


def _when(value: Any, where: str, triggers: list[dict[str, Any]] | None) -> tuple[dict[str, Any], dict[str, Any] | None]:
    data = _mapping(value, f"{where} when")
    if data.get("kind") == WHEN_CLOCK:
        return {"kind": WHEN_CLOCK, "time": _hhmm(data.get("time"), f"{where} time")}, None
    if data.get("kind") == WHEN_TRIGGER:
        trigger_id = _item_id(data.get("trigger"), f"{where} trigger")
        offset = _offset(data.get("offset", 0), f"{where} offset")
        trigger = None
        if triggers is not None:
            trigger = next((t for t in triggers if t.get("id") == trigger_id), None)
            if trigger is None:
                raise _fail(where, f"no trigger {trigger_id}")
            if trigger.get("kind") == KIND_EVENT and offset < 0:
                raise _fail(where, "an event trigger cannot ring before it fires")
        return {"kind": WHEN_TRIGGER, "trigger": trigger_id, "offset": offset}, trigger
    raise _fail(where, f"unknown when {data.get('kind')!r}")


def validate_alarm(
    alarm: Any,
    triggers: list[dict[str, Any]] | None = None,
    actions: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    """Check one alarm; with the hub's triggers and the person's actions, its references too."""
    data = _mapping(alarm, "alarm")
    alarm_id = _item_id(data.get("id"), "alarm id")
    where = f"alarm {alarm_id}"
    if "name" not in data:
        raise _fail(where, "name is missing")
    name = _text(data["name"], f"{where} name", empty=True)
    when, trigger = _when(data.get("when"), where, triggers)
    if when["kind"] == WHEN_TRIGGER and not name.strip():
        # A clock alarm may have no name (the view names it by its time, as v0.2).
        raise _fail(where, "an alarm on a trigger needs a name")
    repeat = data.get("repeat", "every_day")
    if repeat not in REPEATS:
        raise _fail(where, f"unknown repeat {repeat!r}")
    days = data.get("days") or []
    if not isinstance(days, list):
        raise _fail(where, "days must be a list")
    days = sorted({_int(d, f"{where} days", 0, 6) for d in days})
    window = data.get("window")
    if window is not None:
        window_data = _mapping(window, f"{where} window")
        window = {"after": _hhmm(window_data.get("after"), f"{where} window"), "before": _hhmm(window_data.get("before"), f"{where} window")}
        if when["kind"] == WHEN_CLOCK or (trigger is not None and trigger.get("kind") != KIND_EVENT):
            raise _fail(where, "a time window belongs to an alarm on an event trigger")
    devices = data.get("devices")
    if devices is not None:
        if not isinstance(devices, list):
            raise _fail(where, "devices must be a list")
        checked_devices = []
        for item in devices:
            device = _mapping(item, f"{where} device")
            sound = device.get("sound")
            volume = device.get("volume")
            checked_devices.append(
                {
                    "device": _text(device.get("device"), f"{where} device"),
                    "sound": None if sound is None else _text(sound, f"{where} device sound"),
                    "volume": None if volume is None else _number(volume, f"{where} device volume", 0, 1),
                }
            )
        _unique([d["device"] for d in checked_devices], f"{where} devices")
        devices = checked_devices
    ring_minutes = data.get("ring_minutes")
    if ring_minutes is not None and ring_minutes != INDEFINITE and (isinstance(ring_minutes, bool) or ring_minutes not in RING_MINUTES):
        raise _fail(where, "ring_minutes must be 5 to 60 in steps of 5, or indefinite")
    snooze = data.get("snooze")
    if snooze is not None:
        snooze_data = _mapping(snooze, f"{where} snooze")
        if not isinstance(snooze_data.get("enabled"), bool):
            raise _fail(where, "snooze enabled must be true or false")
        snooze = {
            "enabled": snooze_data["enabled"],
            "minutes": _int(snooze_data.get("minutes"), f"{where} snooze minutes", *SNOOZE_MINUTES_RANGE),
            "count": _int(snooze_data.get("count"), f"{where} snooze count", *SNOOZE_COUNT_RANGE),
        }
    chosen = data.get("actions") or []
    if not isinstance(chosen, list):
        raise _fail(where, "actions must be a list")
    checked_actions = []
    for item in chosen:
        entry = _mapping(item, f"{where} action")
        action_id = _item_id(entry.get("action"), f"{where} action")
        if actions is not None and not any(a.get("id") == action_id for a in actions):
            raise _fail(where, f"no action {action_id}")
        offset = entry.get("offset")
        checked_actions.append({"action": action_id, "offset": None if offset is None else _offset(offset, f"{where} action offset")})
    _unique([a["action"] for a in checked_actions], f"{where} actions")
    return {
        "id": alarm_id,
        "name": name,
        "when": when,
        "repeat": repeat,
        "days": days,
        "window": window,
        "conditions": _optional_set(data.get("conditions"), f"{where} conditions"),
        "devices": devices,
        "ring_minutes": ring_minutes,
        "snooze": snooze,
        "actions": checked_actions,
    }


# ----- effective settings -----


def person_ring_minutes(value: Any) -> int | str:
    """The person's ring duration store value as minutes or "indefinite" (30 when unreadable)."""
    if str(value) == INDEFINITE:
        return INDEFINITE
    minutes = engine.duration_minutes(value)
    return minutes if minutes in RING_MINUTES else 30


def effective(alarm: dict[str, Any], person: dict[str, Any]) -> dict[str, Any]:
    """An alarm's settings with the person's defaults filled in where it says None.

    ``person``: {ring_duration, snooze_on, snooze_minutes, snooze_limit (store values),
    conditions (the default set), devices (enabled ring device IDs), actions (the library)}.
    Actions the library no longer has are left out; each chosen action gets its offset (the
    alarm's override, else its own) and its ``when`` for that offset.
    """
    defaults = [field for field in DEFAULT_FIELDS if alarm.get(field) is None]
    snooze = alarm.get("snooze")
    if snooze is None:
        snooze = {
            "enabled": bool(person.get("snooze_on", True)),
            "minutes": int(person.get("snooze_minutes") or 0),
            "count": int(person.get("snooze_limit") or 0),
        }
    conditions = alarm.get("conditions")
    if conditions is None:
        conditions = person.get("conditions") or {"condition": "and", "conditions": []}
    devices = alarm.get("devices")
    if devices is None:
        devices = [{"device": d, "sound": None, "volume": None} for d in person.get("devices") or []]
    library = {a["id"]: a for a in person.get("actions") or []}
    actions = []
    for chosen in alarm.get("actions") or []:
        action = library.get(chosen["action"])
        if action is None:
            continue
        offset = chosen["offset"] if chosen.get("offset") is not None else int(action.get("offset") or 0)
        actions.append({"action": action["id"], "offset": offset, "when": action_when(action, offset)})
    ring_minutes = alarm.get("ring_minutes")
    return {
        "ring_minutes": person_ring_minutes(person.get("ring_duration")) if ring_minutes is None else ring_minutes,
        "snooze": copy.deepcopy(snooze),
        "conditions": copy.deepcopy(conditions),
        "devices": copy.deepcopy(devices),
        "actions": actions,
        "defaults": defaults,
    }
