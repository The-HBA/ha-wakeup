"""The version 3 to 4 migration (ARCHITECTURE.md "Migration (version 3 to 4)"): never lose an alarm (RULES.md 8).

A v0.3 fixture home goes through the pure ``plan_v4``: places become objects, every alarm and
action entry is kept with the same offsets, ``when`` and conditions, and the next 14 fire times
and action runs equal v0.3's on the same frozen clock. ``async_migrate_v4`` applies it in Home
Assistant (not yet called by ``async_migrate_entry``, P4.S3 does that).
"""

from __future__ import annotations

import copy
from datetime import datetime, time, timedelta
from typing import Any
from unittest.mock import patch

from homeassistant.config_entries import ConfigSubentryData
from homeassistant.core import CoreState, HomeAssistant
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.wakeup import engine, migrate, model
from custom_components.wakeup.const import DOMAIN, SUBENTRY_PERSON
from custom_components.wakeup.store import SettingsStore

from . import v03_reference as v03, v04_reference as v04
from .conftest import setup_entry

BED = {"condition": "state", "entity_id": "binary_sensor.alex_bed", "state": "on"}
FOCUS = {"condition": "state", "entity_id": "binary_sensor.alex_focus", "state": "on"}
AT_HOME = {"condition": "zone", "entity_id": "person.alex", "zone": "zone.home"}

FAJR_A = {"id": "fa000001", "label": "Fajr", "place": "City A", "kind": "entity_time", "entity": "sensor.city_a_fajr_prayer", "attribute": None}
FAJR_B = {**FAJR_A, "id": "fb000001", "place": "City B", "entity": "sensor.city_b_fajr_prayer"}
DHUHR_A = {**FAJR_A, "id": "da000001", "label": "Dhuhr", "entity": "sensor.city_a_dhuhr_prayer"}
SUNRISE = {"id": "su000001", "label": "Sunrise", "place": None, "kind": "entity_time", "entity": "sun.sun", "attribute": "next_rising"}
DOOR = {
    "id": "do000001",
    "label": "Bedroom door opened",
    "place": None,
    "kind": "event",
    "trigger": {"platform": "state", "entity_id": "binary_sensor.bedroom_door", "to": "on"},
}

OPTIONS = {
    "sounds": ["Rooster.mp3"],
    "typed": [],
    "home_zone": "zone.home",
    "panel": True,
    "tts_engine": None,
    "triggers": [FAJR_A, FAJR_B, DHUHR_A, SUNRISE, DOOR],
}

LAMP, HEATER, UNUSED, GONE, COFFEE = "la000001", "he000001", "un000001", "go000001", "co000001"
WORK, FAJR, DHUHR, DOOR_ALARM, OLD = "wo000001", "fj000001", "dh000001", "dr000001", "ol000001"
SUN, SAM_FAJR = "sn000001", "sf000001"

FADE = {"minutes": None, "start_pct": 1, "end_pct": 100, "start_kelvin": 2200, "end_kelvin": 5000}
LAMP_ACTION = {"id": LAMP, "name": "Bedside lamp", "kind": "light", "entities": ["light.bedside_alex"], "areas": [],
               "offset": -20, "when": None, "conditions": None, "fade": FADE}
HEATER_ACTION = {"id": HEATER, "name": "Heater", "kind": "on", "entities": ["switch.heater"], "areas": [],
                 "offset": 10, "when": "always", "conditions": {"condition": "and", "conditions": [AT_HOME]}}
UNUSED_ACTION = {"id": UNUSED, "name": "Morning scene", "kind": "scene", "entities": ["scene.morning"], "areas": [],
                 "offset": 0, "when": None, "conditions": None}
COFFEE_ACTION = {"id": COFFEE, "name": "Coffee maker", "kind": "press", "entities": ["button.coffee_maker"], "areas": [],
                 "offset": 10, "when": None, "conditions": None}


def alarm3(alarm_id: str, name: str, when: dict[str, Any], actions: list[tuple[str, int | None]], **changes: Any) -> dict[str, Any]:
    base = model.new_alarm(name, when, alarm_id=alarm_id)
    base["actions"] = [{"action": a, "offset": o} for a, o in actions]
    base.update(changes)
    return base


OWN_SET = {"condition": "or", "conditions": [BED, FOCUS]}
ALEX_DATA = {
    "person": "person.alex",
    "ring_devices": [{"id": "dev1", "entity": "person.alex", "way": "phone"}],
    "ringing_flag": None,
    "snooze_timer": None,
    "conditions": {"condition": "and", "conditions": [BED]},
    "actions": [LAMP_ACTION, HEATER_ACTION, UNUSED_ACTION],
    "alarms": [
        alarm3(WORK, "Work", {"kind": "clock", "time": "06:00"}, [(LAMP, None), (HEATER, None)], repeat="sun_thu"),
        alarm3(FAJR, "Fajr", {"kind": "trigger", "trigger": FAJR_A["id"], "offset": -15}, [(LAMP, -10)], conditions=OWN_SET),
        alarm3(DHUHR, "Dhuhr", {"kind": "trigger", "trigger": DHUHR_A["id"], "offset": 0}, []),
        alarm3(DOOR_ALARM, "Door", {"kind": "trigger", "trigger": DOOR["id"], "offset": 5}, [(LAMP, None)],
               window={"after": "05:00", "before": "10:00"}, ring_minutes=45, snooze={"enabled": True, "minutes": 7, "count": 6}),
    ],
}
RING = {"ring_id": "r1", "alarm": FAJR, "kind": "trigger", "started": "2026-11-26T04:25:00+03:00", "snoozes": 1}
RAMP = {"kind": "cover", "entities": ["cover.bedroom"], "from": {"cover.bedroom": 0}, "to": 100,
        "start": "2026-11-26T05:40:00+03:00", "end": "2026-11-26T05:45:00+03:00", "fire": "2026-11-26T06:00:00+03:00", "left": []}
