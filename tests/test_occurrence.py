"""One occurrence of an alarm, ringing part (ARCHITECTURE.md "Worked examples" 1, 4, 5, 7). Names are made up."""

from __future__ import annotations

from datetime import datetime
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util
import pytest
from pytest_homeassistant_custom_component.common import (
    async_capture_events,
    async_fire_time_changed,
    async_mock_service,
)

from custom_components.wakeup.const import DOMAIN

from .conftest import FOCUS, PERSON, SCRIPT_DEVICE, entity_id, make_v3_entry, make_v4_entry, setup_entry
from .test_alarms import local, move, press
from .test_review import restart, started
from .test_ringer import add_phone, link_trackers
from .test_websocket import error

pytestmark = pytest.mark.usefixtures("base_states")

MIDNIGHT = "sensor.city_a_midnight"
BED = "binary_sensor.bed_alex"
AC = "climate.bedroom"
ECHO = "media_player.echo_show"
BELL = "amzn_sfx_church_bell_1x_02"
NIGHT_SET = {
    "condition": "and",
    "conditions": [
        {"condition": "state", "entity_id": BED, "state": "on"},
        {"condition": "not", "conditions": [{"condition": "state", "entity_id": AC, "state": "off"}]},
        {"condition": "time", "after": "21:00", "before": "12:00"},
    ],
}


def alarm(alarm_id: str, name: str, when: dict[str, Any], **fields: Any) -> dict[str, Any]:
    return {
        "id": alarm_id,
        "name": name,
        "when": when,
        "repeat": "every_day",
        "days": [],
        "window": None,
        "conditions": None,
        "devices": None,
        "ring_minutes": None,
        "snooze": None,
        "actions": [],
        **fields,
    }


def values(**fields: Any) -> dict[str, Any]:
    return {"enabled": True, "time": "07:00:00", "repeat": "every_day", "sound": "random", "trigger": None, "offset": 0, **fields}


def entity_trigger(trigger_id: str, label: str, entity: str, place: str | None = None, attribute: str | None = None) -> dict[str, Any]:
    return {"id": trigger_id, "label": label, "place": place, "kind": "entity_time", "entity": entity, "attribute": attribute}


def next_alarm(hass: HomeAssistant, entry) -> datetime | None:
    state = hass.states.get(entity_id(hass, entry, "next_alarm")).state
    return dt_util.parse_datetime(state) if state not in ("unknown", "unavailable") else None


def ringing(hass: HomeAssistant, entry) -> bool:
    return hass.states.get(entity_id(hass, entry, "ringing")).state == "on"


def ring_calls(calls) -> list:
    return [c for c in calls if c.data.get("entity_id") == "script.wake_up"]


# ----- 1. the owner's night alarm (ringing part) -----


async def night_entry(hass: HomeAssistant, midnight_utc: str):
    hass.states.async_set(MIDNIGHT, midnight_utc, {"device_class": "timestamp"})
    hass.states.async_set(BED, "on", {"friendly_name": "Alex bed"})
    hass.states.async_set(AC, "cool", {"friendly_name": "Bedroom"})
    hass.states.async_set(ECHO, "idle", {"friendly_name": "Echo Show"})
    echo = {"id": "echo", "entity": ECHO, "way": "alexa", "alexa_type": "sound"}
    night = alarm(
        "night",
        "Night",
        {"kind": "trigger", "trigger": "midnight01", "offset": 15},
        conditions=NIGHT_SET,
        devices=[{"device": "echo", "sound": BELL, "volume": None}],
        ring_minutes=45,
        snooze={"enabled": True, "minutes": 7, "count": 6},
    )
    entry = await make_v4_entry(
        hass,
        triggers=[entity_trigger("midnight01", "Midnight", MIDNIGHT)],
        store={"alarms": {"night": values(trigger="midnight01", offset=15)}},
        ring_devices=[echo, {"id": "ringscript", "entity": PERSON, "way": "script", "script": "script.wake_up"}],
        alarms=[night],
    )
    await setup_entry(hass, entry)
    return entry


