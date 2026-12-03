"""The version 4 to 5 migration (ARCHITECTURE.md "Asleep per place", "Actions per place"): never lose an alarm (RULES.md 8).

A v0.4 fixture home goes through the pure ``plan_v5``: the default set's entity states become
"Asleep" Everywhere, what else it holds stays a saved set among the default conditions, alarms
on another set or their own ring with ``ring_asleep`` off and that set as extra conditions, and
every action is for every place. In Home Assistant every alarm's next 14 fire times and action
runs, and every alarm's and action's gate on every combination of states, equal v0.4's on a
frozen clock. Names are made up.
"""

from __future__ import annotations

import copy
from datetime import timedelta
import itertools
from typing import Any

from homeassistant.config_entries import ConfigSubentryData
from homeassistant.core import HomeAssistant
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry

from custom_components.wakeup import conditions, migrate, model
from custom_components.wakeup.const import DOMAIN, SUBENTRY_PERSON
from custom_components.wakeup.store import SettingsStore

from . import v04_reference as v04
from .conftest import setup_entry
from .test_migrate_v4 import NOW, _entity, _fires, _occurrences, _set_sensors

FOCUS, BED, AC, GUEST, SAM_FOCUS = (
    "binary_sensor.alex_focus",
    "binary_sensor.alex_bed",
    "climate.bedroom",
    "input_boolean.guest_room",
    "binary_sensor.sam_focus",
)
FOCUS_ON = {"condition": "state", "entity_id": FOCUS, "state": "on"}
BED_ON = {"condition": "state", "entity_id": BED, "state": "on"}
AC_NOT_OFF = {"condition": "not", "conditions": [{"condition": "state", "entity_id": AC, "state": "off"}]}
DARK = {"condition": "numeric_state", "entity_id": "sensor.bedroom_lux", "below": 5}
NIGHT = {"condition": "time", "after": "21:00", "before": "12:00"}
AT_HOME = {"condition": "zone", "entity_id": "person.alex", "zone": "zone.home"}
GUEST_OFF = {"condition": "state", "entity_id": GUEST, "state": "off"}
SAM_FOCUS_ON = {"condition": "state", "entity_id": SAM_FOCUS, "state": "on"}

CITY_A, CITY_B = "citya001", "cityb001"
FAJR_A = {"id": "fa000001", "label": "Fajr", "place": CITY_A, "kind": "entity_time", "entity": "sensor.city_a_fajr_prayer", "attribute": None}
FAJR_B = {**FAJR_A, "id": "fb000001", "place": CITY_B, "entity": "sensor.city_b_fajr_prayer"}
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
    "places": [{"id": CITY_A, "name": "City A"}, {"id": CITY_B, "name": "City B"}],
    "triggers": [FAJR_A, FAJR_B, SUNRISE, DOOR],
}

LAMP, HEATER, COFFEE, SAM_COFFEE = "la000001", "he000001", "co000001", "sc000001"
WORK, FAJR, OWN, DEFREF, DOOR_ALARM, OLD = "wo000001", "fj000001", "ow000001", "df000001", "dr000001", "ol000001"
GONEREF = "gr000001"  # an alarm on a set that is gone (only a broken store): v0.4 read it as the default set
SUN, SAM_CLOCK = "sn000001", "sk000001"
GUARD = "guard001"

FADE = {"minutes": None, "start_pct": 1, "end_pct": 100, "start_kelvin": 2200, "end_kelvin": 5000}
ACTIONS = [
    {"id": LAMP, "name": "Lights on", "kind": "light", "entities": ["light.bedside_alex"], "areas": [], "fade": FADE},
    {"id": HEATER, "name": "Heater on", "kind": "on", "entities": ["switch.heater"], "areas": []},
    {"id": COFFEE, "name": "Start coffee", "kind": "press", "entities": ["button.coffee_maker"], "areas": []},
]
ALEX_SET = {"id": "asleep", "name": "Asleep", "condition": "and", "conditions": [FOCUS_ON, BED_ON, AC_NOT_OFF, NIGHT]}
GUARD_SET = {"id": GUARD, "name": "No guests", "condition": "and", "conditions": [GUEST_OFF]}
OWN_SET = {"condition": "or", "conditions": [BED_ON, FOCUS_ON]}


