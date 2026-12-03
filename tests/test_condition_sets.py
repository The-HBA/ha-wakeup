"""The condition library (ARCHITECTURE.md "A named condition library per person", "Asleep"). Names are made up."""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
import pytest
from pytest_homeassistant_custom_component.common import async_capture_events, async_mock_service

from custom_components.wakeup import model

from .conftest import FOCUS, FOCUS_SET, entity_id, make_v4_entry, setup_entry
from .test_alarms import local, move
from .test_occurrence import alarm, values

pytestmark = pytest.mark.usefixtures("base_states")

IN_BED = "binary_sensor.bed_alex"
DESK = "binary_sensor.desk_alex"
LAMP = "light.bedside_lamp"
BED_SET = {
    "id": "inbed001",
    "name": "In bed",
    "condition": "and",
    "conditions": [{"condition": "state", "entity_id": IN_BED, "state": "on"}],
}
DESK_ONLY = {"condition": "and", "conditions": [{"condition": "state", "entity_id": DESK, "state": "on"}]}
LAMP_ACTION = {"id": "lamp0001", "name": "Bedside lamp", "kind": "on", "entities": [LAMP], "areas": []}


def entry(action: str, offset: int = 0, when: str | None = None, conditions: Any = None) -> dict[str, Any]:
    return {"action": action, "offset": offset, "when": when, "conditions": conditions}


def controller(e):
    return next(iter(e.runtime_data.controllers.values()))


def asleep_sensor(hass: HomeAssistant, e) -> str:
    return hass.states.get(entity_id(hass, e, "asleep")).state


async def update_person(hass: HomeAssistant, e, **changes: Any) -> None:
    sub = next(iter(e.subentries.values()))
    hass.config_entries.async_update_subentry(e, sub, data={**sub.data, **changes})
    await hass.async_block_till_done()


def clock(alarm_id: str, time: str, **fields: Any) -> dict[str, Any]:
    return alarm(alarm_id, alarm_id.title(), {"kind": "clock", "time": time}, **fields)


async def library_home(hass: HomeAssistant, **person: Any):
    """Alarms on the default set (null), on the library set "In bed" ({set}) and with their own copy (inline)."""
    hass.states.async_set(IN_BED, "off")
    hass.states.async_set(DESK, "on")
    alarms = person.pop(
        "alarms",
        [
            clock("plain", "06:00"),
            clock("byref", "06:10", conditions={"set": "inbed001"}),
            clock("inline", "06:20", conditions=DESK_ONLY),
        ],
    )
    e = await make_v4_entry(
        hass,
        store={"alarms": {a["id"]: values(time=a["when"]["time"] + ":00") for a in alarms}},
        condition_sets=[dict(FOCUS_SET), dict(BED_SET)],
        default_set="asleep",
        actions=[LAMP_ACTION],
        alarms=alarms,
        **person,
    )
    await setup_entry(hass, e)
    return e


def asleep(e, alarm_id: str) -> bool:
    return controller(e).alarm_asleep(alarm_id)[0]


async def test_the_three_conditions_forms_of_an_alarm(hass: HomeAssistant, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 5, 0))
    e = await library_home(hass)
    assert (asleep(e, "plain"), asleep(e, "byref"), asleep(e, "inline")) == (True, False, True)
    hass.states.async_set(FOCUS, "off")
    hass.states.async_set(IN_BED, "on")
    hass.states.async_set(DESK, "off")
    assert (asleep(e, "plain"), asleep(e, "byref"), asleep(e, "inline")) == (False, True, False)


async def test_the_asleep_sensor_follows_asleep(hass: HomeAssistant, freezer) -> None:
    """v0.5 (P5.S5): the default set became Asleep Everywhere; the sensor and alarms asking for asleep follow it."""
    freezer.move_to(local(2026, 11, 26, 5, 0))
    e = await library_home(hass)
    assert asleep_sensor(hass, e) == "on"  # the focus is on
    await update_person(hass, e, asleep={"condition": "and", "conditions": BED_SET["conditions"], "places": {}})
    assert asleep_sensor(hass, e) == "off"  # in bed is off
    assert asleep(e, "plain") is False  # an alarm asking for asleep follows it too
    hass.states.async_set(IN_BED, "on")
    await hass.async_block_till_done()
    assert asleep_sensor(hass, e) == "on"


async def test_a_library_set_change_re_plans_every_alarm_using_it(
    hass: HomeAssistant, freezer, script_calls
) -> None:
    freezer.move_to(local(2026, 11, 26, 5, 0))
    e = await library_home(hass)
    assert asleep(e, "byref") is False
    changed = {**BED_SET, "conditions": [{"condition": "state", "entity_id": FOCUS, "state": "on"}]}
    await update_person(hass, e, condition_sets=[dict(FOCUS_SET), changed])
    assert asleep(e, "byref") is True
    await move(hass, freezer, local(2026, 11, 26, 6, 0))  # "plain" (the default set, the focus) rings
    await move(hass, freezer, local(2026, 11, 26, 6, 10))  # "byref" rings now too: it replaces the ring
    assert controller(e).ring is not None and controller(e).ring.alarm == "byref"


