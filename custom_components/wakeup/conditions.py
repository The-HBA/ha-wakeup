"""Asleep conditions (ARCHITECTURE.md "Asleep: conditions per alarm", RULES.md 14, #44).

A ConditionSet ``{condition: and | or, conditions: [HA condition configs]}`` is compiled once
per reload with Home Assistant's own helpers (``cv.CONDITION_SCHEMA``, then
``async_validate_condition_config`` and ``async_from_config``). Each top-level item is
evaluated on its own and the results are combined by the set's and/or, so that:

- the unknown rule holds: an item is unknown when every entity it references is missing,
  ``unknown`` or ``unavailable``, or when its checker raises; unknown items are left out, and
  a set with every item unknown is unknown (the caller then follows ``ring_when_unknown``);
- frozen items (an occurrence's ``frozen`` {key: bool}, see ``item_key``) use the kept result;
- the view can say each item in words, with its result now.

An action's own conditions use ``strict`` evaluation instead (#48): plain Home Assistant
results, an item that raises counts as false, no unknown rule, so a missing sensor never
turns lights on in an empty house.

v0.5: an alarm's ring check is a ``Check`` of parts: the asleep entry of the person's place
(when the alarm asks for asleep) and each extra condition set. Empty parts are left out; each
part follows the unknown rule and an unknown part is left out of the and; every part unknown
(or any part unreadable) is unknown. For one set split into an asleep part and a rest under
``and`` this equals v0.4's single set (the 4 to 5 migration relies on it, RULES.md 8).
"""

from __future__ import annotations

from collections.abc import Iterable
from dataclasses import dataclass, field
import logging
from typing import Any

from homeassistant.const import STATE_UNAVAILABLE, STATE_UNKNOWN
from homeassistant.core import HomeAssistant
from homeassistant.helpers import condition as ha_condition, config_validation as cv

_LOGGER = logging.getLogger(__name__)

NO_VALUE = frozenset({STATE_UNKNOWN, STATE_UNAVAILABLE})
EMPTY_SET: dict[str, Any] = {"condition": "and", "conditions": []}


@dataclass
class Item:
    """One compiled top-level condition."""

    config: dict[str, Any]  # as stored
    checker: Any | None  # Home Assistant's ConditionChecker; None when invalid
    entities: frozenset[str]
    error: str | None = None

    @property
    def key(self) -> str:
        """The key of this item in an occurrence's ``frozen`` map."""
        return item_key(self.entities)


@dataclass
class Result:
    """A set's result: value None means unknown (every item unknown, or the set unreadable)."""

    value: bool | None
    items: list[bool | None] = field(default_factory=list)

    @property
    def unknown(self) -> bool:
        """True when the set could not be read."""
        return self.value is None


def item_key(entities: Iterable[str]) -> str:
    """The entities of an item joined by commas (one entity: its entity ID, as the contract says)."""
    return ",".join(sorted(entities))


