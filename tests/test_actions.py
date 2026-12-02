"""Actions and ramps (ARCHITECTURE.md "Actions", "One occurrence of an alarm", worked examples 1 to 3). Names are made up.

Version 4 (P4.S3): the library's actions only say what; each alarm's entry holds the offset, when
and conditions. The times and results are those of v0.3, where the actions held them."""

from __future__ import annotations

from typing import Any
from unittest.mock import patch

from homeassistant.core import Context, HomeAssistant, ServiceCall
from homeassistant.exceptions import HomeAssistantError
import pytest
from pytest_homeassistant_custom_component.common import async_capture_events

from custom_components.wakeup.actions import ActionRunner

from .conftest import FOCUS, PERSON, entity_id, make_v4_entry, setup_entry
from .test_alarms import local, move
from .test_occurrence import AC, BED, alarm, entity_trigger, night_entry, ringing, values
from .test_review import restart, started

pytestmark = pytest.mark.usefixtures("base_states")

LAMP = "light.bedside_lamp"
SHADES = "cover.bedroom_shades"
HEATER = "switch.bedroom_heater"
COFFEE = "button.coffee_maker"
WOL = "script.wake_desk_pc"
COVER_ATTRS = {"current_position": 0, "supported_features": 15, "friendly_name": "Bedroom shades"}


def action(action_id: str, name: str, kind: str, entities: list[str], **fields: Any) -> dict[str, Any]:
    """A library action: only what it does."""
    return {"id": action_id, "name": name, "kind": kind, "entities": entities, "areas": [], **fields}


def act(action_id: str, offset: int = 0, when: str | None = None, conditions: Any = None) -> dict[str, Any]:
    """An alarm's action entry: its time and gate."""
    return {"action": action_id, "offset": offset, "when": when, "conditions": conditions}


def record(hass: HomeAssistant, order: list[tuple[str, Any]], domain: str, service: str, *, fail: bool = False) -> list[ServiceCall]:
    """A service that records its calls (and their order across services); ``fail`` raises."""
    calls: list[ServiceCall] = []

    async def handler(call: ServiceCall) -> None:
        calls.append(call)
        order.append((f"{domain}.{service}", call.data.get("entity_id")))
        if fail:
            raise HomeAssistantError("the device did not answer")

    hass.services.async_register(domain, service, handler)
    return calls


def controller(entry):
    return next(iter(entry.runtime_data.controllers.values()))


def results(events) -> list[tuple[str, str, str]]:
    return [(e.data["alarm"], e.data["action"], e.data["result"]) for e in events]


# ----- 1. the owner's night alarm: actions and the frozen AC -----


NIGHT_ACTIONS = [
    action("lamp0001", "Bedside lamp", "on", [LAMP]),
    action("acoff001", "AC off", "climate", [AC], hvac_mode="off", temperature=None),
]


async def night_with_actions(hass: HomeAssistant):
    # The night alarm of test_occurrence with the two actions chosen (offset 0, their own).
    entry = await night_entry(hass, "2026-11-26T20:52:00+00:00")  # midnight 23:52, the alarm 00:07
    sub = next(iter(entry.subentries.values()))
    data = dict(sub.data)
    data["actions"] = NIGHT_ACTIONS
    data["alarms"] = [{**data["alarms"][0], "actions": [act("lamp0001"), act("acoff001")]}]
    hass.config_entries.async_update_subentry(entry, sub, data=data)
    await hass.async_block_till_done()
    return entry