async def test_night_alarm_rolls_over_rings_on_the_echo_and_snoozes_six_times(hass, freezer, script_calls) -> None:
    play = async_mock_service(hass, "media_player", "play_media")
    ended = async_capture_events(hass, "wakeup_ring_ended")
    freezer.move_to(local(2026, 11, 26, 22, 0))
    entry = await night_entry(hass, "2026-11-26T20:52:00+00:00")  # 23:52 local
    assert next_alarm(hass, entry) == local(2026, 11, 27, 0, 7)

    # One second after Islamic midnight the sensor moves to the next day's 23:53: the 00:07 ring stays.
    await move(hass, freezer, local(2026, 11, 26, 23, 52, 1))
    hass.states.async_set(MIDNIGHT, "2026-11-27T20:53:00+00:00", {"device_class": "timestamp"})
    await hass.async_block_till_done()
    assert next_alarm(hass, entry) == local(2026, 11, 27, 0, 7)

    await move(hass, freezer, local(2026, 11, 27, 0, 7))
    assert ringing(hass, entry)
    assert hass.states.get(entity_id(hass, entry, "ringing")).attributes["alarm"] == "Night"
    assert play and play[0].data == {"entity_id": ECHO, "media_content_type": "sound", "media_content_id": BELL}
    assert not ring_calls(script_calls)  # the alarm rings only its own devices
    # Planned again for the next night (the sensor's new value).
    assert next_alarm(hass, entry) == local(2026, 11, 28, 0, 8)

    # Six snoozes of 7 minutes; the seventh is refused and the ring goes on.
    now = local(2026, 11, 27, 0, 8)
    for number in range(6):
        await move(hass, freezer, now)
        await press(hass, entity_id(hass, entry, "snooze"))
        assert hass.states.get(entity_id(hass, entry, "alarm_state")).state == "snoozed", number
        now = now.replace(minute=now.minute + 8)
        await move(hass, freezer, now)
        assert hass.states.get(entity_id(hass, entry, "alarm_state")).state == "ringing"
    await press(hass, entity_id(hass, entry, "snooze"))
    assert hass.states.get(entity_id(hass, entry, "alarm_state")).state == "ringing"
    assert hass.states.get(entity_id(hass, entry, "snoozes_left")).state == "0"

    # 45 minutes plus six snoozes of 7: deadline 01:34, ended 60 s later with reason duration.
    await move(hass, freezer, local(2026, 11, 27, 1, 34, 30))
    assert ringing(hass, entry)
    await move(hass, freezer, local(2026, 11, 27, 1, 35, 1))
    assert not ringing(hass, entry)
    assert ended[-1].data["reason"] == "duration"


async def test_night_alarm_kept_over_a_restart_and_a_rollover_while_stopped(hass, freezer) -> None:
    play = async_mock_service(hass, "media_player", "play_media")
    freezer.move_to(local(2026, 11, 26, 22, 0))
    entry = await night_entry(hass, "2026-11-26T20:52:00+00:00")
    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    # Home Assistant was down at Islamic midnight: the sensor already shows the next day's time.
    hass.states.async_set(MIDNIGHT, "2026-11-27T20:53:00+00:00", {"device_class": "timestamp"})
    await restart(hass, entry, freezer, local(2026, 11, 26, 23, 58))
    await started(hass)
    assert next_alarm(hass, entry) == local(2026, 11, 27, 0, 7)
    await move(hass, freezer, local(2026, 11, 27, 0, 7))
    assert ringing(hass, entry) and play


async def test_night_alarm_outside_the_time_window_does_not_ring(hass, freezer) -> None:
    play = async_mock_service(hass, "media_player", "play_media")
    freezer.move_to(local(2026, 11, 26, 19, 0))
    entry = await night_entry(hass, "2026-11-26T17:15:00+00:00")  # an earlier test value: 20:15
    assert next_alarm(hass, entry) == local(2026, 11, 26, 20, 30)
    await move(hass, freezer, local(2026, 11, 26, 20, 30))
    assert not ringing(hass, entry) and not play
    assert next_alarm(hass, entry) == local(2026, 11, 27, 20, 30)  # estimated, the same clock time


async def test_night_alarm_with_the_bed_empty_does_not_ring(hass, freezer) -> None:
    play = async_mock_service(hass, "media_player", "play_media")
    freezer.move_to(local(2026, 11, 26, 22, 0))
    entry = await night_entry(hass, "2026-11-26T20:52:00+00:00")
    hass.states.async_set(BED, "off")
    await move(hass, freezer, local(2026, 11, 27, 0, 7))
    assert not ringing(hass, entry) and not play