def entry(action: str, offset: int, when: str | None = None, conditions: Any = None) -> dict[str, Any]:
    return {"action": action, "offset": offset, "when": when, "conditions": conditions}


def alarm4(alarm_id: str, name: str, when: dict[str, Any], entries: list[dict[str, Any]], **changes: Any) -> dict[str, Any]:
    base = model.new_alarm(name, when, alarm_id=alarm_id)
    base.pop("ring_asleep", None)  # a v0.4 alarm has no ring_asleep
    base["actions"] = entries
    base.update(changes)
    return base


def stored(trigger: str | None = None, offset: int = 0, at: str = "07:00:00", repeat: str = "every_day") -> dict[str, Any]:
    return {"enabled": True, "time": at, "repeat": repeat, "sound": "random", "trigger": trigger, "offset": offset}


ALEX_DATA = {
    "person": "person.alex",
    "ring_devices": [{"id": "dev1", "entity": "person.alex", "way": "phone"}],
    "ringing_flag": None,
    "snooze_timer": None,
    "condition_sets": [ALEX_SET, GUARD_SET],
    "default_set": "asleep",
    "actions": ACTIONS,
    "alarms": [
        alarm4(WORK, "Work", {"kind": "clock", "time": "06:00"},
               [entry(LAMP, -20), entry(HEATER, 10, "always", {"set": GUARD}), entry(COFFEE, 0, None, {"set": "asleep"})],
               repeat="sun_thu"),
        alarm4(FAJR, "Fajr", {"kind": "trigger", "trigger": FAJR_A["id"], "offset": -15}, [entry(LAMP, -10)], conditions={"set": GUARD}),
        alarm4(OWN, "Early", {"kind": "clock", "time": "05:30"}, [entry(HEATER, 0, "asleep")], conditions=copy.deepcopy(OWN_SET)),
        alarm4(DEFREF, "Sunrise", {"kind": "trigger", "trigger": SUNRISE["id"], "offset": 10}, [entry(COFFEE, 5)], conditions={"set": "asleep"}),
        alarm4(DOOR_ALARM, "Door", {"kind": "trigger", "trigger": DOOR["id"], "offset": 5}, [entry(LAMP, 0)],
               window={"after": "05:00", "before": "10:00"}),
        alarm4(GONEREF, "Broken", {"kind": "clock", "time": "04:45"}, [], conditions={"set": "gone0001"}),
    ],
}
ALEX_STORE = {
    "place": CITY_B,
    "ring_duration": "30",
    "ring_when_unknown": True,
    "alarms_on": True,
    "action_on": {LAMP: True, HEATER: True, COFFEE: True},
    "alarms": {
        WORK: stored(at="06:00:00", repeat="sun_thu"),
        FAJR: stored(FAJR_A["id"], -15),
        OWN: stored(at="05:30:00"),
        DEFREF: stored(SUNRISE["id"], 10),
        DOOR_ALARM: stored(DOOR["id"], 5),
        GONEREF: stored(at="04:45:00"),
    },
    "deleted_alarms": [
        {
            "alarm": alarm4(OLD, "Old", {"kind": "clock", "time": "05:00"}, [entry(COFFEE, 0, None, {"set": "asleep"})], conditions={"set": "asleep"}),
            "values": stored(at="05:00:00"),
        }
    ],
    "last_fired": {f"alarm:{WORK}": "2026-11-26T06:00:00+03:00"},
    "occurrence": {
        WORK: {"fire": "2026-11-26T06:00:00+03:00", "first_check": "2026-11-26T05:40:00+03:00", "gate": True,
               "frozen": {FOCUS: True}, "done": [LAMP, COFFEE, HEATER], "fired": True, "rang": True, "once_off": False},
    },
}
SAM_DATA = {
    "person": "person.sam",
    "ring_devices": [],
    "ringing_flag": None,
    "snooze_timer": None,
    "condition_sets": [{"id": "asleep", "name": "Sleeping", "condition": "or", "conditions": [SAM_FOCUS_ON, NIGHT]}],
    "default_set": "asleep",
    "actions": [{"id": SAM_COFFEE, "name": "Start coffee", "kind": "press", "entities": ["button.sam_coffee"], "areas": []}],
    "alarms": [
        alarm4(SUN, "Sunrise", {"kind": "trigger", "trigger": SUNRISE["id"], "offset": 10}, [entry(SAM_COFFEE, -5)]),
        alarm4(SAM_CLOCK, "Weekend", {"kind": "clock", "time": "06:30"}, [entry(SAM_COFFEE, 0, "asleep")]),
    ],
}
SAM_STORE = {
    "place": CITY_A,
    "alarms_on": True,
    "ring_when_unknown": False,
    "action_on": {SAM_COFFEE: True},
    "alarms": {SUN: stored(SUNRISE["id"], 10, repeat="fri_sat"), SAM_CLOCK: stored(at="06:30:00", repeat="fri_sat")},
}


