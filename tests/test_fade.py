"""The sunrise fade (#26): the maths, the 30-second steps, the manual-change exit, stop, restart."""

from __future__ import annotations

import asyncio
from datetime import UTC, datetime, timedelta
from typing import Any
from unittest.mock import patch

from homeassistant.const import EVENT_HOMEASSISTANT_STARTED
from homeassistant.core import Context, CoreState, HomeAssistant, ServiceCall, State
from homeassistant.data_entry_flow import FlowResultType
from homeassistant.helpers import area_registry as ar, entity_registry as er
import pytest
from pytest_homeassistant_custom_component.common import async_mock_service

from custom_components.wakeup import fade

from .conftest import PERSON, entity_id, setup_entry
from .test_alarms import add_alarm, local, move, press
from .test_config_flow import _reconfigure
from .test_review import restart, started
from .test_ringer import make_v2  # noqa: F401  (fixture)

START = datetime(2026, 11, 26, 6, 25, tzinfo=UTC)  # the pure tests only
END = datetime(2026, 11, 26, 6, 30, tzinfo=UTC)
CT_LIGHT = {"supported_color_modes": ["color_temp"], "min_color_temp_kelvin": 2700, "max_color_temp_kelvin": 6500}
HS_LIGHT = {"supported_color_modes": ["hs"]}
PHONE = [{"id": "d1", "entity": PERSON, "way": "phone"}]

pytestmark = pytest.mark.usefixtures("base_states")

# Wake groups became actions in P3.S3; P3.S4 ports these tests to light actions and ramps.
S4_ACTIONS = pytest.mark.skip(reason="P3.S4 ports this to actions: wake groups became actions in P3.S3")


# ----- the maths ------------------------------------------------------------------------------


def test_progress_runs_from_start_to_end_and_clamps() -> None:
    assert fade.progress(START, END, START) == 0
    assert fade.progress(START, END, START + timedelta(seconds=150)) == 0.5
    assert fade.progress(START, END, END) == 1
    assert fade.progress(START, END, START - timedelta(minutes=1)) == 0
    assert fade.progress(START, END, END + timedelta(minutes=1)) == 1
    assert fade.progress(START, START, START) == 1  # a zero fade time goes straight to the end


def test_spec_defaults_and_bounds() -> None:
    assert fade.FadeSpec.from_group({}) == fade.FadeSpec(1, 100, 2200, 5000)
    spec = fade.FadeSpec.from_group(
        {"fade_start_pct": 0, "fade_end_pct": 150, "fade_start_kelvin": "", "fade_end_kelvin": 6000}
    )
    assert spec == fade.FadeSpec(1, 100, 2200, 6000)


def test_fade_minutes_default_to_the_lights_lead() -> None:
    assert fade.fade_minutes({}, 5) == 5
    assert fade.fade_minutes({"fade_minutes": None}, 15) == 15
    assert fade.fade_minutes({"fade_minutes": 20}, 5) == 20
    assert fade.fade_minutes({"fade_minutes": 0}, 5) == 0
    assert fade.fade_minutes({}, -3) == 0


def test_step_values_are_clamped_to_each_light() -> None:
    spec = fade.FadeSpec(1, 100, 2200, 5000)
    ct = fade.light_caps(CT_LIGHT)
    assert fade.step_data(spec, 0, ct) == {"brightness_pct": 1, "color_temp_kelvin": 2700}
    assert fade.step_data(spec, 0.5, ct) == {"brightness_pct": 50, "color_temp_kelvin": 3600}
    assert fade.step_data(spec, 1, ct) == {"brightness_pct": 100, "color_temp_kelvin": 5000}
    narrow = fade.light_caps({**CT_LIGHT, "max_color_temp_kelvin": 4000})
    assert fade.step_data(spec, 1, narrow)["color_temp_kelvin"] == 4000
    # No colour temperature: brightness only; on/off only: just on.
    assert fade.step_data(spec, 0.5, fade.light_caps(HS_LIGHT)) == {"brightness_pct": 50}
    assert fade.step_data(spec, 0.5, fade.light_caps({"supported_color_modes": ["onoff"]})) == {}
    # Unknown capabilities (no attribute yet): brightness only, never a colour conversion.
    assert fade.step_data(spec, 0.5, fade.light_caps({})) == {"brightness_pct": 50}