@dataclass
class CompiledSet:
    """A compiled ConditionSet."""

    mode: str
    items: list[Item]
    error: str | None = None  # the first item Home Assistant refused

    @property
    def config(self) -> dict[str, Any]:
        """The ConditionSet this was compiled from."""
        return {"condition": self.mode, "conditions": [dict(item.config) for item in self.items]}

    @property
    def entities(self) -> set[str]:
        """Every entity the set references (for state listeners)."""
        return {e for item in self.items for e in item.entities}

    @property
    def needs_polling(self) -> bool:
        """True when an item depends on the clock (a time window): checked every 60 s."""
        return any(_has_time(item.config) for item in self.items)

    def _item_value(self, hass: HomeAssistant, item: Item) -> bool | None:
        if item.checker is None:
            return None
        if item.entities and all(_no_value(hass, e) for e in item.entities):
            return None
        try:
            return bool(item.checker(hass, {}))
        except Exception:
            return None

    def evaluate(self, hass: HomeAssistant, frozen: dict[str, bool] | None = None) -> Result:
        """The set now, with the unknown rule; ``frozen`` items use their kept result."""
        if self.error is not None:
            return Result(None, [None for _ in self.items])
        if not self.items:
            return Result(True, [])  # an empty set means asleep (as v0.2 with no sensors)
        values: list[bool | None] = []
        for item in self.items:
            if frozen and item.entities and item.key in frozen:
                values.append(bool(frozen[item.key]))
            else:
                values.append(self._item_value(hass, item))
        known = [v for v in values if v is not None]
        if not known:
            return Result(None, values)
        value = all(known) if self.mode == "and" else any(known)
        return Result(value, values)

    def evaluate_strict(self, hass: HomeAssistant) -> bool:
        """Home Assistant's own result (an action's conditions, #48): a raising item is false."""
        if self.error is not None:
            return False
        if not self.items:
            return True
        values = []
        for item in self.items:
            try:
                values.append(bool(item.checker(hass, {})) if item.checker is not None else False)
            except Exception:
                values.append(False)
        return all(values) if self.mode == "and" else any(values)

    def freeze(self, hass: HomeAssistant, controlled: Iterable[str]) -> dict[str, bool]:
        """Results to keep for the items whose entities are all in ``controlled`` (unknown ones
        are not kept: they stay unknown)."""
        controlled = set(controlled)
        kept: dict[str, bool] = {}
        for item in self.items:
            if item.entities and item.entities <= controlled:
                value = self._item_value(hass, item)
                if value is not None:
                    kept[item.key] = value
        return kept

    def describe(self, hass: HomeAssistant) -> list[str]:
        """Each item in words, for the view."""
        return [describe(hass, item.config) for item in self.items]


@dataclass
class Check:
    """An alarm's ring check (v0.5): its parts combined with and, by the unknown rule per part.

    It answers as a CompiledSet does (``evaluate``, ``freeze``, ``entities``, ``items``), so the
    occurrence's frozen items, the awake check during a ring and the view work as before.
    """

    parts: list[CompiledSet]

    @property
    def _used(self) -> list[CompiledSet]:
        return [part for part in self.parts if part.items]

    @property
    def items(self) -> list[Item]:
        """Every item of every part, in order (the view's rows)."""
        return [item for part in self.parts for item in part.items]

    @property
    def error(self) -> str | None:
        """The first error of a part Home Assistant refused."""
        return next((part.error for part in self.parts if part.error is not None), None)

    @property
    def entities(self) -> set[str]:
        """Every entity the parts reference."""
        return {e for part in self.parts for e in part.entities}

    @property
    def needs_polling(self) -> bool:
        """True when a part depends on the clock."""
        return any(part.needs_polling for part in self.parts)

    @property
    def config(self) -> dict[str, Any]:
        """One ConditionSet saying the same (one used part: that part as it is)."""
        used = self._used
        if len(used) == 1:
            return used[0].config
        if not used:
            return self.parts[0].config if self.parts else dict(EMPTY_SET)
        return {"condition": "and", "conditions": [{"condition": p.mode, "conditions": p.config["conditions"]} for p in used]}

    def evaluate(self, hass: HomeAssistant, frozen: dict[str, bool] | None = None) -> Result:
        """The check now; ``items`` are every part's item results in order."""
        results = [part.evaluate(hass, frozen) for part in self.parts]
        items = [value for result in results for value in result.items]
        if self.error is not None:
            return Result(None, items)
        known = [r.value for part, r in zip(self.parts, results, strict=True) if part.items and r.value is not None]
        if not self._used:
            return Result(True, items)  # nothing to check: asleep (as an empty set)
        if not known:
            return Result(None, items)
        return Result(all(known), items)

    def freeze(self, hass: HomeAssistant, controlled: Iterable[str]) -> dict[str, bool]:
        """Results to keep for the items whose entities are all in ``controlled``."""
        kept: dict[str, bool] = {}
        for part in self.parts:
            for key, value in part.freeze(hass, controlled).items():
                kept.setdefault(key, value)
        return kept

    def describe(self, hass: HomeAssistant) -> list[str]:
        """Each item in words, for the view."""
        return [text for part in self.parts for text in part.describe(hass)]


