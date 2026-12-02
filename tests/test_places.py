"""Places as objects and held alarms (RULES.md 16; ARCHITECTURE.md "Triggers", Places). Names are made up."""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant
import pytest

from .conftest import entity_id, make_v4_entry, setup_entry
from .test_alarms import local, move
from .test_occurrence import alarm, entity_trigger, next_alarm, ringing, values

pytestmark = pytest.mark.usefixtures("base_states")

CITY_A = {"id": "citya001", "name": "City A"}
CITY_B = {"id": "cityb001", "name": "City B"}
FAJR_A = entity_trigger("fajra001", "Fajr", "sensor.city_a_fajr", "citya001")
FAJR_B = entity_trigger("fajrb001", "Fajr", "sensor.city_b_fajr", "cityb001")
DHUHR_A = entity_trigger("dhuhra01", "Dhuhr", "sensor.city_a_dhuhr", "citya001")
DHUHR_B = entity_trigger(
    "dhuhrb01", " dhuhr", "sensor.city_b_dhuhr", "cityb001"
)  # matched trimmed, ignoring case
LAMP = "light.bedside_lamp"
LAMP_ACTION = {"id": "lamp0001", "name": "Bedside lamp", "kind": "on", "entities": [LAMP], "areas": []}


def entry(action: str, offset: int = 0, when: str | None = None, conditions: Any = None) -> dict[str, Any]:
    return {"action": action, "offset": offset, "when": when, "conditions": conditions}


def controller(e):
    return next(iter(e.runtime_data.controllers.values()))


async def choose_place(hass: HomeAssistant, e, name: str) -> None:
    await hass.services.async_call(
        "select", "select_option", {"entity_id": entity_id(hass, e, "city"), "option": name}, blocking=True
    )
    await hass.async_block_till_done()


async def update_options(hass: HomeAssistant, e, **changes: Any) -> None:
    hass.config_entries.async_update_entry(e, options={**e.options, **changes})
    await hass.async_block_till_done()


async def prayer_home(
    hass: HomeAssistant, *, place: str = "citya001", triggers: list[dict[str, Any]] | None = None
):
    """City A has Fajr and Dhuhr, City B only Fajr. Alarms Fajr (-10) and Dhuhr (-15, with the lamp 30 minutes before)."""
    hass.states.async_set("sensor.city_a_fajr", "2026-11-28T01:40:00+00:00")  # 04:40 tomorrow
    hass.states.async_set("sensor.city_b_fajr", "2026-11-28T02:10:00+00:00")  # 05:10 tomorrow
    hass.states.async_set("sensor.city_a_dhuhr", "2026-11-27T08:50:00+00:00")  # 11:50 today
    hass.states.async_set("sensor.city_b_dhuhr", "2026-11-27T09:00:00+00:00")  # 12:00 today
    e = await make_v4_entry(
        hass,
        places=[CITY_A, CITY_B],
        triggers=triggers or [FAJR_A, FAJR_B, DHUHR_A],
        store={
            "place": place,
            "alarms": {
                "fajr": values(trigger="fajra001", offset=-10),
                "dhuhr": values(trigger="dhuhra01", offset=-15),
            },
        },
        actions=[LAMP_ACTION],
        alarms=[
            alarm("fajr", "Fajr", {"kind": "trigger", "trigger": "fajra001", "offset": -10}),
            alarm(
                "dhuhr",
                "Dhuhr",
                {"kind": "trigger", "trigger": "dhuhra01", "offset": -15},
                actions=[entry("lamp0001", -30)],
            ),
        ],
    )
    await setup_entry(hass, e)
    return e


def next_sensor(hass: HomeAssistant, e, alarm_id: str):
    return hass.states.get(entity_id(hass, e, f"alarm_{alarm_id}_next"))


async def test_the_place_select_shows_names_and_stores_ids(hass: HomeAssistant, freezer) -> None:
    freezer.move_to(local(2026, 11, 27, 6, 0))
    e = await prayer_home(hass)
    select = hass.states.get(entity_id(hass, e, "city"))
    assert select.attributes["options"] == ["City A", "City B"]
    assert select.state == "City A"
    await choose_place(hass, e, "City B")
    assert controller(e).setting("place") == "cityb001"
    assert hass.states.get(entity_id(hass, e, "city")).state == "City B"


