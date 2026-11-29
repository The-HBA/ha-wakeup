"""Tests for rings that survive reloads and restarts, two people, lights timing and cleanup."""

from __future__ import annotations

from unittest.mock import patch

from homeassistant.config_entries import ConfigSubentryData
from homeassistant.const import EVENT_HOMEASSISTANT_STARTED
from homeassistant.core import CoreState, HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.wakeup.const import DOMAIN, SUBENTRY_PERSON

from .conftest import FOCUS, PERSON, SOUNDS, add_city, entity_id, person_data, setup_entry
from .test_alarms import add_alarm, local, move, press

pytestmark = pytest.mark.usefixtures("base_states")

GROUP = {"id": "g1", "name": "Bedroom", "lights": ["light.bedside"], "only_when": ["switch.bedroom_ac"]}


def ring_calls(calls):
    return [c for c in calls if c.data["entity_id"] == "script.wake_up"]


def light_calls(calls):
    return [c for c in calls if c.data["entity_id"] == "script.wake_lights"]


async def restart(hass: HomeAssistant, entry: MockConfigEntry, freezer, when) -> None:
    """Unload, then set up again as Home Assistant starts (not running yet)."""
    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    freezer.move_to(when)
    hass.set_state(CoreState.not_running)
    await setup_entry(hass, entry)


async def started(hass: HomeAssistant) -> None:
    hass.set_state(CoreState.running)
    hass.bus.async_fire(EVENT_HOMEASSISTANT_STARTED)
    await hass.async_block_till_done()


async def ring_at_630(hass, make_entry, freezer, **person):
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_entry(**person)
    await setup_entry(hass, entry)
    await add_alarm(hass, entry, "06:30:00")
    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    return entry


async def test_ring_survives_a_reload(hass, make_entry, script_calls, freezer) -> None:
    entry = await ring_at_630(hass, make_entry, freezer)
    ringing = entity_id(hass, entry, "ringing")
    ring_id = hass.states.get(ringing).attributes["ring_id"]
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    state = hass.states.get(ringing)
    assert state.state == "on"
    # The entities were unavailable for a moment, which ends a run that reads them:
    # a new run starts under a fresh ring_id, so a run that survived ends quietly.
    calls = ring_calls(script_calls)
    assert len(calls) == 2
    assert state.attributes["ring_id"] != ring_id
    assert calls[1].data["variables"]["ring_id"] == state.attributes["ring_id"]
    assert calls[1].data["variables"]["duration_minutes"] == 30
    await move(hass, freezer, local(2026, 11, 26, 7, 1, 1))
    state = hass.states.get(ringing)
    assert state.state == "off"
    assert state.attributes["last_end_reason"] == "duration"


async def test_ring_survives_a_restart(hass, make_entry, script_calls, freezer) -> None:
    entry = await ring_at_630(hass, make_entry, freezer)
    ringing = entity_id(hass, entry, "ringing")
    ring_id = hass.states.get(ringing).attributes["ring_id"]
    await restart(hass, entry, freezer, local(2026, 11, 26, 6, 40))
    assert hass.states.get(ringing).state == "on"
    assert len(ring_calls(script_calls)) == 1  # nothing before Home Assistant has started
    await started(hass)
    calls = ring_calls(script_calls)
    assert len(calls) == 2  # started again, not rung as a new alarm
    assert calls[1].data["variables"]["ring_id"] != ring_id
    assert calls[1].data["variables"]["ring_id"] == hass.states.get(ringing).attributes["ring_id"]
    assert calls[1].data["variables"]["duration_minutes"] == 20
    assert calls[1].data["variables"]["title"] == "Alarm 1"