def _no_value(hass: HomeAssistant, entity_id: str) -> bool:
    state = hass.states.get(entity_id)
    return state is None or state.state in NO_VALUE


def _has_time(config: Any) -> bool:
    if not isinstance(config, dict):
        return False
    if config.get("condition") in ("time", "sun"):
        return True
    return any(_has_time(c) for c in config.get("conditions") or [])


async def async_compile(hass: HomeAssistant, conditions: dict[str, Any] | None, *, where: str = "conditions") -> CompiledSet:
    """Compile a set; an item Home Assistant refuses makes the set unreadable (logged once)."""
    conditions = conditions or EMPTY_SET
    mode = "or" if conditions.get("condition") == "or" else "and"
    items: list[Item] = []
    first_error: str | None = None
    for raw in conditions.get("conditions") or []:
        try:
            validated = await ha_condition.async_validate_condition_config(hass, cv.CONDITION_SCHEMA(dict(raw)))
            checker = await ha_condition.async_from_config(hass, validated)
            entities = frozenset(ha_condition.async_extract_entities(validated))
            items.append(Item(dict(raw), checker, entities))
        except Exception as err:
            message = f"{describe(hass, raw)}: {err}"
            first_error = first_error or message
            items.append(Item(dict(raw), None, frozenset(_raw_entities(raw)), message))
    if first_error:
        _LOGGER.warning("Wake-up: %s cannot be read (%s); the unknown rule applies", where, first_error)
    return CompiledSet(mode, items, first_error)


async def async_validate(hass: HomeAssistant, conditions: dict[str, Any]) -> str | None:
    """None when Home Assistant accepts every item, else the error text (for the view)."""
    compiled = await async_compile(hass, conditions)
    return compiled.error


def _raw_entities(config: Any) -> set[str]:
    found: set[str] = set()
    if isinstance(config, dict):
        value = config.get("entity_id")
        if isinstance(value, str):
            found.add(value)
        elif isinstance(value, list):
            found.update(v for v in value if isinstance(v, str))
        for sub in config.get("conditions") or []:
            found |= _raw_entities(sub)
    return found


def _name(hass: HomeAssistant, entity_id: Any) -> str:
    if isinstance(entity_id, list):
        return " or ".join(_name(hass, e) for e in entity_id)
    state = hass.states.get(str(entity_id))
    return state.name if state is not None and state.name else str(entity_id)


def _states(value: Any) -> str:
    if isinstance(value, list):
        return " or ".join(str(v) for v in value)
    return str(value)


def describe(hass: HomeAssistant, config: Any) -> str:
    """One condition in words: "Alex bed is on", "Bedroom is not off", "Between 21:00 and 12:00"."""
    if not isinstance(config, dict):
        return str(config)
    kind = config.get("condition")
    if kind == "state":
        return f"{_name(hass, config.get('entity_id'))} is {_states(config.get('state'))}"
    if kind == "not":
        inner = config.get("conditions") or []
        if len(inner) == 1 and isinstance(inner[0], dict) and inner[0].get("condition") == "state":
            return f"{_name(hass, inner[0].get('entity_id'))} is not {_states(inner[0].get('state'))}"
        return "Not (" + "; ".join(describe(hass, c) for c in inner) + ")"
    if kind == "numeric_state":
        parts = []
        if config.get("above") is not None:
            parts.append(f"above {config['above']}")
        if config.get("below") is not None:
            parts.append(f"below {config['below']}")
        return f"{_name(hass, config.get('entity_id'))} {' and '.join(parts)}".strip()
    if kind == "zone":
        return f"{_name(hass, config.get('entity_id'))} in {_name(hass, config.get('zone'))}"
    if kind == "time":
        after, before = config.get("after"), config.get("before")
        if after and before:
            return f"Between {str(after)[:5]} and {str(before)[:5]}"
        return f"After {str(after)[:5]}" if after else f"Before {str(before)[:5]}"
    if kind in ("and", "or"):
        word = " and " if kind == "and" else " or "
        return "(" + word.join(describe(hass, c) for c in config.get("conditions") or []) + ")"
    return str(kind)
