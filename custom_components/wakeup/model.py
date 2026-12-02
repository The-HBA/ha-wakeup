"""The v0.3 and v0.4 data shapes (ARCHITECTURE.md "Data shapes", "Defaults", "Triggers").

Pure: no Home Assistant imports, so the shapes are tested on their own. The ``validate_*``
functions check the shape only (HA's own trigger and condition validation runs later, in
triggers.py and conditions.py) and return a normalised deep copy; they raise ModelError.
``None`` in an alarm always means "the person's default" (Q3); ``effective`` fills it in.

The v0.4 shapes (places as objects, actions that only say what, alarm action entries with
offset, when and conditions, the condition library) sit beside the v0.3 ones until the engine
moves to them (P4.S3); a v0.4 function whose v0.3 name is taken ends in ``_v4``.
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
NAME_MAX = 40  # a place's or a condition set's name
PLACES_MAX = 20
CONDITION_SETS_MAX = 30
DEFAULT_SET_ID = "asleep"  # the set the migration makes from v0.3's person conditions
DEFAULT_SET_NAME = "Asleep"
TIMING_FIELDS = ("offset", "when", "conditions")  # v0.3 action fields that v0.4 moves to each alarm's entry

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


class Place(TypedDict):
    """A place made by the user (v0.4); triggers and the person's place hold its id."""

    id: str
    name: str


class ConditionSetEntry(TypedDict):
    """A named set of the person's condition library (v0.4)."""

    id: str
    name: str
    condition: Literal["and", "or"]
    conditions: list[dict[str, Any]]


class SetRef(TypedDict):
    """A reference to a library set; a change to the set changes every user of it."""

    set: str


# An alarm's or an action entry's conditions: None (alarm: the person's default set; entry:
# none), a library set by reference, or its own copy.
Conditions = ConditionSet | SetRef | None


class ActionV4(TypedDict):
    """One action of the person's library in v0.4: only what it does (kind fields as v0.3)."""

    id: str
    name: str
    kind: str
    entities: list[str]
    areas: list[str]
    brightness_pct: NotRequired[int | None]
    color_temp_kelvin: NotRequired[int | None]
    transition: NotRequired[float | None]
    fade: NotRequired[dict[str, Any] | None]
    hvac_mode: NotRequired[str]
    temperature: NotRequired[float | None]
    position: NotRequired[int]
    ramp_minutes: NotRequired[int]
    variables: NotRequired[dict[str, Any]]


class AlarmActionEntry(TypedDict):
    """An action chosen by an alarm in v0.4, with its time and gate (when None: by the offset)."""

    action: str
    offset: int
    when: Literal["asleep", "always"] | None
    conditions: Conditions


class AlarmV4(TypedDict):
    """One alarm in v0.4: v0.3's fields, with the three conditions forms and action entries."""

    id: str
    name: str
    when: dict[str, Any]
    repeat: str
    days: list[int]
    window: dict[str, str] | None
    conditions: Conditions
    devices: list[AlarmDevice] | None
    ring_minutes: int | str | None
    snooze: Snooze | None
    actions: list[AlarmActionEntry]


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


def _name(value: Any, where: str) -> str:
    """A place's or a condition set's name: trimmed, 1 to NAME_MAX characters."""
    name = _text(value, where).strip()
    if len(name) > NAME_MAX:
        raise _fail(where, f"must be at most {NAME_MAX} characters")
    return name


def label_key(label: Any) -> str:
    """How labels and names compare (v0.4): trimmed and ignoring case."""
    return str(label or "").strip().casefold()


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


# ----- places (v0.4: objects made by the user, RULES.md 16) -----


def validate_places(places: Any) -> list[dict[str, Any]]:
    """Check the hub's place list: ids, names (unique ignoring case) and the limit."""
    if not isinstance(places, list):
        raise _fail("places", "must be a list")
    if len(places) > PLACES_MAX:
        raise _fail("places", f"at most {PLACES_MAX}")
    checked = []
    for item in places:
        data = _mapping(item, "place")
        place_id = _item_id(data.get("id"), "place id")
        checked.append({"id": place_id, "name": _name(data.get("name"), f"place {place_id} name")})
    _unique([p["id"] for p in checked], "place ids")
    _unique([label_key(p["name"]) for p in checked], "place names")
    return checked