async def test_the_ring_ends_when_the_alarm_s_set_says_awake(hass, freezer) -> None:
    async_mock_service(hass, "media_player", "play_media")
    ended = async_capture_events(hass, "wakeup_ring_ended")
    freezer.move_to(local(2026, 11, 26, 22, 0))
    entry = await night_entry(hass, "2026-11-26T20:52:00+00:00")
    await move(hass, freezer, local(2026, 11, 27, 0, 7))
    assert ringing(hass, entry)
    hass.states.async_set(BED, "unavailable")  # unknown during a ring: it goes on
    await hass.async_block_till_done()
    assert ringing(hass, entry)
    hass.states.async_set(BED, "off")
    await hass.async_block_till_done()
    assert not ringing(hass, entry)
    assert ended[-1].data["reason"] == "awake"


# ----- 4. travelling -----


async def test_place_re_points_the_alarm_to_the_trigger_of_the_same_label(hass, freezer) -> None:
    """Worked example 4 on version 4 (places are objects, RULES.md 16): City C has no Fajr, so the
    alarm is held there (v0.3 kept City A's Fajr) and planned again back in City A."""
    freezer.move_to(local(2026, 11, 26, 22, 0))
    hass.states.async_set("sensor.city_a_fajr", "2026-11-27T01:40:00+00:00")  # 04:40
    hass.states.async_set("sensor.city_b_fajr", "2026-11-27T02:10:00+00:00")  # 05:10
    hass.states.async_set("sensor.city_c_dhuhr", "2026-11-27T09:00:00+00:00")
    entry = await make_v4_entry(
        hass,
        places=[{"id": "citya001", "name": "City A"}, {"id": "cityb001", "name": "City B"}, {"id": "cityc001", "name": "City C"}],
        triggers=[
            entity_trigger("fajra001", "Fajr", "sensor.city_a_fajr", "citya001"),
            entity_trigger("fajrb001", "Fajr", "sensor.city_b_fajr", "cityb001"),
            entity_trigger("dhuhrc01", "Dhuhr", "sensor.city_c_dhuhr", "cityc001"),
        ],
        store={"alarms": {"fajr": values(trigger="fajra001", offset=-20)}},
        alarms=[alarm("fajr", "Fajr", {"kind": "trigger", "trigger": "fajra001", "offset": -20})],
    )
    await setup_entry(hass, entry)
    assert next_alarm(hass, entry) == local(2026, 11, 27, 4, 20)
    place = entity_id(hass, entry, "city")
    assert hass.states.get(place).attributes["options"] == ["City A", "City B", "City C"]

    async def choose(option: str) -> None:
        await hass.services.async_call("select", "select_option", {"entity_id": place, "option": option}, blocking=True)
        await hass.async_block_till_done()

    await choose("City B")
    assert next_alarm(hass, entry) == local(2026, 11, 27, 4, 50)
    hass.states.async_set("sensor.city_b_fajr", "2026-11-27T02:12:00+00:00")  # City B's sensor is followed now
    await hass.async_block_till_done()
    assert next_alarm(hass, entry) == local(2026, 11, 27, 4, 52)
    await choose("City A")
    assert next_alarm(hass, entry) == local(2026, 11, 27, 4, 20)
    await choose("City C")  # no Fajr trigger there: held
    assert next_alarm(hass, entry) is None
    held = hass.states.get(entity_id(hass, entry, "alarm_fajr_next"))
    assert held.state == "unknown" and held.attributes["held"] == "No Fajr trigger in City C"
    await choose("City A")
    assert next_alarm(hass, entry) == local(2026, 11, 27, 4, 20)


# ----- 5. an event alarm -----


async def sunlight_entry(hass: HomeAssistant):
    hass.states.async_set("sensor.outdoor_lux", "100")
    sunlight = {
        "id": "sunlight",
        "label": "Sunlight",
        "place": None,
        "kind": "event",
        "trigger": {"platform": "numeric_state", "entity_id": "sensor.outdoor_lux", "above": 2000},
    }
    entry = await make_v3_entry(
        hass,
        triggers=[sunlight],
        store={"alarms": {"sun": values(trigger="sunlight", offset=5)}},
        alarms=[alarm("sun", "Sun", {"kind": "trigger", "trigger": "sunlight", "offset": 5}, window={"after": "05:00", "before": "10:00"})],
    )
    await setup_entry(hass, entry)
    return entry


