"""Countdown alarms (ARCHITECTURE.md "Countdown alarms"; P6.S3, #62).

An alarm with ``when: {kind: countdown, minutes}``: switching it on sets ``ends = now + minutes``
in the store and plans it; it rings once at ``ends`` and switches itself off; off cancels it and
its planned actions; on again starts from now; ``countdown/extend`` adds minutes while it runs.
A restart keeps ``ends``; missed by up to 10 minutes while stopped it rings once, later it
switches off. A before-run whose time had passed at the start runs at the start. Names are made up.
"""

from __future__ import annotations

from datetime import datetime, timedelta
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util
import pytest
from pytest_homeassistant_custom_component.common import async_mock_service

from custom_components.wakeup import engine, model, snapshot

from .conftest import entity_id, make_v5_entry, setup_entry
from .test_actions import act, action, record
from .test_alarms import local, move
from .test_review import restart, started
from .test_websocket import ws

pytestmark = pytest.mark.usefixtures("base_states")

KETTLE = "switch.kettle"
LAMP = "light.bedside_lamp"
FADE = {"minutes": None, "start_pct": 1, "end_pct": 100, "start_kelvin": 2200, "end_kelvin": 5000}


def nap(minutes: int = 20, alarm_id: str = "nap", **fields: Any) -> dict[str, Any]:
    base = model.new_alarm("Nap", {"kind": "countdown", "minutes": minutes}, alarm_id=alarm_id)
    base["repeat"] = "once"
    base.update(fields)
    return base


def off_values(minutes: int = 20, **fields: Any) -> dict[str, Any]:
    return {"enabled": False, "time": "07:00:00", "repeat": "once", "sound": "random", "trigger": None, "offset": 0, "minutes": minutes, **fields}


def controller(entry):
    return next(iter(entry.runtime_data.controllers.values()))


def ring_calls(calls) -> list:
    return [c for c in calls if c.data.get("entity_id") == "script.wake_up"]


def ends(entry, alarm_id: str = "nap") -> datetime | None:
    stored = entry.runtime_data.store.alarm_stored(controller(entry).subentry_id, alarm_id)
    return dt_util.parse_datetime(str(stored.get("ends") or ""))


def switch(hass, entry, alarm_id: str = "nap") -> str:
    return entity_id(hass, entry, f"alarm_{alarm_id}")


def is_on(hass, entry, alarm_id: str = "nap") -> bool:
    return hass.states.get(switch(hass, entry, alarm_id)).state == "on"


async def turn(hass, entry, on: bool, alarm_id: str = "nap") -> None:
    service = "turn_on" if on else "turn_off"
    await hass.services.async_call("switch", service, {"entity_id": switch(hass, entry, alarm_id)}, blocking=True)
    await hass.async_block_till_done()


async def home(hass: HomeAssistant, alarms: list[dict[str, Any]] | None = None, store: dict[str, Any] | None = None, **person: Any):
    """Alex with the Nap countdown (20 minutes), off."""
    alarms = alarms if alarms is not None else [nap()]
    entry = await make_v5_entry(
        hass,
        store={"alarms": store if store is not None else {a["id"]: off_values(a["when"]["minutes"]) for a in alarms}},
        alarms=alarms,
        **person,
    )
    await setup_entry(hass, entry)
    return entry


# ----- the stored shape -----


def test_the_model_reads_a_countdown_and_refuses_bad_minutes() -> None:
    checked = model.validate_alarm(nap(45))
    assert checked["when"] == {"kind": "countdown", "minutes": 45}
    # Repeat is once and days are ignored for a countdown, whatever arrives.
    loose = model.validate_alarm({**nap(5), "repeat": "every_day", "days": [1, 2]})
    assert loose["repeat"] == "once" and loose["days"] == []
    for minutes in (0, 721, -5, True, "20", 2.5, None):
        with pytest.raises(model.ModelError):
            model.validate_alarm(nap(minutes))  # type: ignore[arg-type]
    with pytest.raises(model.ModelError):
        model.validate_alarm({**nap(), "window": {"after": "05:00", "before": "10:00"}})
    with pytest.raises(model.ModelError):
        model.validate_alarm({**nap(), "name": " "})  # "turn on Nap" needs a name