async def test_an_alarm_without_a_counterpart_is_held_and_comes_back_with_the_place(
    hass: HomeAssistant, freezer
) -> None:
    freezer.move_to(local(2026, 11, 27, 6, 0))
    e = await prayer_home(hass)
    c = controller(e)
    assert next_alarm(hass, e) == local(2026, 11, 27, 11, 35)
    assert "action:dhuhr:lamp0001" in c.action_runs

    await choose_place(hass, e, "City B")
    # Held: not planned, no actions, the next sensor says why, next_alarm skips it, the switch keeps the choice.
    assert "alarm:dhuhr" not in c.planned and c.action_runs == {}
    assert c.held == {"dhuhr": "No Dhuhr trigger in City B"}
    sensor = next_sensor(hass, e, "dhuhr")
    assert sensor.state == "unknown" and sensor.attributes["held"] == "No Dhuhr trigger in City B"
    assert next_alarm(hass, e) == local(2026, 11, 28, 5, 0)  # Fajr follows City B's Fajr
    assert hass.states.get(entity_id(hass, e, "alarm_dhuhr")).state == "on"
    assert next_sensor(hass, e, "fajr").attributes["held"] is None
    await move(hass, freezer, local(2026, 11, 27, 11, 36))
    assert not ringing(hass, e)

    await choose_place(hass, e, "City A")
    assert c.held == {}
    assert next_alarm(hass, e) == local(2026, 11, 28, 4, 30)
    assert c.planned["alarm:dhuhr"].fire == local(2026, 11, 28, 11, 35)  # estimated from today's value
    assert next_sensor(hass, e, "dhuhr").attributes["held"] is None


async def test_adding_the_missing_trigger_releases_a_held_alarm(hass: HomeAssistant, freezer) -> None:
    freezer.move_to(local(2026, 11, 27, 6, 0))
    e = await prayer_home(hass, place="cityb001")
    assert controller(e).held == {"dhuhr": "No Dhuhr trigger in City B"}
    await update_options(hass, e, triggers=[*e.options["triggers"], DHUHR_B])
    c = controller(e)  # the entry reloaded
    assert c.held == {}
    assert c.planned["alarm:dhuhr"].fire == local(2026, 11, 27, 11, 45)  # City B's Dhuhr minus 15
    assert c.planned["alarm:dhuhr"].trigger == " dhuhr - City B"
    assert "action:dhuhr:lamp0001" in c.action_runs


async def test_renaming_a_place_changes_nothing_but_the_words(hass: HomeAssistant, freezer) -> None:
    freezer.move_to(local(2026, 11, 27, 6, 0))
    e = await prayer_home(hass, place="cityb001")
    fire = controller(e).planned["alarm:fajr"].fire
    await update_options(hass, e, places=[CITY_A, {"id": "cityb001", "name": "Town B"}])
    c = controller(e)
    assert c.setting("place") == "cityb001"
    assert c.planned["alarm:fajr"].fire == fire == local(2026, 11, 28, 5, 0)
    assert c.held == {"dhuhr": "No Dhuhr trigger in Town B"}
    assert hass.states.get(entity_id(hass, e, "city")).state == "Town B"


async def test_a_place_that_no_longer_exists_counts_as_none(hass: HomeAssistant, freezer) -> None:
    freezer.move_to(local(2026, 11, 27, 6, 0))
    e = await prayer_home(hass, place="gone0001")
    c = controller(e)
    assert c.held == {}
    assert c.planned["alarm:fajr"].fire == local(2026, 11, 28, 4, 30)  # the chosen trigger
    assert hass.states.get(entity_id(hass, e, "city")).state == "unknown"