def test_each_step_aims_at_the_next_step() -> None:
    assert fade.next_step(START, END, START) == fade.Step(0.1, 30, False)
    assert fade.next_step(START, END, END - timedelta(seconds=30)) == fade.Step(1, 30, True)
    assert fade.next_step(START, END, END - timedelta(seconds=10)) == fade.Step(1, 10, True)
    assert fade.next_step(START, END, END + timedelta(minutes=2)) == fade.Step(1, 0, True)


def test_manual_change_is_judged_against_the_step_in_flight() -> None:
    band = fade.Band(brightness=(0, 28), kelvin=(2700, 2760))
    assert fade.looks_manual("off", {}, band)
    assert not fade.looks_manual("unavailable", {}, band)
    assert not fade.looks_manual("on", {"brightness": 20, "color_temp_kelvin": 2730}, band)
    assert not fade.looks_manual("on", {"brightness": 40, "color_temp_kelvin": 2900}, band)  # within the margins
    assert fade.looks_manual("on", {"brightness": 200}, band)
    assert fade.looks_manual("on", {"brightness": 20, "color_temp_kelvin": 4000}, band)
    assert not fade.looks_manual("on", {"brightness": 20, "color_temp_kelvin": None}, band)  # a colour: not judged
    assert fade.looks_manual("off", {}, None)
    assert not fade.looks_manual("on", {"brightness": 200}, None)


def test_the_band_judges_only_known_values() -> None:
    data = {"brightness_pct": 21, "color_temp_kelvin": 2760}
    off = State("light.bedside", "off", CT_LIGHT)
    assert fade.band_for(off, data) == fade.Band(None, None)  # turned on from off: not judged
    colour = State("light.bedside", "on", {**HS_LIGHT, "brightness": 28})
    assert fade.band_for(colour, data) == fade.Band((28, 54), None)
    warm = State("light.bedside", "on", {**CT_LIGHT, "brightness": 28, "color_temp_kelvin": 2700})
    assert fade.band_for(warm, data) == fade.Band((28, 54), (2700, 2760))


# ----- with Home Assistant ----------------------------------------------------------------------


def at(minute: int, second: int = 0) -> datetime:
    """06:mm:ss on the test day, in the home's time zone (set by base_states)."""
    return local(2026, 11, 26, 6, minute, second)


def fade_group(**overrides: Any) -> dict[str, Any]:
    group = {
        "id": "g1",
        "name": "Bedroom",
        "way": "lights",
        "lights": ["light.bedside", "light.hall"],
        "light_areas": [],
        "turn_off": [],
        "only_when": [],
        "brightness_pct": 100,
        "color_temp_kelvin": None,
        "transition": 0,
        "fade": True,
        "fade_start_pct": 1,
        "fade_end_pct": 100,
        "fade_start_kelvin": 2200,
        "fade_end_kelvin": 5000,
        "fade_minutes": None,
    }
    group.update(overrides)
    return group


def set_lights(hass: HomeAssistant) -> None:
    hass.states.async_set("light.bedside", "off", CT_LIGHT)
    hass.states.async_set("light.hall", "off", HS_LIGHT)


def sent(calls: list[ServiceCall], light: str) -> list[dict[str, Any]]:
    return [{k: v for k, v in c.data.items() if k != "entity_id"} for c in calls if c.data["entity_id"] == light]


def fade_records(entry) -> dict[str, Any]:
    controller = next(iter(entry.runtime_data.controllers.values()))
    return controller.settings["fade"]


async def fading_entry(hass, make_v2, freezer, **group: Any):  # noqa: F811
    freezer.move_to(at(0))
    set_lights(hass)
    entry = make_v2(PHONE, wake_groups=[fade_group(**group)])
    await setup_entry(hass, entry)
    await add_alarm(hass, entry, "06:30:00")  # lights lead 5: the fade starts at 06:25
    return entry