def test_the_engine_gives_ends_while_it_is_ahead() -> None:
    now = local(2026, 11, 26, 14, 0)
    assert engine.next_countdown_fire(now + timedelta(minutes=20), now) == now + timedelta(minutes=20)
    assert engine.next_countdown_fire(None, now) is None
    assert engine.next_countdown_fire(now - timedelta(seconds=1), now) is None


# ----- on, ring, off -----


async def test_on_starts_it_and_it_rings_once_at_now_plus_minutes_then_switches_off(hass, freezer, script_calls) -> None:
    freezer.move_to(local(2026, 11, 26, 14, 0))
    entry = await home(hass)
    c = controller(entry)
    # The entities: minutes in place of the time, a fixed repeat.
    assert hass.states.get(entity_id(hass, entry, "alarm_nap_minutes")).state == "20.0"
    assert not any(e.endswith("alarm_nap_time") for e in c.entity_ids)
    repeat = hass.states.get(entity_id(hass, entry, "alarm_nap_repeat"))
    assert repeat.state == "once" and repeat.attributes["options"] == ["once"]
    assert ends(entry) is None and c.next_alarm() is None
    await turn(hass, entry, True)
    assert ends(entry) == local(2026, 11, 26, 14, 20)
    assert c.next_alarm().fire == local(2026, 11, 26, 14, 20)
    assert dt_util.parse_datetime(hass.states.get(entity_id(hass, entry, "alarm_nap_next")).state) == local(2026, 11, 26, 14, 20)
    assert dt_util.parse_datetime(hass.states.get(entity_id(hass, entry, "next_alarm")).state) == local(2026, 11, 26, 14, 20)
    await move(hass, freezer, local(2026, 11, 26, 14, 19, 59))
    assert ring_calls(script_calls) == []
    await move(hass, freezer, local(2026, 11, 26, 14, 20))
    assert len(ring_calls(script_calls)) == 1
    assert not is_on(hass, entry) and ends(entry) is None
    assert c.next_alarm() is None
    c.async_stop()
    await move(hass, freezer, local(2026, 11, 27, 14, 20))
    assert len(ring_calls(script_calls)) == 1  # once: never again by itself


async def test_off_cancels_it_and_drops_its_planned_actions(hass, freezer, script_calls) -> None:
    freezer.move_to(local(2026, 11, 26, 14, 0))
    kettle = action("kettle01", "Kettle on", "on", [KETTLE])
    entry = await home(hass, alarms=[nap(actions=[act("kettle01", -5)])], actions=[kettle])
    c = controller(entry)
    on = record(hass, [], "homeassistant", "turn_on")
    await turn(hass, entry, True)
    assert set(c.action_runs) == {"action:nap:kettle01"}
    assert c.action_runs["action:nap:kettle01"].at == local(2026, 11, 26, 14, 15)
    await move(hass, freezer, local(2026, 11, 26, 14, 5))
    await turn(hass, entry, False)
    assert ends(entry) is None and c.next_alarm() is None and c.action_runs == {}
    assert "nap" not in (c.settings.get("occurrence") or {})
    await move(hass, freezer, local(2026, 11, 26, 14, 15))
    await move(hass, freezer, local(2026, 11, 26, 14, 20))
    assert on == [] and ring_calls(script_calls) == []


async def test_on_again_restarts_from_now(hass, freezer, script_calls) -> None:
    freezer.move_to(local(2026, 11, 26, 14, 0))
    entry = await home(hass)
    await turn(hass, entry, True)
    await move(hass, freezer, local(2026, 11, 26, 14, 10))
    await turn(hass, entry, False)
    await move(hass, freezer, local(2026, 11, 26, 14, 12))
    await turn(hass, entry, True)
    assert ends(entry) == local(2026, 11, 26, 14, 32)
    # A second "on" while it runs (the editor saving, a voice command again) keeps it.
    await move(hass, freezer, local(2026, 11, 26, 14, 15))
    await turn(hass, entry, True)
    assert ends(entry) == local(2026, 11, 26, 14, 32)
    await move(hass, freezer, local(2026, 11, 26, 14, 20))
    assert ring_calls(script_calls) == []
    await move(hass, freezer, local(2026, 11, 26, 14, 32))
    assert len(ring_calls(script_calls)) == 1
    # After it rang, on again starts a new countdown that rings again.
    controller(entry).async_stop()
    await hass.async_block_till_done()
    await turn(hass, entry, True)
    assert ends(entry) == local(2026, 11, 26, 14, 52)
    await move(hass, freezer, local(2026, 11, 26, 14, 52))
    assert len(ring_calls(script_calls)) == 2


