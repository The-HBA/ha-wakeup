"""Light actions (P5.S4, ARCHITECTURE.md "Light actions"): brightness with a colour temperature or
a colour, sent only where the light's supported_color_modes allow it, and the fade's values per
action. Names are made up."""

from __future__ import annotations

from datetime import datetime
from typing import Any
from unittest.mock import patch

from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.helpers import area_registry as ar, entity_registry as er
import pytest
from pytest_homeassistant_custom_component.common import async_mock_service

from custom_components.wakeup import actions, model
from custom_components.wakeup.model import ModelError

from .test_actions import act, action, controller
from .test_alarms import local, move
from .test_occurrence import night_entry

pytestmark = pytest.mark.usefixtures("base_states")

LAMP = "light.bedside_lamp"  # colour and white
HALL = "light.hall_light"  # white only (colour temperature)
DESK = "light.desk_lamp"  # dimmable only
COLOUR = {"supported_color_modes": ["color_temp", "hs"], "min_color_temp_kelvin": 2000, "max_color_temp_kelvin": 6500}
WHITE = {"supported_color_modes": ["color_temp"], "min_color_temp_kelvin": 2700, "max_color_temp_kelvin": 6500}
DIM = {"supported_color_modes": ["brightness"]}


def set_lights(hass: HomeAssistant) -> None:
    hass.states.async_set(LAMP, "off", COLOUR)
    hass.states.async_set(HALL, "off", WHITE)
    hass.states.async_set(DESK, "off", DIM)


def by_light(calls: list[ServiceCall]) -> dict[str, dict[str, Any]]:
    """What each light was sent, by entity (a call may name several)."""
    out: dict[str, dict[str, Any]] = {}
    for call in calls:
        ids = call.data["entity_id"]
        for light in [ids] if isinstance(ids, str) else ids:
            out[light] = {k: v for k, v in call.data.items() if k != "entity_id"}
    return out


async def entry_with(hass: HomeAssistant, actions: list[dict[str, Any]], entries: list[dict[str, Any]]):
    """The night alarm (00:07) with these library actions and entries."""
    entry = await night_entry(hass, "2026-11-26T20:52:00+00:00")
    sub = next(iter(entry.subentries.values()))
    data = dict(sub.data)
    data["actions"] = actions
    data["alarms"] = [{**data["alarms"][0], "actions": entries}]
    hass.config_entries.async_update_subentry(entry, sub, data=data)
    await hass.async_block_till_done()
    return entry


# ----- the data ---------------------------------------------------------------------------------


def test_a_light_action_takes_a_colour_or_a_temperature_never_both() -> None:
    base = {"id": "lights01", "name": "Lights on", "kind": "light", "entities": [LAMP]}
    assert model.validate_action({**base, "rgb_color": [255, 149, 0]})["rgb_color"] == [255, 149, 0]
    assert model.validate_action({**base, "rgb_color": None})["rgb_color"] is None
    assert model.validate_action({**base, "color_temp_kelvin": 3000})["color_temp_kelvin"] == 3000
    for bad in ([255, 0], [256, 0, 0], [-1, 0, 0], "orange", [1.5, 0, 0], [True, 0, 0]):
        with pytest.raises(ModelError):
            model.validate_action({**base, "rgb_color": bad})
    with pytest.raises(ModelError, match="either"):
        model.validate_action({**base, "rgb_color": [255, 0, 0], "color_temp_kelvin": 3000})
    # Only light actions take a colour.
    plain = model.validate_action({"id": "fan01", "name": "Fan on", "kind": "on", "entities": ["switch.fan"], "rgb_color": [1, 2, 3]})
    assert "rgb_color" not in plain


# ----- On with a temperature or a colour --------------------------------------------------------