ALEX_STORE = {
    "place": "City B",
    "ring_duration": "30",
    "snooze_on": True,
    "snooze_minutes": 5,
    "snooze_limit": 3,
    "ring_when_unknown": True,
    "alarms_on": True,
    "action_on": {LAMP: True, HEATER: True, UNUSED: False},
    "alarms": {
        WORK: {"enabled": True, "time": "06:00:00", "repeat": "sun_thu", "sound": "random", "trigger": None, "offset": 0},
        FAJR: {"enabled": True, "time": "07:00:00", "repeat": "every_day", "sound": "Rooster.mp3", "trigger": FAJR_A["id"], "offset": -15},
        DHUHR: {"enabled": True, "time": "07:00:00", "repeat": "every_day", "sound": "random", "trigger": DHUHR_A["id"], "offset": 0},
        DOOR_ALARM: {"enabled": True, "time": "07:00:00", "repeat": "every_day", "sound": "random", "trigger": DOOR["id"], "offset": 5},
    },
    "deleted_alarms": [
        {
            "alarm": alarm3(OLD, "Old", {"kind": "clock", "time": "05:00"}, [(LAMP, None), (GONE, 5)]),
            "values": {"enabled": True, "time": "05:00:00", "repeat": "every_day", "sound": "random", "trigger": None, "offset": 0},
        }
    ],
    "planned": {f"alarm:{WORK}": "2026-11-29T06:00:00+03:00", f"action:{WORK}:{LAMP}": "2026-11-29T05:40:00+03:00"},
    "last_fired": {f"alarm:{FAJR}": "2026-11-26T04:25:00+03:00"},
    "planned_value": {FAJR: {"source": "sensor.city_b_fajr_prayer", "value": "2026-11-26T04:55:00+03:00"}},
    "ring": RING,
    "ramps": {f"action:{WORK}:{LAMP}": RAMP},
    "occurrence": {FAJR: {"fire": "2026-11-26T04:40:00+03:00", "first_check": "2026-11-26T04:30:00+03:00", "gate": True,
                          "frozen": {}, "done": [LAMP], "fired": True, "rang": True, "once_off": False}},
}
SAM_DATA = {
    "person": "person.sam",
    "ring_devices": [],
    "ringing_flag": None,
    "snooze_timer": None,
    "conditions": {"condition": "or", "conditions": []},
    "actions": [COFFEE_ACTION],
    "alarms": [
        alarm3(SUN, "Sunrise", {"kind": "trigger", "trigger": SUNRISE["id"], "offset": 10}, [(COFFEE, -5)]),
        alarm3(SAM_FAJR, "Fajr", {"kind": "trigger", "trigger": FAJR_B["id"], "offset": -30}, [(COFFEE, None)]),
    ],
}
SAM_STORE = {
    "place": "City A",
    "alarms_on": True,
    "ring_when_unknown": False,
    "action_on": {COFFEE: True},
    "alarms": {
        SUN: {"enabled": True, "time": "07:00:00", "repeat": "fri_sat", "sound": "random", "trigger": SUNRISE["id"], "offset": 10},
        SAM_FAJR: {"enabled": True, "time": "07:00:00", "repeat": "every_day", "sound": "random", "trigger": FAJR_B["id"], "offset": -30},
    },
}


def home() -> dict[str, Any]:
    return copy.deepcopy(
        {
            "options": OPTIONS,
            "people": {"subalex": {"data": ALEX_DATA, "store": ALEX_STORE}, "subsam": {"data": SAM_DATA, "store": SAM_STORE}},
        }
    )


CITY_A_ID, CITY_B_ID = migrate.place_id("City A"), migrate.place_id("City B")


def by_id(items: list[dict[str, Any]]) -> dict[str, dict[str, Any]]:
    return {item["id"]: item for item in items}


def entry(action: str, offset: int, when: str | None = None, conditions: Any = None) -> dict[str, Any]:
    return {"action": action, "offset": offset, "when": when, "conditions": conditions}


# ----- the shapes -----


def test_places_become_objects_and_triggers_hold_their_ids():
    plan = migrate.plan_v4(home())
    options = plan["options"]
    assert options["places"] == [{"id": CITY_A_ID, "name": "City A"}, {"id": CITY_B_ID, "name": "City B"}]
    assert CITY_A_ID != CITY_B_ID and len(CITY_A_ID) == 8 and int(CITY_A_ID, 16) >= 0  # 8 hex, stable hashes
    assert model.validate_places(options["places"]) == options["places"]
    triggers = by_id(options["triggers"])
    assert triggers[FAJR_A["id"]] == {**FAJR_A, "place": CITY_A_ID}
    assert triggers[FAJR_B["id"]] == {**FAJR_B, "place": CITY_B_ID}
    assert triggers[DHUHR_A["id"]]["place"] == CITY_A_ID
    assert triggers[SUNRISE["id"]] == SUNRISE and triggers[DOOR["id"]] == DOOR
    assert [t["id"] for t in options["triggers"]] == [t["id"] for t in OPTIONS["triggers"]]
    assert model.validate_triggers(options["triggers"], options["places"]) == options["triggers"]
    assert model.trigger_name(triggers[FAJR_B["id"]], options["places"]) == "Fajr - City B"
    # The other hub options stay.
    assert {k: v for k, v in options.items() if k not in ("places", "triggers")} == {
        k: v for k, v in OPTIONS.items() if k != "triggers"
    }
    # The people's place values point at the ids.
    assert plan["people"]["subalex"]["store"]["place"] == CITY_B_ID
    assert plan["people"]["subsam"]["store"]["place"] == CITY_A_ID