async def test_an_occurrence_already_started_keeps_its_trigger(
    hass: HomeAssistant, freezer, script_calls
) -> None:
    """The lamp ran at T-30 for City A's Fajr: moving to City B now finishes this occurrence on City A's Fajr."""
    freezer.move_to(local(2026, 11, 27, 3, 50))
    hass.states.async_set("sensor.city_a_fajr", "2026-11-27T01:40:00+00:00")  # 04:40 today
    hass.states.async_set("sensor.city_b_fajr", "2026-11-27T02:10:00+00:00")  # 05:10 today
    e = await make_v4_entry(
        hass,
        places=[CITY_A, CITY_B],
        triggers=[FAJR_A, FAJR_B],
        store={"place": "citya001", "alarms": {"fajr": values(trigger="fajra001", offset=-10)}},
        actions=[LAMP_ACTION],
        alarms=[
            alarm(
                "fajr",
                "Fajr",
                {"kind": "trigger", "trigger": "fajra001", "offset": -10},
                actions=[entry("lamp0001", -30)],
            )
        ],
    )
    await setup_entry(hass, e)
    c = controller(e)
    await move(hass, freezer, local(2026, 11, 27, 4, 0))
    assert c.occurrence("fajr")["done"] == ["lamp0001"]
    await choose_place(hass, e, "City B")
    assert c.planned["alarm:fajr"].fire == local(2026, 11, 27, 4, 30)
    assert c.planned["alarm:fajr"].trigger == "Fajr - City A"
    await move(hass, freezer, local(2026, 11, 27, 4, 30))
    assert ringing(hass, e)
    # The next occurrence follows City B (05:00 today is within the hour after the ring: tomorrow).
    assert c.planned["alarm:fajr"].trigger == "Fajr - City B"
    assert c.planned["alarm:fajr"].fire == local(2026, 11, 28, 5, 0)


async def test_a_planned_occurrence_that_has_not_started_moves_or_is_held(
    hass: HomeAssistant, freezer
) -> None:
    freezer.move_to(local(2026, 11, 27, 3, 0))
    hass.states.async_set("sensor.city_a_fajr", "2026-11-27T01:40:00+00:00")
    hass.states.async_set("sensor.city_b_fajr", "2026-11-27T02:10:00+00:00")
    e = await make_v4_entry(
        hass,
        places=[CITY_A, CITY_B, {"id": "cityc001", "name": "City C"}],
        triggers=[FAJR_A, FAJR_B],
        store={"place": "citya001", "alarms": {"fajr": values(trigger="fajra001", offset=-10)}},
        actions=[LAMP_ACTION],
        alarms=[
            alarm(
                "fajr",
                "Fajr",
                {"kind": "trigger", "trigger": "fajra001", "offset": -10},
                actions=[entry("lamp0001", -30)],
            )
        ],
    )
    await setup_entry(hass, e)
    c = controller(e)
    await choose_place(hass, e, "City B")
    assert c.planned["alarm:fajr"].fire == local(2026, 11, 27, 5, 0)
    assert c.action_runs["action:fajr:lamp0001"].at == local(2026, 11, 27, 4, 30)
    await choose_place(hass, e, "City C")
    assert "alarm:fajr" not in c.planned and c.action_runs == {}
    assert c.held == {"fajr": "No Fajr trigger in City C"}


DOOR_A = {"id": "doora001", "label": "Door", "place": "citya001", "kind": "event",
          "trigger": {"platform": "state", "entity_id": "binary_sensor.door_a", "to": "on"}}  # fmt: skip
DOOR_B = {
    **DOOR_A,
    "id": "doorb001",
    "place": "cityb001",
    "trigger": {"platform": "state", "entity_id": "binary_sensor.door_b", "to": "on"},
}


async def test_event_attachments_follow_the_resolved_trigger_and_a_held_alarm_attaches_nothing(
    hass: HomeAssistant, freezer
) -> None:
    freezer.move_to(local(2026, 11, 27, 6, 0))
    hass.states.async_set("binary_sensor.door_a", "off")
    hass.states.async_set("binary_sensor.door_b", "off")
    e = await make_v4_entry(
        hass,
        places=[CITY_A, CITY_B, {"id": "cityc001", "name": "City C"}],
        triggers=[DOOR_A, DOOR_B],
        store={"place": "cityb001", "alarms": {"door": values(trigger="doora001", offset=5)}},
        alarms=[alarm("door", "Door", {"kind": "trigger", "trigger": "doora001", "offset": 5})],
    )
    await setup_entry(hass, e)
    triggers = e.runtime_data.triggers
    assert set(triggers._events) == {"doorb001"}
    hass.states.async_set("binary_sensor.door_a", "on")
    await hass.async_block_till_done()
    assert next_alarm(hass, e) is None  # City A's door does not count in City B
    hass.states.async_set("binary_sensor.door_b", "on")
    await hass.async_block_till_done()
    assert controller(e).planned["alarm:door"].fire == local(2026, 11, 27, 6, 5)
    await choose_place(hass, e, "City C")
    assert triggers._events == {}
    assert controller(e).held == {"door": "No Door trigger in City C"}
    assert "alarm:door" not in controller(e).planned  # held: what it waited for is dropped