async def test_the_minutes_number_sets_the_next_start(hass, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 14, 0))
    entry = await home(hass)
    minutes = entity_id(hass, entry, "alarm_nap_minutes")
    await hass.services.async_call("number", "set_value", {"entity_id": minutes, "value": 90}, blocking=True)
    await hass.async_block_till_done()
    assert hass.states.get(minutes).state == "90.0"
    await turn(hass, entry, True)
    assert ends(entry) == local(2026, 11, 26, 15, 30)
    # A change while it runs is for the next start; the running one keeps its end.
    await hass.services.async_call("number", "set_value", {"entity_id": minutes, "value": 10}, blocking=True)
    await hass.async_block_till_done()
    assert ends(entry) == local(2026, 11, 26, 15, 30)


async def test_a_voice_style_turn_on_and_the_view_s_toggle_start_it(hass, freezer, hass_ws_client) -> None:
    entry = await home(hass, alarms=[nap(), nap(5, alarm_id="tea", name="Tea")])
    client = await hass_ws_client(hass)  # after the setup, before the clock moves (L7)
    now = dt_util.now().replace(microsecond=0)
    freezer.move_to(now)
    sid = controller(entry).subentry_id
    # "Turn on Nap" by voice is switch.turn_on on the alarm's switch.
    assert await async_setup_component(hass, "homeassistant", {})
    await hass.services.async_call("homeassistant", "turn_on", {"entity_id": switch(hass, entry)}, blocking=True)
    await hass.async_block_till_done()
    assert ends(entry) == now + timedelta(minutes=20)
    answer = await ws(client, type="wakeup/alarm/update", person=sid, alarm="tea", changes={"enabled": True})
    assert answer["success"], answer
    await hass.async_block_till_done()
    assert ends(entry, "tea") == now + timedelta(minutes=5)
    answer = await ws(client, type="wakeup/alarm/update", person=sid, alarm="tea", changes={"enabled": False})
    await hass.async_block_till_done()
    assert ends(entry, "tea") is None


# ----- extend -----


async def test_extend_adds_minutes_and_is_refused_when_off(hass, freezer, hass_ws_client, script_calls) -> None:
    entry = await home(hass)
    client = await hass_ws_client(hass)  # after the setup, before the clock moves (L7)
    now = dt_util.now().replace(microsecond=0)
    freezer.move_to(now)
    sid = controller(entry).subentry_id
    answer = await ws(client, type="wakeup/countdown/extend", person=sid, alarm="nap", minutes=5)
    assert not answer["success"] and answer["error"]["code"] == "not_allowed"
    await turn(hass, entry, True)
    answer = await ws(client, type="wakeup/countdown/extend", person=sid, alarm="nap", minutes=5)
    assert answer["success"], answer
    await hass.async_block_till_done()
    assert ends(entry) == now + timedelta(minutes=25)
    assert controller(entry).next_alarm().fire == now + timedelta(minutes=25)
    for bad in (0, 121):
        answer = await ws(client, type="wakeup/countdown/extend", person=sid, alarm="nap", minutes=bad)
        assert not answer["success"] and answer["error"]["code"] == "invalid_format"
    answer = await ws(client, type="wakeup/countdown/extend", person=sid, alarm="nobody", minutes=5)
    assert not answer["success"] and answer["error"]["code"] == "not_found"
    await move(hass, freezer, now + timedelta(minutes=20))
    assert ring_calls(script_calls) == []
    await move(hass, freezer, now + timedelta(minutes=25))
    assert len(ring_calls(script_calls)) == 1
    # Ringing (it switched itself off): nothing to extend (the controller's answer; the test
    # client's token has run out on the frozen clock by now).
    assert controller(entry).async_extend_countdown("nap", 5) is False