def test_library_actions_lose_their_timing_and_each_alarm_entry_gets_it():
    plan = migrate.plan_v4(home())
    alex = plan["people"]["subalex"]["data"]
    assert alex["actions"] == [{k: v for k, v in a.items() if k not in ("offset", "when", "conditions")}
                               for a in (LAMP_ACTION, HEATER_ACTION, UNUSED_ACTION)]
    # The v0.5 model adds each action's places (every place, P5.S5).
    assert model.validate_actions(alex["actions"]) == [{**a, "places": None} for a in alex["actions"]]
    alarms = by_id(alex["alarms"])
    home_set = {"condition": "and", "conditions": [AT_HOME]}
    # One action used by two alarms, one with an override; an action with conditions and when always.
    assert alarms[WORK]["actions"] == [entry(LAMP, -20), entry(HEATER, 10, "always", home_set)]
    assert alarms[FAJR]["actions"] == [entry(LAMP, -10)]
    assert alarms[DHUHR]["actions"] == []
    assert alarms[DOOR_ALARM]["actions"] == [entry(LAMP, -20)]  # an event alarm: still runs at T, as v0.3
    # Each entry has its own copy of the conditions.
    assert alarms[WORK]["actions"][1]["conditions"] is not HEATER_ACTION["conditions"]
    sam = by_id(plan["people"]["subsam"]["data"]["alarms"])
    assert sam[SUN]["actions"] == [entry(COFFEE, -5)]  # the override: before the alarm, so asleep by default
    assert sam[SAM_FAJR]["actions"] == [entry(COFFEE, 10)]


def test_every_alarm_is_kept_and_valid():
    plan = migrate.plan_v4(home())
    options = plan["options"]
    for sid, old in (("subalex", ALEX_DATA), ("subsam", SAM_DATA)):
        data = plan["people"][sid]["data"]
        assert [a["id"] for a in data["alarms"]] == [a["id"] for a in old["alarms"]]
        for before, after in zip(old["alarms"], data["alarms"], strict=True):
            assert {k: v for k, v in after.items() if k != "actions"} == {k: v for k, v in before.items() if k != "actions"}
            assert [e["action"] for e in after["actions"]] == [e["action"] for e in before["actions"]]
            # The v0.5 model adds ring_asleep (P5.S5).
            assert model.validate_alarm(after, options["triggers"], data["actions"], data["condition_sets"]) == {**after, "ring_asleep": True}
        # The rest of the subentry stays.
        assert {k: v for k, v in data.items() if k not in ("actions", "alarms", "condition_sets", "default_set")} == {
            k: v for k, v in old.items() if k not in ("actions", "alarms", "conditions")
        }


def test_the_persons_conditions_become_the_asleep_set():
    plan = migrate.plan_v4(home())
    alex = plan["people"]["subalex"]["data"]
    assert "conditions" not in alex
    assert alex["condition_sets"] == [{"id": "asleep", "name": "Asleep", "condition": "and", "conditions": [BED]}]
    assert alex["default_set"] == "asleep"
    # The v0.5 model takes default conditions (a list) where v0.4 had the default set (P5.S5).
    assert model.validate_condition_sets(alex["condition_sets"], [alex["default_set"]]) == (alex["condition_sets"], ["asleep"])
    alarms = by_id(alex["alarms"])
    assert alarms[WORK]["conditions"] is None  # the default set, as before
    assert alarms[FAJR]["conditions"] == OWN_SET  # its own set stays inline
    sam = plan["people"]["subsam"]["data"]
    assert sam["condition_sets"] == [{"id": "asleep", "name": "Asleep", "condition": "or", "conditions": []}]
    # A person without conditions gets the empty set (asleep), as v0.3's effective did.
    snapshot = home()
    del snapshot["people"]["subsam"]["data"]["conditions"]
    sam = migrate.plan_v4(snapshot)["people"]["subsam"]["data"]
    assert sam["condition_sets"] == [{"id": "asleep", "name": "Asleep", "condition": "and", "conditions": []}]


def test_store_keeps_running_state_and_maps_the_place_and_the_trash():
    plan = migrate.plan_v4(home())
    store = plan["people"]["subalex"]["store"]
    for key in ("alarms", "action_on", "planned", "last_fired", "planned_value", "ring", "ramps", "occurrence", "ring_duration"):
        assert store[key] == ALEX_STORE[key], key
    assert set(store) == set(ALEX_STORE)
    old = store["deleted_alarms"][0]
    assert old["values"] == ALEX_STORE["deleted_alarms"][0]["values"]
    # The trash too: each entry gets its time; an action the library lost keeps its override (0 without one).
    assert old["alarm"]["actions"] == [entry(LAMP, -20), entry(GONE, 5)]
    assert model.validate_alarm(old["alarm"]) == old["alarm"]