def home() -> dict[str, Any]:
    return copy.deepcopy(
        {
            "options": OPTIONS,
            "people": {"subalex": {"data": ALEX_DATA, "store": ALEX_STORE}, "subsam": {"data": SAM_DATA, "store": SAM_STORE}},
        }
    )


def person4(default: dict[str, Any], alarms: list[dict[str, Any]] | None = None, sets: list[dict[str, Any]] | None = None) -> dict[str, Any]:
    """A one-person v0.4 snapshot with the given default set."""
    data = copy.deepcopy(SAM_DATA)
    data["condition_sets"] = [{"id": "asleep", "name": "Asleep", **default}, *(sets or [])]
    data["alarms"] = alarms if alarms is not None else [alarm4(SAM_CLOCK, "Weekend", {"kind": "clock", "time": "06:30"}, [])]
    return {"options": copy.deepcopy(OPTIONS), "people": {"p": {"data": data, "store": copy.deepcopy(SAM_STORE)}}}


def planned(snapshot: dict[str, Any]) -> dict[str, Any]:
    return migrate.plan_v5(snapshot)["people"]


def by_id(items: list[dict[str, Any]]) -> dict[str, dict[str, Any]]:
    return {item["id"]: item for item in items}


# ----- the shapes -----


def test_a_default_set_of_entity_states_becomes_asleep_everywhere():
    for mode in ("and", "or"):
        data = planned(person4({"condition": mode, "conditions": [FOCUS_ON, AC_NOT_OFF, DARK]}))["p"]["data"]
        assert data["asleep"] == {"condition": mode, "conditions": [FOCUS_ON, AC_NOT_OFF, DARK], "places": {}}
        assert data["condition_sets"] == [] and data["default_conditions"] == []
        assert "default_set" not in data


def test_an_and_set_with_other_conditions_is_split():
    plan = migrate.plan_v5(home())
    data = plan["people"]["subalex"]["data"]
    assert data["asleep"] == {"condition": "and", "conditions": [FOCUS_ON, BED_ON, AC_NOT_OFF], "places": {}}
    # The rest stays the saved set with its id and name, in the same place of the library, as a default condition.
    assert data["condition_sets"] == [{"id": "asleep", "name": "Asleep", "condition": "and", "conditions": [NIGHT]}, GUARD_SET]
    assert data["default_conditions"] == ["asleep"]
    # The asleep sensor follows Asleep only now (review 54a): said in the log.
    assert [line for line in plan["log"] if line.startswith("subalex: ") and "split" in line], plan["log"]


def test_an_or_set_with_other_conditions_stays_whole_as_a_default_condition():
    plan = migrate.plan_v5(home())
    data = plan["people"]["subsam"]["data"]
    assert data["asleep"] == {"condition": "or", "conditions": [], "places": {}}
    assert data["condition_sets"] == [{"id": "asleep", "name": "Sleeping", "condition": "or", "conditions": [SAM_FOCUS_ON, NIGHT]}]
    assert data["default_conditions"] == ["asleep"]
    assert [line for line in plan["log"] if line.startswith("subsam: ")], plan["log"]