async def test_kelvin_reaches_light_turn_on_only_where_the_light_takes_it(hass, freezer) -> None:
    on = async_mock_service(hass, "light", "turn_on")
    set_lights(hass)
    freezer.move_to(local(2026, 11, 26, 22, 0))
    lights = action("lights01", "Lights on", "light", [LAMP, HALL, DESK], brightness_pct=80, color_temp_kelvin=3000)
    entry = await entry_with(hass, [lights], [act("lights01")])
    # No caplog: the start check runs pytest with -p no:logging.
    with patch.object(actions._LOGGER, "warning", wraps=actions._LOGGER.warning) as logged:
        await move(hass, freezer, local(2026, 11, 27, 0, 7))
        sent = by_light(on)
        assert sent[LAMP] == {"brightness_pct": 80, "color_temp_kelvin": 3000}
        assert sent[HALL] == {"brightness_pct": 80, "color_temp_kelvin": 3000}
        assert sent[DESK] == {"brightness_pct": 80}  # dimmable only: no colour temperature
        desk = [c for c in logged.call_args_list if DESK in c.args]
        assert len(desk) == 1
        # Logged once: the Test button sends it again without a second line.
        assert await controller(entry).action_runner.async_test("lights01") == "done"
        assert by_light(on[2:])[DESK] == {"brightness_pct": 80}
        assert len([c for c in logged.call_args_list if DESK in c.args]) == 1


async def test_a_colour_reaches_colour_lights_and_a_white_light_gets_brightness_only(hass, freezer) -> None:
    on = async_mock_service(hass, "light", "turn_on")
    set_lights(hass)
    freezer.move_to(local(2026, 11, 26, 22, 0))
    lights = action("orange01", "Orange lights on", "light", [LAMP, HALL, DESK], brightness_pct=60, rgb_color=[255, 149, 0])
    await entry_with(hass, [lights], [act("orange01")])
    await move(hass, freezer, local(2026, 11, 27, 0, 7))
    sent = by_light(on)
    assert sent[LAMP] == {"brightness_pct": 60, "rgb_color": [255, 149, 0]}
    assert sent[HALL] == {"brightness_pct": 60}
    assert sent[DESK] == {"brightness_pct": 60}


async def test_a_light_of_unknown_modes_gets_what_was_asked(hass, freezer) -> None:
    # A light Home Assistant does not know yet (no state): Wake-up never drops a value it cannot judge.
    on = async_mock_service(hass, "light", "turn_on")
    freezer.move_to(local(2026, 11, 26, 22, 0))
    lights = action("lights01", "Lights on", "light", ["light.porch"], brightness_pct=50, color_temp_kelvin=2700)
    entry = await entry_with(hass, [lights], [])
    assert await controller(entry).action_runner.async_test("lights01") == "done"
    assert by_light(on) == {"light.porch": {"brightness_pct": 50, "color_temp_kelvin": 2700}}


async def test_area_lights_are_judged_one_by_one_when_a_colour_is_asked(hass, freezer) -> None:
    on = async_mock_service(hass, "light", "turn_on")
    area = ar.async_get(hass).async_create("Bedroom")
    registry = er.async_get(hass)
    for unique, attrs in (("ceiling", COLOUR), ("strip", DIM)):
        ent = registry.async_get_or_create("light", "demo", unique, suggested_object_id=unique)
        registry.async_update_entity(ent.entity_id, area_id=area.id)
        hass.states.async_set(ent.entity_id, "off", attrs)
    freezer.move_to(local(2026, 11, 26, 22, 0))
    lights = {**action("room01", "Bedroom lights on", "light", []), "areas": [area.id], "color_temp_kelvin": 4000}
    entry = await entry_with(hass, [lights], [])
    assert await controller(entry).action_runner.async_test("room01") == "done"
    assert by_light(on) == {"light.ceiling": {"color_temp_kelvin": 4000}, "light.strip": {}}
    assert all("area_id" not in c.data for c in on)


async def test_without_a_colour_one_call_keeps_the_area(hass, freezer) -> None:
    on = async_mock_service(hass, "light", "turn_on")
    freezer.move_to(local(2026, 11, 26, 22, 0))
    lights = {**action("room01", "Bedroom lights on", "light", [LAMP]), "areas": ["bedroom"], "brightness_pct": 40}
    entry = await entry_with(hass, [lights], [])
    assert await controller(entry).action_runner.async_test("room01") == "done"
    assert [c.data for c in on] == [{"entity_id": [LAMP], "area_id": ["bedroom"], "brightness_pct": 40}]


