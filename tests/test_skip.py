"""Skip next (v0.6, the Next alarm card): ``wakeup/alarm/skip`` skips an alarm's next ring.

A repeating alarm keeps its skipped fire in the person's settings and is planned past it (a clock
alarm at its next day, an entity-time alarm through the double-ring guard); a once alarm and a
countdown switch off; ``skip: false`` undoes it; any change to the alarm, switching it off or on,
or the skipped time passing drops it; it survives a restart. Names are made up.
"""

from __future__ import annotations

from datetime import datetime
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util
import pytest

from custom_components.wakeup import model, snapshot

from .conftest import entity_id, make_v5_entry, setup_entry
from .test_actions import act, action, record
from .test_alarms import local, move
from .test_review import restart, started
from .test_websocket import error, ws

pytestmark = pytest.mark.usefixtures("base_states")

FAJR = "sensor.city_a_fajr_prayer"
KETTLE = "switch.kettle"


def clock(alarm_id: str = "morning", time: str = "06:30", **fields: Any) -> dict[str, Any]:
    base = model.new_alarm("Morning", {"kind": "clock", "time": time}, alarm_id=alarm_id)
    base.update(fields)
    return base


def values(**fields: Any) -> dict[str, Any]:
    return {"enabled": True, "time": "06:30:00", "repeat": "every_day", "sound": "random", "trigger": None, "offset": 0, **fields}


def controller(entry):
    return next(iter(entry.runtime_data.controllers.values()))


def ring_calls(calls) -> list:
    return [c for c in calls if c.data.get("entity_id") == "script.wake_up"]


def next_fire(entry, alarm_id: str = "morning") -> datetime | None:
    planned = controller(entry).planned.get(f"alarm:{alarm_id}")
    return planned.fire if planned else None


def view(entry, alarm_id: str = "morning") -> dict[str, Any]:
    person = snapshot.build_person(controller(entry), dt_util.now())
    return next(a for a in person["alarms"] if a["config"]["id"] == alarm_id)


async def home(hass: HomeAssistant, freezer, ws_client, when: datetime, alarms: list[dict[str, Any]] | None = None, store: dict[str, Any] | None = None, **kw: Any):
    """Alex's entry and a websocket client, made before the clock moves back to ``when`` (L7)."""
    alarms = alarms if alarms is not None else [clock()]
    entry = await make_v5_entry(hass, store={"alarms": store if store is not None else {"morning": values()}}, alarms=alarms, **kw)
    await setup_entry(hass, entry)
    client = await ws_client(hass)
    freezer.move_to(when)
    controller(entry).async_reschedule()
    await hass.async_block_till_done()
    return entry, client


async def skip(client, entry, alarm_id: str = "morning", **fields: Any) -> dict[str, Any]:
    return await ws(client, type="wakeup/alarm/skip", person=controller(entry).subentry_id, alarm=alarm_id, **fields)


async def test_a_skipped_clock_alarm_rings_the_day_after_and_the_skip_ends(hass, freezer, hass_ws_client, script_calls) -> None:
    entry, client = await home(hass, freezer, hass_ws_client, local(2026, 11, 26, 5, 0))
    assert next_fire(entry) == local(2026, 11, 26, 6, 30)
    answer = await skip(client, entry)
    assert answer["success"], answer
    assert dt_util.parse_datetime(answer["result"]["skipped"]) == local(2026, 11, 26, 6, 30)
    assert answer["result"]["off"] is False and answer["result"]["undo"] is True
    assert next_fire(entry) == local(2026, 11, 27, 6, 30)
    assert dt_util.parse_datetime(view(entry)["skipped"]) == local(2026, 11, 26, 6, 30)
    assert view(entry)["enabled"] is True
    # The next-alarm sensor shows the ring after the skipped one.
    state = hass.states.get(entity_id(hass, entry, "next_alarm")).state
    assert dt_util.parse_datetime(state) == local(2026, 11, 27, 6, 30)
    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    await move(hass, freezer, local(2026, 11, 26, 6, 45))
    assert ring_calls(script_calls) == []
    # Once its time has passed the snapshot no longer shows it (no re-plan needed, review 62a, 1);
    # a re-plan an hour later drops it from the settings.
    assert view(entry)["skipped"] is None
    assert controller(entry).skipped("morning") is not None
    await move(hass, freezer, local(2026, 11, 26, 7, 31))
    controller(entry).async_reschedule()
    assert controller(entry).skipped("morning") is None
    assert next_fire(entry) == local(2026, 11, 27, 6, 30)
    await move(hass, freezer, local(2026, 11, 27, 6, 30))
    assert len(ring_calls(script_calls)) == 1