def test_an_empty_or_missing_default_set_gives_an_empty_asleep():
    data = planned(person4({"condition": "or", "conditions": []}))["p"]["data"]
    assert data["asleep"] == {"condition": "or", "conditions": [], "places": {}}
    assert data["condition_sets"] == [] and data["default_conditions"] == []
    snapshot = person4({"condition": "and", "conditions": [FOCUS_ON]})
    snapshot["people"]["p"]["data"]["default_set"] = "gone0001"  # only a broken store
    data = planned(snapshot)["p"]["data"]
    assert data["asleep"] == {"condition": "and", "conditions": [], "places": {}}
    assert data["condition_sets"] == [{"id": "asleep", "name": "Asleep", "condition": "and", "conditions": [FOCUS_ON]}]


def test_zone_time_and_nested_conditions_are_not_asleep_items():
    for item in (AT_HOME, NIGHT, {"condition": "or", "conditions": [FOCUS_ON]}, {"condition": "not", "conditions": [AT_HOME]}):
        data = planned(person4({"condition": "and", "conditions": [FOCUS_ON, item]}))["p"]["data"]
        assert data["asleep"]["conditions"] == [FOCUS_ON]
        assert data["condition_sets"][0]["conditions"] == [item]


def test_alarms_on_the_default_ring_while_asleep_and_the_others_keep_their_set_as_extra_conditions():
    alarms = by_id(planned(home())["subalex"]["data"]["alarms"])
    assert (alarms[WORK]["ring_asleep"], alarms[WORK]["conditions"]) == (True, None)
    assert (alarms[DOOR_ALARM]["ring_asleep"], alarms[DOOR_ALARM]["conditions"]) == (True, None)
    assert (alarms[DEFREF]["ring_asleep"], alarms[DEFREF]["conditions"]) == (True, None)  # it named the default set
    assert (alarms[GONEREF]["ring_asleep"], alarms[GONEREF]["conditions"]) == (True, None)  # v0.4: the default set
    assert (alarms[FAJR]["ring_asleep"], alarms[FAJR]["conditions"]) == (False, {"set": GUARD})
    assert (alarms[OWN]["ring_asleep"], alarms[OWN]["conditions"]) == (False, OWN_SET)


def test_action_entries_on_the_default_set_get_its_full_copy():
    alarms = by_id(planned(home())["subalex"]["data"]["alarms"])
    work = {e["action"]: e for e in alarms[WORK]["actions"]}
    assert work[COFFEE] == entry(COFFEE, 0, None, {"condition": "and", "conditions": [FOCUS_ON, BED_ON, AC_NOT_OFF, NIGHT]})
    assert work[HEATER] == entry(HEATER, 10, "always", {"set": GUARD})
    assert work[LAMP] == entry(LAMP, -20)


def test_every_action_is_for_every_place():
    people = planned(home())
    for key in ("subalex", "subsam"):
        assert {a["places"] for a in people[key]["data"]["actions"]} == {None}


def test_the_trash_moves_too_and_the_running_state_stays():
    store = planned(home())["subalex"]["store"]
    old = store["deleted_alarms"][0]["alarm"]
    assert (old["ring_asleep"], old["conditions"]) == (True, None)
    assert old["actions"][0]["conditions"] == {"condition": "and", "conditions": [FOCUS_ON, BED_ON, AC_NOT_OFF, NIGHT]}
    assert {k: v for k, v in store.items() if k != "deleted_alarms"} == {k: v for k, v in ALEX_STORE.items() if k != "deleted_alarms"}


def test_every_migrated_person_is_valid():
    plan = migrate.plan_v5(home())
    for person in plan["people"].values():
        data = person["data"]
        model.validate_asleep(data["asleep"], OPTIONS["places"])
        model.validate_condition_sets(data["condition_sets"], data["default_conditions"])
        model.validate_actions(data["actions"], OPTIONS["places"])
        for alarm in data["alarms"]:
            assert model.validate_alarm(alarm, OPTIONS["triggers"], data["actions"], data["condition_sets"]) == alarm


def test_run_twice_changes_nothing_and_the_input_stays():
    snapshot = home()
    once = migrate.plan_v5(snapshot)
    assert snapshot == home()
    twice = migrate.plan_v5({"options": once["options"], "people": once["people"]})
    assert twice["people"] == once["people"] and twice["options"] == once["options"] == OPTIONS


def test_is_v4_person():
    assert migrate.is_v4_person(ALEX_DATA)
    assert not migrate.is_v4_person(migrate.plan_v5(home())["people"]["subalex"]["data"])