def place_name(places: list[dict[str, Any]], place_id: str | None) -> str | None:
    """The name of the place with this id, or None."""
    return next((p["name"] for p in places if p.get("id") == place_id), None) if place_id else None


def trigger_name_v4(trigger: dict[str, Any], places: list[dict[str, Any]]) -> str:
    """The shown name: the label, or "label - place name" when the trigger has a known place."""
    label = str(trigger.get("label") or "")
    name = place_name(places, trigger.get("place"))
    return f"{label} - {name}" if name else label


def validate_trigger_v4(trigger: Any, places: list[dict[str, Any]] | None = None) -> dict[str, Any]:
    """Check one trigger whose ``place`` is a place id (with the hub's places: a known one)."""
    checked = validate_trigger(trigger)
    place = checked["place"]
    if place is not None:
        where = f"trigger {checked['id']} place"
        _item_id(place, where)
        if places is not None and not any(p.get("id") == place for p in places):
            raise _fail(where, f"no place {place}")
    return checked


def validate_triggers_v4(triggers: Any, places: list[dict[str, Any]] | None = None) -> list[dict[str, Any]]:
    """Check the hub's trigger list: each trigger, unique IDs, one label per place (ignoring case)."""
    if not isinstance(triggers, list):
        raise _fail("triggers", "must be a list")
    checked = [validate_trigger_v4(t, places) for t in triggers]
    _unique([t["id"] for t in checked], "trigger ids")
    _unique([f"{label_key(t['label'])} @ {t['place'] or '-'}" for t in checked], "trigger names")
    return checked


def resolve_trigger_v4(
    triggers: list[dict[str, Any]],
    trigger_id: str | None,
    place: str | None,
    places: list[dict[str, Any]] | None = None,
) -> tuple[dict[str, Any] | None, str | None]:
    """The place rule (RULES.md 16): ``(the trigger the alarm uses, None)`` or ``(None, held reason)``.

    The chosen trigger C is used when it has no place, the person has no place (or one that
    ``places`` no longer has), or the person's place is C's. Else its counterpart: the trigger
    in the person's place with the same label (trimmed, ignoring case) and kind. With none the
    alarm is held: "No Fajr trigger in City B". A chosen trigger that is gone gives ``(None, None)``.
    """
    chosen = next((t for t in triggers if t.get("id") == trigger_id), None)
    if chosen is None:
        return None, None
    if places is not None and not any(p.get("id") == place for p in places):
        place = None
    if not chosen.get("place") or not place or place == chosen["place"]:
        return chosen, None
    key = label_key(chosen.get("label"))
    for other in triggers:
        if other.get("place") == place and other.get("kind") == chosen.get("kind") and label_key(other.get("label")) == key:
            return other, None
    shown = place_name(places or [], place) or place
    return None, f"No {str(chosen.get('label') or '').strip()} trigger in {shown}"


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


def empty_set() -> dict[str, Any]:
    """The empty set: no conditions, which means asleep (as v0.2 with no sensors)."""
    return {"condition": "and", "conditions": []}


def validate_condition_sets(sets: Any, default_set: Any) -> tuple[list[dict[str, Any]], str]:
    """Check a person's condition library (v0.4) and its default set; returns copies.

    Ids and names (ignoring case) are unique, at most CONDITION_SETS_MAX sets, and the
    default set is one of them (so it can never be deleted).
    """
    if not isinstance(sets, list):
        raise _fail("condition_sets", "must be a list")
    if len(sets) > CONDITION_SETS_MAX:
        raise _fail("condition_sets", f"at most {CONDITION_SETS_MAX}")
    checked = []
    for item in sets:
        data = _mapping(item, "condition set")
        set_id = _item_id(data.get("id"), "condition set id")
        where = f"condition set {set_id}"
        body = validate_condition_set(data, where)
        checked.append({"id": set_id, "name": _name(data.get("name"), f"{where} name"), **body})
    _unique([s["id"] for s in checked], "condition set ids")
    _unique([label_key(s["name"]) for s in checked], "condition set names")
    if not any(s["id"] == default_set for s in checked):
        raise _fail("default_set", f"no condition set {default_set!r}")
    return checked, default_set