def test_an_unknown_person_place_becomes_none():
    snapshot = home()
    snapshot["people"]["subsam"]["store"]["place"] = "City C"  # no trigger has it: v0.3 used the chosen triggers
    plan = migrate.plan_v4(snapshot)
    assert plan["people"]["subsam"]["store"]["place"] is None
    assert [p["name"] for p in plan["options"]["places"]] == ["City A", "City B"]
    assert any("City C" in line for line in plan["log"])
    _compare(snapshot)


def test_an_alarm_without_a_counterpart_is_held_and_logged():
    """RULES.md 16 (#54): Alex is in City B, which has no Dhuhr trigger; v0.3 rang City A's, v0.4 holds it."""
    plan = migrate.plan_v4(home())
    held = [line for line in plan["log"] if "held" in line]
    assert held == ["subalex: the alarm Dhuhr is held while the place is City B (No Dhuhr trigger in City B)"]
    assert _compare(home()) == {"subalex": {DHUHR}, "subsam": set()}


def test_a_counterpart_that_differs_only_in_case_is_logged():
    """Review 42a: v0.3 matched labels exactly, v0.4 ignores case and spaces; a trigger that moves is logged."""
    snapshot = home()
    snapshot["options"]["triggers"][1]["label"] = "fajr "  # City B's Fajr
    plan = migrate.plan_v4(snapshot)
    moved = [line for line in plan["log"] if "now follows" in line]
    assert moved == [
        "subalex: the alarm Fajr now follows fajr  - City B (v0.3 rang on Fajr - City A)",
        "subsam: the alarm Fajr now follows Fajr - City A (v0.3 rang on fajr  - City B)",
    ]
    assert not [line for line in plan["log"] if "held" in line and "Fajr" in line]


def test_labels_are_made_unique_per_place_ignoring_case():
    """v0.3 allowed "Fajr" and "FAJR" in one place; v0.4 allows one label per place."""
    snapshot = home()
    snapshot["options"]["triggers"].append({**FAJR_A, "id": "fe000001", "label": "FAJR", "entity": "sensor.other_fajr"})
    snapshot["options"]["triggers"].append({**SUNRISE, "id": "sv000001", "label": "sunrise"})
    snapshot["people"]["subsam"]["data"]["alarms"][1]["when"]["trigger"] = "fe000001"
    snapshot["people"]["subsam"]["store"]["alarms"][SAM_FAJR]["trigger"] = "fe000001"
    snapshot["people"]["subsam"]["store"]["place"] = "City B"
    plan = migrate.plan_v4(snapshot)
    options = plan["options"]
    assert model.validate_triggers(options["triggers"], options["places"]) == options["triggers"]
    triggers = by_id(options["triggers"])
    assert triggers["fe000001"]["label"] == "FAJR (2)"
    assert triggers["sv000001"]["label"] == "sunrise (2)"
    assert triggers[FAJR_A["id"]]["label"] == "Fajr" and triggers[SUNRISE["id"]]["label"] == "Sunrise"
    # v0.3 rang City A's FAJR (no exact "FAJR" in City B); v0.4 has no "FAJR (2)" there: held, and logged.
    assert "subsam: the alarm Fajr is held while the place is City B (No FAJR (2) trigger in City B)" in plan["log"]
    assert migrate.plan_v4({"options": options, "people": plan["people"]})["options"] == options


def test_place_names_are_made_unique_and_short():
    snapshot = home()
    long_name = "A very long city name that goes on and on and on"
    snapshot["options"]["triggers"] += [
        {**FAJR_A, "id": "fc000001", "place": "city a", "entity": "sensor.other_fajr"},
        {**FAJR_A, "id": "fd000001", "place": long_name, "entity": "sensor.far_fajr"},
    ]
    places = migrate.plan_v4(snapshot)["options"]["places"]
    assert model.validate_places(places) == places
    names = {p["id"]: p["name"] for p in places}
    assert names[migrate.place_id("City A")] == "City A"
    assert names[migrate.place_id("city a")] == "city a (2)"
    assert names[migrate.place_id(long_name)] == long_name[:40].strip()
    triggers = by_id(migrate.plan_v4(snapshot)["options"]["triggers"])
    assert triggers["fc000001"]["place"] == migrate.place_id("city a")


def test_run_twice_changes_nothing():
    plan = migrate.plan_v4(home())
    again = migrate.plan_v4({"options": plan["options"], "people": plan["people"]})
    assert again["options"] == plan["options"]
    assert again["people"] == plan["people"]
    assert again["log"] == []


def test_a_stop_after_the_options_gives_the_same_result():
    """The wrapper writes the options first: a second run with v0.4 options and v0.3 people ends the same."""
    plan = migrate.plan_v4(home())
    snapshot = home()
    snapshot["options"] = copy.deepcopy(plan["options"])
    again = migrate.plan_v4(snapshot)
    assert again["options"] == plan["options"]
    assert again["people"] == plan["people"]


def test_plan_v4_does_not_change_its_input():
    snapshot = home()
    migrate.plan_v4(snapshot)
    assert snapshot == home()


