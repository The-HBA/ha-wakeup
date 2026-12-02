"""Asleep conditions with Home Assistant's own condition helpers (conditions.py). Names are made up."""

from __future__ import annotations

from datetime import datetime

from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util

from custom_components.wakeup import conditions

BED = "binary_sensor.bed_alex"
AC = "climate.bedroom"
LUX = "sensor.bedroom_lux"
NIGHT = {"condition": "time", "after": "21:00", "before": "12:00"}
AC_ON = {"condition": "not", "conditions": [{"condition": "state", "entity_id": AC, "state": "off"}]}
BED_ON = {"condition": "state", "entity_id": BED, "state": "on"}


def at(hass: HomeAssistant, freezer: FrozenDateTimeFactory, hour: int, minute: int) -> None:
    freezer.move_to(datetime(2026, 11, 26, hour, minute, tzinfo=dt_util.get_default_time_zone()))


async def compiled(hass: HomeAssistant, mode: str, *items: dict) -> conditions.CompiledSet:
    return await conditions.async_compile(hass, {"condition": mode, "conditions": list(items)})


async def test_owner_night_set_and_the_time_window_across_midnight(hass: HomeAssistant, freezer) -> None:
    await hass.config.async_set_time_zone("Europe/Istanbul")
    hass.states.async_set(BED, "on", {"friendly_name": "Alex bed"})
    hass.states.async_set(AC, "cool", {"friendly_name": "Bedroom"})
    night = await compiled(hass, "and", BED_ON, AC_ON, NIGHT)
    assert night.entities == {BED, AC}
    assert night.needs_polling
    assert night.describe(hass) == ["Alex bed is on", "Bedroom is not off", "Between 21:00 and 12:00"]
    at(hass, freezer, 0, 7)
    assert night.evaluate(hass).value is True  # 00:07 is inside 21:00 to 12:00
    at(hass, freezer, 20, 30)
    assert night.evaluate(hass).value is False  # 20:30 is not
    at(hass, freezer, 23, 59)
    assert night.evaluate(hass).value is True
    at(hass, freezer, 12, 0)
    assert night.evaluate(hass).value is False
    at(hass, freezer, 0, 7)
    hass.states.async_set(BED, "off")
    assert night.evaluate(hass).value is False


async def test_unknown_items_are_left_out_example_6(hass: HomeAssistant) -> None:
    hass.states.async_set(BED, "unavailable")
    hass.states.async_set(LUX, "unknown")
    every = await compiled(hass, "and", BED_ON, {"condition": "numeric_state", "entity_id": LUX, "below": 5})
    result = every.evaluate(hass)
    assert result.unknown and result.items == [None, None]
    # One of two entities of an and set missing (its checker raises): the other decides.
    two = await compiled(hass, "and", BED_ON, {"condition": "state", "entity_id": "binary_sensor.gone", "state": "on"})
    hass.states.async_set(BED, "on")
    assert two.evaluate(hass).value is True
    hass.states.async_set(BED, "off")
    assert two.evaluate(hass).value is False
    # A non-numeric state makes numeric_state raise: unknown, left out of the or.
    hass.states.async_set(LUX, "dark")
    either = await compiled(hass, "or", {"condition": "numeric_state", "entity_id": LUX, "below": 5}, BED_ON)
    assert either.evaluate(hass).value is False
    hass.states.async_set(BED, "on")
    assert either.evaluate(hass).value is True


async def test_empty_set_means_asleep_and_a_refused_item_makes_the_set_unknown(hass: HomeAssistant) -> None:
    empty = await conditions.async_compile(hass, None)
    assert empty.evaluate(hass).value is True and not empty.needs_polling
    hass.states.async_set(BED, "on")
    broken = await compiled(hass, "or", BED_ON, {"condition": "nonsense"})
    assert broken.error and "nonsense" in broken.error
    assert broken.evaluate(hass).unknown
    assert await conditions.async_validate(hass, {"condition": "and", "conditions": [{"condition": "nonsense"}]})
    assert await conditions.async_validate(hass, {"condition": "and", "conditions": [BED_ON]}) is None


async def test_frozen_items_keep_their_result(hass: HomeAssistant) -> None:
    hass.states.async_set(BED, "on")
    hass.states.async_set(AC, "cool")
    night = await compiled(hass, "and", BED_ON, AC_ON)
    frozen = night.freeze(hass, [AC])
    assert frozen == {AC: True}
    hass.states.async_set(AC, "off")  # the alarm's own action turned it off
    assert night.evaluate(hass).value is False
    assert night.evaluate(hass, frozen).value is True
    hass.states.async_set(BED, "off")  # bed is not frozen: checked live
    assert night.evaluate(hass, frozen).value is False


async def test_strict_evaluation_for_an_action_s_own_conditions(hass: HomeAssistant) -> None:
    """#48: an action's conditions have no unknown rule; v0.2's only_when skipped an unavailable entity."""
    hass.states.async_set("person.alex", "home")
    hass.states.async_set("media_player.bedroom_tv", "unavailable")
    only_when = {
        "condition": "not",
        "conditions": [{"condition": "state", "entity_id": "media_player.bedroom_tv", "state": ["off", "unavailable", "unknown"]}],
    }
    home = {"condition": "state", "entity_id": "person.alex", "state": "home"}
    action = await compiled(hass, "and", home, only_when)
    assert action.evaluate_strict(hass) is False
    hass.states.async_set("media_player.bedroom_tv", "playing")
    assert action.evaluate_strict(hass) is True
    missing = await compiled(hass, "and", home, {"condition": "state", "entity_id": "switch.gone", "state": "on"})
    assert missing.evaluate_strict(hass) is False
    assert (await conditions.async_compile(hass, None)).evaluate_strict(hass) is True
