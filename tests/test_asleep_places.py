"""Asleep per place and actions per place (ARCHITECTURE.md "Asleep per place", "Actions per place"; v0.5).

The person's place chooses its own asleep entry, else Everywhere; the unknown rule stays on the
asleep check; an alarm rings when (asleep, or ``ring_asleep`` off) and its extra conditions hold.
An action only for City A is skipped in City B and the alarm still rings. Names are made up.
"""

from __future__ import annotations

import copy
from typing import Any

from homeassistant.core import HomeAssistant
import pytest
from pytest_homeassistant_custom_component.common import async_capture_events, async_mock_service

from custom_components.wakeup import model

from .conftest import ASLEEP_FOCUS, FOCUS, PERSON, entity_id, make_v5_entry, setup_entry
from .test_alarms import local, move
from .test_websocket import error, ok, subscribe, ws

pytestmark = pytest.mark.usefixtures("base_states")

CITY_A, CITY_B = "citya001", "cityb001"
PLACES = [{"id": CITY_A, "name": "City A"}, {"id": CITY_B, "name": "City B"}]
BED_B = "binary_sensor.alex_bed_city_b"
GUEST = "input_boolean.guest_room"
LAMP = "light.bedside_city_a"
COFFEE = "button.coffee_maker"

ASLEEP_PER_PLACE = {
    **copy.deepcopy(ASLEEP_FOCUS),
    "places": {CITY_B: {"condition": "and", "conditions": [{"condition": "state", "entity_id": BED_B, "state": "on"}]}},
}
NO_GUEST = {"condition": "and", "conditions": [{"condition": "state", "entity_id": GUEST, "state": "off"}]}


def alarm(alarm_id: str, at: str = "07:00", **fields: Any) -> dict[str, Any]:
    base = model.new_alarm(alarm_id.title(), {"kind": "clock", "time": at}, alarm_id=alarm_id)
    base.update(fields)
    return base


def values(at: str = "07:00:00") -> dict[str, Any]:
    return {"enabled": True, "time": at, "repeat": "every_day", "sound": "random", "trigger": None, "offset": 0}


def ring_calls(calls) -> list:
    return [c for c in calls if c.data.get("entity_id") == "script.wake_up"]


def controller(entry):
    return next(iter(entry.runtime_data.controllers.values()))


def asleep_state(hass: HomeAssistant, entry) -> Any:
    return hass.states.get(entity_id(hass, entry, "asleep"))


async def home(
    hass: HomeAssistant,
    *,
    place: str | None,
    alarms: list[dict[str, Any]] | None = None,
    store: dict[str, Any] | None = None,
    **person: Any,
):
    hass.states.async_set(BED_B, "off", {"friendly_name": "Alex bed (City B)"})
    hass.states.async_set(GUEST, "off", {"friendly_name": "Guest room"})
    alarms = alarms if alarms is not None else [alarm("work")]
    entry = await make_v5_entry(
        hass,
        places=PLACES,
        store={"place": place, "alarms": {a["id"]: values(f"{a['when']['time']}:00") for a in alarms}, **(store or {})},
        alarms=alarms,
        **{"asleep": copy.deepcopy(ASLEEP_PER_PLACE), **person},
    )
    await setup_entry(hass, entry)
    return entry


# ----- asleep per place -----


async def test_the_places_asleep_sensors_decide(hass, freezer, script_calls) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = await home(hass, place=CITY_B)
    # In City B the bed decides, not the focus that is on.
    assert asleep_state(hass, entry).state == "off"
    await move(hass, freezer, local(2026, 11, 26, 7, 0))
    assert ring_calls(script_calls) == []
    # Next morning the bed is taken and the focus is off: City B's entry says asleep.
    hass.states.async_set(BED_B, "on")
    hass.states.async_set(FOCUS, "off")
    await hass.async_block_till_done()
    assert asleep_state(hass, entry).state == "on"
    await move(hass, freezer, local(2026, 11, 27, 7, 0))
    assert len(ring_calls(script_calls)) == 1


async def test_a_place_without_its_own_entry_uses_everywhere(hass, freezer, script_calls) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = await home(hass, place=CITY_A)
    assert asleep_state(hass, entry).state == "on"  # the focus, Everywhere's sensor
    await move(hass, freezer, local(2026, 11, 26, 7, 0))
    assert len(ring_calls(script_calls)) == 1
    assert controller(entry).asleep_set.config["conditions"] == ASLEEP_FOCUS["conditions"]


