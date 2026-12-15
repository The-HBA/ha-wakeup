"""The data shapes (ARCHITECTURE.md "Data shapes", "Defaults", "Triggers"), version 5 (v0.5).

Pure: no Home Assistant imports, so the shapes are tested on their own. The ``validate_*``
functions check the shape only (HA's own trigger and condition validation runs later, in
triggers.py and conditions.py) and return a normalised deep copy; they raise ModelError.
``None`` in an alarm always means "the person's default" (Q3); ``effective`` fills it in.

v0.4 (P4.S2, P4.S3): places are objects, actions only say what, each alarm's action entries hold
their offset, when and conditions, and each person has a condition library. The v0.3 functions
are gone; migrate.py keeps what it needs to read version 3 data.

v0.5 (P5.S5): "Asleep" is its own thing per person, Everywhere and per place (``asleep``); the
condition library has default conditions (``default_conditions``) instead of a default set; an
alarm rings when (asleep, or ``ring_asleep`` off) and its extra conditions hold; an action may be
for some places only (``places``).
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
# Notify again (v0.6.1): a phone's next notification when the sound ends, or every N seconds.
NOTIFY_SOUND = "sound"
NOTIFY_SECONDS = (15, 300)
NOTIFY_OPTIONS = [NOTIFY_SOUND, "15", "20", "30", "45", "60", "90", "120", "180", "240", "300"]
NAME_MAX = 40  # a place's or a condition set's name
PLACES_MAX = 20
CONDITION_SETS_MAX = 30
DEFAULT_SET_ID = "asleep"  # the set the 3 to 4 migration makes from v0.3's person conditions
DEFAULT_SET_NAME = "Asleep"
NO_CONDITIONS = {"none": True}  # an alarm's conditions: no extra conditions, not even the defaults (v0.5)
TIMING_FIELDS = ("offset", "when", "conditions")  # v0.3 action fields that v0.4 moves to each alarm's entry

KIND_ENTITY_TIME = "entity_time"
KIND_EVENT = "event"
TRIGGER_KINDS = (KIND_ENTITY_TIME, KIND_EVENT)
# Event trigger platforms the view offers; others are refused.
EVENT_PLATFORMS = ("state", "numeric_state", "timer.finished", "timer_list.timer_finished")
# Timer triggers (v0.6, #62): new-style, a target of entities of one domain, no options;
# every finish rings (no once-per-day rule). Timer lists need HA 2026.12 or newer.
TIMER_PLATFORMS = {"timer.finished": "timer", "timer_list.timer_finished": "timer_list"}
PLATFORM_TIMER_LIST = "timer_list.timer_finished"

WHEN_CLOCK = "clock"
WHEN_TRIGGER = "trigger"
WHEN_COUNTDOWN = "countdown"  # v0.6 (#62): switching it on starts it, it rings once after its minutes
COUNTDOWN_MINUTES = (1, 720)
EXTEND_MINUTES = (1, 120)  # countdown/extend ("+ 5 min")

ACTION_ASLEEP = "asleep"
ACTION_ALWAYS = "always"
ACTION_SERVICE = "service"  # "Any action": one Home Assistant action call (P4.S8)
ACTION_KINDS = ("light", "on", "off", "climate", "cover", "press", "script", "scene", ACTION_SERVICE)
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
    ACTION_SERVICE: None,  # its targets are in its call
}
# An "Any action" call: HA's own action shape, one call, no templates.
CALL_KEYS = ("action", "target", "data")
TARGET_KEYS = ("entity_id", "device_id", "area_id", "floor_id", "label_id")
_SERVICE_NAME = re.compile(r"^[a-z0-9_]+\.[a-z0-9_]+$")
# The sunrise fade (#26): warm and dim to cool and bright.
FADE_DEFAULTS: dict[str, int] = {"start_pct": 1, "end_pct": 100, "start_kelvin": 2200, "end_kelvin": 5000}
FADE_DEFAULT_MINUTES = 15

# Fields of an alarm that use the person's default when None, in the order the view lists them.
DEFAULT_FIELDS = ("ring_minutes", "snooze", "conditions", "devices", "notify_every")

# Store values per person (entity-backed, RULES.md 5, Q4) and per alarm.
PERSON_DEFAULTS: dict[str, Any] = {
    "place": None,
    "ring_duration": "30",
    "snooze_on": True,
    "snooze_minutes": 5,
    "snooze_limit": 3,
    "notify_every": NOTIFY_SOUND,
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
    """A Home Assistant trigger (state, numeric_state, or a timer finishing) whose firing starts the alarm.

    A timer trigger's config is ``{platform: "timer.finished" | "timer_list.timer_finished",
    target: {entity_id: [..]}, options: {}}``."""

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


class NoConditions(TypedDict):
    """An alarm's ``{none: true}`` (v0.5): no extra conditions, not even the default ones."""

    none: Literal[True]