async def test_undo_brings_the_ring_back_and_a_second_undo_is_refused(hass, freezer, hass_ws_client) -> None:
    entry, client = await home(hass, freezer, hass_ws_client, local(2026, 11, 26, 5, 0))
    assert (await skip(client, entry))["success"]
    answer = await skip(client, entry, skip=False)
    assert answer["success"], answer
    assert answer["result"] == {"skipped": None, "off": False, "undo": False}
    assert next_fire(entry) == local(2026, 11, 26, 6, 30)
    assert view(entry)["skipped"] is None
    answer = await skip(client, entry, skip=False)
    assert not answer["success"] and answer["error"]["code"] == "not_allowed"


async def test_switching_off_and_on_or_changing_the_alarm_drops_the_skip(hass, freezer, hass_ws_client) -> None:
    entry, client = await home(hass, freezer, hass_ws_client, local(2026, 11, 26, 5, 0))
    sid = controller(entry).subentry_id
    switch = entity_id(hass, entry, "alarm_morning")
    assert (await skip(client, entry))["success"]
    await hass.services.async_call("switch", "turn_off", {"entity_id": switch}, blocking=True)
    await hass.services.async_call("switch", "turn_on", {"entity_id": switch}, blocking=True)
    await hass.async_block_till_done()
    assert view(entry)["skipped"] is None
    assert next_fire(entry) == local(2026, 11, 26, 6, 30)
    # A change in the editor: the alarm rings as it now says.
    assert (await skip(client, entry))["success"]
    answer = await ws(client, type="wakeup/alarm/update", person=sid, alarm="morning", changes={"when": {"kind": "clock", "time": "06:45"}})
    assert answer["success"], answer
    await hass.async_block_till_done()
    assert view(entry)["skipped"] is None
    assert next_fire(entry) == local(2026, 11, 26, 6, 45)


async def test_a_once_alarm_and_a_countdown_switch_off(hass, freezer, hass_ws_client, script_calls) -> None:
    nap = model.new_alarm("Nap", {"kind": "countdown", "minutes": 20}, alarm_id="nap")
    nap["repeat"] = "once"
    once = clock("trip", "06:00", name="Trip", repeat="once")
    entry, client = await home(
        hass,
        freezer,
        hass_ws_client,
        local(2026, 11, 26, 5, 0),
        alarms=[once, nap],
        store={"trip": values(time="06:00:00", repeat="once"), "nap": values(enabled=False, minutes=20, repeat="once")},
    )
    nap_switch = entity_id(hass, entry, "alarm_nap")
    await hass.services.async_call("switch", "turn_on", {"entity_id": nap_switch}, blocking=True)
    await hass.async_block_till_done()
    assert next_fire(entry, "trip") == local(2026, 11, 26, 6, 0)
    assert next_fire(entry, "nap") == local(2026, 11, 26, 5, 20)
    for alarm_id in ("trip", "nap"):
        answer = await skip(client, entry, alarm_id)
        assert answer["success"], answer
        assert answer["result"]["off"] is True
        assert view(entry, alarm_id)["enabled"] is False and view(entry, alarm_id)["skipped"] is None
        assert next_fire(entry, alarm_id) is None
    assert view(entry, "nap")["ends"] is None
    await move(hass, freezer, local(2026, 11, 27, 6, 0))
    assert ring_calls(script_calls) == []


async def test_nothing_planned_is_refused(hass, freezer, hass_ws_client) -> None:
    entry, client = await home(hass, freezer, hass_ws_client, local(2026, 11, 26, 5, 0), store={"morning": values(enabled=False)})
    answer = await skip(client, entry)
    assert not answer["success"] and answer["error"]["code"] == "not_allowed"
    assert view(entry)["skipped"] is None


