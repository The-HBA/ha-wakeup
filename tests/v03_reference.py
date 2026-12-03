"""A frozen copy of v0.3's model functions (model.py before P4.S3), for tests that compare with v0.3.

P4.S3 renamed the v0.4 functions over these and deleted them from model.py; the migration
tests still check their results against what v0.3 did (RULES.md 8). Do not change them.
"""

from __future__ import annotations

import copy
from typing import Any

from custom_components.wakeup.model import (
    DEFAULT_FIELDS,
    EVENT_PLATFORMS,
    KIND_ENTITY_TIME,
    KIND_EVENT,
    _action_body,
    _alarm_body,
    _check_when,
    _entity,
    _fail,
    _item_id,
    _mapping,
    _offset,
    _text,
    _unique,
    action_when,
    person_ring_minutes,
    validate_condition_set,
)


def trigger_name(trigger: dict[str, Any]) -> str:
    """The shown name: the label, or "label - place" when a place is set."""
    label = str(trigger.get("label") or "")
    return f"{label} - {trigger['place']}" if trigger.get("place") else label


def places(triggers: list[dict[str, Any]]) -> list[str]:
    """The distinct places of all triggers, sorted."""
    return sorted({t["place"] for t in triggers if t.get("place")})


def resolve_trigger(
    triggers: list[dict[str, Any]], trigger_id: str | None, place: str | None
) -> dict[str, Any] | None:
    """The place rule: the trigger an alarm uses while the person is in ``place``.

    A chosen trigger with a place, while the person's place is a different one, gives way
    to the trigger with the same label (and kind) in the person's place, if one exists.
    """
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
        return {
            "id": trigger_id,
            "label": label,
            "place": place,
            "kind": kind,
            "trigger": copy.deepcopy(config),
        }
    raise _fail(where, f"unknown kind {kind!r}")


def validate_triggers(triggers: Any) -> list[dict[str, Any]]:
    """Check the hub's trigger list: each trigger, unique IDs and unique shown names."""
    if not isinstance(triggers, list):
        raise _fail("triggers", "must be a list")
    checked = [validate_trigger(t) for t in triggers]
    _unique([t["id"] for t in checked], "trigger ids")
    _unique([trigger_name(t) for t in checked], "trigger names")
    return checked


def _optional_set(value: Any, where: str) -> dict[str, Any] | None:
    return None if value is None else validate_condition_set(value, where)


def validate_action(action: Any) -> dict[str, Any]:
    """Check one v0.3 action's shape (with its offset, when and conditions) and fill its kind's defaults."""
    data = _mapping(action, "action")
    checked = _action_body(data)
    where = f"action {checked['id']}"
    checked["offset"] = _offset(data.get("offset", 0), f"{where} offset")
    checked["when"] = _check_when(data.get("when"), where)
    checked["conditions"] = _optional_set(data.get("conditions"), f"{where} conditions")
    return checked


def validate_actions(actions: Any) -> list[dict[str, Any]]:
    """Check a person's action library: each action and unique IDs."""
    if not isinstance(actions, list):
        raise _fail("actions", "must be a list")
    checked = [validate_action(a) for a in actions]
    _unique([a["id"] for a in checked], "action ids")
    return checked


def validate_alarm(
    alarm: Any,
    triggers: list[dict[str, Any]] | None = None,
    actions: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    """Check one v0.3 alarm; with the hub's triggers and the person's actions, its references too."""
    checked, data, where = _alarm_body(alarm, triggers)
    checked.pop("ring_asleep", None)  # the live _alarm_body adds v0.5's field (P5.S5); v0.3 had none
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
        checked_actions.append(
            {
                "action": action_id,
                "offset": None if offset is None else _offset(offset, f"{where} action offset"),
            }
        )
    _unique([a["action"] for a in checked_actions], f"{where} actions")
    checked["conditions"] = _optional_set(data.get("conditions"), f"{where} conditions")
    checked["actions"] = checked_actions
    return checked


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
        "ring_minutes": person_ring_minutes(person.get("ring_duration"))
        if ring_minutes is None
        else ring_minutes,
        "snooze": copy.deepcopy(snooze),
        "conditions": copy.deepcopy(conditions),
        "devices": copy.deepcopy(devices),
        "actions": actions,
        "defaults": defaults,
    }