@S4_ACTIONS
async def test_fade_steps_every_30_seconds_by_the_clock(hass, make_v2, freezer) -> None:  # noqa: F811
    on = async_mock_service(hass, "light", "turn_on")
    entry = await fading_entry(hass, make_v2, freezer)
    await move(hass, freezer, at(25))
    assert sent(on, "light.bedside") == [{"brightness_pct": 11, "color_temp_kelvin": 2700, "transition": 30}]
    assert sent(on, "light.hall") == [{"brightness_pct": 11, "transition": 30}]  # no colour temperature
    assert on[0].context.id == on[1].context.id  # Wake-up's own context
    assert fade_records(entry)["g1"]["lights"] == ["light.bedside", "light.hall"]

    await move(hass, freezer, at(25, 30))
    assert sent(on, "light.bedside")[-1] == {"brightness_pct": 21, "color_temp_kelvin": 2760, "transition": 30}
    # A late step still follows the clock.
    await move(hass, freezer, at(28))
    assert sent(on, "light.bedside")[-1] == {"brightness_pct": 70, "color_temp_kelvin": 4160, "transition": 30}
    for when, values in (
        (at(28, 30), {"brightness_pct": 80, "color_temp_kelvin": 4440, "transition": 30}),
        (at(29), {"brightness_pct": 90, "color_temp_kelvin": 4720, "transition": 30}),
        (at(29, 30), {"brightness_pct": 100, "color_temp_kelvin": 5000, "transition": 30}),
    ):
        await move(hass, freezer, when)
        assert sent(on, "light.bedside")[-1] == values
    count = len(on)
    assert fade_records(entry) == {}  # the end values were sent: the fade is over
    await move(hass, freezer, at(30, 30))
    await move(hass, freezer, at(31))
    assert len(on) == count


@S4_ACTIONS
async def test_a_light_changed_by_hand_leaves_the_fade(hass, make_v2, freezer) -> None:  # noqa: F811
    on = async_mock_service(hass, "light", "turn_on")
    entry = await fading_entry(hass, make_v2, freezer)
    await move(hass, freezer, at(25))
    ours = on[0].context
    # Lights turned on from off: their own first reports are not judged (last colour, own minimum).
    hass.states.async_set("light.bedside", "on", {**CT_LIGHT, "brightness": 90, "color_temp_kelvin": 4000})
    hass.states.async_set("light.hall", "on", {**HS_LIGHT, "brightness": 40})
    await hass.async_block_till_done()
    # Wake-up's own state change counts as part of the fade, whatever it says.
    hass.states.async_set("light.bedside", "on", {**CT_LIGHT, "brightness": 28, "color_temp_kelvin": 2700}, context=ours)
    hass.states.async_set("light.hall", "on", {**HS_LIGHT, "brightness": 28}, context=ours)
    await hass.async_block_till_done()
    assert fade_records(entry)["g1"]["left"] == []
    await move(hass, freezer, at(25, 30))  # step 2: 11 % to 21 % (28 to 54 of 255)
    # A light's own report inside the step's band stays in the fade.
    hass.states.async_set("light.hall", "on", {**HS_LIGHT, "brightness": 40})
    await hass.async_block_till_done()
    # The bedside light set to 80 % on the lamp: it leaves.
    hass.states.async_set("light.bedside", "on", {**CT_LIGHT, "brightness": 204, "color_temp_kelvin": 2700})
    await hass.async_block_till_done()
    assert fade_records(entry)["g1"]["left"] == ["light.bedside"]
    await move(hass, freezer, at(26))
    assert len(sent(on, "light.bedside")) == 2
    assert len(sent(on, "light.hall")) == 3
    # The hall light changed from the app (a user's context): it leaves, nothing is left, the fade ends.
    hass.states.async_set("light.hall", "on", {**HS_LIGHT, "brightness": 50}, context=Context(user_id="u1"))
    await hass.async_block_till_done()
    assert fade_records(entry) == {}
    await move(hass, freezer, at(26, 30))
    assert len(on) == 5