async def test_a_prayer_alarm_skips_today_and_rings_at_tomorrow_s_time(hass, freezer, hass_ws_client, script_calls) -> None:
    hass.states.async_set(FAJR, local(2026, 11, 26, 4, 31).isoformat(), {"device_class": "timestamp"})
    fajr = model.new_alarm("Fajr", {"kind": "trigger", "trigger": "fajr01", "offset": 0}, alarm_id="fajr")
    entry, client = await home(
        hass,
        freezer,
        hass_ws_client,
        local(2026, 11, 26, 2, 0),
        alarms=[fajr],
        store={"fajr": values(trigger="fajr01")},
        triggers=[{"id": "fajr01", "label": "Fajr", "place": None, "kind": "entity_time", "entity": FAJR, "attribute": None}],
    )
    assert next_fire(entry, "fajr") == local(2026, 11, 26, 4, 31)
    answer = await skip(client, entry, "fajr")
    assert answer["success"], answer
    # Tomorrow at today's time, estimated until the sensor moves on.
    assert next_fire(entry, "fajr") == local(2026, 11, 27, 4, 31)
    assert controller(entry).planned["alarm:fajr"].estimated
    # The sensor gives today's time a minute later (a new calculation): still skipped.
    hass.states.async_set(FAJR, local(2026, 11, 26, 4, 32).isoformat(), {"device_class": "timestamp"})
    await hass.async_block_till_done()
    assert next_fire(entry, "fajr") == local(2026, 11, 27, 4, 32)
    await move(hass, freezer, local(2026, 11, 26, 4, 32))
    hass.states.async_set(FAJR, local(2026, 11, 27, 4, 32, 40).isoformat(), {"device_class": "timestamp"})
    await move(hass, freezer, local(2026, 11, 26, 5, 0))
    assert ring_calls(script_calls) == []
    assert next_fire(entry, "fajr") == local(2026, 11, 27, 4, 32, 40)
    await move(hass, freezer, local(2026, 11, 27, 4, 32, 40))
    assert len(ring_calls(script_calls)) == 1


async def test_its_before_actions_move_with_the_ring(hass, freezer, hass_ws_client) -> None:
    kettle = action("kettle01", "Kettle on", "on", [KETTLE])
    entry, client = await home(hass, freezer, hass_ws_client, local(2026, 11, 26, 5, 0), alarms=[clock(actions=[act("kettle01", -10)])], actions=[kettle])
    on = record(hass, [], "homeassistant", "turn_on")
    c = controller(entry)
    assert c.action_runs["action:morning:kettle01"].at == local(2026, 11, 26, 6, 20)
    assert (await skip(client, entry))["success"]
    assert c.action_runs["action:morning:kettle01"].at == local(2026, 11, 27, 6, 20)
    await move(hass, freezer, local(2026, 11, 26, 6, 20))
    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    assert on == []


async def test_the_skip_survives_a_restart(hass, freezer, hass_ws_client, script_calls) -> None:
    entry, client = await home(hass, freezer, hass_ws_client, local(2026, 11, 26, 5, 0))
    assert (await skip(client, entry))["success"]
    await restart(hass, entry, freezer, local(2026, 11, 26, 6, 0))
    await started(hass)
    assert next_fire(entry) == local(2026, 11, 27, 6, 30)
    assert dt_util.parse_datetime(view(entry)["skipped"]) == local(2026, 11, 26, 6, 30)
    await move(hass, freezer, local(2026, 11, 26, 6, 31))
    assert ring_calls(script_calls) == []


async def test_a_skipped_ring_missed_while_stopped_is_not_caught_up(hass, freezer, hass_ws_client, script_calls) -> None:
    entry, client = await home(hass, freezer, hass_ws_client, local(2026, 11, 26, 5, 0))
    assert (await skip(client, entry))["success"]
    # Home Assistant is down across 06:30 and back at 06:35 (inside the catch-up minutes).
    await restart(hass, entry, freezer, local(2026, 11, 26, 6, 35))
    await started(hass)
    await hass.async_block_till_done()
    assert ring_calls(script_calls) == []
    assert next_fire(entry) == local(2026, 11, 27, 6, 30)


async def test_the_native_entities_drop_the_skip_as_the_editor_does(hass, freezer, hass_ws_client) -> None:
    entry, client = await home(hass, freezer, hass_ws_client, local(2026, 11, 26, 5, 0))
    assert (await skip(client, entry))["success"]
    # The time entity set to 07:15: today's ring at the new time rings (review 62a, 5).
    await hass.services.async_call("time", "set_value", {"entity_id": entity_id(hass, entry, "alarm_morning_time"), "time": "07:15:00"}, blocking=True)
    await hass.async_block_till_done()
    assert controller(entry).skipped("morning") is None
    assert next_fire(entry) == local(2026, 11, 26, 7, 15)