async def test_extend_is_refused_for_a_clock_alarm(hass, hass_ws_client) -> None:
    work = model.new_alarm("Work", {"kind": "clock", "time": "06:00"}, alarm_id="work")
    entry = await home(hass, alarms=[work], store={"work": {"enabled": True, "time": "06:00:00", "repeat": "every_day", "sound": "random"}})
    client = await hass_ws_client(hass)
    answer = await ws(client, type="wakeup/countdown/extend", person=controller(entry).subentry_id, alarm="work", minutes=5)
    assert not answer["success"] and answer["error"]["code"] == "not_allowed"


# ----- restarts -----


async def test_a_restart_keeps_ends(hass, freezer, script_calls) -> None:
    freezer.move_to(local(2026, 11, 26, 14, 0))
    entry = await home(hass)
    await turn(hass, entry, True)
    await restart(hass, entry, freezer, local(2026, 11, 26, 14, 10))
    await started(hass)
    assert ends(entry) == local(2026, 11, 26, 14, 20) and is_on(hass, entry)
    assert controller(entry).next_alarm().fire == local(2026, 11, 26, 14, 20)
    await move(hass, freezer, local(2026, 11, 26, 14, 20))
    assert len(ring_calls(script_calls)) == 1 and not is_on(hass, entry)


async def test_missed_by_5_minutes_while_stopped_rings_once(hass, freezer, script_calls) -> None:
    freezer.move_to(local(2026, 11, 26, 14, 0))
    entry = await home(hass)
    await turn(hass, entry, True)
    await restart(hass, entry, freezer, local(2026, 11, 26, 14, 25))
    await started(hass)
    assert len(ring_calls(script_calls)) == 1
    assert not is_on(hass, entry) and ends(entry) is None
    controller(entry).async_stop()
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert len(ring_calls(script_calls)) == 1


async def test_missed_by_15_minutes_while_stopped_switches_it_off(hass, freezer, script_calls) -> None:
    freezer.move_to(local(2026, 11, 26, 14, 0))
    entry = await home(hass)
    await turn(hass, entry, True)
    await restart(hass, entry, freezer, local(2026, 11, 26, 14, 35))
    await started(hass)
    assert ring_calls(script_calls) == []
    assert not is_on(hass, entry) and ends(entry) is None
    assert controller(entry).next_alarm() is None


# ----- actions -----


async def test_a_before_run_past_at_the_start_runs_at_the_start(hass, freezer, script_calls) -> None:
    freezer.move_to(local(2026, 11, 26, 14, 0))
    hass.states.async_set(LAMP, "off", {"supported_color_modes": ["color_temp"], "min_color_temp_kelvin": 2000, "max_color_temp_kelvin": 6500})
    light_on = async_mock_service(hass, "light", "turn_on")
    actions = [action("kettle01", "Kettle on", "on", [KETTLE]), action("sunrise1", "Lamp fades in", "light", [LAMP], fade=FADE)]
    entry = await home(
        hass,
        alarms=[nap(10, actions=[act("sunrise1", -30), act("kettle01", -5)])],
        store={"nap": off_values(10)},
        actions=actions,
    )
    c = controller(entry)
    on = record(hass, [], "homeassistant", "turn_on")
    await turn(hass, entry, True)
    # The fade (30 minutes before a 10-minute countdown) starts now and lasts the time left.
    assert light_on, "the fade did not start at the start"
    fade = next(iter(c.settings["fade"].values()))
    assert dt_util.parse_datetime(fade["start"]) == local(2026, 11, 26, 14, 0)
    assert dt_util.parse_datetime(fade["end"]) == local(2026, 11, 26, 14, 10)
    # The kettle (5 minutes before) is still ahead: planned at ends - 5.
    assert on == []
    assert c.action_runs["action:nap:kettle01"].at == local(2026, 11, 26, 14, 5)
    await move(hass, freezer, local(2026, 11, 26, 14, 5))
    assert [call.data["entity_id"] for call in on] == [[KETTLE]]
    await move(hass, freezer, local(2026, 11, 26, 14, 10))
    assert len(ring_calls(script_calls)) == 1
    assert len(on) == 1  # nothing ran twice