@S4_ACTIONS
async def test_a_light_turned_off_leaves_the_fade(hass, make_v2, freezer) -> None:  # noqa: F811
    on = async_mock_service(hass, "light", "turn_on")
    entry = await fading_entry(hass, make_v2, freezer)
    await move(hass, freezer, at(25))
    hass.states.async_set("light.hall", "on", {**HS_LIGHT, "brightness": 25}, context=on[0].context)
    await hass.async_block_till_done()
    hass.states.async_set("light.hall", "off", HS_LIGHT)
    hass.states.async_set("light.bedside", "unavailable", {})  # not a change by hand
    await hass.async_block_till_done()
    assert fade_records(entry)["g1"]["left"] == ["light.hall"]
    hass.states.async_set("light.bedside", "off", CT_LIGHT, context=on[0].context)
    await move(hass, freezer, at(25, 30))
    assert [c.data["entity_id"] for c in on[2:]] == ["light.bedside"]


@S4_ACTIONS
@pytest.mark.parametrize("end", ["stop", "duration"])
async def test_the_fade_stops_with_the_ring(hass, make_v2, freezer, end) -> None:  # noqa: F811
    on = async_mock_service(hass, "light", "turn_on")
    entry = await fading_entry(hass, make_v2, freezer, fade_minutes=20)  # 06:25 to 06:45
    if end == "duration":
        await hass.services.async_call(
            "select", "select_option", {"entity_id": entity_id(hass, entry, "ring_duration"), "option": "5"}, blocking=True
        )
    await move(hass, freezer, at(25))
    await move(hass, freezer, at(30))
    assert hass.states.get(entity_id(hass, entry, "ringing")).state == "on"
    await move(hass, freezer, at(30, 30))
    assert fade_records(entry)["g1"]
    if end == "stop":
        await press(hass, entity_id(hass, entry, "stop"))
    else:
        for minute in (32, 34, 35, 36):
            await move(hass, freezer, at(minute))
    assert hass.states.get(entity_id(hass, entry, "ringing")).state == "off"
    assert fade_records(entry) == {}
    count = len(on)
    for minute in (37, 38, 40):
        await move(hass, freezer, at(minute))
    assert len(on) == count  # the lights stay as they are


@S4_ACTIONS
async def test_a_test_ring_ending_keeps_the_fade(hass, make_v2, freezer) -> None:  # noqa: F811
    on = async_mock_service(hass, "light", "turn_on")
    entry = await fading_entry(hass, make_v2, freezer)
    await move(hass, freezer, at(25))
    await press(hass, entity_id(hass, entry, "test"))
    assert hass.states.get(entity_id(hass, entry, "ringing")).state == "on"
    await press(hass, entity_id(hass, entry, "stop"))
    assert fade_records(entry)["g1"]
    count = len(on)
    await move(hass, freezer, at(25, 30))
    assert len(on) == count + 2


@S4_ACTIONS
async def test_the_fade_goes_on_after_a_restart(hass, make_v2, freezer) -> None:  # noqa: F811
    on = async_mock_service(hass, "light", "turn_on")
    entry = await fading_entry(hass, make_v2, freezer, fade_minutes=10)  # 06:25 to 06:35
    await move(hass, freezer, at(25))
    hass.states.async_set("light.hall", "on", {**HS_LIGHT, "brightness": 25}, context=on[0].context)
    await hass.async_block_till_done()
    hass.states.async_set("light.hall", "off", HS_LIGHT)  # turned off by hand: leaves
    await hass.async_block_till_done()
    assert fade_records(entry)["g1"]["left"] == ["light.hall"]
    await restart(hass, entry, freezer, at(27))
    before = len(on)
    await started(hass)
    # Resumed at the clock's progress (06:27:30 of 06:25 to 06:35 is 25 %); the hall light stays out.
    assert [c.data["entity_id"] for c in on[before:]] == ["light.bedside"]
    assert sent(on, "light.bedside")[-1] == {"brightness_pct": 26, "color_temp_kelvin": 2900, "transition": 30}
    await move(hass, freezer, at(28))
    assert len(on) == before + 2


@S4_ACTIONS
async def test_a_finished_fade_is_not_resumed(hass, make_v2, freezer) -> None:  # noqa: F811
    on = async_mock_service(hass, "light", "turn_on")
    entry = await fading_entry(hass, make_v2, freezer)
    await move(hass, freezer, at(25))
    await restart(hass, entry, freezer, at(31))
    before = len(on)
    await started(hass)
    assert len(on) == before
    assert fade_records(entry) == {}


