"""Scheduling and ringing tests, with Home Assistant running."""

from __future__ import annotations

from datetime import datetime

from freezegun.api import FrozenDateTimeFactory
from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr, entity_registry as er
from homeassistant.util import dt as dt_util
import pytest
from pytest_homeassistant_custom_component.common import async_capture_events, async_fire_time_changed

from custom_components.wakeup.const import DOMAIN

from .conftest import BED, FOCUS, PERSON, add_city, entity_id, setup_entry

pytestmark = pytest.mark.usefixtures("base_states")


def local(y: int, mo: int, d: int, h: int, mi: int, s: int = 0) -> datetime:
    return datetime(y, mo, d, h, mi, s, tzinfo=dt_util.get_default_time_zone())


async def move(hass: HomeAssistant, freezer: FrozenDateTimeFactory, when: datetime) -> None:
    freezer.move_to(when)
    async_fire_time_changed(hass, when)
    await hass.async_block_till_done()


async def press(hass: HomeAssistant, entity: str) -> None:
    await hass.services.async_call("button", "press", {"entity_id": entity}, blocking=True)
    await hass.async_block_till_done()


async def add_alarm(hass, entry, at: str = "07:00:00", repeat: str = "every_day") -> str:
    """Press New alarm, then switch it on at a time; returns the alarm ID."""
    await press(hass, entity_id(hass, entry, "new_alarm"))
    alarm_id = next(iter(entry.subentries.values())).data["alarms"][-1]["id"]
    await hass.services.async_call(
        "time", "set_value", {"entity_id": entity_id(hass, entry, f"alarm_{alarm_id}_time"), "time": at}, blocking=True
    )
    await hass.services.async_call(
        "select",
        "select_option",
        {"entity_id": entity_id(hass, entry, f"alarm_{alarm_id}_repeat"), "option": repeat},
        blocking=True,
    )
    await hass.services.async_call(
        "switch", "turn_on", {"entity_id": entity_id(hass, entry, f"alarm_{alarm_id}")}, blocking=True
    )
    await hass.async_block_till_done()
    return alarm_id


async def test_setup_creates_device_and_entities(hass, make_entry) -> None:
    entry = make_entry()
    await setup_entry(hass, entry)
    subentry_id = next(iter(entry.subentries))
    device = dr.async_get(hass).async_get_device_by_identifier((DOMAIN, subentry_id), entry.entry_id)
    assert device is not None
    assert device.name == "Alex wake-up"
    assert device.config_subentry_id == subentry_id
    entities = er.async_entries_for_device(er.async_get(hass), device.id)
    keys = {e.unique_id.split("-", 1)[1] for e in entities}
    assert {
        "asleep",
        "ringing",
        "alarm_state",
        "next_alarm",
        "next_fajr_alarm",
        "next_dhuhr_alarm",
        "snoozes_left",
        "snoozed_until",
        "stop",
        "snooze",
        "test",
        "new_alarm",
        "before_fajr",
        "lights_lead",
        "snooze_minutes",
        "snooze_limit",
        "city",
        "ring_duration",
        "fajr",
        "dhuhr",
        "jummah",
        "use_binary_sensor_alex_focus",
        "use_binary_sensor_alex_bed",
        "ring_person_alex",
        "ring_person_alex_sound",
        "sound_a1_wav",
        "sound_a3_wav",
    } <= keys
    assert hass.states.get(entity_id(hass, entry, "asleep")).state == "on"
    assert hass.states.get(entity_id(hass, entry, "ringing")).state == "off"
    assert hass.states.get(entity_id(hass, entry, "alarm_state")).state == "idle"
    assert hass.states.get(entity_id(hass, entry, "snoozes_left")).state == "3"
    assert hass.states.get(entity_id(hass, entry, "ring_duration")).state == "30"