async def test_the_test_button_s_fade_end_is_gated_too(hass, freezer) -> None:
    on = async_mock_service(hass, "light", "turn_on")
    set_lights(hass)
    freezer.move_to(local(2026, 11, 26, 22, 0))
    sunrise = action("sunrise1", "Sunrise lamp", "light", [LAMP, DESK], fade={"minutes": None, "start_pct": 1, "end_pct": 90, "start_kelvin": 2200, "end_kelvin": 4500})
    entry = await entry_with(hass, [sunrise], [])
    assert await controller(entry).action_runner.async_test("sunrise1") == "done"
    assert by_light(on) == {LAMP: {"brightness_pct": 90, "color_temp_kelvin": 4500}, DESK: {"brightness_pct": 90}}


# ----- the fade's values per action -------------------------------------------------------------


def fade_record(entry) -> dict[str, Any]:
    return next(iter(controller(entry).settings["fade"].values()))


async def test_the_fade_uses_the_action_s_own_values_and_minutes_before_the_entry_s_offset(hass, freezer) -> None:
    on = async_mock_service(hass, "light", "turn_on")
    set_lights(hass)
    freezer.move_to(local(2026, 11, 26, 22, 0))
    sunrise = action("sunrise1", "Sunrise lamp", "light", [LAMP], fade={"minutes": 10, "start_pct": 5, "end_pct": 80, "start_kelvin": 2000, "end_kelvin": 4000})
    entry = await entry_with(hass, [sunrise], [act("sunrise1", -20)])
    await move(hass, freezer, local(2026, 11, 26, 23, 47))  # 20 min before 00:07
    record = fade_record(entry)
    assert datetime.fromisoformat(record["end"]) - datetime.fromisoformat(record["start"]) == (local(2026, 11, 26, 23, 57) - local(2026, 11, 26, 23, 47))
    # The first step aims at 30 s of 10 min: 5 % of the way from the action's own start values.
    assert by_light(on)[LAMP] == {"brightness_pct": 9, "color_temp_kelvin": 2100, "transition": 30}


async def test_a_fade_without_its_own_minutes_takes_the_time_before_the_alarm(hass, freezer) -> None:
    async_mock_service(hass, "light", "turn_on")
    set_lights(hass)
    freezer.move_to(local(2026, 11, 26, 22, 0))
    sunrise = action("sunrise1", "Sunrise lamp", "light", [LAMP], fade={"minutes": None, "start_pct": 1, "end_pct": 100, "start_kelvin": 2200, "end_kelvin": 5000})
    entry = await entry_with(hass, [sunrise], [act("sunrise1", -20)])
    await move(hass, freezer, local(2026, 11, 26, 23, 47))
    record = fade_record(entry)
    assert datetime.fromisoformat(record["end"]) - datetime.fromisoformat(record["start"]) == (local(2026, 11, 27, 0, 7) - local(2026, 11, 26, 23, 47))


async def test_the_action_s_words_name_its_temperature_or_colour(hass) -> None:
    from custom_components.wakeup.snapshot import action_summary

    set_lights(hass)
    base = action("lights01", "Lights on", "light", [HALL], brightness_pct=80)
    assert action_summary(hass, {**base, "color_temp_kelvin": 3000}).endswith(" on, 80 %, 3000 K")
    assert action_summary(hass, {**base, "rgb_color": [255, 149, 0]}).endswith(" on, 80 %, colour #FF9500")
    assert action_summary(hass, base).endswith(" on, 80 %")


async def test_the_test_button_s_fade_end_judges_kelvin_as_the_fade_does(hass, freezer) -> None:
    # The fade sends kelvin only to lights with the color_temp mode (fade.light_caps); the Test
    # button's end values must match what the alarm would send (review 53a).
    on = async_mock_service(hass, "light", "turn_on")
    hass.states.async_set("light.strip", "off", {"supported_color_modes": ["hs"]})
    freezer.move_to(local(2026, 11, 26, 22, 0))
    sunrise = action("sunrise1", "Sunrise lamp", "light", ["light.strip"], fade={"minutes": None, "start_pct": 1, "end_pct": 90, "start_kelvin": 2200, "end_kelvin": 4500})
    entry = await entry_with(hass, [sunrise], [])
    assert await controller(entry).action_runner.async_test("sunrise1") == "done"
    assert by_light(on) == {"light.strip": {"brightness_pct": 90}}