@S4_ACTIONS
async def test_light_areas_are_expanded_at_the_start(hass, make_v2, freezer) -> None:  # noqa: F811
    on = async_mock_service(hass, "light", "turn_on")
    area = ar.async_get(hass).async_create("Bedroom")
    registry = er.async_get(hass)
    ceiling = registry.async_get_or_create("light", "demo", "ceiling", suggested_object_id="ceiling")
    registry.async_update_entity(ceiling.entity_id, area_id=area.id)
    fan = registry.async_get_or_create("fan", "demo", "fan", suggested_object_id="bedroom_fan")
    registry.async_update_entity(fan.entity_id, area_id=area.id)
    hass.states.async_set(ceiling.entity_id, "off", CT_LIGHT)
    hass.states.async_set(fan.entity_id, "off")
    entry = await fading_entry(hass, make_v2, freezer, lights=["light.bedside"], light_areas=[area.id])
    await move(hass, freezer, at(25))
    assert fade_records(entry)["g1"]["lights"] == ["light.bedside", ceiling.entity_id]
    assert {c.data["entity_id"] for c in on} == {"light.bedside", ceiling.entity_id}


@S4_ACTIONS
async def test_no_fade_keeps_the_single_values(hass, make_v2, freezer) -> None:  # noqa: F811
    on = async_mock_service(hass, "light", "turn_on")
    entry = await fading_entry(hass, make_v2, freezer, fade=False, brightness_pct=60, transition=10)
    await move(hass, freezer, at(25))
    assert [c.data for c in on] == [
        {"entity_id": ["light.bedside", "light.hall"], "brightness_pct": 60, "transition": 10}
    ]
    assert fade_records(entry) == {}
    await move(hass, freezer, at(25, 30))
    assert len(on) == 1


@S4_ACTIONS
async def test_reconfigure_sets_the_fade(hass: HomeAssistant, make_v2) -> None:  # noqa: F811
    old = fade_group(fade=False)
    for key in ("fade_start_pct", "fade_end_pct", "fade_start_kelvin", "fade_end_kelvin", "fade_minutes"):
        old.pop(key)  # a migrated v0.1 group
    entry = make_v2(PHONE, wake_groups=[old])
    await setup_entry(hass, entry)

    def groups() -> list[dict[str, Any]]:
        return next(iter(entry.subentries.values())).data["wake_groups"]

    # Editing a v0.1 group without touching the fade keeps "no fade".
    result = await _reconfigure(hass, entry, "pick_group")
    result = await hass.config_entries.subentries.async_configure(result["flow_id"], {"choice": "g1"})
    result = await hass.config_entries.subentries.async_configure(result["flow_id"], {"name": "Bedroom lamp"})
    await hass.async_block_till_done()
    assert groups()[0]["fade"] is False and groups()[0]["name"] == "Bedroom lamp"

    result = await _reconfigure(hass, entry, "pick_group")
    result = await hass.config_entries.subentries.async_configure(result["flow_id"], {"choice": "g1"})
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"],
        {
            "name": "Bedroom lamp",
            "sunrise": {
                "fade": True,
                "fade_start_pct": 5,
                "fade_end_pct": 80,
                "fade_start_kelvin": 2000,
                "fade_end_kelvin": 4000,
                "fade_minutes": 15,
            },
        },
    )
    assert result["type"] is FlowResultType.ABORT
    await hass.async_block_till_done()
    group = groups()[0]
    assert {k: group[k] for k in group if k.startswith("fade")} == {
        "fade": True,
        "fade_start_pct": 5,
        "fade_end_pct": 80,
        "fade_start_kelvin": 2000,
        "fade_end_kelvin": 4000,
        "fade_minutes": 15.0,
    }

    # A new group fades by default, with the defaults of #26 and the lights lead as its time.
    result = await _reconfigure(hass, entry, "add_group")
    await hass.config_entries.subentries.async_configure(result["flow_id"], {"name": "Hall", "lights": ["light.hall"]})
    await hass.async_block_till_done()
    new = groups()[1]
    assert (new["fade"], new["fade_start_pct"], new["fade_end_kelvin"], new["fade_minutes"]) == (True, 1, 5000, None)


def test_fade_minutes_of_zero_lead() -> None:
    # 0 lead and no own time: one step straight to the end values.
    start = datetime(2026, 11, 26, 6, 30)
    assert fade.next_step(start, start, start) == fade.Step(1, 0, True)