async def test_after_actions_still_run_after_it_switched_itself_off(hass, freezer, script_calls) -> None:
    freezer.move_to(local(2026, 11, 26, 14, 0))
    entry = await home(hass, alarms=[nap(10, actions=[act("kettle01", 5)])], store={"nap": off_values(10)}, actions=[action("kettle01", "Kettle on", "on", [KETTLE])])
    on = record(hass, [], "homeassistant", "turn_on")
    await turn(hass, entry, True)
    await move(hass, freezer, local(2026, 11, 26, 14, 10))
    assert not is_on(hass, entry)
    await move(hass, freezer, local(2026, 11, 26, 14, 15))
    assert [call.data["entity_id"] for call in on] == [[KETTLE]]


# ----- the view's data -----


async def test_the_snapshot_shows_ends_and_minutes(hass, freezer, hass_ws_client) -> None:
    entry = await home(hass)
    client = await hass_ws_client(hass)  # after the setup, before the clock moves (L7)
    now = dt_util.now().replace(microsecond=0)
    freezer.move_to(now)
    sid = controller(entry).subentry_id
    view = next(a for a in snapshot._alarms(controller(entry)) if a["config"]["id"] == "nap")
    assert view["ends"] is None and view["minutes"] == 20 and view["time"] == "" and view["repeat"] == "once"
    await turn(hass, entry, True)
    view = next(a for a in snapshot._alarms(controller(entry)) if a["config"]["id"] == "nap")
    assert dt_util.parse_datetime(view["ends"]) == now + timedelta(minutes=20)
    assert view["next"] == view["ends"]
    # A new countdown from the view starts at once (on unless enabled is false).
    answer = await ws(
        client,
        type="wakeup/alarm/add",
        person=sid,
        alarm={"name": "Tea", "when": {"kind": "countdown", "minutes": 4}, "conditions": {"condition": "and", "conditions": []}},
    )
    assert answer["success"], answer
    await hass.async_block_till_done()
    tea = answer["result"]["alarm"]
    assert ends(entry, tea) == now + timedelta(minutes=4)
    answer = await ws(client, type="wakeup/alarm/add", person=sid, alarm={"name": "Later", "when": {"kind": "countdown", "minutes": 4}, "enabled": False})
    await hass.async_block_till_done()
    assert ends(entry, answer["result"]["alarm"]) is None
    # Editing the running one's minutes keeps its end.
    answer = await ws(client, type="wakeup/alarm/update", person=sid, alarm=tea, changes={"when": {"kind": "countdown", "minutes": 30}, "enabled": True})
    assert answer["success"], answer
    await hass.async_block_till_done()
    assert ends(entry, tea) == now + timedelta(minutes=4)
    view = next(a for a in snapshot._alarms(controller(entry)) if a["config"]["id"] == tea)
    assert view["minutes"] == 30


# ----- review 60a -----


async def test_on_with_new_minutes_in_one_update_uses_the_new_minutes(hass, freezer, hass_ws_client) -> None:
    entry = await home(hass)
    client = await hass_ws_client(hass)  # after the setup, before the clock moves (L7)
    now = dt_util.now().replace(microsecond=0)
    freezer.move_to(now)
    sid = controller(entry).subentry_id
    # The editor's Save sends every field: the switch on and the new minutes together.
    answer = await ws(client, type="wakeup/alarm/update", person=sid, alarm="nap", changes={"enabled": True, "when": {"kind": "countdown", "minutes": 45}})
    assert answer["success"], answer
    await hass.async_block_till_done()
    assert ends(entry) == now + timedelta(minutes=45)


