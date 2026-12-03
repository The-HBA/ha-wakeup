"""The v0.3 entities (ARCHITECTURE.md "Entities (v0.3)"). Every name here is made up."""

from __future__ import annotations

from homeassistant.core import HomeAssistant
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util
import pytest

from custom_components.wakeup.const import DOMAIN

from .conftest import entity_id, make_v3_entry, setup_entry
from .test_alarms import local, move
from .test_feedback import call
from .test_occurrence import alarm, entity_trigger, values

pytestmark = pytest.mark.usefixtures("base_states")

FAJR_A = "sensor.city_a_fajr"
FAJR_B = "sensor.city_b_fajr"
LAMP = "light.bedside_lamp"
DOOR = "binary_sensor.bedroom_door"
TRIGGERS = [
    entity_trigger("fajra001", "Fajr", FAJR_A, place="City A"),
    entity_trigger("fajrb001", "Fajr", FAJR_B, place="City B"),
    {"id": "door0001", "label": "Door opened", "place": None, "kind": "event", "trigger": {"platform": "state", "entity_id": DOOR, "to": "on"}},
]
LAMP_ACTION = {"id": "lamp0001", "name": "Bedside lamp", "kind": "on", "entities": [LAMP], "areas": [], "offset": 0, "when": None, "conditions": None}


async def two_alarms(hass: HomeAssistant, freezer, person: dict | None = None, **store):
    """Alex with a clock alarm "Work" and a trigger alarm "Fajr" (City A, 15 minutes before)."""
    freezer.move_to(local(2026, 11, 26, 1, 0))
    hass.states.async_set(FAJR_A, "2026-11-26T02:30:00+00:00", {"device_class": "timestamp"})  # 05:30 local
    hass.states.async_set(FAJR_B, "2026-11-26T02:50:00+00:00", {"device_class": "timestamp"})  # 05:50 local
    hass.states.async_set(LAMP, "off", {"friendly_name": "Bedside lamp"})
    hass.states.async_set(DOOR, "off")
    entry = await make_v3_entry(
        hass,
        triggers=TRIGGERS,
        alarms=[
            alarm("work0001", "Work", {"kind": "clock", "time": "06:00"}),
            alarm("fajr", "Fajr", {"kind": "trigger", "trigger": "fajra001", "offset": -15}),
        ],
        actions=[LAMP_ACTION],
        **(person or {}),
        store={
            "place": "City A",
            "alarms": {
                "work0001": values(time="06:00:00"),
                "fajr": values(trigger="fajra001", offset=-15),
            },
            **store,
        },
    )
    await setup_entry(hass, entry)
    return entry


def state(hass: HomeAssistant, entry, key: str):
    return hass.states.get(entity_id(hass, entry, key))


def stored(entry, key: str):
    controller = next(iter(entry.runtime_data.controllers.values()))
    return controller.settings.get(key)