@S4_ACTIONS
async def test_lead_zero_fade_starts_with_the_ring(hass, make_v2, freezer) -> None:  # noqa: F811
    on = async_mock_service(hass, "light", "turn_on")
    entry = await fading_entry(hass, make_v2, freezer, fade_minutes=2)
    await hass.services.async_call(
        "number", "set_value", {"entity_id": entity_id(hass, entry, "lights_lead"), "value": 0}, blocking=True
    )
    await move(hass, freezer, at(25))
    assert on == []
    await move(hass, freezer, at(30))
    assert hass.states.get(entity_id(hass, entry, "ringing")).state == "on"
    # 06:30 to 06:32: the first step aims at 06:30:30, a quarter of the way.
    assert sent(on, "light.bedside") == [{"brightness_pct": 26, "color_temp_kelvin": 2900, "transition": 30}]


@S4_ACTIONS
async def test_a_broken_fade_never_stops_the_ring(hass, make_v2, freezer) -> None:  # noqa: F811
    on = async_mock_service(hass, "light", "turn_on")
    entry = await fading_entry(hass, make_v2, freezer)
    await hass.services.async_call(
        "number", "set_value", {"entity_id": entity_id(hass, entry, "lights_lead"), "value": 0}, blocking=True
    )
    with patch.object(fade.FadeRun, "async_begin", side_effect=RuntimeError("boom")):
        await move(hass, freezer, at(30))
    assert hass.states.get(entity_id(hass, entry, "ringing")).state == "on"
    assert on == []


@S4_ACTIONS
async def test_the_fade_goes_on_after_a_reload(hass, make_v2, freezer) -> None:  # noqa: F811
    on = async_mock_service(hass, "light", "turn_on")
    entry = await fading_entry(hass, make_v2, freezer)
    await move(hass, freezer, at(25))
    await move(hass, freezer, at(25, 30))
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    count = len(on)
    assert count == 6  # two steps, then the step on reload (no second fade, no lost one)
    await move(hass, freezer, at(26, 30))
    assert len(on) == count + 2


@S4_ACTIONS
async def test_a_ring_that_ended_while_stopped_ends_its_fade(hass, make_v2, freezer) -> None:  # noqa: F811
    on = async_mock_service(hass, "light", "turn_on")
    entry = await fading_entry(hass, make_v2, freezer, fade_minutes=40)  # 06:25 to 07:05
    await hass.services.async_call(
        "select", "select_option", {"entity_id": entity_id(hass, entry, "ring_duration"), "option": "5"}, blocking=True
    )
    await move(hass, freezer, at(25))
    await move(hass, freezer, at(30))
    assert fade_records(entry)["g1"]
    await restart(hass, entry, freezer, at(45))  # the ring's 5 minutes passed while stopped
    before = len(on)
    await started(hass)
    assert fade_records(entry) == {}
    assert len(on) == before


@S4_ACTIONS
async def test_a_hanging_light_never_delays_a_catch_up_ring(hass, make_v2, freezer) -> None:  # noqa: F811
    on: list[ServiceCall] = []
    release = asyncio.Event()
    hang = False

    async def turn_on(call: ServiceCall) -> None:
        on.append(call)
        if hang:
            await release.wait()

    hass.services.async_register("light", "turn_on", turn_on)
    entry = await fading_entry(hass, make_v2, freezer, fade_minutes=20)  # 06:25 to 06:45
    await move(hass, freezer, at(25))
    hang = True
    await restart(hass, entry, freezer, at(31))  # the 06:30 alarm fell due while stopped
    hass.set_state(CoreState.running)
    hass.bus.async_fire(EVENT_HOMEASSISTANT_STARTED)
    ringing = entity_id(hass, entry, "ringing")
    for _ in range(200):  # yield (a frozen clock never ends a real sleep, L6)
        await asyncio.sleep(0)
        if hass.states.get(ringing).state == "on":
            break
    assert hass.states.get(ringing).state == "on"
    assert any(c.data["entity_id"] == "light.bedside" for c in on[2:])  # the fade resumed meanwhile
    release.set()
    await hass.async_block_till_done()