def validate_conditions(value: Any, where: str, sets: list[dict[str, Any]] | None = None) -> dict[str, Any] | None:
    """Check one of the three conditions forms (v0.4): None, ``{set: id}`` or a ConditionSet.

    With the person's ``sets``, a reference must name one of them.
    """
    if value is None:
        return None
    data = _mapping(value, f"{where} conditions")
    if "set" in data:
        if set(data) != {"set"}:
            raise _fail(f"{where} conditions", "a set reference has only the key set")
        set_id = _item_id(data["set"], f"{where} conditions set")
        if sets is not None and not any(s.get("id") == set_id for s in sets):
            raise _fail(f"{where} conditions", f"no condition set {set_id}")
        return {"set": set_id}
    return validate_condition_set(data, f"{where} conditions")


def default_conditions(person: dict[str, Any]) -> dict[str, Any]:
    """The person's default set as a ConditionSet (the empty set when it is missing)."""
    return _library_set(person, person.get("default_set")) or empty_set()


def _library_set(person: dict[str, Any], set_id: Any) -> dict[str, Any] | None:
    for item in person.get("condition_sets") or []:
        if item.get("id") == set_id:
            return {"condition": item.get("condition", "and"), "conditions": copy.deepcopy(item.get("conditions") or [])}
    return None


def resolve_conditions(item: dict[str, Any], person: dict[str, Any]) -> dict[str, Any] | None:
    """The ConditionSet an alarm or an alarm action entry (it has ``action``) uses now (v0.4).

    ``person``: {condition_sets, default_set}. ``None``: an alarm uses the person's default
    set, an entry has no extra conditions (returns None). ``{set: id}``: that library set as
    it is now. A ConditionSet: a copy of it. A set reference that is gone (deleting a set
    leaves inline copies, so only a broken store has it) falls back to the safe side: the
    default set for an alarm (it can ring, RULES.md 8), none for an entry.
    """
    is_entry = "action" in item
    value = item.get("conditions")
    if isinstance(value, dict) and "set" in value:
        found = _library_set(person, value["set"])
        if found is not None:
            return found
        value = None
    if value is None:
        return None if is_entry else default_conditions(person)
    return copy.deepcopy(value)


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