async def test_an_end_passed_while_the_master_switch_was_off_is_not_left_stuck(hass, freezer, script_calls) -> None:
    freezer.move_to(local(2026, 11, 26, 14, 0))
    entry = await home(hass)
    c = controller(entry)
    master = entity_id(hass, entry, "alarms")
    await turn(hass, entry, True)
    await hass.services.async_call("switch", "turn_off", {"entity_id": master}, blocking=True)
    await move(hass, freezer, local(2026, 11, 26, 14, 25))
    await hass.services.async_call("switch", "turn_on", {"entity_id": master}, blocking=True)
    await hass.async_block_till_done()
    # Not rung late, and not left on with a past end: it switched off.
    assert ring_calls(script_calls) == []
    assert not is_on(hass, entry) and ends(entry) is None and c.next_alarm() is None
    # On again starts a new one.
    await turn(hass, entry, True)
    assert ends(entry) == local(2026, 11, 26, 14, 45)


async def test_on_with_a_past_end_restarts_it(hass, freezer, script_calls) -> None:
    freezer.move_to(local(2026, 11, 26, 14, 0))
    entry = await home(hass)
    # A stale end in the store (for example from the trash) while the switch is off.
    store = entry.runtime_data.store.alarm(controller(entry).subentry_id, "nap")
    store["ends"] = local(2026, 11, 26, 13, 55).isoformat()
    await turn(hass, entry, True)
    assert ends(entry) == local(2026, 11, 26, 14, 20)


async def test_off_and_on_during_the_fire_does_not_ring_the_old_end_or_cancel_the_new_one(hass, freezer, script_calls) -> None:
    freezer.move_to(local(2026, 11, 26, 14, 0))
    entry = await home(hass)
    c = controller(entry)
    await turn(hass, entry, True)
    old = c.planned["alarm:nap"]
    # Off and on again just before the old fire's work runs (it waits for the sounds folder).
    freezer.move_to(local(2026, 11, 26, 14, 20))
    await turn(hass, entry, False)
    await turn(hass, entry, True)
    await c._async_fire(old)
    await hass.async_block_till_done()
    assert ring_calls(script_calls) == []
    assert is_on(hass, entry) and ends(entry) == local(2026, 11, 26, 14, 40)
    await move(hass, freezer, local(2026, 11, 26, 14, 40))
    assert len(ring_calls(script_calls)) == 1


async def test_a_countdown_made_a_clock_alarm_while_on_leaves_no_end(hass, freezer, hass_ws_client) -> None:
    entry = await home(hass)
    client = await hass_ws_client(hass)  # after the setup, before the clock moves (L7)
    sid = controller(entry).subentry_id
    await turn(hass, entry, True)
    assert ends(entry) is not None
    answer = await ws(client, type="wakeup/alarm/update", person=sid, alarm="nap", changes={"enabled": True, "when": {"kind": "clock", "time": "06:00"}, "repeat": "every_day"})
    assert answer["success"], answer
    await hass.async_block_till_done()
    assert ends(entry) is None
    stored = entry.runtime_data.store.alarm_stored(controller(entry).subentry_id, "nap")
    assert stored.get("started") is None


async def test_its_ring_says_the_same_kind_as_its_next_alarm(hass, freezer, script_calls) -> None:
    """A countdown is planned as a clock alarm (Next alarm "kind": "clock"); its ring says so too:
    the wakeup_alarm event and the snapshot's ring (v0.6.0, the owner's "fix kind")."""
    from pytest_homeassistant_custom_component.common import async_capture_events

    freezer.move_to(local(2026, 11, 26, 14, 0))
    events = async_capture_events(hass, "wakeup_alarm")
    entry = await home(hass)
    await turn(hass, entry, True)
    next_state = hass.states.get(entity_id(hass, entry, "next_alarm"))
    assert next_state.attributes["kind"] == "clock"
    await move(hass, freezer, local(2026, 11, 26, 14, 20))
    assert len(ring_calls(script_calls)) == 1
    assert [e.data["kind"] for e in events] == ["clock"]
    c = controller(entry)
    assert c.ring is not None and c.ring.kind == "clock"
    assert snapshot.build_person(c, dt_util.now())["ring"]["kind"] == "clock"