def test_is_v3_person():
    assert migrate.is_v3_person(ALEX_DATA)
    assert not migrate.is_v3_person(migrate.plan_v4(home())["people"]["subalex"]["data"])


# ----- the same fire times and action runs as v0.3 (RULES.md 8) -----

NOW = datetime.fromisoformat("2026-11-26T20:00:00+03:00")  # a Thursday
CLOCK_TIMES = {
    "sensor.city_a_fajr_prayer": time(4, 40),
    "sensor.city_b_fajr_prayer": time(4, 55),
    "sensor.city_a_dhuhr_prayer": time(11, 55),
    "sun.sun": time(6, 10),
}
ROLLOVER = time(23, 40)


def sensor_value(entity: str, now: datetime) -> datetime:
    """Today's time until the rollover, then the next day's (as the prayer sensors do)."""
    day = now.date() + timedelta(days=1 if now.time() > ROLLOVER else 0)
    return datetime.combine(day, CLOCK_TIMES[entity], tzinfo=now.tzinfo)


def _stream(next_after: Any, count: int = 14) -> list[datetime]:
    fires, now = [], NOW
    for _ in range(count):
        fire = next_after(now)
        if fire is None:
            break
        fires.append(fire)
        now = fire
    return fires


def _fires(alarm: dict[str, Any], values: dict[str, Any], trigger: dict[str, Any] | None) -> list[datetime]:
    days = engine.repeat_days(values["repeat"], alarm["days"])
    if alarm["when"]["kind"] == "clock":
        at = engine.parse_time(values["time"])
        return _stream(lambda now: engine.next_clock_fire(now, at, values["repeat"], alarm["days"]))
    if trigger is None or trigger["kind"] == "event":
        return []  # an event alarm has no known time; its runs are compared by offset below
    return _stream(lambda now: getattr(engine.next_entity_time_fire(now, sensor_value(trigger["entity"], now), values["offset"], days), "fire", None))


def _occurrences(fires: list[datetime], runs: list[tuple[str, int, str, Any]]) -> list[Any]:
    """Every fire with each action run's time, gate and conditions; offsets alone for an event alarm."""
    if not fires:
        return [runs]
    return [(fire, [(action, fire + timedelta(minutes=offset), when, conditions) for action, offset, when, conditions in runs])
            for fire in fires]


def _entity(trigger: dict[str, Any] | None) -> str | None:
    return trigger["entity"] if trigger and trigger["kind"] != "event" else None


def _v03(person: dict[str, Any], triggers: list[dict[str, Any]]) -> dict[str, Any]:
    data, store = person["data"], person["store"]
    library = by_id(data["actions"])
    out = {}
    for alarm in data["alarms"]:
        values = store["alarms"][alarm["id"]]
        if not (store.get("alarms_on", True) and values["enabled"]):
            continue
        trigger = v03.resolve_trigger(triggers, values["trigger"], store.get("place")) if alarm["when"]["kind"] == "trigger" else None
        eff = v03.effective(alarm, {"conditions": data.get("conditions"), "actions": data["actions"]})
        runs = [(a["action"], a["offset"], a["when"], library[a["action"]]["conditions"]) for a in eff["actions"]]
        out[alarm["id"]] = (_entity(trigger), eff["conditions"], _occurrences(_fires(alarm, values, trigger), runs))
    return out


def _v04(person: dict[str, Any], options: dict[str, Any]) -> tuple[dict[str, Any], set[str]]:
    data, store = person["data"], person["store"]
    out, held = {}, set()
    for alarm in data["alarms"]:
        values = store["alarms"][alarm["id"]]
        if not (store.get("alarms_on", True) and values["enabled"]):
            continue
        trigger = None
        if alarm["when"]["kind"] == "trigger":
            trigger, reason = model.resolve_trigger(options["triggers"], values["trigger"], store.get("place"), options["places"])
            if reason:
                held.add(alarm["id"])
                continue
        eff = v04.effective(alarm, {**data, "actions": data["actions"]})  # v0.4's own (P5.S5 changed model.effective)
        runs = [(a["action"], a["offset"], a["when"], a["conditions"]) for a in eff["actions"]]
        out[alarm["id"]] = (_entity(trigger), eff["conditions"], _occurrences(_fires(alarm, values, trigger), runs))
    return out, held


def _compare(snapshot: dict[str, Any]) -> dict[str, set[str]]:
    """Assert every alarm that is not held has v0.3's trigger entity, asleep set, fires and runs; return the held ones."""
    plan = migrate.plan_v4(snapshot)
    held_by: dict[str, set[str]] = {}
    for sid, person in snapshot["people"].items():
        old = _v03(person, snapshot["options"]["triggers"])
        new, held = _v04(plan["people"][sid], plan["options"])
        assert new == {k: v for k, v in old.items() if k not in held}, sid
        assert held <= set(old)
        held_by[sid] = held
    return held_by