async def test_restart_while_snoozed_rings_when_the_snooze_ends(hass, make_entry, script_calls, freezer) -> None:
    entry = await ring_at_630(hass, make_entry, freezer)
    await press(hass, entity_id(hass, entry, "snooze"))
    ring_id = hass.states.get(entity_id(hass, entry, "ringing")).attributes["ring_id"]
    await restart(hass, entry, freezer, local(2026, 11, 26, 6, 32))
    await started(hass)
    assert hass.states.get(entity_id(hass, entry, "alarm_state")).state == "snoozed"
    assert len(ring_calls(script_calls)) == 1
    await move(hass, freezer, local(2026, 11, 26, 6, 35, 1))
    assert hass.states.get(entity_id(hass, entry, "alarm_state")).state == "ringing"
    calls = ring_calls(script_calls)
    assert len(calls) == 2
    assert calls[1].data["variables"]["ring_id"] != ring_id
    assert calls[1].data["variables"]["duration_minutes"] == 30  # deadline 07:05 after the snooze


async def test_reload_while_snoozed_rings_when_the_snooze_ends(hass, make_entry, script_calls, freezer) -> None:
    entry = await ring_at_630(hass, make_entry, freezer)
    await press(hass, entity_id(hass, entry, "snooze"))
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert hass.states.get(entity_id(hass, entry, "alarm_state")).state == "snoozed"
    assert len(ring_calls(script_calls)) == 1
    await move(hass, freezer, local(2026, 11, 26, 6, 35, 1))
    assert hass.states.get(entity_id(hass, entry, "alarm_state")).state == "ringing"
    assert len(ring_calls(script_calls)) == 2


async def test_old_ring_is_not_restored(hass, make_entry, script_calls, freezer) -> None:
    entry = await ring_at_630(hass, make_entry, freezer)
    await restart(hass, entry, freezer, local(2026, 11, 26, 7, 5))
    await started(hass)
    assert hass.states.get(entity_id(hass, entry, "ringing")).state == "off"
    assert len(ring_calls(script_calls)) == 1