async def lux(hass: HomeAssistant, value: str) -> None:
    hass.states.async_set("sensor.outdoor_lux", value)
    await hass.async_block_till_done()


async def test_event_alarm_rings_after_its_offset_once_per_window(hass, freezer, script_calls) -> None:
    freezer.move_to(local(2026, 11, 26, 5, 30))
    entry = await sunlight_entry(hass)
    assert next_alarm(hass, entry) is None  # an event alarm has no known next time
    await move(hass, freezer, local(2026, 11, 26, 6, 12))
    await lux(hass, "2500")
    assert next_alarm(hass, entry) == local(2026, 11, 26, 6, 17)
    await lux(hass, "100")
    await lux(hass, "2600")  # a second firing while it waits is ignored
    assert next_alarm(hass, entry) == local(2026, 11, 26, 6, 17)
    await move(hass, freezer, local(2026, 11, 26, 6, 17))
    assert ringing(hass, entry) and len(ring_calls(script_calls)) == 1
    await press(hass, entity_id(hass, entry, "stop"))
    await lux(hass, "100")
    await move(hass, freezer, local(2026, 11, 26, 7, 30))
    await lux(hass, "2500")  # a flapping sensor: rings once per day and window
    assert next_alarm(hass, entry) is None
    await move(hass, freezer, local(2026, 11, 26, 7, 40))
    assert not ringing(hass, entry) and len(ring_calls(script_calls)) == 1


async def test_event_alarm_outside_its_window_does_nothing(hass, freezer, script_calls) -> None:
    freezer.move_to(local(2026, 11, 26, 10, 59))
    entry = await sunlight_entry(hass)
    await move(hass, freezer, local(2026, 11, 26, 11, 0))
    await lux(hass, "2500")
    assert next_alarm(hass, entry) is None
    await move(hass, freezer, local(2026, 11, 26, 11, 6))
    assert not ringing(hass, entry) and not ring_calls(script_calls)


async def test_event_alarm_waiting_out_its_offset_survives_a_restart(hass, freezer, script_calls) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = await sunlight_entry(hass)
    await move(hass, freezer, local(2026, 11, 26, 6, 12))
    await lux(hass, "2500")
    await restart(hass, entry, freezer, local(2026, 11, 26, 6, 14))
    await started(hass)
    assert next_alarm(hass, entry) == local(2026, 11, 26, 6, 17)
    await move(hass, freezer, local(2026, 11, 26, 6, 17))
    assert ringing(hass, entry) and len(ring_calls(script_calls)) == 1


# ----- 7. sunrise plus an offset -----


async def test_sunrise_plus_ten_follows_corrections_and_keeps_today_at_the_rollover(hass, freezer, script_calls) -> None:
    freezer.move_to(local(2026, 11, 27, 5, 0))
    hass.states.async_set("sun.sun", "below_horizon", {"next_rising": "2026-11-27T04:05:00+00:00"})  # 07:05
    entry = await make_v4_entry(
        hass,
        triggers=[entity_trigger("sunrise1", "Sunrise", "sun.sun", attribute="next_rising")],
        store={"alarms": {"rise": values(trigger="sunrise1", offset=10)}},
        alarms=[alarm("rise", "Sunrise", {"kind": "trigger", "trigger": "sunrise1", "offset": 10})],
    )
    await setup_entry(hass, entry)
    assert next_alarm(hass, entry) == local(2026, 11, 27, 7, 15)
    await move(hass, freezer, local(2026, 11, 27, 6, 0))
    hass.states.async_set("sun.sun", "below_horizon", {"next_rising": "2026-11-27T04:07:00+00:00"})  # a correction
    await hass.async_block_till_done()
    assert next_alarm(hass, entry) == local(2026, 11, 27, 7, 17)
    await move(hass, freezer, local(2026, 11, 27, 7, 7))
    hass.states.async_set("sun.sun", "above_horizon", {"next_rising": "2026-11-28T04:08:00+00:00"})  # sunrise
    await hass.async_block_till_done()
    assert next_alarm(hass, entry) == local(2026, 11, 27, 7, 17)
    await move(hass, freezer, local(2026, 11, 27, 7, 17))
    assert ringing(hass, entry) and len(ring_calls(script_calls)) == 1
    assert next_alarm(hass, entry) == local(2026, 11, 28, 7, 18)


