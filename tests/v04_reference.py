"""A frozen copy of v0.4's condition and action model functions (model.py before P5.S5), for tests
that compare with v0.4.

P5.S5 (v0.5, asleep per place) replaced the default set by the asleep entries and the default
conditions, so ``model.effective`` no longer gives one ConditionSet per alarm. The migration
tests still check their results against what v0.4 did (RULES.md 8). Do not change them.
"""

from __future__ import annotations

import copy
from typing import Any

from custom_components.wakeup.model import DEFAULT_FIELDS, action_when, person_ring_minutes


def empty_set() -> dict[str, Any]:
    return {"condition": "and", "conditions": []}


def _library_set(person: dict[str, Any], set_id: Any) -> dict[str, Any] | None:
    for item in person.get("condition_sets") or []:
        if item.get("id") == set_id:
            return {"condition": item.get("condition", "and"), "conditions": copy.deepcopy(item.get("conditions") or [])}
    return None


def default_conditions(person: dict[str, Any]) -> dict[str, Any]:
    """The person's default set as a ConditionSet (the empty set when it is missing)."""
    return _library_set(person, person.get("default_set")) or empty_set()


def resolve_conditions(item: dict[str, Any], person: dict[str, Any]) -> dict[str, Any] | None:
    """v0.4: an alarm's null is the default set, an entry's null is none; a gone reference is the
    default set for an alarm and none for an entry."""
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


def effective_actions(alarm: dict[str, Any], person: dict[str, Any]) -> list[dict[str, Any]]:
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


def effective(alarm: dict[str, Any], person: dict[str, Any]) -> dict[str, Any]:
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
    return {
        "ring_minutes": person_ring_minutes(person.get("ring_duration")) if ring_minutes is None else ring_minutes,
        "snooze": copy.deepcopy(snooze),
        "conditions": resolve_conditions(alarm, person),
        "devices": copy.deepcopy(devices),
        "actions": effective_actions(alarm, person),
        "defaults": defaults,
    }