# ----- the gates on every combination of states, compared with v0.4 (RULES.md 8) -----

STATES = {
    FOCUS: ("on", "off", "unavailable"),
    BED: ("on", "off", "unavailable"),
    AC: ("cool", "off", "unavailable"),
    GUEST: ("on", "off", "unavailable"),
    SAM_FOCUS: ("on", "off", "unavailable"),
}
CLOCKS = (NOW, NOW.replace(hour=23, minute=30))  # outside and inside the night window


def _v4_entry(hass: HomeAssistant) -> MockConfigEntry:
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Wake-up",
        data={},
        version=4,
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


async def _upgraded(hass: HomeAssistant, freezer, alex_unknown_rule: bool = True) -> MockConfigEntry:
    freezer.move_to(NOW)
    hass.states.async_set("person.sam", "home", {"friendly_name": "Sam"})
    _set_sensors(hass, NOW)
    entry = _v4_entry(hass)
    await _write_store(hass, entry)
    if not alex_unknown_rule:
        store = SettingsStore(hass, entry.entry_id)
        await store.async_load()
        store.data["people"][_sids(entry)["subalex"]]["ring_when_unknown"] = False
        await store.async_flush()
    await setup_entry(hass, entry)
    return entry


async def _v04_gates(hass: HomeAssistant, person: dict[str, Any]) -> dict[str, Any]:
    """v0.4's compiled sets: each alarm's set (its unknown rule) and each entry's (strict)."""
    data = person["data"]
    out: dict[str, Any] = {}
    for alarm in data["alarms"]:
        alarm_set = await conditions.async_compile(hass, v04.resolve_conditions(alarm, data))
        entries = {}
        for item in v04.effective_actions(alarm, data):
            entries[item["action"]] = (
                item,
                await conditions.async_compile(hass, item["conditions"]) if item["conditions"] is not None else None,
            )
        out[alarm["id"]] = (alarm_set, entries)
    return out


def _v04_result(hass: HomeAssistant, compiled: conditions.CompiledSet, ring_when_unknown: bool) -> bool:
    result = compiled.evaluate(hass)
    return ring_when_unknown if result.unknown else bool(result.value)


@pytest.mark.usefixtures("base_states")
@pytest.mark.parametrize("alex_unknown_rule", [True, False])
async def test_every_alarm_and_action_gate_equals_v04_on_every_combination_of_states(
    hass: HomeAssistant, freezer, alex_unknown_rule: bool
) -> None:
    """The upgraded home: for each of 486 combinations (five sensors with three states each, inside
    and outside the night window), every alarm's ring check and every action run's gate equal
    v0.4's, which compiled the alarm's whole set (one set: its unknown rule) and the entry's own
    conditions (strict)."""
    entry = await _upgraded(hass, freezer, alex_unknown_rule)
    assert (entry.version, entry.minor_version) == (5, 1)
    hub = entry.runtime_data
    snapshot = home()
    reference = {key: await _v04_gates(hass, snapshot["people"][key]) for key in ("subalex", "subsam")}
    unknown_rule = {"subalex": alex_unknown_rule, "subsam": False}
    checked = 0
    for clock in CLOCKS:
        freezer.move_to(clock)  # no timer fires: only the conditions read the clock
        for combo in itertools.product(*STATES.values()):
            for entity, state in zip(STATES, combo, strict=True):
                hass.states.async_set(entity, state)
            for key, sid in _sids(entry).items():
                c = hub.controllers[sid]
                for alarm_id, (alarm_set, entries) in reference[key].items():
                    asleep = _v04_result(hass, alarm_set, unknown_rule[key])
                    assert c.alarm_asleep(alarm_id)[0] is asleep, (key, alarm_id, clock, combo)
                    alarm = c.alarm(alarm_id)
                    for run in c.alarm_runs(alarm, NOW + timedelta(days=1)):
                        item, own = entries[run.action_id]
                        expected = (item["when"] == model.ACTION_ALWAYS or asleep) and (own is None or own.evaluate_strict(hass))
                        reason = c.action_runner.gate(run, c.action_runner.action(run.action_id), {"done": [], "rang": True}, None)
                        assert (reason is None) is expected, (key, alarm_id, run.action_id, clock, combo, reason)
                        checked += 1
    await hass.async_block_till_done()
    assert checked == len(CLOCKS) * 3 ** len(STATES) * 9