async def test_clock_alarm_rings_with_contract(hass, make_entry, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_entry()
    await setup_entry(hass, entry)
    events = async_capture_events(hass, "wakeup_alarm")
    alarm_id = await add_alarm(hass, entry, "06:30:00")
    switch = entity_id(hass, entry, f"alarm_{alarm_id}")
    assert hass.states.get(switch).state == "on"
    next_alarm = hass.states.get(entity_id(hass, entry, "next_alarm"))
    assert dt_util.parse_datetime(next_alarm.state) == local(2026, 11, 26, 6, 30)
    assert next_alarm.attributes["alarm"] == "Alarm 1"

    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    assert len(script_calls) == 1
    call = script_calls[0]
    assert call.data["entity_id"] == "script.wake_up"
    variables = call.data["variables"]
    ringing = entity_id(hass, entry, "ringing")
    state = hass.states.get(ringing)
    assert state.state == "on"
    assert variables["ring_id"] == state.attributes["ring_id"]
    assert variables["person"] == PERSON
    assert variables["ringing_entity"] == ringing
    assert variables["asleep_entity"] == entity_id(hass, entry, "asleep")
    assert variables["ring_devices"] == [PERSON]
    assert variables["sounds"] == ["a1.wav", "a2.wav", "a3.wav"]
    assert variables["duration_minutes"] == 30
    assert variables["title"] == "Alarm 1"
    assert variables["snooze_minutes"] == 5
    assert variables["snooze_limit"] == 3
    assert "ringing_flag" not in variables
    assert len(events) == 1
    assert events[0].data["kind"] == "clock"
    # Planned again for tomorrow.
    assert dt_util.parse_datetime(hass.states.get(entity_id(hass, entry, "next_alarm")).state) == local(
        2026, 11, 27, 6, 30
    )


async def test_awake_person_is_not_rung(hass, make_entry, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_entry()
    await setup_entry(hass, entry)
    await add_alarm(hass, entry, "06:30:00")
    hass.states.async_set(FOCUS, "off")
    await hass.async_block_till_done()
    assert hass.states.get(entity_id(hass, entry, "asleep")).state == "off"
    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    assert script_calls == []


async def test_dead_sensors_count_as_asleep(hass, make_entry, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_entry()
    await setup_entry(hass, entry)
    hass.states.async_set(FOCUS, "unavailable")
    await hass.async_block_till_done()
    asleep = hass.states.get(entity_id(hass, entry, "asleep"))
    assert asleep.state == "on"
    assert asleep.attributes["assumed"] is True
    await hass.services.async_call(
        "select", "select_option", {"entity_id": entity_id(hass, entry, "ring_duration"), "option": "indefinite"}, blocking=True
    )
    await add_alarm(hass, entry, "06:30:00")
    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    assert script_calls[0].data["variables"]["duration_minutes"] == 60


async def test_turning_a_sensor_off_in_the_dashboard(hass, make_entry) -> None:
    entry = make_entry(asleep_mode="all")
    hass.states.async_set(BED, "off")
    await setup_entry(hass, entry)
    assert hass.states.get(entity_id(hass, entry, "asleep")).state == "off"
    await hass.services.async_call(
        "switch", "turn_off", {"entity_id": entity_id(hass, entry, "use_binary_sensor_alex_bed")}, blocking=True
    )
    await hass.async_block_till_done()
    assert hass.states.get(entity_id(hass, entry, "asleep")).state == "on"


async def test_once_alarm_switches_itself_off(hass, make_entry, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_entry()
    await setup_entry(hass, entry)
    alarm_id = await add_alarm(hass, entry, "06:30:00", "once")
    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    assert len(script_calls) == 1
    assert hass.states.get(entity_id(hass, entry, f"alarm_{alarm_id}")).state == "off"
    assert hass.states.get(entity_id(hass, entry, "next_alarm")).state == "unknown"


async def test_stop_snooze_and_limits(hass, make_entry, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_entry()
    await setup_entry(hass, entry)
    stops = async_capture_events(hass, "wakeup_stop")
    snoozes = async_capture_events(hass, "wakeup_snooze")
    await hass.services.async_call(
        "number", "set_value", {"entity_id": entity_id(hass, entry, "snooze_limit"), "value": 2}, blocking=True
    )
    await press(hass, entity_id(hass, entry, "test"))
    ringing = entity_id(hass, entry, "ringing")
    assert hass.states.get(ringing).state == "on"
    assert script_calls[-1].data["variables"]["asleep_entity"] == ringing  # a test rings while awake
    assert script_calls[-1].data["variables"]["duration_minutes"] == 1

    await press(hass, entity_id(hass, entry, "snooze"))
    state = hass.states.get(ringing)
    assert state.attributes["snoozes"] == 1
    assert state.attributes["snoozes_left"] == 1
    assert hass.states.get(entity_id(hass, entry, "alarm_state")).state == "snoozed"
    assert hass.states.get(entity_id(hass, entry, "snoozes_left")).state == "1"
    assert len(snoozes) == 1 and snoozes[0].data == {"person": PERSON, "source": "wakeup"}
    # A press during the snooze does nothing.
    await press(hass, entity_id(hass, entry, "snooze"))
    assert hass.states.get(ringing).attributes["snoozes"] == 1

    await move(hass, freezer, local(2026, 11, 26, 6, 5, 1))
    assert hass.states.get(entity_id(hass, entry, "alarm_state")).state == "ringing"
    await press(hass, entity_id(hass, entry, "snooze"))
    await move(hass, freezer, local(2026, 11, 26, 6, 10, 2))
    await press(hass, entity_id(hass, entry, "snooze"))  # limit reached
    assert hass.states.get(ringing).attributes["snoozes"] == 2
    assert hass.states.get(entity_id(hass, entry, "snoozes_left")).state == "0"
    assert hass.states.get(entity_id(hass, entry, "alarm_state")).state == "ringing"

    await press(hass, entity_id(hass, entry, "stop"))
    state = hass.states.get(ringing)
    assert state.state == "off"
    assert "ring_id" not in state.attributes
    assert state.attributes["last_end_reason"] == "stopped"
    assert len(stops) == 1 and stops[0].data["source"] == "wakeup"


async def test_snooze_extends_the_deadline(hass, make_entry, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_entry()
    await setup_entry(hass, entry)
    await press(hass, entity_id(hass, entry, "test"))  # 1 minute, ends 60 s after the deadline
    await press(hass, entity_id(hass, entry, "snooze"))
    await move(hass, freezer, local(2026, 11, 26, 6, 2, 30))
    assert hass.states.get(entity_id(hass, entry, "ringing")).state == "on"  # 1 + 5 min + grace
    await move(hass, freezer, local(2026, 11, 26, 6, 7, 1))
    state = hass.states.get(entity_id(hass, entry, "ringing"))
    assert state.state == "off"
    assert state.attributes["last_end_reason"] == "duration"


async def test_phone_buttons_only_for_this_person(hass, make_entry, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_entry()
    await setup_entry(hass, entry)
    stops = async_capture_events(hass, "wakeup_stop")
    await press(hass, entity_id(hass, entry, "test"))
    ringing = entity_id(hass, entry, "ringing")
    hass.bus.async_fire(
        "mobile_app_notification_action", {"action": "WAKEUP_STOP", "action_data": {"person": "person.sam"}}
    )
    hass.bus.async_fire("mobile_app_notification_action", {"action": "WAKEUP_STOP"})
    hass.bus.async_fire("wakeup_stop", {"person": "person.sam"})
    hass.bus.async_fire("wakeup_snooze", {"person": "person.sam"})
    await hass.async_block_till_done()
    assert hass.states.get(ringing).state == "on"
    assert hass.states.get(ringing).attributes["snoozes"] == 0

    hass.bus.async_fire(
        "mobile_app_notification_action", {"action": "WAKEUP_SNOOZE", "action_data": {"person": PERSON}}
    )
    await hass.async_block_till_done()
    assert hass.states.get(ringing).attributes["snoozes"] == 1
    hass.bus.async_fire("wakeup_snooze", {"person": PERSON, "source": "wakeup"})  # our own echo
    await hass.async_block_till_done()
    assert hass.states.get(ringing).attributes["snoozes"] == 1

    hass.bus.async_fire(
        "mobile_app_notification_action", {"action": "WAKEUP_STOP", "action_data": {"person": PERSON}}
    )
    await hass.async_block_till_done()
    assert hass.states.get(ringing).state == "off"
    # The stop came from the phone, which the script heard itself: no echo event.
    assert [e for e in stops if e.data.get("source") == "wakeup"] == []


async def test_external_stop_event_and_services(hass, make_entry, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_entry()
    await setup_entry(hass, entry)
    ringing = entity_id(hass, entry, "ringing")
    await press(hass, entity_id(hass, entry, "test"))
    hass.bus.async_fire("wakeup_stop", {"person": PERSON})
    await hass.async_block_till_done()
    assert hass.states.get(ringing).state == "off"

    await press(hass, entity_id(hass, entry, "test"))
    await hass.services.async_call("wakeup", "snooze", {"person": PERSON}, blocking=True)
    assert hass.states.get(ringing).attributes["snoozes"] == 1
    await hass.services.async_call("wakeup", "stop", {"person": PERSON}, blocking=True)
    assert hass.states.get(ringing).state == "off"
    with pytest.raises(Exception, match="not set up"):
        await hass.services.async_call("wakeup", "stop", {"person": "person.sam"}, blocking=True)


async def test_waking_up_ends_the_ring(hass, make_entry, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_entry()
    await setup_entry(hass, entry)
    await add_alarm(hass, entry, "06:30:00")
    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    ringing = entity_id(hass, entry, "ringing")
    assert hass.states.get(ringing).state == "on"
    hass.states.async_set(FOCUS, "off")
    await hass.async_block_till_done()
    assert hass.states.get(ringing).state == "off"
    assert hass.states.get(ringing).attributes["last_end_reason"] == "awake"


async def test_newer_alarm_replaces_ring_id(hass, make_entry, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_entry()
    await setup_entry(hass, entry)
    await press(hass, entity_id(hass, entry, "test"))
    first = hass.states.get(entity_id(hass, entry, "ringing")).attributes["ring_id"]
    await press(hass, entity_id(hass, entry, "test"))
    second = hass.states.get(entity_id(hass, entry, "ringing")).attributes["ring_id"]
    assert first != second
    assert script_calls[-1].data["variables"]["ring_id"] == second


async def test_sound_per_device_makes_one_run_each(hass, make_entry, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    hass.states.async_set("media_player.bedside", "idle", {"friendly_name": "Bedside"})
    entry = make_entry(
        ring_devices=[
            {"entity": PERSON, "volume": 0.7},
            {"entity": "media_player.bedside", "sounds": ["a3.wav"], "repeat_seconds": 60},
        ],
        ringing_flag="input_boolean.alex_alarm_active",
        snooze_timer="timer.alex_snooze",
    )
    await setup_entry(hass, entry)
    await hass.services.async_call(
        "switch", "turn_off", {"entity_id": entity_id(hass, entry, "sound_a2_wav")}, blocking=True
    )
    await press(hass, entity_id(hass, entry, "test"))
    runs = [c.data["variables"] for c in script_calls]
    assert len(runs) == 2
    assert runs[0]["ring_devices"] == [PERSON]
    assert runs[0]["sounds"] == ["a1.wav", "a3.wav"]
    assert runs[0]["volume"] == 0.7
    assert "repeat_every" not in runs[0]
    assert runs[1]["ring_devices"] == ["media_player.bedside"]
    assert runs[1]["sounds"] == ["a3.wav"]
    assert runs[1]["repeat_every"] == 60
    assert runs[0]["ring_id"] == runs[1]["ring_id"]
    assert runs[0]["ringing_flag"] == "input_boolean.alex_alarm_active"
    assert runs[1]["snooze_timer"] == "timer.alex_snooze"

    # A device's chosen sound, and a device switched off.
    script_calls.clear()
    await hass.services.async_call(
        "select",
        "select_option",
        {"entity_id": entity_id(hass, entry, "ring_person_alex_sound"), "option": "a2.wav"},
        blocking=True,
    )
    await hass.services.async_call(
        "switch", "turn_off", {"entity_id": entity_id(hass, entry, "ring_media_player_bedside")}, blocking=True
    )
    await press(hass, entity_id(hass, entry, "test"))
    assert [c.data["variables"]["sounds"] for c in script_calls] == [["a2.wav"]]


async def test_alarm_sound_overrides_devices(hass, make_entry, script_calls, freezer) -> None:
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
    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    assert script_calls[0].data["variables"]["sounds"] == ["a3.wav"]


async def test_missing_ring_script_is_reported(hass, make_entry, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_entry({"ring_script": "script.does_not_exist"})
    await setup_entry(hass, entry)
    events = async_capture_events(hass, "wakeup_alarm")
    await press(hass, entity_id(hass, entry, "test"))
    assert script_calls == []
    assert len(events) == 1  # the event still fires, for the home's own automations
    from homeassistant.components import persistent_notification

    # Nothing could ring (#33): the notification names the device and why.
    notes = persistent_notification._async_get_or_create_notifications(hass)
    note = notes[f"wakeup_nothing_rang_{next(iter(entry.subentries))}"]
    assert "script.does_not_exist does not exist" in note["message"]
    assert hass.states.get(entity_id(hass, entry, "ringing")).state == "on"  # Stop still works


async def test_prayer_alarms_with_offsets_and_jummah(hass, make_entry, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 2, 0))  # Thursday
    city = add_city(
        hass, "Example City", local(2026, 11, 26, 5, 0).isoformat(), local(2026, 11, 26, 12, 0).isoformat()
    )
    entry = make_entry({"prayer_entry": city.entry_id})
    await setup_entry(hass, entry)
    assert hass.states.get(entity_id(hass, entry, "city")).state == "Example City"
    for key, value in (("before_fajr", 80), ("before_dhuhr", 10), ("before_jummah", 45)):
        await hass.services.async_call(
            "number", "set_value", {"entity_id": entity_id(hass, entry, key), "value": value}, blocking=True
        )
    for key in ("fajr", "dhuhr", "jummah"):
        await hass.services.async_call("switch", "turn_on", {"entity_id": entity_id(hass, entry, key)}, blocking=True)
    await hass.async_block_till_done()
    fajr = hass.states.get(entity_id(hass, entry, "next_fajr_alarm"))
    assert dt_util.parse_datetime(fajr.state) == local(2026, 11, 26, 3, 40)
    assert fajr.attributes["estimated"] is False
    dhuhr = hass.states.get(entity_id(hass, entry, "next_dhuhr_alarm"))
    assert dt_util.parse_datetime(dhuhr.state) == local(2026, 11, 26, 11, 50)

    await move(hass, freezer, local(2026, 11, 26, 3, 40))
    assert script_calls[-1].data["variables"]["title"] == "Fajr"
    await press(hass, entity_id(hass, entry, "stop"))
    await move(hass, freezer, local(2026, 11, 26, 11, 50))
    assert script_calls[-1].data["variables"]["title"] == "Dhuhr"
    await press(hass, entity_id(hass, entry, "stop"))
    # After Dhuhr, the sensor still shows Thursday: Friday is estimated with the Jummah offset.
    dhuhr = hass.states.get(entity_id(hass, entry, "next_dhuhr_alarm"))
    assert dt_util.parse_datetime(dhuhr.state) == local(2026, 11, 27, 11, 15)
    assert dhuhr.attributes["prayer"] == "jummah"
    assert dhuhr.attributes["estimated"] is True
    # The sensor updates to Friday's real time: the plan follows.
    sensor = er.async_get(hass).async_get_entity_id("sensor", "islamic_prayer_times", f"{city.entry_id}-Dhuhr")
    hass.states.async_set(sensor, local(2026, 11, 27, 12, 2).isoformat())
    await hass.async_block_till_done()
    dhuhr = hass.states.get(entity_id(hass, entry, "next_dhuhr_alarm"))
    assert dt_util.parse_datetime(dhuhr.state) == local(2026, 11, 27, 11, 17)
    assert dhuhr.attributes["estimated"] is False


async def test_lights_before_the_alarm(hass, make_entry, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    group = {
        "id": "g1",
        "name": "Bedroom",
        "lights": ["light.bedside"],
        "light_areas": [],
        "brightness_pct": 80,
        "color_temp_kelvin": 3000,
        "transition": 30,
        "turn_off": ["fan.bedroom"],
        "only_when": ["switch.bedroom_ac"],
    }
    entry = make_entry(wake_groups=[group])
    await setup_entry(hass, entry)
    await add_alarm(hass, entry, "06:30:00")
    await move(hass, freezer, local(2026, 11, 26, 6, 25))
    lights = [c for c in script_calls if c.data["entity_id"] == "script.wake_lights"]
    assert len(lights) == 1
    assert lights[0].data["variables"] == {
        "name": "Bedroom",
        "lights": ["light.bedside"],
        "light_areas": [],
        "turn_off": ["fan.bedroom"],
        "brightness_pct": 80,
        "color_temp_kelvin": 3000,
        "transition": 30,
    }


@pytest.mark.parametrize(
    ("change", "expected"),
    [
        ("away", 0),
        ("ac_off", 0),
        ("group_off", 0),
        ("awake", 0),
        ("other_city", 0),
    ],
)
async def test_lights_conditions(hass, make_entry, script_calls, freezer, change, expected) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    home_city = add_city(hass, "Home Town", local(2026, 11, 26, 5, 0).isoformat(), local(2026, 11, 26, 12, 0).isoformat())
    other = add_city(hass, "Far Town", local(2026, 11, 26, 5, 0).isoformat(), local(2026, 11, 26, 12, 0).isoformat())
    group = {"id": "g1", "name": "Bedroom", "lights": ["light.bedside"], "only_when": ["switch.bedroom_ac"]}
    entry = make_entry({"prayer_entry": home_city.entry_id}, wake_groups=[group])
    await setup_entry(hass, entry)
    await add_alarm(hass, entry, "06:30:00")
    if change == "away":
        hass.states.async_set(PERSON, "not_home")
    elif change == "ac_off":
        hass.states.async_set("switch.bedroom_ac", "off")
    elif change == "group_off":
        await hass.services.async_call("switch", "turn_off", {"entity_id": entity_id(hass, entry, "wake_g1")}, blocking=True)
    elif change == "awake":
        hass.states.async_set(FOCUS, "off")
    elif change == "other_city":
        await hass.services.async_call(
            "select", "select_option", {"entity_id": entity_id(hass, entry, "city"), "option": other.title}, blocking=True
        )
    await hass.async_block_till_done()
    await move(hass, freezer, local(2026, 11, 26, 6, 25))
    lights = [c for c in script_calls if c.data["entity_id"] == "script.wake_lights"]
    assert len(lights) == expected


async def test_catch_up_after_restart(hass, make_entry, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_entry()
    await setup_entry(hass, entry)
    await add_alarm(hass, entry, "06:30:00")
    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    # Home Assistant was down at 06:30 and is back at 06:36.
    freezer.move_to(local(2026, 11, 26, 6, 36))
    await setup_entry(hass, entry)
    assert len(script_calls) == 1
    assert script_calls[0].data["variables"]["title"] == "Alarm 1"
    # Not twice (the ring is stopped first: a ring still going would start its script again).
    await press(hass, entity_id(hass, entry, "stop"))
    assert await hass.config_entries.async_unload(entry.entry_id)
    await setup_entry(hass, entry)
    assert len(script_calls) == 1


async def test_no_catch_up_after_ten_minutes(hass, make_entry, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_entry()
    await setup_entry(hass, entry)
    await add_alarm(hass, entry, "06:30:00")
    assert await hass.config_entries.async_unload(entry.entry_id)
    freezer.move_to(local(2026, 11, 26, 6, 45))
    await setup_entry(hass, entry)
    assert script_calls == []


async def test_delete_alarm_removes_its_entities(hass, make_entry, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_entry()
    await setup_entry(hass, entry)
    alarm_id = await add_alarm(hass, entry, "06:30:00")
    switch = entity_id(hass, entry, f"alarm_{alarm_id}")
    await press(hass, entity_id(hass, entry, f"alarm_{alarm_id}_delete"))
    assert next(iter(entry.subentries.values())).data["alarms"] == []
    assert er.async_get(hass).async_get(switch) is None
    assert hass.states.get(entity_id(hass, entry, "next_alarm")).state == "unknown"


async def test_settings_survive_a_reload(hass, make_entry, freezer) -> None:
    entry = make_entry()
    await setup_entry(hass, entry)
    await hass.services.async_call(
        "number", "set_value", {"entity_id": entity_id(hass, entry, "lights_lead"), "value": 15}, blocking=True
    )
    await hass.services.async_call(
        "switch", "turn_off", {"entity_id": entity_id(hass, entry, "sound_a1_wav")}, blocking=True
    )
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert hass.states.get(entity_id(hass, entry, "lights_lead")).state == "15.0"
    assert hass.states.get(entity_id(hass, entry, "sound_a1_wav")).state == "off"


async def test_removed_sound_removes_its_switch(hass, make_entry) -> None:
    entry = make_entry()
    await setup_entry(hass, entry)
    switch = entity_id(hass, entry, "sound_a3_wav")
    hass.config_entries.async_update_entry(entry, options={**entry.options, "sounds": ["a1.wav"]})
    await hass.async_block_till_done()
    assert er.async_get(hass).async_get(switch) is None


async def test_rename_alarm_switch_names_the_alarm(hass, make_entry, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_entry()
    await setup_entry(hass, entry)
    alarm_id = await add_alarm(hass, entry, "06:30:00")
    er.async_get(hass).async_update_entity(entity_id(hass, entry, f"alarm_{alarm_id}"), name="Work")
    await hass.async_block_till_done()
    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    assert script_calls[0].data["variables"]["title"] == "Work"


async def test_unload(hass, make_entry) -> None:
    entry = make_entry()
    await setup_entry(hass, entry)
    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    assert hass.states.get("binary_sensor.alex_wake_up_ringing").state == "unavailable"


async def test_diagnostics(hass, make_entry) -> None:
    from custom_components.wakeup.diagnostics import async_get_config_entry_diagnostics

    entry = make_entry()
    await setup_entry(hass, entry)
    result = await async_get_config_entry_diagnostics(hass, entry)
    assert result["options"]["sounds"] == ["a1.wav", "a2.wav", "a3.wav"]
    assert len(result["people"]) == 1