async def test_an_entity_time_alarm_does_not_ring_twice_within_an_hour(hass, freezer, script_calls) -> None:
    freezer.move_to(local(2026, 11, 26, 4, 0))
    hass.states.async_set("sensor.city_a_fajr", "2026-11-26T01:32:00+00:00")  # 04:32
    entry = await make_v3_entry(
        hass,
        triggers=[entity_trigger("fajra001", "Fajr", "sensor.city_a_fajr")],
        store={"alarms": {"fajr": values(trigger="fajra001", offset=0)}},
        alarms=[alarm("fajr", "Fajr", {"kind": "trigger", "trigger": "fajra001", "offset": 0})],
    )
    await setup_entry(hass, entry)
    await move(hass, freezer, local(2026, 11, 26, 4, 32))
    assert len(ring_calls(script_calls)) == 1
    await press(hass, entity_id(hass, entry, "stop"))
    hass.states.async_set("sensor.city_a_fajr", "2026-11-26T01:33:00+00:00")  # recomputed to 04:33 after the ring
    await hass.async_block_till_done()
    assert next_alarm(hass, entry) == local(2026, 11, 27, 4, 33)
    await move(hass, freezer, local(2026, 11, 26, 4, 34))
    assert len(ring_calls(script_calls)) == 1


# ----- per-alarm snooze off, clock alarms -----


async def test_snooze_off_is_refused_and_the_ring_goes_on(hass, freezer, script_calls, hass_ws_client) -> None:
    assert await async_setup_component(hass, DOMAIN, {})
    client = await hass_ws_client(hass)  # before the clock moves (L7)
    freezer.move_to(local(2026, 11, 26, 5, 0))
    _device, tracker, phone = add_phone(hass, "Alex Phone", "Android")
    link_trackers(hass, tracker)
    entry = await make_v3_entry(
        hass,
        store={"alarms": {"work": values(time="06:00:00")}},
        ring_devices=[dict(SCRIPT_DEVICE), {"id": "phone", "entity": PERSON, "way": "phone"}],
        alarms=[alarm("work", "Work", {"kind": "clock", "time": "06:00"}, snooze={"enabled": False, "minutes": 5, "count": 3}, ring_minutes=10)],
    )
    await setup_entry(hass, entry)
    assert next_alarm(hass, entry) == local(2026, 11, 26, 6, 0)
    await move(hass, freezer, local(2026, 11, 26, 6, 0))
    assert ringing(hass, entry)
    variables = ring_calls(script_calls)[0].data["variables"]
    assert variables["duration_minutes"] == 10 and variables["title"] == "Work" and variables["snooze_limit"] == 0
    ring = next(c for c in phone if c.data.get("title") == "Work")
    assert [a["action"] for a in ring.data["data"]["actions"]] == ["WAKEUP_STOP"]  # no Snooze button
    assert hass.states.get(entity_id(hass, entry, "snoozes_left")).state == "0"
    await press(hass, entity_id(hass, entry, "snooze"))
    assert hass.states.get(entity_id(hass, entry, "alarm_state")).state == "ringing"
    assert await error(client, type="wakeup/ring/snooze", person=next(iter(entry.subentries))) == "not_allowed"
    assert hass.states.get(entity_id(hass, entry, "alarm_state")).state == "ringing"


async def test_alarms_master_switch_and_the_person_s_default_set(hass, freezer, script_calls) -> None:
    freezer.move_to(local(2026, 11, 26, 5, 0))
    entry = await make_v3_entry(
        hass,
        store={"alarms_on": False, "alarms": {"work": values(time="06:00:00")}},
        alarms=[alarm("work", "Work", {"kind": "clock", "time": "06:00"})],
    )
    await setup_entry(hass, entry)
    assert next_alarm(hass, entry) is None
    hub = entry.runtime_data
    controller = next(iter(hub.controllers.values()))
    controller.async_set("alarms_on", True)
    await hass.async_block_till_done()
    assert next_alarm(hass, entry) == local(2026, 11, 26, 6, 0)
    # The person's default set: focus on means asleep.
    assert hass.states.get(entity_id(hass, entry, "asleep")).state == "on"
    hass.states.async_set(FOCUS, "off")
    await hass.async_block_till_done()
    assert hass.states.get(entity_id(hass, entry, "asleep")).state == "off"
    await move(hass, freezer, local(2026, 11, 26, 6, 0))
    assert not ringing(hass, entry) and not ring_calls(script_calls)