# An alarm's or an action entry's conditions: None (alarm: the person's default conditions;
# entry: none), a library set by reference, its own copy, or (alarms only) none.
Conditions = ConditionSet | SetRef | NoConditions | None


class AsleepEntry(TypedDict):
    """Asleep conditions (entity states only) combined with and or or."""

    condition: Literal["and", "or"]
    conditions: list[dict[str, Any]]


class Asleep(TypedDict):
    """A person's asleep (v0.5): Everywhere, and the places that have their own entry."""

    condition: Literal["and", "or"]
    conditions: list[dict[str, Any]]
    places: dict[str, AsleepEntry]


class Action(TypedDict):
    """One action of the person's library: only what it does; each alarm's entry says when."""

    id: str
    name: str
    kind: str
    entities: list[str]
    areas: list[str]
    brightness_pct: NotRequired[int | None]
    color_temp_kelvin: NotRequired[int | None]
    rgb_color: NotRequired[list[int] | None]
    transition: NotRequired[float | None]
    fade: NotRequired[dict[str, Any] | None]
    hvac_mode: NotRequired[str]
    temperature: NotRequired[float | None]
    position: NotRequired[int]
    ramp_minutes: NotRequired[int]
    variables: NotRequired[dict[str, Any]]
    places: list[str] | None  # v0.5: None is every place


class AlarmActionEntry(TypedDict):
    """An action chosen by an alarm in v0.4, with its time and gate (when None: by the offset)."""

    action: str
    offset: int
    when: Literal["asleep", "always"] | None
    conditions: Conditions


class Alarm(TypedDict):
    """One alarm in the person subentry (its sound, enabled, time, trigger and offset are store values)."""

    id: str
    name: str
    when: dict[str, Any]
    repeat: str
    days: list[int]
    window: dict[str, str] | None
    ring_asleep: bool  # v0.5: ring only while asleep (default true)
    conditions: Conditions
    devices: list[AlarmDevice] | None
    ring_minutes: int | str | None
    snooze: Snooze | None
    notify_every: NotRequired[int | str | None]  # v0.6.1: None: the person's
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


# ----- ring devices: Wake-up's own name and the phone notification options (P5.S3) -----

DEVICE_NAME_MAX = 40
NOTIFY_TEXT_MAX = 120
NOTIFY_BUTTONS = ("snooze", "stop")  # ways.BUTTONS, in the order they show
_NOTIFY_TEXTS = ("title", "message", "awake_text", "timeout_text")
_NOTIFY_FLAGS = ("critical", "final_note")


def validate_device_name(value: Any, where: str = "device name") -> str | None:
    """Wake-up's own label for a ring device (RULES.md 19): trimmed, 1 to 40 characters, or None."""
    if value is None:
        return None
    name = _text(value, where, empty=True).strip()
    if len(name) > DEVICE_NAME_MAX:
        raise _fail(where, f"must be at most {DEVICE_NAME_MAX} characters")
    return name or None


def validate_notify(value: Any, where: str = "notification") -> dict[str, Any] | None:
    """A phone way's notification options; None for the defaults. Texts trimmed (empty: None)."""
    if value is None:
        return None
    data = _mapping(value, where)
    unknown = set(data) - {*_NOTIFY_TEXTS, *_NOTIFY_FLAGS, "buttons"}
    if unknown:
        raise _fail(where, f"unknown field {sorted(unknown)[0]!r}")
    out: dict[str, Any] = {}
    for key in _NOTIFY_FLAGS:
        if key in data:
            if not isinstance(data[key], bool):
                raise _fail(f"{where} {key}", "must be true or false")
            out[key] = data[key]
    for key in _NOTIFY_TEXTS:
        if key in data:
            text = None if data[key] is None else _text(data[key], f"{where} {key}", empty=True).strip()
            if text and len(text) > NOTIFY_TEXT_MAX:
                raise _fail(f"{where} {key}", f"must be at most {NOTIFY_TEXT_MAX} characters")
            out[key] = text or None
    if "buttons" in data:
        buttons = data["buttons"]
        if not isinstance(buttons, list) or any(b not in NOTIFY_BUTTONS for b in buttons):
            raise _fail(f"{where} buttons", f"must be a list of {', '.join(NOTIFY_BUTTONS)}")
        out["buttons"] = [b for b in NOTIFY_BUTTONS if b in buttons]
    return out