def _action_body(data: dict[str, Any]) -> dict[str, Any]:
    """What an action does: id, name, kind, targets and the kind's fields (v0.3 and v0.4)."""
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
    checked: dict[str, Any] = {
        "id": action_id,
        "name": _text(data.get("name"), f"{where} name"),
        "kind": kind,
        "entities": entities,
        "areas": areas,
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


def _check_when(when: Any, where: str) -> str | None:
    if when not in (None, ACTION_ASLEEP, ACTION_ALWAYS):
        raise _fail(where, f"when must be asleep or always, not {when!r}")
    return when


def validate_action(action: Any) -> dict[str, Any]:
    """Check one v0.3 action's shape (with its offset, when and conditions) and fill its kind's defaults."""
    data = _mapping(action, "action")
    checked = _action_body(data)
    where = f"action {checked['id']}"
    checked["offset"] = _offset(data.get("offset", 0), f"{where} offset")
    checked["when"] = _check_when(data.get("when"), where)
    checked["conditions"] = _optional_set(data.get("conditions"), f"{where} conditions")
    return checked


def validate_action_v4(action: Any) -> dict[str, Any]:
    """Check one v0.4 action: only what it does; its time and gate belong to each alarm's entry."""
    data = _mapping(action, "action")
    checked = _action_body(data)
    moved = [field for field in TIMING_FIELDS if field in data]
    if moved:
        raise _fail(f"action {checked['id']}", f"{', '.join(moved)} belong to each alarm's action entry")
    return checked


def validate_actions(actions: Any) -> list[dict[str, Any]]:
    """Check a person's action library: each action and unique IDs."""
    if not isinstance(actions, list):
        raise _fail("actions", "must be a list")
    checked = [validate_action(a) for a in actions]
    _unique([a["id"] for a in checked], "action ids")
    return checked


def validate_actions_v4(actions: Any) -> list[dict[str, Any]]:
    """Check a person's v0.4 action library: each action and unique IDs."""
    if not isinstance(actions, list):
        raise _fail("actions", "must be a list")
    checked = [validate_action_v4(a) for a in actions]
    _unique([a["id"] for a in checked], "action ids")
    return checked


def validate_action_entry(
    entry: Any,
    where: str,
    actions: list[dict[str, Any]] | None = None,
    sets: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    """Check one alarm action entry (v0.4): the action, its offset (default 0), when and conditions."""
    data = _mapping(entry, f"{where} action")
    action_id = _item_id(data.get("action"), f"{where} action")
    if actions is not None and not any(a.get("id") == action_id for a in actions):
        raise _fail(where, f"no action {action_id}")
    inner = f"{where} action {action_id}"
    return {
        "action": action_id,
        "offset": _offset(data.get("offset", 0), f"{inner} offset"),
        "when": _check_when(data.get("when"), inner),
        "conditions": validate_conditions(data.get("conditions"), inner, sets),
    }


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


def _alarm_body(alarm: Any, triggers: list[dict[str, Any]] | None) -> tuple[dict[str, Any], dict[str, Any], str]:
    """Check what v0.3 and v0.4 alarms share; returns (checked fields, the raw alarm, where)."""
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
    checked = {
        "id": alarm_id,
        "name": name,
        "when": when,
        "repeat": repeat,
        "days": days,
        "window": window,
        "devices": devices,
        "ring_minutes": ring_minutes,
        "snooze": snooze,
    }
    return checked, data, where


def validate_alarm(
    alarm: Any,
    triggers: list[dict[str, Any]] | None = None,
    actions: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    """Check one v0.3 alarm; with the hub's triggers and the person's actions, its references too."""
    checked, data, where = _alarm_body(alarm, triggers)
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
    checked["conditions"] = _optional_set(data.get("conditions"), f"{where} conditions")
    checked["actions"] = checked_actions
    return checked


def validate_alarm_v4(
    alarm: Any,
    triggers: list[dict[str, Any]] | None = None,
    actions: list[dict[str, Any]] | None = None,
    sets: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    """Check one v0.4 alarm: its conditions form and action entries; with the hub's triggers,
    the person's actions and condition sets, its references too."""
    checked, data, where = _alarm_body(alarm, triggers)
    chosen = data.get("actions") or []
    if not isinstance(chosen, list):
        raise _fail(where, "actions must be a list")
    entries = [validate_action_entry(item, where, actions, sets) for item in chosen]
    _unique([e["action"] for e in entries], f"{where} actions")
    checked["conditions"] = validate_conditions(data.get("conditions"), where, sets)
    checked["actions"] = entries
    return checked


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


def effective_actions(alarm: dict[str, Any], person: dict[str, Any]) -> list[dict[str, Any]]:
    """An alarm's v0.4 action entries as they run: ``[{action, offset, when, conditions}]``.

    ``person``: {actions (the library), condition_sets, default_set}. Entries whose action the
    library no longer has are left out; ``when`` is the entry's, else asleep up to the alarm and
    always after it; ``conditions`` is the resolved ConditionSet, or None for none.
    """
    library = {a["id"] for a in person.get("actions") or []}
    runs = []
    for entry in alarm.get("actions") or []:
        if entry.get("action") not in library:
            continue
        offset = int(entry.get("offset") or 0)
        runs.append(
            {
                "action": entry["action"],
                "offset": offset,
                "when": action_when(entry, offset),
                "conditions": resolve_conditions(entry, person),
            }
        )
    return runs


def effective_v4(alarm: dict[str, Any], person: dict[str, Any]) -> dict[str, Any]:
    """``effective`` for a v0.4 alarm: the conditions form resolved and the action entries as they run.

    ``person``: as ``effective``, with ``condition_sets`` and ``default_set`` instead of ``conditions``.
    """
    result = effective({**alarm, "actions": []}, {**person, "conditions": None})
    result["conditions"] = resolve_conditions(alarm, person)
    result["actions"] = effective_actions(alarm, person)
    return result