async def test_night_alarm_runs_lamp_and_ac_off_first_and_the_ac_turning_off_does_not_end_the_ring(hass, freezer) -> None:
    order: list[tuple[str, Any]] = []
    record(hass, order, "homeassistant", "turn_on")
    hvac = record(hass, order, "climate", "set_hvac_mode")
    record(hass, order, "media_player", "play_media")
    events = async_capture_events(hass, "wakeup_action")
    freezer.move_to(local(2026, 11, 26, 22, 0))
    entry = await night_with_actions(hass)
    await move(hass, freezer, local(2026, 11, 27, 0, 7))
    assert ringing(hass, entry)
    # Both actions first (in the alarm's order), then the Echo.
    assert order == [("homeassistant.turn_on", [LAMP]), ("climate.set_hvac_mode", [AC]), ("media_player.play_media", "media_player.echo_show")]
    assert hvac[0].data["hvac_mode"] == "off"
    assert hvac[0].context.user_id is None and hvac[0].context.id != Context().id
    assert results(events) == [("night", "lamp0001", "done"), ("night", "acoff001", "done")]
    occurrence = controller(entry).settings["occurrence"]["night"]
    assert occurrence["frozen"] == {AC: True}  # the "AC is not off" item, checked before AC off ran
    assert sorted(occurrence["done"]) == ["acoff001", "lamp0001"]
    # The AC really turns off: the frozen item keeps the ring going.
    hass.states.async_set(AC, "off")
    await hass.async_block_till_done()
    await move(hass, freezer, local(2026, 11, 27, 0, 9))
    assert ringing(hass, entry)
    # The bed still decides live.
    hass.states.async_set(BED, "off")
    await hass.async_block_till_done()
    assert not ringing(hass, entry)
    # The occurrence is over: the AC counts live again (off: awake by this alarm's set).
    hass.states.async_set(BED, "on")
    assert controller(entry).alarm_asleep("night") == (False, False)


async def test_night_alarm_with_the_bed_empty_skips_lamp_and_ac(hass, freezer) -> None:
    order: list[tuple[str, Any]] = []
    record(hass, order, "homeassistant", "turn_on")
    record(hass, order, "climate", "set_hvac_mode")
    record(hass, order, "media_player", "play_media")
    events = async_capture_events(hass, "wakeup_action")
    freezer.move_to(local(2026, 11, 26, 22, 0))
    entry = await night_with_actions(hass)
    hass.states.async_set(BED, "off")
    await move(hass, freezer, local(2026, 11, 27, 0, 7))
    assert not ringing(hass, entry)
    assert order == []
    assert results(events) == [("night", "lamp0001", "skipped"), ("night", "acoff001", "skipped")]
    assert {e.data["reason"] for e in events} == {"not asleep"}


async def test_an_action_failing_never_stops_the_ring_or_the_other_actions(hass, freezer) -> None:
    order: list[tuple[str, Any]] = []
    record(hass, order, "homeassistant", "turn_on", fail=True)
    record(hass, order, "climate", "set_hvac_mode")
    record(hass, order, "media_player", "play_media")
    events = async_capture_events(hass, "wakeup_action")
    freezer.move_to(local(2026, 11, 26, 22, 0))
    entry = await night_with_actions(hass)
    await move(hass, freezer, local(2026, 11, 27, 0, 7))
    assert ringing(hass, entry)
    assert [name for name, _ in order] == ["homeassistant.turn_on", "climate.set_hvac_mode", "media_player.play_media"]
    assert results(events) == [("night", "lamp0001", "failed"), ("night", "acoff001", "done")]
    assert "did not answer" in events[0].data["reason"]
    assert controller(entry).action_runner.last["lamp0001"]["result"] == "failed"


async def test_an_action_that_cannot_start_never_costs_the_ring(hass, freezer) -> None:
    order: list[tuple[str, Any]] = []
    record(hass, order, "media_player", "play_media")
    freezer.move_to(local(2026, 11, 26, 22, 0))
    entry = await night_with_actions(hass)
    with patch.object(ActionRunner, "controlled", side_effect=RuntimeError("boom")):
        await move(hass, freezer, local(2026, 11, 27, 0, 7))
    assert ringing(hass, entry)
    assert order == [("media_player.play_media", "media_player.echo_show")]


# ----- 2. the work alarm: heater, shades ramp, coffee maker -----


WORK_ACTIONS = [
    action("shades01", "Open shades", "cover", [SHADES], position=100, ramp_minutes=5),
    action("heater01", "Heater", "on", [HEATER]),
    action("coffee01", "Coffee maker", "press", [COFFEE]),
]
SHADES_AT, HEATER_AT, COFFEE_AT = act("shades01", -20), act("heater01", -30), act("coffee01", 10, "always")