async def test_each_alarm_kind_has_its_own_entities(hass, freezer) -> None:
    entry = await two_alarms(hass, freezer)
    # Clock alarm: a time entity, no trigger select or offset number.
    assert state(hass, entry, "alarm_work0001_time").state == "06:00:00"
    for key in ("alarm_work0001_trigger", "alarm_work0001_offset", "alarm_fajr_time"):
        with pytest.raises(KeyError):
            entity_id(hass, entry, key)
    # Trigger alarm: the trigger select (shown names), the offset number.
    trigger = state(hass, entry, "alarm_fajr_trigger")
    assert trigger.state == "Fajr - City A"
    assert trigger.attributes["options"] == ["Fajr - City A", "Fajr - City B", "Door opened"]
    offset = state(hass, entry, "alarm_fajr_offset")
    assert float(offset.state) == -15
    assert (offset.attributes["min"], offset.attributes["max"]) == (-720, 720)
    # The next sensor of each alarm.
    nxt = state(hass, entry, "alarm_fajr_next")
    assert dt_util.parse_datetime(nxt.state) == local(2026, 11, 26, 5, 15)
    assert nxt.attributes["estimated"] is False and nxt.attributes["trigger"] == "Fajr - City A"
    assert nxt.attributes["asleep"] is True
    assert dt_util.parse_datetime(state(hass, entry, "alarm_work0001_next").state) == local(2026, 11, 26, 6, 0)
    # Person entities: place (the v0.2 city select's unique ID), snooze on, the master switch, the action switch.
    place = state(hass, entry, "city")
    assert place.state == "City A" and place.attributes["options"] == ["City A", "City B"]
    assert place.attributes["friendly_name"] == "Alex wake-up Place"
    assert state(hass, entry, "snooze_on").state == "on"
    assert state(hass, entry, "alarms").state == "on"
    lamp = state(hass, entry, "action_lamp0001")
    assert lamp.state == "on" and lamp.attributes["friendly_name"] == "Alex wake-up Action Bedside lamp"
    nxt_all = state(hass, entry, "next_alarm")
    assert nxt_all.attributes["kind"] == "trigger" and nxt_all.attributes["trigger"] == "Fajr - City A"


async def test_trigger_select_and_offset_number_replan(hass, freezer) -> None:
    entry = await two_alarms(hass, freezer)
    await call(hass, "select", "select_option", entity_id(hass, entry, "alarm_fajr_trigger"), option="Fajr - City B")
    assert stored(entry, "alarms")["fajr"]["trigger"] == "fajrb001"
    # The person is in City A: the place rule points "Fajr - City B" back at City A's Fajr.
    assert dt_util.parse_datetime(state(hass, entry, "alarm_fajr_next").state) == local(2026, 11, 26, 5, 15)
    await call(hass, "select", "select_option", entity_id(hass, entry, "city"), option="City B")
    assert dt_util.parse_datetime(state(hass, entry, "alarm_fajr_next").state) == local(2026, 11, 26, 5, 35)
    await call(hass, "number", "set_value", entity_id(hass, entry, "alarm_fajr_offset"), value=-30)
    assert stored(entry, "alarms")["fajr"]["offset"] == -30
    assert dt_util.parse_datetime(state(hass, entry, "alarm_fajr_next").state) == local(2026, 11, 26, 5, 20)


async def test_event_trigger_refuses_a_negative_offset(hass, freezer) -> None:
    entry = await two_alarms(hass, freezer)
    # Choosing an event trigger for an alarm 15 minutes before sets the offset to 0.
    await call(hass, "select", "select_option", entity_id(hass, entry, "alarm_fajr_trigger"), option="Door opened")
    assert stored(entry, "alarms")["fajr"]["trigger"] == "door0001"
    assert stored(entry, "alarms")["fajr"]["offset"] == 0
    assert float(state(hass, entry, "alarm_fajr_offset").state) == 0
    assert state(hass, entry, "alarm_fajr_next").state == "unknown"  # an event alarm has no known next time
    with pytest.raises(ServiceValidationError):
        await call(hass, "number", "set_value", entity_id(hass, entry, "alarm_fajr_offset"), value=-5)
    assert stored(entry, "alarms")["fajr"]["offset"] == 0
    await call(hass, "number", "set_value", entity_id(hass, entry, "alarm_fajr_offset"), value=5)
    assert stored(entry, "alarms")["fajr"]["offset"] == 5