def test_next_14_fires_and_action_runs_equal_v03():
    held = _compare(home())
    plan = migrate.plan_v4(home())
    new, _ = _v04(plan["people"]["subalex"], plan["options"])
    assert len(new[WORK][2]) == 14 and len(new[FAJR][2]) == 14
    assert new[FAJR][0] == "sensor.city_b_fajr_prayer"  # Alex is in City B: City B's Fajr, as v0.3
    sam, _ = _v04(plan["people"]["subsam"], plan["options"])
    assert sam[SAM_FAJR][0] == "sensor.city_a_fajr_prayer"  # Sam's City B Fajr follows Sam to City A
    assert held == {"subalex": {DHUHR}, "subsam": set()}
    # Alex back in City A: nothing is held, and every alarm equals v0.3.
    snapshot = home()
    snapshot["people"]["subalex"]["store"]["place"] = "City A"
    assert _compare(snapshot) == {"subalex": set(), "subsam": set()}
    # No place at all: the chosen triggers, as v0.3.
    snapshot["people"]["subalex"]["store"]["place"] = None
    assert _compare(snapshot) == {"subalex": set(), "subsam": set()}


# ----- the Home Assistant wrapper -----


def _v3_entry(hass: HomeAssistant) -> MockConfigEntry:
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Wake-up",
        data={},
        version=3,
        minor_version=1,
        options=copy.deepcopy(OPTIONS),
        subentries_data=[
            ConfigSubentryData(data=copy.deepcopy(ALEX_DATA), subentry_type=SUBENTRY_PERSON, title="Alex", unique_id="person.alex"),
            ConfigSubentryData(data=copy.deepcopy(SAM_DATA), subentry_type=SUBENTRY_PERSON, title="Sam", unique_id="person.sam"),
        ],
    )
    entry.add_to_hass(hass)
    return entry


def _sids(entry: MockConfigEntry) -> dict[str, str]:
    """Subentry id by the fixture's key."""
    return {("subalex" if s.unique_id == "person.alex" else "subsam"): sid for sid, s in entry.subentries.items()}


async def _write_store(hass: HomeAssistant, entry: MockConfigEntry) -> None:
    sids = _sids(entry)
    store = SettingsStore(hass, entry.entry_id)
    store.data = {
        "people": {sids["subalex"]: copy.deepcopy(ALEX_STORE), sids["subsam"]: copy.deepcopy(SAM_STORE)},
        "appearance": {"home": {"accent": "theme", "mode": "dark"}},
    }
    await store.async_flush()


async def _read_store(hass: HomeAssistant, entry: MockConfigEntry) -> dict[str, Any]:
    store = SettingsStore(hass, entry.entry_id)
    await store.async_load()
    return store.data


async def test_wrapper_applies_the_plan(hass: HomeAssistant) -> None:
    entry = _v3_entry(hass)
    await _write_store(hass, entry)
    sids = _sids(entry)

    assert await migrate.async_migrate_v4(hass, entry)
    await hass.async_block_till_done()

    assert (entry.version, entry.minor_version) == (4, 1)
    expected = migrate.plan_v4(home())
    assert dict(entry.options) == expected["options"]
    stored = await _read_store(hass, entry)
    for key, sid in sids.items():
        assert dict(entry.subentries[sid].data) == expected["people"][key]["data"]
        assert stored["people"][sid] == expected["people"][key]["store"]
    assert stored["appearance"] == {"home": {"accent": "theme", "mode": "dark"}}
    assert migrate.V3_BACKUP not in stored

    # Run twice: nothing changes.
    options = dict(entry.options)
    data = {sid: dict(entry.subentries[sid].data) for sid in sids.values()}
    assert await migrate.async_migrate_v4(hass, entry)
    await hass.async_block_till_done()
    assert dict(entry.options) == options
    assert {sid: dict(entry.subentries[sid].data) for sid in sids.values()} == data
    assert (await _read_store(hass, entry))["people"] == stored["people"]


async def test_wrapper_resumes_after_a_stop_between_store_and_subentry(hass: HomeAssistant) -> None:
    """The store is written before the subentries (L8) and keeps v3_backup, so no place or offset is lost."""
    reference = _v3_entry(hass)
    await _write_store(hass, reference)
    assert await migrate.async_migrate_v4(hass, reference)
    entry = _v3_entry(hass)
    await _write_store(hass, entry)

    real_update = hass.config_entries.async_update_subentry
    calls = 0

    def stop_on_second(*args: Any, **kwargs: Any) -> bool:
        nonlocal calls
        calls += 1
        if calls == 2:
            raise RuntimeError("Home Assistant stopped")
        return real_update(*args, **kwargs)

    hass.config_entries.async_update_subentry = stop_on_second  # type: ignore[method-assign]
    try:
        await migrate.async_migrate_v4(hass, entry)
    except RuntimeError:
        pass
    finally:
        hass.config_entries.async_update_subentry = real_update  # type: ignore[method-assign]
    assert entry.version == 3
    half = await _read_store(hass, entry)
    assert migrate.V3_BACKUP in half  # the v0.3 store values of the person not yet moved
    assert "places" in entry.options

    assert await migrate.async_migrate_v4(hass, entry)
    await hass.async_block_till_done()
    assert entry.version == 4
    assert dict(entry.options) == dict(reference.options)
    ref_sids, sids = _sids(reference), _sids(entry)
    ref_store, store = await _read_store(hass, reference), await _read_store(hass, entry)
    for key in ("subalex", "subsam"):
        assert dict(entry.subentries[sids[key]].data) == dict(reference.subentries[ref_sids[key]].data)
        assert store["people"][sids[key]] == ref_store["people"][ref_sids[key]]
    assert migrate.V3_BACKUP not in store


