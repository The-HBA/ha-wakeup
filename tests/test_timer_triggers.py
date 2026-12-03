"""Timer triggers (ARCHITECTURE.md "Timer triggers"; P6.S2, #62, #72).

A timer helper (``timer.finished``) or a timer list (``timer_list.timer_finished``, HA 2026.12)
finishing rings the alarm on it: every finish rings (no once-per-day rule), days and a window
still apply, a finish while that alarm waits or rings is ignored, a cancel never rings. The ring
names the timer. Also: the ring devices sensor has one ``devices`` row per phone. Names are made up.
"""

from __future__ import annotations

from datetime import datetime
from typing import Any
from unittest.mock import patch

from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util
import pytest

from custom_components.wakeup import model, snapshot, triggers as trigger_module

from .conftest import PERSON, entity_id, make_v5_entry, setup_entry
from .test_alarms import local, move, press
from .test_ringer import add_phone, link_trackers
from .test_websocket import ws

pytestmark = pytest.mark.usefixtures("base_states")

TIMER = "timer.pasta"
TRIGGER = {
    "id": "kitchen1",
    "label": "Kitchen timer",
    "place": None,
    "kind": "event",
    "trigger": {"platform": "timer.finished", "target": {"entity_id": [TIMER]}, "options": {}},
}
LIST = "timer_list.kitchen_speaker"
LIST_TRIGGER = {
    "id": "speaker1",
    "label": "Speaker timers",
    "place": None,
    "kind": "event",
    "trigger": {"platform": "timer_list.timer_finished", "target": {"entity_id": [LIST]}, "options": {}},
}
TOO_OLD = "Timer lists need Home Assistant 2026.12 or newer"
PHONE_DEVICE = {"id": "d1", "entity": PERSON, "way": "phone"}


def alarm(alarm_id: str = "pasta", name: str = "Pasta", trigger: str = "kitchen1", offset: int = 0, **fields: Any) -> dict[str, Any]:
    base = model.new_alarm(name, {"kind": "trigger", "trigger": trigger, "offset": offset}, alarm_id=alarm_id)
    base.update(fields)
    return base


def values(trigger: str = "kitchen1", offset: int = 0, **fields: Any) -> dict[str, Any]:
    return {"enabled": True, "time": "07:00:00", "repeat": "every_day", "sound": "random", "trigger": trigger, "offset": offset, **fields}


def ring_calls(calls: list[ServiceCall]) -> list[ServiceCall]:
    return [c for c in calls if c.data.get("entity_id") == "script.wake_up"]


def controller(entry):
    return next(iter(entry.runtime_data.controllers.values()))


def next_alarm(hass: HomeAssistant, entry) -> datetime | None:
    state = hass.states.get(entity_id(hass, entry, "next_alarm")).state
    return dt_util.parse_datetime(state) if state not in ("unknown", "unavailable") else None


async def home(
    hass: HomeAssistant,
    *,
    alarms: list[dict[str, Any]] | None = None,
    store: dict[str, dict[str, Any]] | None = None,
    triggers: list[dict[str, Any]] | None = None,
    **person: Any,
):
    """Alex with the kitchen timer (10 minutes) and the Pasta alarm on it."""
    assert await async_setup_component(hass, "timer", {"timer": {"pasta": {"name": "Kitchen timer", "duration": "00:10:00"}}})
    alarms = alarms if alarms is not None else [alarm()]
    entry = await make_v5_entry(
        hass,
        triggers=triggers if triggers is not None else [TRIGGER],
        store={"alarms": store if store is not None else {a["id"]: values(offset=a["when"]["offset"]) for a in alarms}},
        alarms=alarms,
        **person,
    )
    await setup_entry(hass, entry)
    return entry


async def start(hass: HomeAssistant, duration: str | None = None) -> None:
    await hass.services.async_call("timer", "start", {"entity_id": TIMER, **({"duration": duration} if duration else {})}, blocking=True)
    await hass.async_block_till_done()


async def stop(hass: HomeAssistant, entry) -> None:
    controller(entry).async_stop()
    await hass.async_block_till_done()


# ----- the stored shape -----