async def test_master_snooze_and_action_switches_write_the_store(hass, freezer) -> None:
    entry = await two_alarms(hass, freezer)
    await call(hass, "switch", "turn_off", entity_id(hass, entry, "alarms"))
    assert stored(entry, "alarms_on") is False
    assert state(hass, entry, "next_alarm").state == "unknown"
    assert state(hass, entry, "alarm_fajr_next").state == "unknown"
    await call(hass, "switch", "turn_on", entity_id(hass, entry, "alarms"))
    assert dt_util.parse_datetime(state(hass, entry, "next_alarm").state) == local(2026, 11, 26, 5, 15)
    await call(hass, "switch", "turn_off", entity_id(hass, entry, "snooze_on"))
    assert stored(entry, "snooze_on") is False
    assert state(hass, entry, "snoozes_left").state == "0"
    await call(hass, "switch", "turn_off", entity_id(hass, entry, "action_lamp0001"))
    assert stored(entry, "action_on") == {"lamp0001": False}
    assert state(hass, entry, "action_lamp0001").state == "off"


async def test_alarm_next_sensor_follows_the_alarm_switch(hass, freezer) -> None:
    entry = await two_alarms(hass, freezer)
    await call(hass, "switch", "turn_off", entity_id(hass, entry, "alarm_fajr"))
    assert state(hass, entry, "alarm_fajr_next").state == "unknown"
    await move(hass, freezer, local(2026, 11, 26, 6, 1))  # Work rang; tomorrow is next
    assert dt_util.parse_datetime(state(hass, entry, "alarm_work0001_next").state) == local(2026, 11, 27, 6, 0)


async def test_removed_entities_are_cleaned(hass, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 1, 0))
    entry = await make_v3_entry(hass, alarms=[alarm("work0001", "Work", {"kind": "clock", "time": "06:00"})])
    sid = next(iter(entry.subentries))
    registry = er.async_get(hass)
    old = {
        ("number", "before_fajr"), ("number", "before_dhuhr"), ("number", "before_jummah"), ("number", "lights_lead"),
        ("sensor", "next_fajr_alarm"), ("sensor", "next_dhuhr_alarm"), ("switch", "clock_alarms"),
        ("switch", "prayer_alarms"), ("switch", "use_binary_sensor_alex_focus"), ("switch", "wake_g1"),
        ("switch", "fajr"), ("select", "alarm_gone0001_trigger"),
    }  # fmt: skip
    for domain, key in old:
        registry.async_get_or_create(domain, DOMAIN, f"{sid}-{key}", config_entry=entry)
    await setup_entry(hass, entry)
    left = {e.unique_id for e in er.async_entries_for_config_entry(registry, entry.entry_id)}
    assert not {f"{sid}-{key}" for _, key in old} & left
    assert f"{sid}-alarm_work0001" in left and f"{sid}-snooze_on" in left and f"{sid}-alarms" in left


async def test_renames_are_followed_in_triggers_actions_and_conditions(hass, freezer) -> None:
    registry = er.async_get(hass)
    fajr = registry.async_get_or_create("sensor", "test", "fajr_a", suggested_object_id="city_a_fajr")
    lamp = registry.async_get_or_create("light", "test", "lamp", suggested_object_id="bedside_lamp")
    watch = registry.async_get_or_create("binary_sensor", "test", "watch", suggested_object_id="alex_watch")
    assert (fajr.entity_id, lamp.entity_id) == (FAJR_A, LAMP)
    watch_set = {"condition": "and", "conditions": [{"condition": "state", "entity_id": watch.entity_id, "state": "on"}]}
    entry = await two_alarms(hass, freezer, {"conditions": watch_set})
    registry.async_update_entity(FAJR_A, new_entity_id="sensor.city_a_fajr_time")
    registry.async_update_entity(LAMP, new_entity_id="light.night_lamp")
    registry.async_update_entity(watch.entity_id, new_entity_id="binary_sensor.alex_wrist")
    await hass.async_block_till_done()
    assert entry.options["triggers"][0]["entity"] == "sensor.city_a_fajr_time"
    data = next(iter(entry.subentries.values())).data
    assert data["actions"][0]["entities"] == ["light.night_lamp"]
    assert data["asleep"]["conditions"][0]["entity_id"] == "binary_sensor.alex_wrist"  # the default set (version 4), Asleep since version 5