async def test_skipping_twice_skips_through_the_later_ring_and_deleting_drops_it(hass, freezer, hass_ws_client, script_calls) -> None:
    entry, client = await home(hass, freezer, hass_ws_client, local(2026, 11, 26, 5, 0))
    assert (await skip(client, entry))["success"]
    answer = await skip(client, entry)
    assert dt_util.parse_datetime(answer["result"]["skipped"]) == local(2026, 11, 27, 6, 30)
    assert next_fire(entry) == local(2026, 11, 28, 6, 30)
    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    await move(hass, freezer, local(2026, 11, 27, 6, 30))
    assert ring_calls(script_calls) == []
    sid = controller(entry).subentry_id
    assert (await ws(client, type="wakeup/alarm/delete", person=sid, alarm="morning"))["success"]
    await hass.async_block_till_done()
    assert "morning" not in (controller(entry).settings.get("skip") or {})


async def test_an_event_alarm_s_wait_is_dropped_with_no_undo(hass, freezer, hass_ws_client, script_calls) -> None:
    up = model.new_alarm("Up", {"kind": "trigger", "trigger": "up01", "offset": 10}, alarm_id="up")
    trigger = {"id": "up01", "label": "Up", "place": None, "kind": "event", "trigger": {"platform": "state", "entity_id": "input_boolean.alex_up", "to": "on"}}
    entry, client = await home(hass, freezer, hass_ws_client, local(2026, 11, 26, 5, 0), alarms=[up], store={"up": values(trigger="up01", offset=10)}, triggers=[trigger])
    c = controller(entry)
    c.async_event_fired("up01")
    await hass.async_block_till_done()
    assert next_fire(entry, "up") == local(2026, 11, 26, 5, 10)
    answer = await skip(client, entry, "up")
    assert answer["success"], answer
    assert answer["result"]["off"] is False and answer["result"]["undo"] is False
    assert next_fire(entry, "up") is None and "up" not in (c.settings.get("pending") or {})
    assert view(entry, "up")["enabled"] is True and view(entry, "up")["skipped"] is None
    await move(hass, freezer, local(2026, 11, 26, 5, 11))
    assert ring_calls(script_calls) == []


async def test_a_fade_on_its_way_stops_when_its_ring_is_skipped(hass, freezer, hass_ws_client) -> None:
    lamp = "light.bedside_lamp"
    hass.states.async_set(lamp, "off", {"supported_color_modes": ["color_temp"], "min_color_temp_kelvin": 2000, "max_color_temp_kelvin": 6500})
    fade = {"minutes": None, "start_pct": 1, "end_pct": 100, "start_kelvin": 2200, "end_kelvin": 5000}
    sunrise = action("sunrise1", "Lamp fades in", "light", [lamp], fade=fade)
    entry, client = await home(hass, freezer, hass_ws_client, local(2026, 11, 26, 5, 0), alarms=[clock(actions=[act("sunrise1", -30), ])], actions=[sunrise])
    light_on = record(hass, [], "light", "turn_on")
    c = controller(entry)
    await move(hass, freezer, local(2026, 11, 26, 6, 0))
    assert light_on and c.settings.get("fade"), "the fade did not start"
    assert (await skip(client, entry))["success"]
    assert not c.settings.get("fade") and not c.action_runner.ramps
    sent = len(light_on)
    await move(hass, freezer, local(2026, 11, 26, 6, 10))
    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    assert len(light_on) == sent  # no step after the skip
    assert c.action_runs["action:morning:sunrise1"].at == local(2026, 11, 27, 6, 0)


async def test_another_user_may_not_skip(hass, freezer, hass_ws_client, hass_read_only_access_token) -> None:
    entry = await make_v5_entry(hass, store={"alarms": {"morning": values()}}, alarms=[clock()])
    await setup_entry(hass, entry)
    reader = await hass_ws_client(hass, hass_read_only_access_token)
    freezer.move_to(local(2026, 11, 26, 5, 0))
    controller(entry).async_reschedule()
    assert await error(reader, type="wakeup/alarm/skip", person=controller(entry).subentry_id, alarm="morning") == "unauthorized"
    assert controller(entry).skipped("morning") is None