def test_the_model_reads_timer_triggers_and_refuses_other_shapes() -> None:
    assert model.validate_trigger(TRIGGER)["trigger"] == TRIGGER["trigger"]
    # The new-style key, one entity as text and no options are read into the stored shape.
    loose = {**TRIGGER, "trigger": {"trigger": "timer.finished", "target": {"entity_id": TIMER}}}
    assert model.validate_trigger(loose)["trigger"] == TRIGGER["trigger"]
    assert model.validate_trigger(LIST_TRIGGER)["trigger"]["platform"] == "timer_list.timer_finished"
    assert model.is_timer_trigger(model.validate_trigger(TRIGGER))
    assert not model.is_timer_trigger({"kind": "event", "trigger": {"platform": "state", "entity_id": "input_boolean.x"}})
    bad = [
        {"platform": "timer.finished", "target": {"entity_id": ["sensor.pasta"]}, "options": {}},  # not a timer
        {"platform": "timer_list.timer_finished", "target": {"entity_id": [TIMER]}, "options": {}},  # not a list
        {"platform": "timer.finished", "target": {"entity_id": []}, "options": {}},
        {"platform": "timer.finished", "target": {"area_id": ["kitchen"]}, "options": {}},
        {"platform": "timer.finished", "target": {"entity_id": [TIMER]}, "options": {"behavior": "any"}},
        {"platform": "timer.finished", "target": {"entity_id": [TIMER]}, "options": {}, "for": {"seconds": 5}},
        {"platform": "timer.started", "target": {"entity_id": [TIMER]}, "options": {}},
    ]
    for config in bad:
        with pytest.raises(model.ModelError):
            model.validate_trigger({**TRIGGER, "trigger": config})


# ----- firing -----


async def test_a_timer_finish_rings_and_a_second_finish_the_same_day_rings_again(hass, freezer, script_calls) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = await home(hass)
    assert set(entry.runtime_data.triggers._events) == {"kitchen1"}
    await start(hass)
    await move(hass, freezer, local(2026, 11, 26, 6, 10, 1))
    assert len(ring_calls(script_calls)) == 1
    assert controller(entry).ring is not None and controller(entry).ring.alarm == "pasta"
    await stop(hass, entry)
    # The second pasta of the day: a new finish rings again (no once-per-day rule).
    await start(hass)
    await move(hass, freezer, local(2026, 11, 26, 6, 20, 2))
    assert len(ring_calls(script_calls)) == 2


async def test_a_cancelled_timer_does_not_ring(hass, freezer, script_calls) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = await home(hass)
    await start(hass)
    await move(hass, freezer, local(2026, 11, 26, 6, 5))
    await hass.services.async_call("timer", "cancel", {"entity_id": TIMER}, blocking=True)
    await hass.async_block_till_done()
    await move(hass, freezer, local(2026, 11, 26, 6, 11))
    assert ring_calls(script_calls) == [] and controller(entry).ring is None


async def test_a_finish_while_the_alarm_waits_or_rings_is_ignored(hass, freezer, script_calls) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = await home(hass, alarms=[alarm(offset=5)])
    await start(hass)
    await move(hass, freezer, local(2026, 11, 26, 6, 10, 1))
    assert next_alarm(hass, entry) == local(2026, 11, 26, 6, 15, 1)
    # A finish while it waits out its offset is ignored: the wait is not moved.
    await start(hass, "00:01:00")
    await move(hass, freezer, local(2026, 11, 26, 6, 11, 2))
    assert next_alarm(hass, entry) == local(2026, 11, 26, 6, 15, 1)
    await move(hass, freezer, local(2026, 11, 26, 6, 15, 1))
    assert len(ring_calls(script_calls)) == 1
    # A finish while it rings is ignored too: nothing waits after it.
    await start(hass, "00:01:00")
    await move(hass, freezer, local(2026, 11, 26, 6, 16, 2))
    assert next_alarm(hass, entry) is None
    assert controller(entry).settings.get("pending") == {}
    assert len(ring_calls(script_calls)) == 1


async def test_days_and_a_window_still_apply(hass, freezer, script_calls) -> None:
    # 2026-11-26 is a Thursday (weekday 3).
    freezer.move_to(local(2026, 11, 26, 6, 0))
    alarms = [alarm("pasta", "Pasta", days=[4]), alarm("soup", "Soup", window={"after": "07:00", "before": "09:00"})]
    store = {"pasta": values(repeat="custom"), "soup": values()}
    entry = await home(hass, alarms=alarms, store=store)
    await start(hass)
    await move(hass, freezer, local(2026, 11, 26, 6, 10, 1))
    assert ring_calls(script_calls) == []  # Pasta rings on Fridays only; Soup only from 07:00 to 09:00
    await move(hass, freezer, local(2026, 11, 26, 7, 30))
    await start(hass)
    await move(hass, freezer, local(2026, 11, 26, 7, 40, 1))
    calls = ring_calls(script_calls)
    assert len(calls) == 1 and calls[0].data["variables"]["title"] == "Soup"
    assert controller(entry).ring.alarm == "soup"