# ----- the same fire times and action runs as v0.4 -----


def _v04_alarms(person: dict[str, Any], options: dict[str, Any]) -> dict[str, Any]:
    data, store = person["data"], person["store"]
    out = {}
    for alarm in data["alarms"]:
        values = store["alarms"][alarm["id"]]
        trigger = None
        if alarm["when"]["kind"] == "trigger":
            trigger, reason = model.resolve_trigger(options["triggers"], values["trigger"], store.get("place"), options["places"])
            assert reason is None
        eff = v04.effective(alarm, data)
        runs = [(a["action"], a["offset"], a["when"], a["conditions"]) for a in eff["actions"]]
        out[alarm["id"]] = (_entity(trigger), _occurrences(_fires(alarm, values, trigger), runs))
    return out


def _live(entry: MockConfigEntry) -> dict[str, Any]:
    hub = entry.runtime_data
    out: dict[str, Any] = {}
    for key, sid in _sids(entry).items():
        c = hub.controllers[sid]
        alarms = {}
        for alarm in c.alarms:
            alarm_id = alarm["id"]
            trigger = c.alarm_trigger(alarm)
            when = c.alarm_when(alarm)
            values = {"repeat": c.alarm_setting(alarm_id, "repeat"), "time": when.get("time"), "offset": when.get("offset", 0)}
            runs = []
            for run in c.alarm_runs(alarm, NOW):
                compiled = c.action_runner.sets.get(f"{alarm_id}:{run.action_id}")
                runs.append((run.action_id, run.offset, run.when, compiled.config if compiled else None))
            alarms[alarm_id] = (_entity(trigger), _occurrences(_fires(alarm, values, trigger), runs))
        out[key] = {"alarms": alarms, "held": set(c.held), "planned": {k: p.fire for k, p in c.planned.items() if k.startswith("alarm:")}}
    return out


@pytest.mark.usefixtures("base_states")
async def test_upgrade_in_home_assistant_keeps_every_fire_time_and_action_run(hass: HomeAssistant, freezer) -> None:
    """Every alarm's next 14 fire times and every action run (time, gate, conditions) equal v0.4's
    on the same frozen clock; nothing is held; the planned fires are the first of those."""
    entry = await _upgraded(hass, freezer)
    live = _live(entry)
    snapshot = home()
    for key in ("subalex", "subsam"):
        old = _v04_alarms(snapshot["people"][key], OPTIONS)
        assert live[key]["alarms"] == old, key
        assert live[key]["held"] == set()
        for alarm_id, (_entity_id, occurrences) in old.items():
            if isinstance(occurrences[0], tuple):  # not an event alarm (no known time)
                assert live[key]["planned"][f"alarm:{alarm_id}"] == occurrences[0][0], (key, alarm_id)
    assert len(live["subalex"]["alarms"][WORK][1]) == 14
    assert live["subalex"]["alarms"][FAJR][0] == "sensor.city_b_fajr_prayer"  # Alex is in City B
    stored = (await _read_store(hass, entry))["people"][_sids(entry)["subalex"]]
    assert stored["occurrence"][WORK] == ALEX_STORE["occurrence"][WORK]
    assert stored["last_fired"] == ALEX_STORE["last_fired"]


@pytest.mark.usefixtures("base_states")
async def test_a_second_setup_changes_nothing(hass: HomeAssistant, freezer) -> None:
    entry = await _upgraded(hass, freezer)
    options, data = dict(entry.options), {sid: dict(s.data) for sid, s in entry.subentries.items()}
    before = _live(entry)
    store = copy.deepcopy(entry.runtime_data.store.data["people"])
    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert (entry.version, entry.minor_version) == (5, 1)
    assert dict(entry.options) == options
    assert {sid: dict(s.data) for sid, s in entry.subentries.items()} == data
    assert _live(entry) == before
    assert entry.runtime_data.store.data["people"] == store


# ----- the Home Assistant wrapper (#47's pattern) -----