async def test_a_person_without_a_place_uses_everywhere(hass, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = await home(hass, place=None)
    assert asleep_state(hass, entry).state == "on"
    hass.states.async_set(FOCUS, "off")
    await hass.async_block_till_done()
    assert asleep_state(hass, entry).state == "off"


async def test_changing_the_place_switches_the_asleep_sensor_at_once(hass, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = await home(hass, place=CITY_A)
    assert asleep_state(hass, entry).state == "on"
    await hass.services.async_call(
        "select", "select_option", {"entity_id": entity_id(hass, entry, "city"), "option": "City B"}, blocking=True
    )
    await hass.async_block_till_done()
    assert asleep_state(hass, entry).state == "off"
    assert asleep_state(hass, entry).attributes["entities"] == [BED_B]


@pytest.mark.parametrize(("ring_when_unknown", "rings"), [(True, True), (False, False)])
async def test_the_unknown_rule_is_kept_on_the_places_entry(hass, freezer, script_calls, ring_when_unknown, rings) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = await home(hass, place=CITY_B, store={"ring_when_unknown": ring_when_unknown})
    hass.states.async_set(BED_B, "unavailable")
    await hass.async_block_till_done()
    state = asleep_state(hass, entry)
    assert state.state == ("on" if ring_when_unknown else "off")
    assert state.attributes["assumed"] is True
    await move(hass, freezer, local(2026, 11, 26, 7, 0))
    assert bool(ring_calls(script_calls)) is rings


async def test_ring_asleep_off_rings_while_awake(hass, freezer, script_calls) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = await home(hass, place=CITY_B, alarms=[alarm("work", ring_asleep=False)])
    assert asleep_state(hass, entry).state == "off"
    await move(hass, freezer, local(2026, 11, 26, 7, 0))
    assert len(ring_calls(script_calls)) == 1


async def test_extra_conditions_join_the_asleep_check(hass, freezer, script_calls) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = await home(hass, place=CITY_A, alarms=[alarm("work", conditions=copy.deepcopy(NO_GUEST))])
    c = controller(entry)
    assert c.alarm_asleep("work") == (True, False)
    hass.states.async_set(GUEST, "on")
    await hass.async_block_till_done()
    assert c.alarm_asleep("work") == (False, False)  # asleep, but the extra condition fails
    await move(hass, freezer, local(2026, 11, 26, 7, 0))
    assert ring_calls(script_calls) == []
    # An extra condition that cannot be read is left out: asleep decides (the v0.4 unknown rule).
    hass.states.async_set(GUEST, "unavailable")
    await hass.async_block_till_done()
    assert c.alarm_asleep("work") == (True, False)
    # Asleep unknown and the extra condition known: the extra condition decides.
    hass.states.async_set(GUEST, "off")
    hass.states.async_set(FOCUS, "unavailable")
    await hass.async_block_till_done()
    assert c.alarm_asleep("work") == (True, False)
    # Both unknown: ring_when_unknown (on by default), assumed.
    hass.states.async_set(GUEST, "unavailable")
    await hass.async_block_till_done()
    assert c.alarm_asleep("work") == (True, True)


async def test_default_conditions_apply_to_alarms_saying_null_and_none_skips_them(hass, freezer, script_calls) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    guard = {"id": "guard001", "name": "No guests", **copy.deepcopy(NO_GUEST)}
    entry = await home(
        hass,
        place=CITY_A,
        alarms=[alarm("work", "07:00"), alarm("gym", "07:30", conditions={"none": True})],
        condition_sets=[guard],
        default_conditions=["guard001"],
    )
    hass.states.async_set(GUEST, "on")
    await hass.async_block_till_done()
    c = controller(entry)
    assert c.alarm_asleep("work") == (False, False)
    assert c.alarm_asleep("gym") == (True, False)
    await move(hass, freezer, local(2026, 11, 26, 7, 0))
    assert ring_calls(script_calls) == []
    await move(hass, freezer, local(2026, 11, 26, 7, 30))
    assert len(ring_calls(script_calls)) == 1


# ----- actions per place -----

LAMP_ACTION = {"id": "lamp0001", "name": "Lights on", "kind": "on", "entities": [LAMP], "areas": [], "places": [CITY_A]}
COFFEE_ACTION = {"id": "coff0001", "name": "Start coffee", "kind": "press", "entities": [COFFEE], "areas": [], "places": None}


def entry_of(action: str, offset: int = 0) -> dict[str, Any]:
    return {"action": action, "offset": offset, "when": None, "conditions": None}


async def action_home(hass: HomeAssistant, place: str | None):
    hass.states.async_set(LAMP, "off")
    hass.states.async_set(COFFEE, "unknown")
    return await home(
        hass,
        place=place,
        alarms=[alarm("work", actions=[entry_of("lamp0001"), entry_of("coff0001")])],
        actions=[copy.deepcopy(LAMP_ACTION), copy.deepcopy(COFFEE_ACTION)],
        asleep=copy.deepcopy(ASLEEP_FOCUS),
    )


def results(events) -> list[tuple[str, str, str | None]]:
    return [(e.data["action"], e.data["result"], e.data["reason"]) for e in events]


async def test_an_action_only_for_city_a_is_skipped_in_city_b_and_the_alarm_still_rings(hass, freezer, script_calls) -> None:
    turned_on = async_mock_service(hass, "homeassistant", "turn_on")
    events = async_capture_events(hass, "wakeup_action")
    freezer.move_to(local(2026, 11, 26, 6, 0))
    await action_home(hass, CITY_B)
    pressed = async_mock_service(hass, "button", "press")  # after setup (L12)
    await move(hass, freezer, local(2026, 11, 26, 7, 0))
    assert results(events) == [("lamp0001", "skipped", "not in this place"), ("coff0001", "done", None)]
    assert turned_on == []
    assert [c.data["entity_id"] for c in pressed] == [[COFFEE]]
    assert len(ring_calls(script_calls)) == 1


async def test_the_city_a_action_runs_in_city_a(hass, freezer, script_calls) -> None:
    turned_on = async_mock_service(hass, "homeassistant", "turn_on")
    events = async_capture_events(hass, "wakeup_action")
    freezer.move_to(local(2026, 11, 26, 6, 0))
    await action_home(hass, CITY_A)
    async_mock_service(hass, "button", "press")  # after setup (L12)
    await move(hass, freezer, local(2026, 11, 26, 7, 0))
    assert results(events) == [("lamp0001", "done", None), ("coff0001", "done", None)]
    assert [c.data["entity_id"] for c in turned_on] == [[LAMP]]
    assert len(ring_calls(script_calls)) == 1


async def test_a_person_without_a_place_runs_every_action(hass, freezer, script_calls) -> None:
    async_mock_service(hass, "homeassistant", "turn_on")
    events = async_capture_events(hass, "wakeup_action")
    freezer.move_to(local(2026, 11, 26, 6, 0))
    await action_home(hass, None)
    async_mock_service(hass, "button", "press")  # after setup (L12)
    await move(hass, freezer, local(2026, 11, 26, 7, 0))
    assert results(events) == [("lamp0001", "done", None), ("coff0001", "done", None)]


# ----- the commands and the snapshot -----


async def ws_home(hass: HomeAssistant, hass_ws_client, **person: Any):
    hass.states.async_set(BED_B, "off", {"friendly_name": "Alex bed (City B)"})
    hass.states.async_set(GUEST, "off", {"friendly_name": "Guest room"})
    hass.states.async_set(LAMP, "off")
    entry = await make_v5_entry(
        hass,
        places=PLACES,
        store={"place": CITY_B, "alarms": {"work": values()}},
        alarms=[alarm("work", actions=[entry_of("lamp0001")])],
        actions=[copy.deepcopy(LAMP_ACTION)],
        **{"asleep": copy.deepcopy(ASLEEP_PER_PLACE), **person},
    )
    await setup_entry(hass, entry)
    client = await hass_ws_client(hass)
    return entry, client, next(iter(entry.subentries))


async def test_asleep_set_saves_everywhere_and_per_place_and_checks_them(hass, hass_ws_client) -> None:
    entry, client, sid = await ws_home(hass, hass_ws_client)
    new = {
        "condition": "and",
        "conditions": [{"condition": "numeric_state", "entity_id": "sensor.bedroom_lux", "below": 5}],
        "places": {CITY_A: {"condition": "or", "conditions": [{"condition": "state", "entity_id": FOCUS, "state": "on"}]}},
    }
    await ok(client, type="wakeup/asleep/set", person=sid, asleep=new)
    await hass.async_block_till_done()
    assert entry.subentries[sid].data["asleep"] == new
    # An unknown place, or a condition that is not an entity's state, is refused.
    assert await error(client, type="wakeup/asleep/set", person=sid, asleep={**new, "places": {"nowhere1": new["places"][CITY_A]}}) == "invalid_format"
    zone = {"condition": "zone", "entity_id": PERSON, "zone": "zone.home"}
    assert await error(client, type="wakeup/asleep/set", person=sid, asleep={**new, "conditions": [zone]}) == "invalid_format"
    assert entry.subentries[sid].data["asleep"] == new


async def test_a_place_used_by_an_action_cannot_be_deleted_and_a_deleted_place_leaves_asleep(hass, hass_ws_client) -> None:
    entry, client, sid = await ws_home(hass, hass_ws_client)
    answer = await ws(client, type="wakeup/places/set", places=[PLACES[1]])
    assert not answer["success"] and answer["error"]["code"] == "not_allowed"
    assert "Lights on" in answer["error"]["message"]
    # City B is used by no action: deleting it drops its asleep entry and the person's place.
    await ok(client, type="wakeup/places/set", places=[PLACES[0]])
    await hass.async_block_till_done()
    assert entry.subentries[sid].data["asleep"]["places"] == {}
    assert controller(entry).setting("place") is None


async def test_actions_set_takes_places_and_refuses_unknown_ones(hass, hass_ws_client) -> None:
    entry, client, sid = await ws_home(hass, hass_ws_client)
    both = {**LAMP_ACTION, "places": [CITY_A, CITY_B]}
    await ok(client, type="wakeup/actions/set", person=sid, actions=[both])
    await hass.async_block_till_done()
    assert entry.subentries[sid].data["actions"][0]["places"] == [CITY_A, CITY_B]
    assert await error(client, type="wakeup/actions/set", person=sid, actions=[{**LAMP_ACTION, "places": ["nowhere1"]}]) == "invalid_format"
    # Left out: every place.
    plain = {k: v for k, v in LAMP_ACTION.items() if k != "places"}
    await ok(client, type="wakeup/actions/set", person=sid, actions=[plain])
    await hass.async_block_till_done()
    assert entry.subentries[sid].data["actions"][0]["places"] is None


async def test_condition_sets_set_takes_the_default_conditions(hass, hass_ws_client) -> None:
    entry, client, sid = await ws_home(hass, hass_ws_client)
    guard = {"id": "guard001", "name": "No guests", **copy.deepcopy(NO_GUEST)}
    await ok(client, type="wakeup/condition_sets/set", person=sid, sets=[guard], default_conditions=["guard001"])
    await hass.async_block_till_done()
    data = entry.subentries[sid].data
    assert data["default_conditions"] == ["guard001"] and "default_set" not in data
    assert await error(client, type="wakeup/condition_sets/set", person=sid, sets=[guard], default_conditions=["other001"]) == "invalid_format"


async def test_alarm_update_takes_ring_asleep_and_no_conditions(hass, hass_ws_client) -> None:
    entry, client, sid = await ws_home(hass, hass_ws_client)
    await ok(client, type="wakeup/alarm/update", person=sid, alarm="work", changes={"ring_asleep": False, "conditions": {"none": True}})
    await hass.async_block_till_done()
    saved = entry.subentries[sid].data["alarms"][0]
    assert saved["ring_asleep"] is False and saved["conditions"] == {"none": True}
    assert await error(client, type="wakeup/alarm/update", person=sid, alarm="work", changes={"ring_asleep": "yes"}) == "invalid_format"


async def test_the_snapshot_shows_asleep_per_place_default_conditions_and_action_places(hass, hass_ws_client) -> None:
    _entry, client, _sid = await ws_home(hass, hass_ws_client)
    person = (await subscribe(client))["people"][0]
    asleep = person["asleep_config"]
    assert asleep["config"] == ASLEEP_PER_PLACE
    assert asleep["place"] == CITY_B  # the entry used now
    assert asleep["text"] == ["Alex Focus is on"]
    assert asleep["places"][CITY_B]["text"] == ["Alex bed (City B) is on"]
    assert asleep["error"] is None and asleep["places"][CITY_B]["error"] is None
    assert person["asleep"] is False and person["asleep_assumed"] is False
    assert person["default_conditions"] == [] and "default_set" not in person
    alarm_view = person["alarms"][0]
    assert alarm_view["config"]["ring_asleep"] is True
    assert alarm_view["effective"]["ring_asleep"] is True
    assert alarm_view["effective"]["conditions_text"] == "No extra conditions"
    assert alarm_view["asleep"] is False
    action = person["actions"][0]
    assert action["config"]["places"] == [CITY_A]
    assert alarm_view["effective"]["actions"][0]["places"] == [CITY_A]


# ----- the shapes (model.py) -----

FOCUS_ON = {"condition": "state", "entity_id": FOCUS, "state": "on"}


def test_asleep_takes_entity_states_only():
    for item in (
        FOCUS_ON,
        {"condition": "state", "entity_id": [FOCUS, BED_B], "state": "on"},
        {"condition": "numeric_state", "entity_id": "sensor.bedroom_lux", "below": 5},
        {"condition": "not", "conditions": [{"condition": "state", "entity_id": "climate.bedroom", "state": "off"}]},
    ):
        assert model.is_asleep_item(item), item
    for item in (
        {"condition": "zone", "entity_id": PERSON, "zone": "zone.home"},
        {"condition": "time", "after": "21:00", "before": "12:00"},
        {"condition": "or", "conditions": [FOCUS_ON]},
        {"condition": "not", "conditions": [FOCUS_ON, FOCUS_ON]},
        {"condition": "state", "state": "on"},
        {"condition": "state", "entity_id": [], "state": "on"},
        "binary_sensor.alex_focus",
    ):
        assert not model.is_asleep_item(item), item


def test_validate_asleep_checks_items_places_and_copies():
    checked = model.validate_asleep(ASLEEP_PER_PLACE, PLACES)
    assert checked == ASLEEP_PER_PLACE and checked["places"] is not ASLEEP_PER_PLACE["places"]
    assert model.validate_asleep({"condition": "or", "conditions": []}) == {"condition": "or", "conditions": [], "places": {}}
    zone = {"condition": "zone", "entity_id": PERSON, "zone": "zone.home"}
    for bad in (
        {**ASLEEP_PER_PLACE, "places": {"nowhere1": ASLEEP_PER_PLACE["places"][CITY_B]}},
        {**ASLEEP_PER_PLACE, "conditions": [zone]},
        {**ASLEEP_PER_PLACE, "places": {CITY_B: {"condition": "and", "conditions": [zone]}}},
        {**ASLEEP_PER_PLACE, "condition": "xor"},
        {**ASLEEP_PER_PLACE, "places": []},
        "binary_sensor.alex_focus",
    ):
        with pytest.raises(model.ModelError):
            model.validate_asleep(bad, PLACES)


def test_asleep_for_a_place_uses_its_own_else_everywhere():
    assert model.asleep_for(ASLEEP_PER_PLACE, CITY_B) == ASLEEP_PER_PLACE["places"][CITY_B]
    everywhere = {"condition": "or", "conditions": [FOCUS_ON]}
    assert model.asleep_for(ASLEEP_PER_PLACE, CITY_A) == everywhere
    assert model.asleep_for(ASLEEP_PER_PLACE, None) == everywhere
    assert model.asleep_for(None, CITY_B) == {"condition": "and", "conditions": []}  # none: always asleep


def test_action_places_are_checked_and_decide_where_it_runs():
    assert model.validate_action(LAMP_ACTION, PLACES)["places"] == [CITY_A]
    assert model.validate_action({k: v for k, v in LAMP_ACTION.items() if k != "places"})["places"] is None
    for bad in ([], ["nowhere1"], [CITY_A, CITY_A], CITY_A):
        with pytest.raises(model.ModelError):
            model.validate_action({**LAMP_ACTION, "places": bad}, PLACES)
    assert model.action_here(LAMP_ACTION, CITY_A) and not model.action_here(LAMP_ACTION, CITY_B)
    assert model.action_here(LAMP_ACTION, None)  # no place: every action, as triggers
    assert model.action_here(COFFEE_ACTION, CITY_B)