async def test_async_migrate_entry_runs_3_to_4(hass: HomeAssistant) -> None:
    """P4.S3: setup moves a version 3 entry to 4.1, and on to 5.1 since P5.S5."""
    from custom_components.wakeup import async_migrate_entry

    entry = _v3_entry(hass)
    await _write_store(hass, entry)
    assert await async_migrate_entry(hass, entry)
    assert (entry.version, entry.minor_version) == (5, 1) and "places" in entry.options


# ----- the upgrade end to end in Home Assistant (RULES.md 8) -----


def _set_sensors(hass: HomeAssistant, now: datetime) -> None:
    for entity in CLOCK_TIMES:
        value = sensor_value(entity, now).isoformat()
        if entity == "sun.sun":
            hass.states.async_set(entity, "below_horizon", {"next_rising": value})
        else:
            hass.states.async_set(entity, value, {"device_class": "timestamp"})


def _live(hass: HomeAssistant, entry: MockConfigEntry) -> dict[str, Any]:
    """What the running engine uses per alarm: the same shape as ``_v03``, plus the planned fire."""
    hub = entry.runtime_data
    out: dict[str, Any] = {}
    for key, sid in _sids(entry).items():
        c = hub.controllers[sid]
        alarms = {}
        for alarm in c.alarms:
            alarm_id = alarm["id"]
            if not c._alarm_active(alarm_id) or alarm_id in c.held:
                continue
            trigger = c.alarm_trigger(alarm)
            when = c.alarm_when(alarm)
            values = {
                "repeat": c.alarm_setting(alarm_id, "repeat"),
                "time": when.get("time"),
                "offset": when.get("offset", 0),
            }
            runs = []
            for run in c.alarm_runs(alarm, NOW):
                compiled = c.action_runner.sets.get(f"{alarm_id}:{run.action_id}")
                runs.append((run.action_id, run.offset, run.when, compiled.config if compiled else None))
            alarms[alarm_id] = (
                _entity(trigger),
                c.alarm_set(alarm_id).config,
                _occurrences(_fires(alarm, values, trigger), runs),
            )
        out[key] = {
            "alarms": alarms,
            "held": set(c.held),
            "planned": {k: p.fire for k, p in c.planned.items() if k.startswith("alarm:")},
        }
    return out


@pytest.mark.usefixtures("base_states")
async def test_upgrade_in_home_assistant_keeps_every_fire_time_and_action_run(
    hass: HomeAssistant, freezer
) -> None:
    """The v0.3 fixture home set up in Home Assistant: for every alarm the next 14 fire times and
    every action run (time, gate, conditions) equal v0.3's on the same frozen clock; only the
    alarm without a counterpart is held; the planned fires are the first of those."""
    freezer.move_to(NOW)
    _set_sensors(hass, NOW)
    entry = _v3_entry(hass)
    await _write_store(hass, entry)
    await setup_entry(hass, entry)
    assert (entry.version, entry.minor_version) == (5, 1)  # on to version 5 (P5.S5)

    live = _live(hass, entry)
    snapshot = home()
    for key in ("subalex", "subsam"):
        old = _v03(snapshot["people"][key], OPTIONS["triggers"])
        assert live[key]["alarms"] == {k: v for k, v in old.items() if k not in live[key]["held"]}, key
        for alarm_id, (_entity_id, _set, occurrences) in old.items():
            if alarm_id in live[key]["held"] or not isinstance(occurrences[0], tuple):
                continue  # held, or an event alarm (no known time)
            assert live[key]["planned"][f"alarm:{alarm_id}"] == occurrences[0][0], (key, alarm_id)
    assert live["subalex"]["held"] == {DHUHR} and live["subsam"]["held"] == set()


@pytest.mark.usefixtures("base_states")
async def test_upgrade_raises_a_repair_issue_for_held_and_moved_alarms(hass: HomeAssistant, freezer) -> None:
    from homeassistant.helpers import issue_registry as ir

    freezer.move_to(NOW)
    _set_sensors(hass, NOW)
    entry = _v3_entry(hass)
    await _write_store(hass, entry)
    with patch.object(migrate._LOGGER, "warning", wraps=migrate._LOGGER.warning) as logged:  # no caplog: -p no:logging
        await setup_entry(hass, entry)
    # The log names the person, never the subentry id (a v0.4 open note).
    upgrade = [c.args[0] % c.args[1:] for c in logged.call_args_list if "Wake-up upgrade" in c.args[0]]
    assert "Wake-up upgrade: Alex: the alarm Dhuhr is held while the place is City B" in "\n".join(upgrade)
    assert not any(sid in line for line in upgrade for sid in entry.subentries)
    issue = ir.async_get(hass).async_get_issue(DOMAIN, f"upgrade_v4_{entry.entry_id}")
    assert issue is not None and issue.translation_key == "upgrade_v4"
    assert issue.is_persistent and issue.severity == ir.IssueSeverity.WARNING
    assert (
        "Alex: the alarm Dhuhr is held while the place is City B" in issue.translation_placeholders["alarms"]
    )


@pytest.mark.usefixtures("base_states")
async def test_an_upgrade_that_holds_and_moves_nothing_raises_no_issue(hass: HomeAssistant, freezer) -> None:
    from homeassistant.helpers import issue_registry as ir

    freezer.move_to(NOW)
    _set_sensors(hass, NOW)
    plain = _v3_entry(hass)
    for sub in plain.subentries.values():
        hass.config_entries.async_update_subentry(plain, sub, data={**sub.data, "alarms": []})
    await setup_entry(hass, plain)
    assert ir.async_get(hass).async_get_issue(DOMAIN, f"upgrade_v4_{plain.entry_id}") is None