def label_key(label: Any) -> str:
    """How labels and names compare (v0.4): trimmed and ignoring case."""
    return str(label or "").strip().casefold()


# ----- triggers and places -----


def _trigger_body(trigger: Any) -> dict[str, Any]:
    """Check one trigger's shape, its place only as text (HA validates an event trigger's config later)."""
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
        if platform in TIMER_PLATFORMS:
            return {"id": trigger_id, "label": label, "place": place, "kind": kind, "trigger": _timer_config(config, platform, where)}
        if platform not in EVENT_PLATFORMS:
            raise _fail(where, f"only state and numeric_state triggers, or a timer finishing, are offered, not {platform!r}")
        entity_ids = config.get("entity_id")
        if isinstance(entity_ids, str):
            entity_ids = [entity_ids]
        if not isinstance(entity_ids, list) or not entity_ids:
            raise _fail(where, "the trigger needs an entity_id")
        for entity_id in entity_ids:
            _entity(entity_id, f"{where} entity_id")
        return {"id": trigger_id, "label": label, "place": place, "kind": kind, "trigger": copy.deepcopy(config)}
    raise _fail(where, f"unknown kind {kind!r}")


def _timer_config(config: dict[str, Any], platform: str, where: str) -> dict[str, Any]:
    """A timer trigger's config in its stored shape: entities of the platform's domain only, no
    other target kinds, no options (HA fills ``behavior: each``; the deprecated values are never written)."""
    extra = set(config) - {"platform", "trigger", "target", "options"}
    if extra:
        raise _fail(where, f"a timer trigger takes no {', '.join(sorted(extra))}")
    target = _mapping(config.get("target"), f"{where} target")
    if set(target) - {"entity_id"}:
        raise _fail(where, "a timer trigger's target is entities only")
    entity_ids = target.get("entity_id")
    if isinstance(entity_ids, str):
        entity_ids = [entity_ids]
    if not isinstance(entity_ids, list) or not entity_ids:
        raise _fail(where, "the trigger needs an entity_id")
    domain = TIMER_PLATFORMS[platform]
    checked = [_entity(e, f"{where} entity_id", (domain,)) for e in entity_ids]
    if config.get("options") not in (None, {}):
        raise _fail(where, "a timer trigger takes no options")
    return {"platform": platform, "target": {"entity_id": checked}, "options": {}}


def is_timer_trigger(trigger: dict[str, Any] | None) -> bool:
    """True for an event trigger on a timer finishing: every finish rings (no once-per-day rule)."""
    if not trigger or trigger.get("kind") != KIND_EVENT:
        return False
    config = trigger.get("trigger") or {}
    return config.get("platform", config.get("trigger")) in TIMER_PLATFORMS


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


def trigger_name(trigger: dict[str, Any], places: list[dict[str, Any]]) -> str:
    """The shown name: the label, or "label - place name" when the trigger has a known place."""
    label = str(trigger.get("label") or "")
    name = place_name(places, trigger.get("place"))
    return f"{label} - {name}" if name else label


def validate_trigger(trigger: Any, places: list[dict[str, Any]] | None = None) -> dict[str, Any]:
    """Check one trigger whose ``place`` is a place id (with the hub's places: a known one)."""
    checked = _trigger_body(trigger)
    place = checked["place"]
    if place is not None:
        where = f"trigger {checked['id']} place"
        _item_id(place, where)
        if places is not None and not any(p.get("id") == place for p in places):
            raise _fail(where, f"no place {place}")
    return checked