async def work_entry(hass: HomeAssistant, *, actions: list[dict[str, Any]] | None = None, alarms: list[dict[str, Any]] | None = None, store: dict[str, Any] | None = None):
    hass.states.async_set(SHADES, "closed", COVER_ATTRS)
    hass.states.async_set(HEATER, "off", {"friendly_name": "Heater"})
    hass.states.async_set(COFFEE, "unknown", {"friendly_name": "Coffee maker"})
    work = alarm("work", "Work", {"kind": "clock", "time": "06:00"}, actions=[SHADES_AT, HEATER_AT, COFFEE_AT])
    entry = await make_v4_entry(
        hass,
        store=store or {"alarms": {"work": values(time="06:00:00")}},
        actions=actions or WORK_ACTIONS,
        alarms=alarms or [work],
    )
    await setup_entry(hass, entry)
    return entry


def positions(calls: list[ServiceCall]) -> list[int]:
    return [c.data["position"] for c in calls]


async def test_work_alarm_heater_shades_ramp_and_coffee_even_when_awake(hass, freezer, script_calls) -> None:
    order: list[tuple[str, Any]] = []
    on = record(hass, order, "homeassistant", "turn_on")
    cover = record(hass, order, "cover", "set_cover_position")
    freezer.move_to(local(2026, 11, 26, 5, 0))
    entry = await work_entry(hass)
    press_calls = record(hass, order, "button", "press")  # after the button platform registered its own
    await move(hass, freezer, local(2026, 11, 26, 5, 29))
    assert on == []
    await move(hass, freezer, local(2026, 11, 26, 5, 30))
    assert [c.data["entity_id"] for c in on] == [[HEATER]]
    await move(hass, freezer, local(2026, 11, 26, 5, 39, 59))
    assert cover == []
    # 05:40 to 05:45 in 30-second steps, each aiming at the clock's value at the next step.
    when = local(2026, 11, 26, 5, 40)
    for second in range(0, 300, 30):
        await move(hass, freezer, when.replace(minute=40 + second // 60, second=second % 60))
    assert positions(cover) == [10, 20, 30, 40, 50, 60, 70, 80, 90, 100]
    assert all(c.data["entity_id"] == SHADES for c in cover)
    assert controller(entry).settings["ramps"] == {}  # the end was sent: the ramp is over
    await move(hass, freezer, local(2026, 11, 26, 5, 46))
    assert len(cover) == 10
    # Awake at 06:00: no ring; the coffee maker (always) still runs at 06:10.
    hass.states.async_set(FOCUS, "off")
    await move(hass, freezer, local(2026, 11, 26, 6, 0))
    assert not ringing(hass, entry) and script_calls == []
    await move(hass, freezer, local(2026, 11, 26, 6, 9))
    assert press_calls == []
    await move(hass, freezer, local(2026, 11, 26, 6, 10))
    assert [c.data["entity_id"] for c in press_calls] == [[COFFEE]]
    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    assert len(press_calls) == 1


async def test_a_cover_moved_by_hand_leaves_the_ramp(hass, freezer) -> None:
    order: list[tuple[str, Any]] = []
    cover = record(hass, order, "cover", "set_cover_position")
    record(hass, order, "homeassistant", "turn_on")
    freezer.move_to(local(2026, 11, 26, 5, 0))
    entry = await work_entry(hass)
    await move(hass, freezer, local(2026, 11, 26, 5, 40))
    await move(hass, freezer, local(2026, 11, 26, 5, 40, 30))
    assert positions(cover) == [10, 20]
    # Its own report inside the step's band (0 to 20, plus 5) stays in the ramp.
    hass.states.async_set(SHADES, "opening", {**COVER_ATTRS, "current_position": 15})
    await hass.async_block_till_done()
    assert controller(entry).settings["ramps"]
    # Moved to 80 on the wall switch: it leaves, nothing is left, the ramp ends.
    hass.states.async_set(SHADES, "open", {**COVER_ATTRS, "current_position": 80})
    await hass.async_block_till_done()
    assert controller(entry).settings["ramps"] == {}
    await move(hass, freezer, local(2026, 11, 26, 5, 41))
    await move(hass, freezer, local(2026, 11, 26, 5, 42))
    assert positions(cover) == [10, 20]


async def test_a_restart_during_the_ramp_resumes_it_at_its_progress(hass, freezer) -> None:
    order: list[tuple[str, Any]] = []
    cover = record(hass, order, "cover", "set_cover_position")
    on = record(hass, order, "homeassistant", "turn_on")
    freezer.move_to(local(2026, 11, 26, 5, 0))
    entry = await work_entry(hass)
    await move(hass, freezer, local(2026, 11, 26, 5, 40))
    assert positions(cover) == [10]
    await restart(hass, entry, freezer, local(2026, 11, 26, 5, 42))
    await started(hass)
    # 05:42 aims at 05:42:30: half way, from the position the ramp started at (0).
    assert positions(cover) == [10, 50]
    await move(hass, freezer, local(2026, 11, 26, 5, 42, 30))
    assert positions(cover) == [10, 50, 60]
    assert len(on) == 1  # the heater ran once, before the restart


async def test_a_cover_without_set_position_opens_at_once(hass, freezer) -> None:
    order: list[tuple[str, Any]] = []
    cover = record(hass, order, "cover", "set_cover_position")
    opened = record(hass, order, "cover", "open_cover")
    freezer.move_to(local(2026, 11, 26, 5, 0))
    entry = await work_entry(hass, actions=[action("shades01", "Open shades", "cover", [SHADES], position=100, ramp_minutes=5)])
    hass.states.async_set(SHADES, "closed", {**COVER_ATTRS, "supported_features": 3})  # open and close only
    await move(hass, freezer, local(2026, 11, 26, 5, 40))
    await move(hass, freezer, local(2026, 11, 26, 5, 41))
    assert cover == [] and [c.data["entity_id"] for c in opened] == [[SHADES]]
    assert controller(entry).settings["ramps"] == {}


# ----- 3. Fajr with only a lamp, Dhuhr with only a wake-on-LAN script -----


AT_HOME = {"condition": "and", "conditions": [{"condition": "state", "entity_id": PERSON, "state": "home"}]}


async def prayer_entry(hass: HomeAssistant):
    hass.states.async_set("sensor.city_a_fajr", "2026-11-27T01:40:00+00:00")  # 04:40
    hass.states.async_set("sensor.city_a_dhuhr", "2026-11-27T08:50:00+00:00")  # 11:50
    hass.states.async_set(WOL, "off")
    entry = await make_v4_entry(
        hass,
        places=[{"id": "citya001", "name": "City A"}],
        triggers=[entity_trigger("fajra001", "Fajr", "sensor.city_a_fajr", "citya001"), entity_trigger("dhuhra01", "Dhuhr", "sensor.city_a_dhuhr", "citya001")],
        store={"alarms": {"fajr": values(trigger="fajra001", offset=-10), "dhuhr": values(trigger="dhuhra01", offset=-15)}},
        actions=[action("lamp0001", "Bedside lamp", "on", [LAMP]), action("wol00001", "Desk PC", "script", [WOL])],
        alarms=[
            alarm("fajr", "Fajr", {"kind": "trigger", "trigger": "fajra001", "offset": -10}, actions=[act("lamp0001", conditions=AT_HOME)]),
            alarm("dhuhr", "Dhuhr", {"kind": "trigger", "trigger": "dhuhra01", "offset": -15}, actions=[act("wol00001")]),
        ],
    )
    await setup_entry(hass, entry)
    return entry


async def test_fajr_and_dhuhr_each_run_only_their_own_action(hass, freezer) -> None:
    order: list[tuple[str, Any]] = []
    on = record(hass, order, "homeassistant", "turn_on")
    scripts = record(hass, order, "script", "turn_on")
    freezer.move_to(local(2026, 11, 26, 22, 0))
    entry = await prayer_entry(hass)
    await move(hass, freezer, local(2026, 11, 27, 4, 30))
    assert ringing(hass, entry)
    assert [c.data["entity_id"] for c in on] == [[LAMP]]
    assert [c.data["entity_id"] for c in scripts] == ["script.wake_up"]  # only the ring
    await hass.services.async_call("button", "press", {"entity_id": entity_id(hass, entry, "stop")}, blocking=True)
    await move(hass, freezer, local(2026, 11, 27, 11, 35))
    assert ringing(hass, entry)
    assert [c.data["entity_id"] for c in on] == [[LAMP]]
    wol = [c for c in scripts if c.data["entity_id"] == WOL]
    assert len(wol) == 1 and "variables" not in wol[0].data


async def test_away_skips_the_lamp_but_the_alarm_still_rings(hass, freezer) -> None:
    order: list[tuple[str, Any]] = []
    on = record(hass, order, "homeassistant", "turn_on")
    record(hass, order, "script", "turn_on")
    events = async_capture_events(hass, "wakeup_action")
    freezer.move_to(local(2026, 11, 26, 22, 0))
    entry = await prayer_entry(hass)
    hass.states.async_set(PERSON, "not_home", {"friendly_name": "Alex"})
    await move(hass, freezer, local(2026, 11, 27, 4, 30))
    assert ringing(hass, entry)  # the alarm's own set (the focus) says asleep
    assert on == []
    assert results(events) == [("fajr", "lamp0001", "skipped")]
    assert events[0].data["reason"] == "conditions"


# ----- sharing, switching off, catch-up, defaults, strict conditions, the Test button -----


async def test_two_alarms_sharing_an_action_each_run_it_once(hass, freezer) -> None:
    order: list[tuple[str, Any]] = []
    on = record(hass, order, "homeassistant", "turn_on")
    freezer.move_to(local(2026, 11, 26, 5, 0))
    alarms = [
        alarm("work", "Work", {"kind": "clock", "time": "06:00"}, actions=[HEATER_AT]),
        alarm("late", "Late", {"kind": "clock", "time": "07:00"}, actions=[act("heater01", -15)]),
    ]
    entry = await work_entry(
        hass,
        alarms=alarms,
        store={"alarms": {"work": values(time="06:00:00"), "late": values(time="07:00:00")}},
    )
    for minute_time in ((5, 30), (6, 0), (6, 30), (6, 45), (7, 0), (7, 30)):
        await move(hass, freezer, local(2026, 11, 26, *minute_time))
    times = [t for t, _ in order]
    assert len(on) == 2 and times == ["homeassistant.turn_on", "homeassistant.turn_on"]
    occurrences = controller(entry).settings["occurrence"]
    assert occurrences["work"]["done"] == ["heater01"] and occurrences["late"]["done"] == ["heater01"]


async def test_two_alarms_sharing_a_ramp_the_newer_occurrence_wins(hass, freezer) -> None:
    order: list[tuple[str, Any]] = []
    record(hass, order, "cover", "set_cover_position")
    freezer.move_to(local(2026, 11, 26, 5, 0))
    alarms = [
        alarm("work", "Work", {"kind": "clock", "time": "06:00"}, actions=[SHADES_AT]),
        alarm("late", "Late", {"kind": "clock", "time": "06:02"}, actions=[SHADES_AT]),
    ]
    entry = await work_entry(hass, alarms=alarms, store={"alarms": {"work": values(time="06:00:00"), "late": values(time="06:02:00")}})
    await move(hass, freezer, local(2026, 11, 26, 5, 40))
    await move(hass, freezer, local(2026, 11, 26, 5, 42))
    ramps = controller(entry).settings["ramps"]
    assert list(ramps) == ["action:late:shades01"]
    assert len(controller(entry).action_runner.ramps) == 1


async def test_switching_an_alarm_off_cancels_its_runs_and_stops_its_ramp(hass, freezer) -> None:
    order: list[tuple[str, Any]] = []
    on = record(hass, order, "homeassistant", "turn_on")
    cover = record(hass, order, "cover", "set_cover_position")
    freezer.move_to(local(2026, 11, 26, 5, 0))
    entry = await work_entry(hass)
    press_calls = record(hass, order, "button", "press")  # after the button platform registered its own
    await move(hass, freezer, local(2026, 11, 26, 5, 30))
    await move(hass, freezer, local(2026, 11, 26, 5, 40))
    assert len(on) == 1 and positions(cover) == [10]
    await hass.services.async_call("switch", "turn_off", {"entity_id": entity_id(hass, entry, "alarm_work")}, blocking=True)
    await hass.async_block_till_done()
    assert controller(entry).settings["ramps"] == {}
    for minute in (41, 45, 50):
        await move(hass, freezer, local(2026, 11, 26, 5, minute))
    await move(hass, freezer, local(2026, 11, 26, 6, 0))
    await move(hass, freezer, local(2026, 11, 26, 6, 10))
    assert positions(cover) == [10] and press_calls == []


async def test_a_once_alarm_still_runs_its_after_actions(hass, freezer, script_calls) -> None:
    order: list[tuple[str, Any]] = []
    freezer.move_to(local(2026, 11, 26, 5, 0))
    work = alarm("work", "Work", {"kind": "clock", "time": "06:00"}, repeat="once", actions=[COFFEE_AT])
    entry = await work_entry(hass, alarms=[work], store={"alarms": {"work": values(time="06:00:00", repeat="once")}})
    press_calls = record(hass, order, "button", "press")  # after the button platform registered its own
    await move(hass, freezer, local(2026, 11, 26, 6, 0))
    assert ringing(hass, entry)
    assert hass.states.get(entity_id(hass, entry, "alarm_work")).state == "off"  # once: switched off
    await move(hass, freezer, local(2026, 11, 26, 6, 10))
    assert [c.data["entity_id"] for c in press_calls] == [[COFFEE]]


async def test_runs_missed_while_stopped_are_caught_up_once(hass, freezer, script_calls) -> None:
    order: list[tuple[str, Any]] = []
    on = record(hass, order, "homeassistant", "turn_on")
    freezer.move_to(local(2026, 11, 26, 5, 0))
    work = alarm("work", "Work", {"kind": "clock", "time": "06:00"}, actions=[HEATER_AT, COFFEE_AT])
    entry = await work_entry(hass, alarms=[work])
    press_calls = record(hass, order, "button", "press")  # after the button platform registered its own
    # Down from 05:25 to 05:33: the 05:30 heater runs once after the start.
    await restart(hass, entry, freezer, local(2026, 11, 26, 5, 33))
    assert on == []  # not before Home Assistant has started
    await started(hass)
    assert len(on) == 1
    await move(hass, freezer, local(2026, 11, 26, 6, 0))
    assert ringing(hass, entry)
    # Down at 06:10: the coffee maker runs once at 06:14 (within 10 minutes).
    await restart(hass, entry, freezer, local(2026, 11, 26, 6, 14))
    await started(hass)
    assert len(press_calls) == 1
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert len(press_calls) == 1 and len(on) == 1


async def test_after_actions_default_to_always_and_asleep_ones_need_the_ring(hass, freezer, script_calls) -> None:
    order: list[tuple[str, Any]] = []
    on = record(hass, order, "homeassistant", "turn_on")
    events = async_capture_events(hass, "wakeup_action")
    freezer.move_to(local(2026, 11, 26, 5, 0))
    actions = [
        action("kettle01", "Kettle", "on", ["switch.kettle"]),
        action("radio001", "Radio", "on", ["media_player.radio"]),
    ]
    # The kettle's when is null (after T: always); the radio says asleep.
    work = alarm("work", "Work", {"kind": "clock", "time": "06:00"}, actions=[act("kettle01", 5), act("radio001", 5, "asleep")])
    entry = await work_entry(hass, actions=actions, alarms=[work])
    hass.states.async_set(FOCUS, "off")  # awake: no ring at 06:00
    await move(hass, freezer, local(2026, 11, 26, 6, 0))
    assert not ringing(hass, entry)
    hass.states.async_set(FOCUS, "on")
    await move(hass, freezer, local(2026, 11, 26, 6, 5))
    assert [c.data["entity_id"] for c in on] == [["switch.kettle"]]
    assert ("work", "radio001", "skipped") in results(events)
    assert next(e for e in events if e.data["action"] == "radio001").data["reason"] == "not rung"


async def test_an_action_s_own_conditions_are_strict(hass, freezer, script_calls) -> None:
    order: list[tuple[str, Any]] = []
    on = record(hass, order, "homeassistant", "turn_on")
    freezer.move_to(local(2026, 11, 26, 5, 0))
    missing = {"condition": "and", "conditions": [{"condition": "state", "entity_id": "binary_sensor.no_such_sensor", "state": "on"}]}
    actions = [action("heater01", "Heater", "on", [HEATER])]
    work = alarm("work", "Work", {"kind": "clock", "time": "06:00"}, actions=[act("heater01", -30, conditions=missing)])
    entry = await work_entry(hass, actions=actions, alarms=[work])
    await move(hass, freezer, local(2026, 11, 26, 5, 30))
    assert on == []  # a missing entity in an action's conditions means no
    await move(hass, freezer, local(2026, 11, 26, 6, 0))
    assert ringing(hass, entry)


async def test_action_switch_off_skips_it(hass, freezer, script_calls) -> None:
    order: list[tuple[str, Any]] = []
    on = record(hass, order, "homeassistant", "turn_on")
    freezer.move_to(local(2026, 11, 26, 5, 0))
    work = alarm("work", "Work", {"kind": "clock", "time": "06:00"}, actions=[HEATER_AT])
    await work_entry(hass, alarms=[work], store={"alarms": {"work": values(time="06:00:00")}, "action_on": {"heater01": False}})
    await move(hass, freezer, local(2026, 11, 26, 5, 30))
    assert on == []


async def test_an_event_alarm_runs_a_before_action_at_its_fire(hass, freezer, script_calls) -> None:
    order: list[tuple[str, Any]] = []
    on = record(hass, order, "homeassistant", "turn_on")
    hass.states.async_set("sensor.outdoor_lux", "100")
    hass.states.async_set(HEATER, "off")
    sunlight = {"id": "sunlight", "label": "Sunlight", "place": None, "kind": "event", "trigger": {"platform": "numeric_state", "entity_id": "sensor.outdoor_lux", "above": 2000}}
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = await make_v4_entry(
        hass,
        triggers=[sunlight],
        store={"alarms": {"sun": values(trigger="sunlight", offset=5)}},
        actions=[action("heater01", "Heater", "on", [HEATER])],
        alarms=[alarm("sun", "Sun", {"kind": "trigger", "trigger": "sunlight", "offset": 5}, actions=[HEATER_AT])],
    )
    await setup_entry(hass, entry)
    hass.states.async_set("sensor.outdoor_lux", "2500")
    await hass.async_block_till_done()
    assert on == []
    await move(hass, freezer, local(2026, 11, 26, 6, 5))
    assert ringing(hass, entry)
    assert [t for t, _ in order] == ["homeassistant.turn_on"]


async def test_the_test_button_runs_an_action_now_without_the_gate(hass, freezer) -> None:
    order: list[tuple[str, Any]] = []
    on = record(hass, order, "homeassistant", "turn_on")
    cover = record(hass, order, "cover", "set_cover_position")
    freezer.move_to(local(2026, 11, 26, 12, 0))
    entry = await work_entry(hass)
    hass.states.async_set(FOCUS, "off")  # awake: the test still runs
    runner = controller(entry).action_runner
    assert await runner.async_test("heater01") == "done"
    assert await runner.async_test("shades01") == "done"  # a ramp's test goes straight to its end
    assert [c.data["entity_id"] for c in on] == [[HEATER]] and positions(cover) == [100]
    assert await runner.async_test("nothing") == "failed"