@pytest.mark.usefixtures("base_states")
async def test_upgrade_resumes_a_stored_ring_and_a_running_cover_ramp(hass: HomeAssistant, freezer) -> None:
    from pytest_homeassistant_custom_component.common import async_mock_service

    from .conftest import make_v3_entry, setup_entry as setup
    from .test_review import started

    now = datetime.fromisoformat("2026-11-26T05:42:00+03:00")
    freezer.move_to(now)
    hass.states.async_set("cover.bedroom_shades", "closed", {"current_position": 0, "supported_features": 15})
    covers = async_mock_service(hass, "cover", "set_cover_position")
    scripts = async_mock_service(hass, "script", "turn_on")
    shades = {
        "id": "shades01",
        "name": "Open shades",
        "kind": "cover",
        "entities": ["cover.bedroom_shades"],
        "areas": [],
        "offset": -20,
        "when": None,
        "conditions": None,
        "position": 100,
        "ramp_minutes": 5,
    }
    work = {
        **model.new_alarm("Work", {"kind": "clock", "time": "06:00"}, alarm_id="work"),
        "actions": [{"action": "shades01", "offset": None}],
    }
    ramp = {
        "kind": "cover",
        "entities": ["cover.bedroom_shades"],
        "from": {"cover.bedroom_shades": 0},
        "to": 100,
        "start": "2026-11-26T05:40:00+03:00",
        "end": "2026-11-26T05:45:00+03:00",
        "fire": "2026-11-26T06:00:00+03:00",
        "left": [],
    }
    ring = {
        "ring_id": "r1",
        "name": "Early",
        "kind": "clock",
        "started": "2026-11-26T05:30:00+03:00",
        "deadline": "2026-11-26T06:00:00+03:00",
        "snooze_limit": 3,
        "snooze_minutes": 5,
        "snoozes": 0,
        "alarm": "early",
        "devices": None,
        "snooze_on": True,
    }
    early = model.new_alarm("Early", {"kind": "clock", "time": "05:30"}, alarm_id="early")
    entry = await make_v3_entry(
        hass,
        store={
            "alarms": {
                "work": {
                    "enabled": True,
                    "time": "06:00:00",
                    "repeat": "every_day",
                    "sound": "random",
                    "trigger": None,
                    "offset": 0,
                },
                "early": {
                    "enabled": True,
                    "time": "05:30:00",
                    "repeat": "every_day",
                    "sound": "random",
                    "trigger": None,
                    "offset": 0,
                },
            },
            "ring": ring,
            "ramps": {"action:work:shades01": ramp},
            "occurrence": {
                "work": {
                    "fire": "2026-11-26T06:00:00+03:00",
                    "first_check": "2026-11-26T05:40:00+03:00",
                    "gate": True,
                    "frozen": {},
                    "done": ["shades01"],
                }
            },
            "last_fired": {"alarm:early": "2026-11-26T05:30:00+03:00"},
        },
        actions=[shades],
        alarms=[early, work],
    )
    hass.set_state(CoreState.not_running)
    await setup(hass, entry)
    await started(hass)
    assert entry.version == 5  # on to version 5 (P5.S5)
    c = next(iter(entry.runtime_data.controllers.values()))
    assert c.ring is not None and c.ring.alarm == "early"
    assert [call.data["entity_id"] for call in scripts] == ["script.wake_up"]  # rings again
    # 05:42 aims at 05:42:30: half way from the stored start position.
    assert [call.data["position"] for call in covers] == [50]
    assert "action:work:shades01" in c.action_runner.ramps
    assert c.alarm("work")["actions"] == [
        {"action": "shades01", "offset": -20, "when": None, "conditions": None}
    ]


@pytest.mark.usefixtures("base_states")
async def test_a_second_setup_changes_nothing(hass: HomeAssistant, freezer) -> None:
    freezer.move_to(NOW)
    _set_sensors(hass, NOW)
    entry = _v3_entry(hass)
    await _write_store(hass, entry)
    await setup_entry(hass, entry)
    options, data = dict(entry.options), {sid: dict(s.data) for sid, s in entry.subentries.items()}
    planned = _live(hass, entry)
    store = copy.deepcopy(entry.runtime_data.store.data["people"])
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert (entry.version, entry.minor_version) == (5, 1)  # on to version 5 (P5.S5)
    assert dict(entry.options) == options
    assert {sid: dict(s.data) for sid, s in entry.subentries.items()} == data
    assert _live(hass, entry) == planned
    assert entry.runtime_data.store.data["people"] == store
    assert migrate.V3_BACKUP not in await _read_store(hass, entry)


async def test_setup_drops_a_leftover_v3_backup(hass: HomeAssistant) -> None:
    """A power cut after the entry was saved as version 4 can leave v3_backup in the store (as #47's v2_backup)."""
    from .conftest import make_v4_entry

    entry = await make_v4_entry(hass, store={"alarms": {}})
    sid = next(iter(entry.subentries))
    store = SettingsStore(hass, entry.entry_id)
    await store.async_load()
    store.data[migrate.V3_BACKUP] = {sid: {"place": "City A"}}
    await store.async_flush()
    await setup_entry(hass, entry)
    assert migrate.V3_BACKUP not in await _read_store(hass, entry)

