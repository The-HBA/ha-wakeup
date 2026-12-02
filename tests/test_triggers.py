"""The home's triggers (triggers.py): reading, preview, attaching event triggers. Names are made up."""

from __future__ import annotations

from homeassistant.core import HomeAssistant
import pytest

from .conftest import entity_id, make_v3_entry, setup_entry
from .test_alarms import local, move
from .test_occurrence import alarm, entity_trigger, next_alarm, ringing, values

pytestmark = pytest.mark.usefixtures("base_states")

LUX = {"id": "sunlight", "label": "Sunlight", "place": None, "kind": "event",
       "trigger": {"platform": "numeric_state", "entity_id": "sensor.outdoor_lux", "above": 2000}}  # fmt: skip


async def test_preview_of_entity_time_and_event_triggers(hass: HomeAssistant, freezer) -> None:
    freezer.move_to(local(2026, 11, 27, 5, 0))
    hass.states.async_set("sun.sun", "below_horizon", {"next_rising": "2026-11-27T04:05:00+00:00"})
    entry = await make_v3_entry(hass)
    await setup_entry(hass, entry)
    triggers = entry.runtime_data.triggers
    sunrise = entity_trigger("sunrise1", "Sunrise", "sun.sun", attribute="next_rising")
    result = await triggers.async_preview(sunrise)
    assert result["ok"] and result["error"] is None
    assert result["next"] == local(2026, 11, 27, 7, 5).isoformat()
    missing = await triggers.async_preview(entity_trigger("gone0001", "Gone", "sensor.gone"))
    assert not missing["ok"] and "no time" in missing["error"]
    assert (await triggers.async_preview(LUX))["ok"]
    bad_platform = {**LUX, "trigger": {"platform": "template", "entity_id": "sensor.x", "value_template": "{{ 1 }}"}}
    assert "only state and numeric_state" in (await triggers.async_preview(bad_platform))["error"]
    bad_value = {**LUX, "trigger": {"platform": "numeric_state", "entity_id": "sensor.outdoor_lux", "above": "lots"}}
    assert not (await triggers.async_preview(bad_value))["ok"]


async def test_event_trigger_is_attached_only_while_an_enabled_alarm_uses_it(hass: HomeAssistant, freezer, script_calls) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    hass.states.async_set("sensor.outdoor_lux", "100")
    entry = await make_v3_entry(
        hass,
        triggers=[LUX],
        store={"alarms": {"sun": values(enabled=False, trigger="sunlight", offset=5)}},
        alarms=[alarm("sun", "Sun", {"kind": "trigger", "trigger": "sunlight", "offset": 5})],
    )
    await setup_entry(hass, entry)
    triggers = entry.runtime_data.triggers
    assert triggers._events == {}
    hass.states.async_set("sensor.outdoor_lux", "2500")
    await hass.async_block_till_done()
    assert next_alarm(hass, entry) is None
    hass.states.async_set("sensor.outdoor_lux", "100")
    switch = entity_id(hass, entry, "alarm_sun")
    await hass.services.async_call("switch", "turn_on", {"entity_id": switch}, blocking=True)
    await hass.async_block_till_done()
    assert set(triggers._events) == {"sunlight"}
    hass.states.async_set("sensor.outdoor_lux", "2500")
    await hass.async_block_till_done()
    assert next_alarm(hass, entry) == local(2026, 11, 26, 6, 5)
    # Switching the alarm off drops what it waited for and detaches the trigger.
    await hass.services.async_call("switch", "turn_off", {"entity_id": switch}, blocking=True)
    await hass.async_block_till_done()
    assert next_alarm(hass, entry) is None and triggers._events == {}
    await move(hass, freezer, local(2026, 11, 26, 6, 6))
    assert not ringing(hass, entry) and not script_calls


async def test_a_trigger_that_cannot_be_read_is_left_out_and_its_alarm_says_why(hass: HomeAssistant, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 22, 0))
    hass.states.async_set("sensor.city_a_fajr", "2026-11-27T01:40:00+00:00")
    broken = {"id": "broken01", "label": "Broken", "place": None, "kind": "event", "trigger": {"platform": "template"}}
    entry = await make_v3_entry(
        hass,
        triggers=[broken, entity_trigger("fajra001", "Fajr", "sensor.city_a_fajr")],
        store={"alarms": {"fajr": values(trigger="fajra001", offset=-10), "odd": values(trigger="broken01")}},
        alarms=[
            alarm("fajr", "Fajr", {"kind": "trigger", "trigger": "fajra001", "offset": -10}),
            alarm("odd", "Odd", {"kind": "trigger", "trigger": "broken01", "offset": 0}),
        ],
    )
    await setup_entry(hass, entry)
    hub = entry.runtime_data
    assert "broken01" in hub.triggers.errors and [t["id"] for t in hub.triggers.triggers] == ["fajra001"]
    controller = next(iter(hub.controllers.values()))
    assert controller.errors == {"odd": "no trigger broken01"}
    assert next_alarm(hass, entry) == local(2026, 11, 27, 4, 30)
    hass.states.async_set("sensor.city_a_fajr", "unavailable")
    await hass.async_block_till_done()
    assert next_alarm(hass, entry) is None  # its old value had not passed: no fire without a time
    assert controller.errors["fajr"] == "sensor.city_a_fajr has no time now"


async def test_input_datetime_moved_to_a_later_day_moves_the_alarm(hass: HomeAssistant, freezer, script_calls) -> None:
    freezer.move_to(local(2026, 12, 3, 9, 0))
    hass.states.async_set("input_datetime.trip", "2026-12-05 07:00:00", {"has_date": True, "has_time": True})
    hass.states.async_set("input_datetime.daily", "06:30:00", {"has_date": False, "has_time": True})
    entry = await make_v3_entry(
        hass,
        triggers=[entity_trigger("trip0001", "Trip", "input_datetime.trip"), entity_trigger("daily001", "Daily", "input_datetime.daily")],
        store={"alarms": {"trip": values(trigger="trip0001", offset=-60), "daily": values(trigger="daily001", offset=0)}},
        alarms=[
            alarm("trip", "Trip", {"kind": "trigger", "trigger": "trip0001", "offset": -60}),
            alarm("daily", "Daily", {"kind": "trigger", "trigger": "daily001", "offset": 0}),
        ],
    )
    await setup_entry(hass, entry)
    controller = next(iter(entry.runtime_data.controllers.values()))
    assert controller.planned["alarm:trip"].fire == local(2026, 12, 5, 6, 0)
    assert controller.planned["alarm:daily"].fire == local(2026, 12, 4, 6, 30)  # a daily time
    hass.states.async_set("input_datetime.trip", "2026-12-07 08:00:00", {"has_date": True, "has_time": True})
    await hass.async_block_till_done()
    assert controller.planned["alarm:trip"].fire == local(2026, 12, 7, 7, 0)