async def test_a_restart_inside_the_offset_keeps_it_and_the_phone_names_the_timer(hass, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    _device, tracker, calls = add_phone(hass, "Alex Phone", "iOS")
    link_trackers(hass, tracker)
    entry = await home(hass, alarms=[alarm(offset=5)], ring_devices=[dict(PHONE_DEVICE)])
    await start(hass)
    await move(hass, freezer, local(2026, 11, 26, 6, 10, 1))
    assert calls == []
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert next_alarm(hass, entry) == local(2026, 11, 26, 6, 15, 1)
    await move(hass, freezer, local(2026, 11, 26, 6, 15, 1))
    assert len(calls) == 1
    assert calls[0].data["title"] == "Pasta"
    assert calls[0].data["message"] == "Kitchen timer finished"
    ring = controller(entry).ring
    assert ring.detail == "Kitchen timer finished"
    # The ring keeps it across a reload, and the view's RingView carries it.
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert controller(entry).ring.detail == "Kitchen timer finished"
    assert snapshot._ring(controller(entry))["detail"] == "Kitchen timer finished"


async def test_a_clock_alarm_keeps_its_phone_message_and_has_no_detail(hass, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    _device, tracker, calls = add_phone(hass, "Alex Phone", "iOS")
    link_trackers(hass, tracker)
    entry = await home(hass, alarms=[], ring_devices=[dict(PHONE_DEVICE)])
    await press(hass, entity_id(hass, entry, "test"))
    assert calls[0].data["message"].startswith("Wake up, it is")
    assert controller(entry).ring.detail is None
    assert snapshot._ring(controller(entry))["detail"] is None


# ----- timer lists -----


async def test_timer_lists_are_refused_before_2026_12_with_the_message(hass, hass_ws_client) -> None:
    # No frozen clock: the websocket client's token must be valid when it connects (L7).
    entry = await home(hass, alarms=[alarm(trigger="speaker1")], store={"pasta": values(trigger="speaker1")}, triggers=[TRIGGER, LIST_TRIGGER])
    client = await hass_ws_client(hass)
    # A stored one cannot attach: its error shows on the trigger.
    assert entry.runtime_data.triggers.errors["speaker1"] == TOO_OLD
    assert "speaker1" not in entry.runtime_data.triggers._events
    # Saving a new one is refused with the message; the preview says it too.
    answer = await ws(client, type="wakeup/triggers/add", trigger={**LIST_TRIGGER, "label": "Bedroom timers", "id": None})
    assert not answer["success"] and answer["error"]["code"] == "invalid_format"
    assert TOO_OLD in answer["error"]["message"]
    preview = await ws(client, type="wakeup/trigger/preview", trigger=LIST_TRIGGER)
    assert preview["result"]["ok"] is False and preview["result"]["error"] == TOO_OLD
    # The timer helper's trigger saves and previews on this version.
    assert (await ws(client, type="wakeup/trigger/preview", trigger=TRIGGER))["result"]["ok"] is True


async def test_a_timer_list_finish_rings_and_names_the_timer(hass, freezer) -> None:
    """HA 2026.12's path with HA's trigger helpers stubbed (the test package is 2026.10.4)."""
    freezer.move_to(local(2026, 11, 26, 6, 0))
    _device, tracker, calls = add_phone(hass, "Alex Phone", "iOS")
    link_trackers(hass, tracker)
    hass.states.async_set(LIST, "1", {"friendly_name": "Kitchen speaker"})
    actions: list[Any] = []

    async def validate(_hass, config):
        return config

    async def initialize(_hass, _config, action, *_args, **_kwargs):
        actions.append(action)
        return lambda: None

    with (
        patch.object(trigger_module, "timer_lists_supported", return_value=True),
        patch.object(trigger_module, "async_validate_trigger_config", validate),
        patch.object(trigger_module, "async_initialize_triggers", initialize),
    ):
        entry = await home(hass, alarms=[alarm(trigger="speaker1")], store={"pasta": values(trigger="speaker1")}, triggers=[LIST_TRIGGER], ring_devices=[dict(PHONE_DEVICE)])
        assert len(actions) == 1 and "speaker1" not in entry.runtime_data.triggers.errors
        view = snapshot.trigger_view(hass, entry.runtime_data, entry.runtime_data.triggers.get("speaker1"), local(2026, 11, 26, 6, 0))
        assert view["value"] == "1 running"
        item = {"timer_id": "01JTIMER", "name": "Pasta", "status": "finished"}
        actions[0]({"trigger": {"platform": "timer_list.timer_finished", "entity_id": LIST, "timer": item}}, None)
        await hass.async_block_till_done()
        assert len(calls) == 1
        assert calls[0].data["message"] == "Pasta: Kitchen speaker finished"
        assert controller(entry).ring.detail == "Pasta: Kitchen speaker finished"
        await stop(hass, entry)
        await move(hass, freezer, local(2026, 11, 26, 6, 3))
        # An unnamed voice timer: the list's name only. Every finish rings.
        actions[0]({"trigger": {"platform": "timer_list.timer_finished", "entity_id": LIST, "timer": {"name": None}}}, None)
        await hass.async_block_till_done()
        assert controller(entry).ring.detail == "Kitchen speaker finished"


# ----- the view and renames -----


async def test_the_trigger_view_says_how_the_timer_stands(hass, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = await home(hass)
    hub = entry.runtime_data
    trigger = hub.triggers.get("kitchen1")

    def value() -> Any:
        return snapshot.trigger_view(hass, hub, trigger, local(2026, 11, 26, 6, 0))["value"]

    assert value() == "idle"
    await start(hass)
    assert value() == "running, finishes 06:10"
    await hass.services.async_call("timer", "pause", {"entity_id": TIMER}, blocking=True)
    await hass.async_block_till_done()
    assert value() == "paused"
    view = snapshot.trigger_view(hass, hub, trigger, local(2026, 11, 26, 6, 0))
    assert view["next"] is None and view["error"] is None
    hass.states.async_remove(TIMER)
    assert snapshot.trigger_view(hass, hub, trigger, local(2026, 11, 26, 6, 0))["error"] == "entity not found"


async def test_a_renamed_timer_is_followed(hass, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    registry = er.async_get(hass)
    egg = registry.async_get_or_create("timer", "test", "egg", suggested_object_id="egg_timer")
    trigger = {**TRIGGER, "trigger": {**TRIGGER["trigger"], "target": {"entity_id": [egg.entity_id]}}}
    entry = await home(hass, triggers=[trigger])
    registry.async_update_entity(egg.entity_id, new_entity_id="timer.boiled_eggs")
    await hass.async_block_till_done()
    assert entry.options["triggers"][0]["trigger"]["target"]["entity_id"] == ["timer.boiled_eggs"]


# ----- one devices row per phone -----


async def test_the_ring_devices_sensor_has_one_row_per_phone(hass, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    _d1, phone, phone_calls = add_phone(hass, "Alex Phone", "iOS")
    _d2, tablet, _tablet_calls = add_phone(hass, "Alex Tablet", "Android")

    async def broken(_call: ServiceCall) -> None:
        raise HomeAssistantError("tablet offline")

    hass.services.async_register("notify", "mobile_app_alex_tablet", broken)
    link_trackers(hass, phone, tablet)
    entry = await home(hass, alarms=[], ring_devices=[dict(PHONE_DEVICE)])
    await press(hass, entity_id(hass, entry, "test"))
    assert len(phone_calls) == 1
    sensor = hass.states.get(entity_id(hass, entry, "ring_targets"))
    assert sensor.attributes["devices"] == {
        "Alex Phone": {"way": "phone", "result": "ok"},
        "Alex Tablet": {"way": "phone", "result": "tablet offline"},
    }
    assert sensor.state == "1"  # one ring device rang (through one of its phones)
    devices = snapshot._devices(controller(entry))
    assert devices[0]["result"] == "Alex Tablet: tablet offline"
    assert snapshot._ring(controller(entry))["devices"] == ["Alex Phone"]


async def test_two_timers_finishing_at_once_start_one_ring(hass, freezer, script_calls) -> None:
    """Review 59a: the second finish comes while the first one's ring is starting; it is ignored."""
    freezer.move_to(local(2026, 11, 26, 6, 0))
    assert await async_setup_component(hass, "timer", {"timer": {"soup": {"name": "Soup timer", "duration": "00:10:00"}}})
    both = {**TRIGGER, "trigger": {**TRIGGER["trigger"], "target": {"entity_id": [TIMER, "timer.soup"]}}}
    entry = await home(hass, triggers=[both])
    await hass.services.async_call("timer", "start", {"entity_id": [TIMER, "timer.soup"]}, blocking=True)
    await hass.async_block_till_done()
    await move(hass, freezer, local(2026, 11, 26, 6, 10, 1))
    assert len(ring_calls(script_calls)) == 1
    assert controller(entry).ring is not None


async def test_two_phones_with_the_same_name_keep_two_rows(hass, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = await home(hass, alarms=[])
    c = controller(entry)
    c.ring_results = {
        "d1/mobile_app_iphone": {"device": "d1", "label": "iPhone", "way": "phone", "result": "ok", "rang": True},
        "d1/mobile_app_iphone_2": {"device": "d1", "label": "iPhone", "way": "phone", "result": "offline", "rang": False},
    }
    c.notify_listeners()
    await hass.async_block_till_done()
    devices = hass.states.get(entity_id(hass, entry, "ring_targets")).attributes["devices"]
    assert devices == {"iPhone": {"way": "phone", "result": "ok"}, "iPhone (2)": {"way": "phone", "result": "offline"}}