async def test_catch_up_waits_for_start(hass, make_entry, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_entry()
    await setup_entry(hass, entry)
    await add_alarm(hass, entry, "06:30:00")
    await restart(hass, entry, freezer, local(2026, 11, 26, 6, 36))
    assert script_calls == []
    await started(hass)
    assert len(ring_calls(script_calls)) == 1


async def test_catch_up_switches_off_every_missed_once_alarm(hass, make_entry, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_entry()
    await setup_entry(hass, entry)
    first = await add_alarm(hass, entry, "06:30:00", "once")
    second = await add_alarm(hass, entry, "06:32:00", "once")
    assert await hass.config_entries.async_unload(entry.entry_id)
    freezer.move_to(local(2026, 11, 26, 6, 36))
    await setup_entry(hass, entry)
    calls = ring_calls(script_calls)
    assert len(calls) == 1
    assert calls[0].data["variables"]["title"] == "Alarm 2"
    for alarm_id in (first, second):
        assert hass.states.get(entity_id(hass, entry, f"alarm_{alarm_id}")).state == "off"


async def test_test_button_does_not_replace_a_real_ring(hass, make_entry, script_calls, freezer) -> None:
    entry = await ring_at_630(hass, make_entry, freezer)
    ringing = entity_id(hass, entry, "ringing")
    ring_id = hass.states.get(ringing).attributes["ring_id"]
    await press(hass, entity_id(hass, entry, "test"))
    assert hass.states.get(ringing).attributes["ring_id"] == ring_id
    assert len(ring_calls(script_calls)) == 1


async def test_indefinite_ring_snoozes_and_keeps_ringing(hass, make_entry, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_entry()
    await setup_entry(hass, entry)
    await hass.services.async_call(
        "select",
        "select_option",
        {"entity_id": entity_id(hass, entry, "ring_duration"), "option": "indefinite"},
        blocking=True,
    )
    await add_alarm(hass, entry, "06:30:00")
    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    assert ring_calls(script_calls)[0].data["variables"]["duration_minutes"] == 0  # a real sensor: no limit
    await press(hass, entity_id(hass, entry, "snooze"))
    assert hass.states.get(entity_id(hass, entry, "alarm_state")).state == "snoozed"
    await move(hass, freezer, local(2026, 11, 26, 6, 35, 1))
    assert hass.states.get(entity_id(hass, entry, "alarm_state")).state == "ringing"
    await move(hass, freezer, local(2026, 11, 26, 9, 0))
    assert hass.states.get(entity_id(hass, entry, "ringing")).state == "on"


async def test_lights_run_when_planned_inside_the_lead_window(hass, make_entry, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 28))
    entry = make_entry(wake_groups=[GROUP])
    await setup_entry(hass, entry)
    await add_alarm(hass, entry, "06:30:00")  # lights at 06:25 have passed
    assert len(light_calls(script_calls)) == 1
    await hass.config_entries.async_reload(entry.entry_id)  # planned again: not twice
    await hass.async_block_till_done()
    assert len(light_calls(script_calls)) == 1
    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    assert len(light_calls(script_calls)) == 1
    assert len(ring_calls(script_calls)) == 1


async def test_lights_once_per_alarm_after_a_change(hass, make_entry, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_entry(wake_groups=[GROUP])
    await setup_entry(hass, entry)
    await add_alarm(hass, entry, "06:30:00")
    await move(hass, freezer, local(2026, 11, 26, 6, 25))
    assert len(light_calls(script_calls)) == 1
    await hass.services.async_call(
        "number", "set_value", {"entity_id": entity_id(hass, entry, "lights_lead"), "value": 10}, blocking=True
    )
    await hass.async_block_till_done()
    assert len(light_calls(script_calls)) == 1


async def test_lights_lead_zero_runs_with_the_alarm(hass, make_entry, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_entry(wake_groups=[GROUP])
    await setup_entry(hass, entry)
    await hass.services.async_call(
        "number", "set_value", {"entity_id": entity_id(hass, entry, "lights_lead"), "value": 0}, blocking=True
    )
    await add_alarm(hass, entry, "06:30:00")
    await move(hass, freezer, local(2026, 11, 26, 6, 29))
    assert light_calls(script_calls) == []
    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    order = [c.data["entity_id"] for c in script_calls]
    assert order == ["script.wake_lights", "script.wake_up"]


async def test_city_change_plans_again(hass, make_entry, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 2, 0))
    home = add_city(hass, "Home Town", local(2026, 11, 26, 5, 0).isoformat(), local(2026, 11, 26, 12, 0).isoformat())
    add_city(hass, "Far Town", local(2026, 11, 26, 5, 30).isoformat(), local(2026, 11, 26, 12, 30).isoformat())
    entry = make_entry({"prayer_entry": home.entry_id})
    await setup_entry(hass, entry)
    await hass.services.async_call("switch", "turn_on", {"entity_id": entity_id(hass, entry, "fajr")}, blocking=True)
    await hass.async_block_till_done()
    fajr = entity_id(hass, entry, "next_fajr_alarm")
    assert dt_util.parse_datetime(hass.states.get(fajr).state) == local(2026, 11, 26, 5, 0)
    await hass.services.async_call(
        "select", "select_option", {"entity_id": entity_id(hass, entry, "city"), "option": "Far Town"}, blocking=True
    )
    await hass.async_block_till_done()
    assert dt_util.parse_datetime(hass.states.get(fajr).state) == local(2026, 11, 26, 5, 30)


async def test_cleanup_skipped_when_a_platform_fails(hass, make_entry, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_entry()
    await setup_entry(hass, entry)
    alarm_id = await add_alarm(hass, entry, "06:30:00")
    time_entity = entity_id(hass, entry, f"alarm_{alarm_id}_time")
    with patch("custom_components.wakeup.time.async_setup_entry", side_effect=RuntimeError("test")):
        await hass.config_entries.async_reload(entry.entry_id)
        await hass.async_block_till_done()
    assert er.async_get(hass).async_get(time_entity) is not None


# ----- two people -------------------------------------------------------------

SAM = "person.sam"
SAM_FOCUS = "binary_sensor.sam_focus"


@pytest.fixture
def two_people(hass: HomeAssistant) -> MockConfigEntry:
    hass.states.async_set(SAM, "home", {"friendly_name": "Sam"})
    hass.states.async_set(SAM_FOCUS, "on", {"friendly_name": "Sam Focus"})
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Wake-up",
        data={},
        options={
            "sounds": list(SOUNDS),
            "prayer_entry": None,
            "home_zone": "zone.home",
            "ring_script": "script.wake_up",
            "wake_script": "script.wake_lights",
        },
        subentries_data=[
            ConfigSubentryData(data=person_data(), subentry_type=SUBENTRY_PERSON, title="Alex", unique_id=PERSON),
            ConfigSubentryData(
                data=person_data(person=SAM, asleep_sensors=[SAM_FOCUS], ring_devices=[{"entity": SAM}]),
                subentry_type=SUBENTRY_PERSON,
                title="Sam",
                unique_id=SAM,
            ),
        ],
    )
    entry.add_to_hass(hass)
    return entry


def eid(hass: HomeAssistant, entry: MockConfigEntry, title: str, key: str) -> str:
    subentry_id = next(sid for sid, sub in entry.subentries.items() if sub.title == title)
    registry = er.async_get(hass)
    for domain in ("binary_sensor", "sensor", "button"):
        if found := registry.async_get_entity_id(domain, DOMAIN, f"{subentry_id}-{key}"):
            return found
    raise KeyError(key)


async def test_two_people_ring_and_stop_apart(hass, two_people, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = two_people
    await setup_entry(hass, entry)
    await press(hass, eid(hass, entry, "Alex", "test"))
    await press(hass, eid(hass, entry, "Sam", "test"))
    alex = eid(hass, entry, "Alex", "ringing")
    sam = eid(hass, entry, "Sam", "ringing")
    assert hass.states.get(alex).state == "on" and hass.states.get(sam).state == "on"
    assert {c.data["variables"]["person"] for c in ring_calls(script_calls)} == {PERSON, SAM}

    # Sam's phone button and Sam's stop event leave Alex ringing.
    hass.bus.async_fire("mobile_app_notification_action", {"action": "WAKEUP_SNOOZE", "action_data": {"person": SAM}})
    await hass.async_block_till_done()
    assert hass.states.get(eid(hass, entry, "Sam", "alarm_state")).state == "snoozed"
    assert hass.states.get(eid(hass, entry, "Alex", "alarm_state")).state == "ringing"
    hass.bus.async_fire("wakeup_stop", {"person": SAM})
    await hass.async_block_till_done()
    assert hass.states.get(sam).state == "off"
    assert hass.states.get(alex).state == "on"

    # Alex's own echo event (source wakeup) is ignored; Alex's stop button ends only Alex.
    hass.bus.async_fire("wakeup_stop", {"person": PERSON, "source": "wakeup"})
    await hass.async_block_till_done()
    assert hass.states.get(alex).state == "on"
    await press(hass, eid(hass, entry, "Alex", "stop"))
    assert hass.states.get(alex).state == "off"


async def test_once_alarm_missed_long_ago_switches_off(hass, make_entry, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_entry()
    await setup_entry(hass, entry)
    alarm_id = await add_alarm(hass, entry, "06:30:00", "once")
    assert await hass.config_entries.async_unload(entry.entry_id)
    freezer.move_to(local(2026, 11, 26, 7, 0))  # 30 minutes late: too late to ring
    await setup_entry(hass, entry)
    assert script_calls == []
    assert hass.states.get(entity_id(hass, entry, f"alarm_{alarm_id}")).state == "off"
    assert hass.states.get(entity_id(hass, entry, "next_alarm")).state == "unknown"


async def test_lights_in_the_window_wait_for_start(hass, make_entry, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_entry(wake_groups=[GROUP])
    await setup_entry(hass, entry)
    await add_alarm(hass, entry, "06:30:00")
    hass.states.async_remove(PERSON)  # as at boot, before the person entity exists
    await restart(hass, entry, freezer, local(2026, 11, 26, 6, 27))
    assert light_calls(script_calls) == []
    hass.states.async_set(PERSON, "home", {"friendly_name": "Alex"})
    await started(hass)
    assert len(light_calls(script_calls)) == 1


async def test_removed_sound_counts_as_random(hass, make_entry, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_entry()
    await setup_entry(hass, entry)
    alarm_id = await add_alarm(hass, entry, "06:30:00")
    await hass.services.async_call(
        "select",
        "select_option",
        {"entity_id": entity_id(hass, entry, f"alarm_{alarm_id}_sound"), "option": "a3.wav"},
        blocking=True,
    )
    hass.config_entries.async_update_entry(entry, options={**entry.options, "sounds": ["a1.wav", "a2.wav"]})
    await hass.async_block_till_done()
    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    assert ring_calls(script_calls)[0].data["variables"]["sounds"] == ["a1.wav", "a2.wav"]


async def test_device_pool_keeps_its_own_sounds(hass, make_entry, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_entry(ring_devices=[{"entity": PERSON, "sounds": ["chime.mp3"]}])
    await setup_entry(hass, entry)
    await press(hass, entity_id(hass, entry, "test"))
    assert ring_calls(script_calls)[0].data["variables"]["sounds"] == ["chime.mp3"]


async def test_ring_when_unknown_can_be_turned_off(hass, make_entry, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_entry()
    await setup_entry(hass, entry)
    switch = entity_id(hass, entry, "ring_when_unknown")
    assert hass.states.get(switch).state == "on"  # default: never miss an alarm
    hass.states.async_set(FOCUS, "unavailable")
    await hass.async_block_till_done()
    asleep = entity_id(hass, entry, "asleep")
    assert hass.states.get(asleep).state == "on"
    await hass.services.async_call("switch", "turn_off", {"entity_id": switch}, blocking=True)
    await hass.async_block_till_done()
    state = hass.states.get(asleep)
    assert state.state == "off"
    assert state.attributes["assumed"] is True
    await add_alarm(hass, entry, "06:30:00")
    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    assert ring_calls(script_calls) == []
    # A readable sensor still counts.
    hass.states.async_set(FOCUS, "on")
    await hass.async_block_till_done()
    assert hass.states.get(asleep).state == "on"


async def _switch_off_unknown(hass, entry) -> None:
    await hass.services.async_call(
        "switch", "turn_off", {"entity_id": entity_id(hass, entry, "ring_when_unknown")}, blocking=True
    )
    await hass.async_block_till_done()


async def test_turning_unknown_off_ends_an_assumed_ring(hass, make_entry, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    hass.states.async_set(FOCUS, "unavailable")
    entry = await ring_at_630(hass, make_entry, freezer)
    ringing = entity_id(hass, entry, "ringing")
    assert hass.states.get(ringing).state == "on"
    await _switch_off_unknown(hass, entry)
    state = hass.states.get(ringing)
    assert state.state == "off"
    assert state.attributes["last_end_reason"] == "awake"
    assert hass.states.get(entity_id(hass, entry, "asleep")).state == "off"


async def test_unknown_off_keeps_a_ring_through_a_restart(hass, make_entry, script_calls, freezer) -> None:
    entry = await ring_at_630(hass, make_entry, freezer)  # Focus reads on
    await _switch_off_unknown(hass, entry)
    ringing = entity_id(hass, entry, "ringing")
    assert hass.states.get(ringing).state == "on"
    hass.states.async_remove(FOCUS)  # no state yet while Home Assistant starts
    await restart(hass, entry, freezer, local(2026, 11, 26, 6, 40))
    await started(hass)
    assert hass.states.get(ringing).state == "on"
    assert hass.states.get(entity_id(hass, entry, "asleep")).state == "on"
    assert len(ring_calls(script_calls)) == 2  # started again
    # A dropout during the ring does not end it either.
    hass.states.async_set(FOCUS, "unavailable")
    await hass.async_block_till_done()
    assert hass.states.get(ringing).state == "on"
    # Once the ring ends, unknown counts as awake again.
    await press(hass, entity_id(hass, entry, "stop"))
    assert hass.states.get(entity_id(hass, entry, "asleep")).state == "off"


async def test_test_button_rings_with_unknown_off(hass, make_entry, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    hass.states.async_set(FOCUS, "unavailable")
    entry = make_entry()
    await setup_entry(hass, entry)
    await _switch_off_unknown(hass, entry)
    await press(hass, entity_id(hass, entry, "test"))
    assert hass.states.get(entity_id(hass, entry, "ringing")).state == "on"
    assert len(ring_calls(script_calls)) == 1