async def test_wrapper_applies_the_plan(hass: HomeAssistant) -> None:
    entry = _v4_entry(hass)
    await _write_store(hass, entry)
    sids = _sids(entry)
    assert await migrate.async_migrate_v5(hass, entry)
    await hass.async_block_till_done()
    assert (entry.version, entry.minor_version) == (5, 1)
    expected = migrate.plan_v5(home())
    assert dict(entry.options) == expected["options"]
    stored = await _read_store(hass, entry)
    for key, sid in sids.items():
        assert dict(entry.subentries[sid].data) == expected["people"][key]["data"]
        assert stored["people"][sid] == expected["people"][key]["store"]
    assert stored["appearance"] == {"home": {"accent": "theme", "mode": "dark"}}
    # Run twice: nothing changes.
    data = {sid: dict(entry.subentries[sid].data) for sid in sids.values()}
    assert await migrate.async_migrate_v5(hass, entry)
    await hass.async_block_till_done()
    assert {sid: dict(entry.subentries[sid].data) for sid in sids.values()} == data
    assert (await _read_store(hass, entry))["people"] == stored["people"]


@pytest.mark.parametrize("stop_at", [1, 2])
async def test_wrapper_resumes_after_a_stop_between_two_people(hass: HomeAssistant, stop_at: int) -> None:
    """The store (the trash) is written before the subentries (L8); a stop before the first person
    (the trash moved, the person still version 4) or after it, and a second run, give the same result as one run."""
    reference = _v4_entry(hass)
    await _write_store(hass, reference)
    assert await migrate.async_migrate_v5(hass, reference)
    entry = _v4_entry(hass)
    await _write_store(hass, entry)

    real_update = hass.config_entries.async_update_subentry
    calls = 0

    def stop_on_second(*args: Any, **kwargs: Any) -> bool:
        nonlocal calls
        calls += 1
        if calls == stop_at:
            raise RuntimeError("Home Assistant stopped")
        return real_update(*args, **kwargs)

    hass.config_entries.async_update_subentry = stop_on_second  # type: ignore[method-assign]
    try:
        await migrate.async_migrate_v5(hass, entry)
    except RuntimeError:
        pass
    finally:
        hass.config_entries.async_update_subentry = real_update  # type: ignore[method-assign]
    assert entry.version == 4
    assert sum(migrate.is_v4_person(dict(s.data)) for s in entry.subentries.values()) == 3 - stop_at
    if stop_at == 1:  # the trash moved first, while its person is still version 4
        half = await _read_store(hass, entry)
        assert half["people"][_sids(entry)["subalex"]]["deleted_alarms"][0]["alarm"]["ring_asleep"] is True

    assert await migrate.async_migrate_v5(hass, entry)
    await hass.async_block_till_done()
    assert (entry.version, entry.minor_version) == (5, 1)
    ref_sids, sids = _sids(reference), _sids(entry)
    ref_store, store = await _read_store(hass, reference), await _read_store(hass, entry)
    for key in ("subalex", "subsam"):
        assert dict(entry.subentries[sids[key]].data) == dict(reference.subentries[ref_sids[key]].data)
        assert store["people"][sids[key]] == ref_store["people"][ref_sids[key]]


async def test_async_migrate_entry_runs_4_to_5_and_3_to_5(hass: HomeAssistant) -> None:
    from custom_components.wakeup import async_migrate_entry

    from .conftest import make_v3_entry

    entry = _v4_entry(hass)
    await _write_store(hass, entry)
    assert await async_migrate_entry(hass, entry)
    assert (entry.version, entry.minor_version) == (5, 1)
    assert not any(migrate.is_v4_person(dict(s.data)) for s in entry.subentries.values())
    old = await make_v3_entry(hass, store={"alarms": {}})
    assert await async_migrate_entry(hass, old)
    assert (old.version, old.minor_version) == (5, 1)
    data = dict(next(iter(old.subentries.values())).data)
    assert data["asleep"]["conditions"] == [{"condition": "state", "entity_id": FOCUS, "state": "on"}]
    assert data["default_conditions"] == [] and "default_set" not in data


async def test_a_newer_entry_is_refused(hass: HomeAssistant) -> None:
    from custom_components.wakeup import async_migrate_entry

    entry = _v4_entry(hass)
    hass.config_entries.async_update_entry(entry, version=6)
    assert not await async_migrate_entry(hass, entry)