# ----- review 36a: a re-plan at the fire time must not drop the fire -----


async def test_sunrise_rewritten_at_the_fire_time_still_rings_with_a_clock_alarm_due_too(hass, freezer, script_calls) -> None:
    """sun.sun moves next_rising at sunrise from its own timer; if that runs before ours, both
    the sunrise alarm (offset 0) and a clock alarm due at the same instant still ring."""
    freezer.move_to(local(2026, 11, 27, 6, 0))
    hass.states.async_set("sun.sun", "below_horizon", {"next_rising": "2026-11-27T04:05:00+00:00"})  # 07:05
    entry = await make_v3_entry(
        hass,
        triggers=[entity_trigger("sunrise1", "Sunrise", "sun.sun", attribute="next_rising")],
        store={"alarms": {"rise": values(trigger="sunrise1", offset=0), "work": values(time="07:05:00")}},
        alarms=[
            alarm("rise", "Sunrise", {"kind": "trigger", "trigger": "sunrise1", "offset": 0}),
            alarm("work", "Work", {"kind": "clock", "time": "07:05"}),
        ],
    )
    await setup_entry(hass, entry)
    freezer.move_to(local(2026, 11, 27, 7, 5))  # our timers have not run yet
    hass.states.async_set("sun.sun", "above_horizon", {"next_rising": "2026-11-28T04:06:00+00:00"})
    await hass.async_block_till_done()
    titles = {c.data["variables"]["title"] for c in ring_calls(script_calls)}
    assert titles == {"Sunrise", "Work"}
    controller = next(iter(entry.runtime_data.controllers.values()))
    assert controller.settings["last_fired"]["alarm:rise"] == local(2026, 11, 27, 7, 5).isoformat()
    assert next_alarm(hass, entry) == local(2026, 11, 28, 7, 5)
    # The timers do not ring them a second time.
    async_fire_time_changed(hass, local(2026, 11, 27, 7, 5, 1))
    await hass.async_block_till_done()
    assert len(ring_calls(script_calls)) == 2


async def test_an_event_alarm_re_planned_at_its_fire_time_rings_and_clears_pending(hass, freezer, script_calls) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = await sunlight_entry(hass)
    await move(hass, freezer, local(2026, 11, 26, 6, 12))
    await lux(hass, "2500")
    freezer.move_to(local(2026, 11, 26, 6, 17))
    controller = next(iter(entry.runtime_data.controllers.values()))
    controller.async_set("snooze_minutes", 6)  # any change re-plans before the timer runs
    await hass.async_block_till_done()
    assert ringing(hass, entry) and len(ring_calls(script_calls)) == 1
    assert controller.settings["pending"] == {}


def test_window_start_across_midnight_and_with_equal_ends() -> None:
    from custom_components.wakeup.controller import window_start

    night = {"after": "21:00", "before": "06:00"}
    assert window_start(local(2026, 11, 27, 2, 0), night) == local(2026, 11, 26, 21, 0)
    assert window_start(local(2026, 11, 26, 22, 0), night) == local(2026, 11, 26, 21, 0)
    assert window_start(local(2026, 11, 26, 12, 0), night) is None
    assert window_start(local(2026, 11, 26, 12, 0), {"after": "05:00", "before": "05:00"}) == local(2026, 11, 26, 0, 0)


async def test_an_echo_plays_its_own_alexa_sound_when_the_alarm_names_a_file(hass, freezer) -> None:
    play = async_mock_service(hass, "media_player", "play_media")
    freezer.move_to(local(2026, 11, 26, 5, 0))
    hass.states.async_set(ECHO, "idle", {"friendly_name": "Echo Show"})
    echo = {"id": "echo", "entity": ECHO, "way": "alexa", "alexa_type": "sound", "sounds": ["amzn_sfx_doorbell_01"]}
    entry = await make_v3_entry(
        hass,
        store={"alarms": {"work": values(time="06:00:00", sound="a1.wav")}},
        ring_devices=[echo],
        alarms=[alarm("work", "Work", {"kind": "clock", "time": "06:00"})],
    )
    await setup_entry(hass, entry)
    await move(hass, freezer, local(2026, 11, 26, 6, 0))
    assert play[0].data["media_content_id"] == "amzn_sfx_doorbell_01"