def validate_triggers(triggers: Any, places: list[dict[str, Any]] | None = None) -> list[dict[str, Any]]:
    """Check the hub's trigger list: each trigger, unique IDs, one label per place (ignoring case)."""
    if not isinstance(triggers, list):
        raise _fail("triggers", "must be a list")
    checked = [validate_trigger(t, places) for t in triggers]
    _unique([t["id"] for t in checked], "trigger ids")
    _unique([f"{label_key(t['label'])} @ {t['place'] or '-'}" for t in checked], "trigger names")
    return checked


def resolve_trigger(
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


def empty_set() -> dict[str, Any]:
    """The empty set: no conditions, which means asleep (as v0.2 with no sensors)."""
    return {"condition": "and", "conditions": []}


def validate_condition_sets(sets: Any, default_conditions: Any) -> tuple[list[dict[str, Any]], list[str]]:
    """Check a person's condition library and its default conditions (v0.5); returns copies.

    Ids and names (ignoring case) are unique, at most CONDITION_SETS_MAX sets; the default
    conditions are ids of some of them, each once (an alarm saying null uses them, with and).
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
    if not isinstance(default_conditions, list):
        raise _fail("default_conditions", "must be a list")
    known = {s["id"] for s in checked}
    for set_id in default_conditions:
        if not isinstance(set_id, str) or set_id not in known:
            raise _fail("default_conditions", f"no condition set {set_id!r}")
    _unique(list(default_conditions), "default_conditions")
    return checked, list(default_conditions)


def validate_conditions(
    value: Any, where: str, sets: list[dict[str, Any]] | None = None, *, alarm: bool = False
) -> dict[str, Any] | None:
    """Check a conditions form: None, ``{set: id}`` or a ConditionSet; an alarm's may also be
    ``{none: true}`` (v0.5: no extra conditions, not even the person's default ones).

    With the person's ``sets``, a reference must name one of them.
    """
    if value is None:
        return None
    data = _mapping(value, f"{where} conditions")
    if alarm and "none" in data:
        if data != NO_CONDITIONS:
            raise _fail(f"{where} conditions", "no conditions is {none: true}")
        return dict(NO_CONDITIONS)
    if "set" in data:
        if set(data) != {"set"}:
            raise _fail(f"{where} conditions", "a set reference has only the key set")
        set_id = _item_id(data["set"], f"{where} conditions set")
        if sets is not None and not any(s.get("id") == set_id for s in sets):
            raise _fail(f"{where} conditions", f"no condition set {set_id}")
        return {"set": set_id}
    return validate_condition_set(data, f"{where} conditions")


def default_conditions(person: dict[str, Any]) -> list[dict[str, Any]]:
    """The person's default conditions as ConditionSets (sets that are gone are left out)."""
    found = [_library_set(person, set_id) for set_id in person.get("default_conditions") or []]
    return [item for item in found if item is not None]


def _library_set(person: dict[str, Any], set_id: Any) -> dict[str, Any] | None:
    for item in person.get("condition_sets") or []:
        if item.get("id") == set_id:
            return {"condition": item.get("condition", "and"), "conditions": copy.deepcopy(item.get("conditions") or [])}
    return None


def resolve_conditions(item: dict[str, Any], person: dict[str, Any]) -> dict[str, Any] | None:
    """The ConditionSet an alarm action entry uses now, or None for none.

    ``person``: {condition_sets}. ``None``: no extra conditions. ``{set: id}``: that library
    set as it is now (gone, which only a broken store has: none). A ConditionSet: a copy.
    """
    value = item.get("conditions")
    if isinstance(value, dict) and "set" in value:
        return _library_set(person, value["set"])
    if value is None:
        return None
    return copy.deepcopy(value)


def extra_conditions(alarm: dict[str, Any], person: dict[str, Any]) -> list[dict[str, Any]]:
    """An alarm's extra conditions (v0.5) as ConditionSets, combined with and.

    ``person``: {condition_sets, default_conditions}. ``None``: the person's default
    conditions. ``{none: true}``: none. ``{set: id}``: that library set as it is now (gone,
    which only a broken store has: none, the side that rings, RULES.md 8). A ConditionSet: it.
    """
    value = alarm.get("conditions")
    if value is None:
        return default_conditions(person)
    if isinstance(value, dict) and "none" in value:
        return []
    if isinstance(value, dict) and "set" in value:
        found = _library_set(person, value["set"])
        return [found] if found is not None else []
    return [copy.deepcopy(value)]


# ----- asleep (v0.5: Everywhere and per place, the owner's path B, #63) -----


def is_asleep_item(item: Any) -> bool:
    """True for a condition that "Asleep" takes: an entity's state (``state``, ``numeric_state``),
    or "is not" one state (``not`` around one ``state`` item, as the view writes it)."""
    if not isinstance(item, dict):
        return False
    kind = item.get("condition")
    if kind in ("state", "numeric_state"):
        entity = item.get("entity_id")
        if isinstance(entity, str):
            return bool(entity)
        return isinstance(entity, list) and bool(entity) and all(isinstance(e, str) and e for e in entity)
    if kind == "not":
        inner = item.get("conditions")
        return (
            isinstance(inner, list)
            and len(inner) == 1
            and isinstance(inner[0], dict)
            and inner[0].get("condition") == "state"
            and is_asleep_item(inner[0])
        )
    return False


def empty_asleep() -> dict[str, Any]:
    """No asleep conditions anywhere: always asleep (as v0.2 with no sensors)."""
    return {"condition": "and", "conditions": [], "places": {}}


def _asleep_set(value: Any, where: str) -> dict[str, Any]:
    body = validate_condition_set({k: v for k, v in _mapping(value, where).items() if k != "places"}, where)
    for item in body["conditions"]:
        if not is_asleep_item(item):
            raise _fail(where, f"asleep takes entity states only, not {item.get('condition')!r}")
    return body


def validate_asleep(value: Any, places: list[dict[str, Any]] | None = None) -> dict[str, Any]:
    """Check a person's asleep entries: ``{condition, conditions, places: {place id: {condition,
    conditions}}}``; items are entity states (``is_asleep_item``); with the hub's places, each
    key is a known place. Returns a copy."""
    data = _mapping(value, "asleep")
    checked = _asleep_set(data, "asleep")
    entries = data.get("places")
    entries = {} if entries is None else entries
    if not isinstance(entries, dict):
        raise _fail("asleep", "places must be a mapping")
    known = None if places is None else {p.get("id") for p in places}
    checked["places"] = {}
    for place, entry in entries.items():
        place = _item_id(place, "asleep place")
        if known is not None and place not in known:
            raise _fail("asleep", f"no place {place}")
        checked["places"][place] = _asleep_set(entry, f"asleep in {place}")
    return checked


def asleep_for(asleep: dict[str, Any] | None, place: str | None) -> dict[str, Any]:
    """The asleep ConditionSet that holds in ``place``: the place's own entry, else Everywhere."""
    asleep = asleep or empty_asleep()
    entry = (asleep.get("places") or {}).get(place) if place else None
    chosen = entry if isinstance(entry, dict) else asleep
    return {"condition": chosen.get("condition", "and"), "conditions": copy.deepcopy(chosen.get("conditions") or [])}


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


def _rgb(value: Any, where: str) -> list[int]:
    if not isinstance(value, list) or len(value) != 3:
        raise _fail(where, "must be [red, green, blue]")
    return [_int(v, where, 0, 255) for v in value]


def is_template(value: str) -> bool:
    """True for a text Home Assistant would read as a template (as ``template.is_template_string``)."""
    return "{" in value and ("{{" in value or "{%" in value or "{#" in value)


def _no_templates(value: Any, where: str) -> None:
    if isinstance(value, str) and is_template(value):
        raise _fail(where, "templates are not allowed here; use a script for this action")
    if isinstance(value, dict):
        for key, item in value.items():
            _no_templates(key, where)
            _no_templates(item, where)
    elif isinstance(value, list):
        for item in value:
            _no_templates(item, where)


def _call(value: Any, where: str) -> dict[str, Any]:
    """One action call in HA's shape ``{action, target, data}``: exactly one step, an ``action``
    step, no templates. HA's own validation (the service exists, its schema) runs in actions.py."""
    if isinstance(value, list):
        if len(value) != 1:
            raise _fail(where, "exactly one action step; use a script for more")
        value = value[0]
    call = _mapping(value, where)
    extra = sorted(set(call) - set(CALL_KEYS))
    if extra:
        raise _fail(where, f"only one action call, not {', '.join(extra)}; use a script for this")
    name = call.get("action")
    if not isinstance(name, str) or not _SERVICE_NAME.match(name):
        raise _fail(where, f"bad action {name!r}")
    _no_templates(call, where)
    target: dict[str, list[str]] = {}
    for key, ids in _mapping(call.get("target") or {}, f"{where} target").items():
        if key not in TARGET_KEYS:
            raise _fail(f"{where} target", f"unknown key {key!r}")
        ids = [ids] if isinstance(ids, str) else ids
        if not isinstance(ids, list) or not all(isinstance(i, str) and i for i in ids):
            raise _fail(f"{where} target", f"{key} must be a list of IDs")
        if ids:
            target[key] = [_entity(i, f"{where} target") for i in ids] if key == "entity_id" else list(ids)
    return {"action": name, "target": target, "data": copy.deepcopy(_mapping(call.get("data") or {}, f"{where} data"))}


def call_entities(call: dict[str, Any]) -> list[str]:
    """The entity IDs an action call names (target and data), as ``Script.referenced_entities``."""
    found: list[str] = []
    for part in (call.get("target") or {}, call.get("data") or {}):
        ids = part.get("entity_id")
        for entity in [ids] if isinstance(ids, str) else ids if isinstance(ids, list) else []:
            if isinstance(entity, str) and entity not in found:
                found.append(entity)
    return found


def _action_body(data: dict[str, Any]) -> dict[str, Any]:
    """What an action does: id, name, kind, targets and the kind's fields."""
    action_id = _item_id(data.get("id"), "action id")
    where = f"action {action_id}"
    kind = data.get("kind")
    if kind not in ACTION_KINDS:
        raise _fail(where, f"unknown kind {kind!r}")
    if kind == ACTION_SERVICE:
        if data.get("entities") or data.get("areas"):
            raise _fail(where, "an action call names its targets in its call")
        return {
            "id": action_id,
            "name": _text(data.get("name"), f"{where} name"),
            "kind": kind,
            "entities": [],
            "areas": [],
            "call": _call(data.get("call"), f"{where} call"),
        }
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
        if "rgb_color" in data:
            checked["rgb_color"] = None if data["rgb_color"] is None else _rgb(data["rgb_color"], f"{where} rgb_color")
        if checked.get("rgb_color") is not None and checked.get("color_temp_kelvin") is not None:
            raise _fail(where, "a light takes either a colour temperature or a colour, not both")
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


def _action_places(value: Any, where: str, places: list[dict[str, Any]] | None) -> list[str] | None:
    """An action's places (v0.5): None (every place) or some place ids, each once."""
    if value is None:
        return None
    if not isinstance(value, list) or not value:
        raise _fail(where, "places must be null (every place) or a list of place ids")
    ids = [_item_id(p, f"{where} place") for p in value]
    _unique(ids, f"{where} places")
    if places is not None:
        known = {p.get("id") for p in places}
        for place in ids:
            if place not in known:
                raise _fail(where, f"no place {place}")
    return ids


def validate_action(action: Any, places: list[dict[str, Any]] | None = None) -> dict[str, Any]:
    """Check one action: only what it does, and its places (v0.5; with the hub's places: known
    ones); its time and gate belong to each alarm's entry."""
    data = _mapping(action, "action")
    checked = _action_body(data)
    moved = [field for field in TIMING_FIELDS if field in data]
    if moved:
        raise _fail(f"action {checked['id']}", f"{', '.join(moved)} belong to each alarm's action entry")
    checked["places"] = _action_places(data.get("places"), f"action {checked['id']}", places)
    return checked


def action_here(action: dict[str, Any], place: str | None) -> bool:
    """True when the action runs where the person is: it is for every place, or the person has
    no place (as triggers: no place uses everything), or the person's place is one of its places."""
    chosen = action.get("places")
    return not chosen or not place or place in chosen


def validate_actions(actions: Any, places: list[dict[str, Any]] | None = None) -> list[dict[str, Any]]:
    """Check a person's action library: each action and unique IDs."""
    if not isinstance(actions, list):
        raise _fail("actions", "must be a list")
    checked = [validate_action(a, places) for a in actions]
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
        "ring_asleep": True,
        "conditions": None,
        "devices": None,
        "ring_minutes": None,
        "snooze": None,
        "notify_every": None,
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
    if data.get("kind") == WHEN_COUNTDOWN:
        return {"kind": WHEN_COUNTDOWN, "minutes": _int(data.get("minutes"), f"{where} minutes", *COUNTDOWN_MINUTES)}, None
    raise _fail(where, f"unknown when {data.get('kind')!r}")


def _alarm_body(alarm: Any, triggers: list[dict[str, Any]] | None) -> tuple[dict[str, Any], dict[str, Any], str]:
    """Check an alarm's fields other than its conditions and actions; returns (checked fields, the raw alarm, where)."""
    data = _mapping(alarm, "alarm")
    alarm_id = _item_id(data.get("id"), "alarm id")
    where = f"alarm {alarm_id}"
    if "name" not in data:
        raise _fail(where, "name is missing")
    name = _text(data["name"], f"{where} name", empty=True)
    when, trigger = _when(data.get("when"), where, triggers)
    if when["kind"] in (WHEN_TRIGGER, WHEN_COUNTDOWN) and not name.strip():
        # A clock alarm may have no name (the view names it by its time, as v0.2).
        raise _fail(where, "an alarm on a trigger or a countdown needs a name")
    repeat = data.get("repeat", "every_day")
    if repeat not in REPEATS:
        raise _fail(where, f"unknown repeat {repeat!r}")
    days = data.get("days") or []
    if not isinstance(days, list):
        raise _fail(where, "days must be a list")
    days = sorted({_int(d, f"{where} days", 0, 6) for d in days})
    if when["kind"] == WHEN_COUNTDOWN:
        repeat, days = "once", []  # a countdown rings once; repeat and days are ignored
    window = data.get("window")
    if window is not None:
        window_data = _mapping(window, f"{where} window")
        window = {"after": _hhmm(window_data.get("after"), f"{where} window"), "before": _hhmm(window_data.get("before"), f"{where} window")}
        if when["kind"] in (WHEN_CLOCK, WHEN_COUNTDOWN) or (trigger is not None and trigger.get("kind") != KIND_EVENT):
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
    notify_every = data.get("notify_every")
    if notify_every is not None and notify_every != NOTIFY_SOUND:
        notify_every = _notify_seconds(notify_every, where)
    ring_asleep = data.get("ring_asleep", True)
    if not isinstance(ring_asleep, bool):
        raise _fail(where, "ring_asleep must be true or false")
    checked = {
        "id": alarm_id,
        "name": name,
        "when": when,
        "repeat": repeat,
        "days": days,
        "window": window,
        "ring_asleep": ring_asleep,
        "devices": devices,
        "ring_minutes": ring_minutes,
        "snooze": snooze,
        "notify_every": notify_every,
    }
    return checked, data, where


def validate_alarm(
    alarm: Any,
    triggers: list[dict[str, Any]] | None = None,
    actions: list[dict[str, Any]] | None = None,
    sets: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    """Check one alarm: its conditions form (v0.5: also ``{none: true}``) and action entries; with
    the hub's triggers, the person's actions and condition sets, its references too."""
    checked, data, where = _alarm_body(alarm, triggers)
    chosen = data.get("actions") or []
    if not isinstance(chosen, list):
        raise _fail(where, "actions must be a list")
    entries = [validate_action_entry(item, where, actions, sets) for item in chosen]
    _unique([e["action"] for e in entries], f"{where} actions")
    checked["conditions"] = validate_conditions(data.get("conditions"), where, sets, alarm=True)
    checked["actions"] = entries
    return checked


# ----- effective settings -----


def person_ring_minutes(value: Any) -> int | str:
    """The person's ring duration store value as minutes or "indefinite" (30 when unreadable)."""
    if str(value) == INDEFINITE:
        return INDEFINITE
    minutes = engine.duration_minutes(value)
    return minutes if minutes in RING_MINUTES else 30


def _notify_seconds(value: Any, where: str) -> int:
    low, high = NOTIFY_SECONDS
    if isinstance(value, bool) or not isinstance(value, int) or not low <= value <= high:
        raise _fail(where, f"notify_every must be sound or {low} to {high} seconds")
    return value


def person_notify_every(value: Any) -> int | str:
    """The person's Notify again store value as "sound" or seconds ("sound" when unreadable)."""
    try:
        seconds = int(str(value))
    except ValueError:
        return NOTIFY_SOUND
    low, high = NOTIFY_SECONDS
    return seconds if low <= seconds <= high else NOTIFY_SOUND


def effective(alarm: dict[str, Any], person: dict[str, Any]) -> dict[str, Any]:
    """An alarm's settings with the person's defaults filled in where it says None.

    ``person``: {ring_duration, snooze_on, snooze_minutes, snooze_limit (store values),
    condition_sets and default_conditions (the library), devices (enabled ring device IDs),
    actions (the library)}. ``ring_asleep``: the alarm asks for asleep; ``extra``: its extra
    conditions as ConditionSets (``extra_conditions``); ``actions``: the entries as they run
    (``effective_actions``).
    """
    defaults = [field for field in DEFAULT_FIELDS if alarm.get(field) is None]
    snooze = alarm.get("snooze")
    if snooze is None:
        snooze = {
            "enabled": bool(person.get("snooze_on", True)),
            "minutes": int(person.get("snooze_minutes") or 0),
            "count": int(person.get("snooze_limit") or 0),
        }
    devices = alarm.get("devices")
    if devices is None:
        devices = [{"device": d, "sound": None, "volume": None} for d in person.get("devices") or []]
    ring_minutes = alarm.get("ring_minutes")
    notify_every = alarm.get("notify_every")
    return {
        "ring_minutes": person_ring_minutes(person.get("ring_duration")) if ring_minutes is None else ring_minutes,
        "snooze": copy.deepcopy(snooze),
        "notify_every": person_notify_every(person.get("notify_every")) if notify_every is None else notify_every,
        "ring_asleep": alarm.get("ring_asleep", True) is not False,
        "extra": extra_conditions(alarm, person),
        "devices": copy.deepcopy(devices),
        "actions": effective_actions(alarm, person),
        "defaults": defaults,
    }


def effective_actions(alarm: dict[str, Any], person: dict[str, Any]) -> list[dict[str, Any]]:
    """An alarm's action entries as they run: ``[{action, offset, when, conditions}]``.

    ``person``: {actions (the library), condition_sets}. Entries whose action the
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


# ----- changing the condition library -----


def replace_condition_sets(
    data: dict[str, Any], sets: Any, default_conditions: Any
) -> tuple[dict[str, Any], list[str]]:
    """The person's subentry data with a new condition library and default conditions (v0.5).

    Checks the library (``validate_condition_sets``). A set left out leaves the default
    conditions; each alarm
    and alarm action entry (the trash too is the caller's: it keeps references, which resolve
    safely) that referenced a set no longer in the library gets an inline copy of that set as it
    was, so nothing rings or runs differently (RULES.md 8). Returns ``(data, names)``: the copies'
    names ("Alarm" or "Alarm: Action") in order.
    """
    old = {item.get("id"): item for item in data.get("condition_sets") or []}
    if isinstance(default_conditions, list) and isinstance(sets, list):
        # A set left out leaves the default conditions; an id never known is still refused.
        new_ids = {item.get("id") for item in sets if isinstance(item, dict)}
        default_conditions = [i for i in default_conditions if not (i in old and i not in new_ids)]
    checked, default = validate_condition_sets(sets, default_conditions)
    kept = {item["id"] for item in checked}
    actions = {a.get("id"): a.get("name") or a.get("id") for a in data.get("actions") or []}
    copied: list[str] = []

    def inline(value: Any, name: str) -> Any:
        if (
            isinstance(value, dict)
            and set(value) == {"set"}
            and value["set"] not in kept
            and value["set"] in old
        ):
            gone = old[value["set"]]
            copied.append(name)
            return {
                "condition": gone.get("condition", "and"),
                "conditions": copy.deepcopy(gone.get("conditions") or []),
            }
        return copy.deepcopy(value)

    new = copy.deepcopy(data)
    new["condition_sets"] = checked
    new["default_conditions"] = default
    new.pop("default_set", None)
    alarms = []
    for alarm in data.get("alarms") or []:
        alarm_name = str(alarm.get("name") or alarm.get("id"))
        changed = copy.deepcopy(alarm)
        changed["conditions"] = inline(alarm.get("conditions"), alarm_name)
        changed["actions"] = [
            {
                **copy.deepcopy(item),
                "conditions": inline(
                    item.get("conditions"),
                    f"{alarm_name}: {actions.get(item.get('action'), item.get('action'))}",
                ),
            }
            for item in alarm.get("actions") or []
        ]
        alarms.append(changed)
    new["alarms"] = alarms
    return new, copied