async def test_deleting_a_set_leaves_inline_copies_and_nothing_rings_differently(
    hass: HomeAssistant, freezer
) -> None:
    freezer.move_to(local(2026, 11, 26, 5, 0))
    e = await library_home(
        hass,
        alarms=[
            clock(
                "byref",
                "06:10",
                conditions={"set": "inbed001"},
                actions=[entry("lamp0001", -10, conditions={"set": "inbed001"})],
            )
        ],
    )
    before = [asleep(e, "byref")]
    hass.states.async_set(IN_BED, "on")
    before.append(asleep(e, "byref"))
    sub = next(iter(e.subentries.values()))
    data, copied = model.replace_condition_sets(dict(sub.data), [], [])  # v0.5: no default set to keep
    assert copied == ["Byref", "Byref: Bedside lamp"]
    alarm_data = data["alarms"][0]
    assert alarm_data["conditions"] == {"condition": "and", "conditions": BED_SET["conditions"]}
    assert alarm_data["actions"][0]["conditions"] == {"condition": "and", "conditions": BED_SET["conditions"]}
    hass.states.async_set(IN_BED, "off")
    await update_person(hass, e, **data)
    after = [asleep(e, "byref")]
    hass.states.async_set(IN_BED, "on")
    after.append(asleep(e, "byref"))
    assert before == after == [False, True]
    assert sorted(controller(e).action_runner.sets) == ["byref:lamp0001"]


def test_replace_condition_sets_keeps_the_default_conditions_known() -> None:
    """v0.5 (P5.S5): no default set any more; a set left out leaves the default conditions, an unknown id is refused."""
    data = {
        "condition_sets": [dict(FOCUS_SET), dict(BED_SET)],
        "default_conditions": ["asleep", "inbed001"],
        "actions": [],
        "alarms": [],
    }
    moved, copied = model.replace_condition_sets(data, [dict(BED_SET)], ["asleep", "inbed001"])
    assert moved["default_conditions"] == ["inbed001"] and copied == []
    with pytest.raises(model.ModelError):
        model.replace_condition_sets(data, [dict(BED_SET)], ["other001"])
    with pytest.raises(model.ModelError):
        model.replace_condition_sets(data, [dict(BED_SET)], "inbed001")


async def test_entry_conditions_and_when_gate_each_alarm_on_its_own(hass: HomeAssistant, freezer) -> None:
    """One action in four alarms: the library set by reference, none, an inline copy, and when always."""
    events = async_capture_events(hass, "wakeup_action")
    async_mock_service(hass, "homeassistant", "turn_on")
    freezer.move_to(local(2026, 11, 26, 5, 0))
    e = await library_home(
        hass,
        alarms=[
            clock("one", "06:00", actions=[entry("lamp0001", -10, conditions={"set": "inbed001"})]),
            clock("two", "06:05", actions=[entry("lamp0001", -10)]),
            clock("three", "06:10", actions=[entry("lamp0001", -10, conditions=DESK_ONLY)]),
            clock("four", "06:15", actions=[entry("lamp0001", -10, when="always")]),
        ],
    )
    assert sorted(controller(e).action_runner.sets) == ["one:lamp0001", "three:lamp0001"]
    for minute in (50, 55):
        await move(hass, freezer, local(2026, 11, 26, 5, minute))
    hass.states.async_set(FOCUS, "off")  # awake from now on: "four" runs anyway (always)
    await move(hass, freezer, local(2026, 11, 26, 6, 0))
    await move(hass, freezer, local(2026, 11, 26, 6, 5))
    got = [(ev.data["alarm"], ev.data["result"], ev.data["reason"]) for ev in events]
    assert got[:2] == [("one", "skipped", "conditions"), ("two", "done", None)]
    assert ("three", "skipped", "not asleep") in got  # 06:00: the focus is off, when null means asleep
    assert ("four", "done", None) in got


async def test_renames_are_followed_in_condition_sets_and_action_entries(
    hass: HomeAssistant, freezer
) -> None:
    freezer.move_to(local(2026, 11, 26, 5, 0))
    registry = er.async_get(hass)
    registry.async_get_or_create("binary_sensor", "test", "bed", suggested_object_id="bed_alex")
    e = await library_home(
        hass,
        alarms=[
            clock(
                "byref",
                "06:10",
                actions=[
                    entry(
                        "lamp0001",
                        -10,
                        conditions=DESK_ONLY
                        | {"conditions": [{"condition": "state", "entity_id": IN_BED, "state": "on"}]},
                    )
                ],
            )
        ],
    )
    registry.async_update_entity(IN_BED, new_entity_id="binary_sensor.bed_alex_2")
    await hass.async_block_till_done()
    data = next(iter(e.subentries.values())).data
    bed_set = next(s for s in data["condition_sets"] if s["id"] == "inbed001")
    assert bed_set["conditions"][0]["entity_id"] == "binary_sensor.bed_alex_2"
    assert (
        data["alarms"][0]["actions"][0]["conditions"]["conditions"][0]["entity_id"]
        == "binary_sensor.bed_alex_2"
    )
