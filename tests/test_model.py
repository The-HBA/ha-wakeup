"""Tests of the pure v0.3 data shapes (ARCHITECTURE.md "Data shapes", "Defaults", "Places")."""

import copy

import pytest

from custom_components.wakeup import model
from custom_components.wakeup.model import ModelError

FAJR_A = {
    "id": "a1b2c3d4",
    "label": "Fajr",
    "place": "City A",
    "kind": "entity_time",
    "entity": "sensor.city_a_fajr_prayer",
    "attribute": None,
}
FAJR_B = {**FAJR_A, "id": "b1b2c3d4", "place": "City B", "entity": "sensor.city_b_fajr_prayer"}
DHUHR_A = {**FAJR_A, "id": "c1b2c3d4", "label": "Dhuhr", "entity": "sensor.city_a_dhuhr_prayer"}
SUNRISE = {
    "id": "d1b2c3d4",
    "label": "Sunrise",
    "place": None,
    "kind": "entity_time",
    "entity": "sun.sun",
    "attribute": "next_rising",
}
DOOR = {
    "id": "e1b2c3d4",
    "label": "Bedroom door opened",
    "place": None,
    "kind": "event",
    "trigger": {"platform": "state", "entity_id": "binary_sensor.bedroom_door", "to": "on"},
}
TRIGGERS = [FAJR_A, FAJR_B, DHUHR_A, SUNRISE, DOOR]

LAMP = {
    "id": "f1f2f3f4",
    "name": "Bedside lamp",
    "kind": "light",
    "entities": ["light.bedside_alex"],
    "areas": [],
    "offset": -15,
    "when": "asleep",
    "conditions": None,
    "fade": {"minutes": 15, "start_pct": 1, "end_pct": 100, "start_kelvin": 2200, "end_kelvin": 5000},
}
COFFEE = {
    "id": "a9a9a9a9",
    "name": "Coffee maker",
    "kind": "press",
    "entities": ["button.coffee_maker"],
    "areas": [],
    "offset": 10,
    "when": None,
    "conditions": None,
}


def alarm(**changes):
    base = model.new_alarm("Work", {"kind": "clock", "time": "06:00"}, alarm_id="0a0b0c0d")
    base.update(changes)
    return base


# ----- triggers -----


def test_trigger_names_and_places():
    assert model.trigger_name(FAJR_A) == "Fajr - City A"
    assert model.trigger_name(SUNRISE) == "Sunrise"
    assert model.places(TRIGGERS) == ["City A", "City B"]


def test_valid_triggers_pass_and_are_copies():
    checked = model.validate_triggers(TRIGGERS)
    assert checked == TRIGGERS
    checked[0]["label"] = "changed"
    assert FAJR_A["label"] == "Fajr"


@pytest.mark.parametrize(
    "bad",
    [
        {**FAJR_A, "kind": "template"},
        {**FAJR_A, "entity": "not an entity"},
        {**FAJR_A, "label": " "},
        {**FAJR_A, "attribute": 5},
        {**DOOR, "trigger": {"platform": "template", "value_template": "{{ true }}"}},
        {**DOOR, "trigger": {"platform": "state"}},
        {**DOOR, "trigger": "binary_sensor.bedroom_door"},
        {k: v for k, v in FAJR_A.items() if k != "id"},
    ],
)
def test_bad_triggers_are_refused(bad):
    with pytest.raises(ModelError):
        model.validate_trigger(bad)


def test_event_trigger_accepts_the_new_trigger_key():
    door = {**DOOR, "trigger": {"trigger": "numeric_state", "entity_id": "sensor.outdoor_lux", "above": 2000}}
    assert model.validate_trigger(door)["trigger"]["above"] == 2000


def test_duplicate_trigger_ids_and_names_are_refused():
    with pytest.raises(ModelError, match="a1b2c3d4"):
        model.validate_triggers([FAJR_A, {**FAJR_B, "id": FAJR_A["id"]}])
    with pytest.raises(ModelError, match="Fajr - City A"):
        model.validate_triggers([FAJR_A, {**FAJR_A, "id": "99999999"}])


# ----- the place rule -----


def test_place_rule_repoints_to_the_same_label_in_the_persons_place():
    assert model.resolve_trigger(TRIGGERS, FAJR_A["id"], "City B") == FAJR_B
    assert model.resolve_trigger(TRIGGERS, FAJR_A["id"], "City A") == FAJR_A
    assert model.resolve_trigger(TRIGGERS, FAJR_A["id"], None) == FAJR_A


def test_place_rule_keeps_the_chosen_trigger_without_a_match():
    # City B has no Dhuhr trigger: City A's is kept.
    assert model.resolve_trigger(TRIGGERS, DHUHR_A["id"], "City B") == DHUHR_A
    # A trigger without a place is never re-pointed.
    assert model.resolve_trigger(TRIGGERS, SUNRISE["id"], "City B") == SUNRISE
    assert model.resolve_trigger(TRIGGERS, "nope0000", "City B") is None


# ----- conditions -----


def test_condition_sets():
    good = {
        "condition": "and",
        "conditions": [
            {"condition": "state", "entity_id": "binary_sensor.bed_alex", "state": "on"},
            {"condition": "not", "conditions": [{"condition": "state", "entity_id": "climate.bedroom", "state": "off"}]},
            {"condition": "time", "after": "21:00", "before": "12:00"},
        ],
    }
    assert model.validate_condition_set(good) == good
    assert model.validate_condition_set({"condition": "or", "conditions": []}) == {
        "condition": "or",
        "conditions": [],
    }
    for bad in (
        {"condition": "xor", "conditions": []},
        {"condition": "and", "conditions": "binary_sensor.bed_alex"},
        {"condition": "and", "conditions": [{"entity_id": "binary_sensor.bed_alex"}]},
        ["binary_sensor.bed_alex"],
    ):
        with pytest.raises(ModelError):
            model.validate_condition_set(bad)


# ----- actions -----


def test_valid_actions_and_the_when_default():
    assert model.validate_action(LAMP) == LAMP
    assert model.validate_action(COFFEE)["when"] is None
    assert model.action_when(COFFEE, 10) == "always"
    assert model.action_when(COFFEE, -5) == "asleep"
    assert model.action_when(COFFEE, 0) == "asleep"
    assert model.action_when(LAMP, 30) == "asleep"  # stated, not the default


@pytest.mark.parametrize(
    "bad",
    [
        {**LAMP, "kind": "teleport"},
        {**LAMP, "entities": [], "areas": []},
        {**LAMP, "offset": 721},
        {**LAMP, "offset": 1.5},
        {**LAMP, "when": "sometimes"},
        {**LAMP, "brightness_pct": 120},
        {**LAMP, "fade": {"minutes": -1}},
        {**COFFEE, "entities": ["switch.coffee"]},
        {**COFFEE, "kind": "climate", "entities": ["climate.bedroom"]},  # no hvac_mode
        {**COFFEE, "kind": "cover", "entities": ["cover.bedroom"], "position": 101},
        {**COFFEE, "kind": "script", "entities": ["light.bedside"]},
    ],
)
def test_bad_actions_are_refused(bad):
    with pytest.raises(ModelError):
        model.validate_action(bad)


def test_action_kind_defaults():
    cover = model.validate_action({**COFFEE, "kind": "cover", "entities": ["cover.bedroom"]})
    assert (cover["position"], cover["ramp_minutes"]) == (100, 0)
    climate = model.validate_action(
        {**COFFEE, "kind": "climate", "entities": ["climate.bedroom"], "hvac_mode": "off"}
    )
    assert climate["hvac_mode"] == "off" and climate["temperature"] is None
    light = model.validate_action({**LAMP, "fade": {}})
    assert light["fade"] == {"minutes": None, **model.FADE_DEFAULTS}
    assert model.validate_action({**LAMP, "offset": -20, "fade": {}})["fade"]["minutes"] is None
    assert model.fade_minutes({"minutes": None}, -20) == 20
    assert model.fade_minutes({"minutes": None}, 5) == 15
    assert model.fade_minutes({"minutes": 0}, -20) == 0


def test_duplicate_action_ids_are_refused():
    with pytest.raises(ModelError):
        model.validate_actions([LAMP, {**COFFEE, "id": LAMP["id"]}])


# ----- alarms -----


def test_a_new_alarm_uses_every_default():
    new = model.new_alarm("Night", {"kind": "trigger", "trigger": SUNRISE["id"], "offset": 10})
    assert len(new["id"]) == 8 and int(new["id"], 16) >= 0
    assert new == {
        "id": new["id"],
        "name": "Night",
        "when": {"kind": "trigger", "trigger": SUNRISE["id"], "offset": 10},
        "repeat": "every_day",
        "days": [],
        "window": None,
        "conditions": None,
        "devices": None,
        "ring_minutes": None,
        "snooze": None,
        "actions": [],
    }
    assert model.validate_alarm(new, TRIGGERS, [LAMP]) == new


def test_alarm_fields_are_checked():
    good = alarm(
        devices=[{"device": "dev1", "sound": "Rooster.mp3", "volume": 0.6}],
        ring_minutes=45,
        snooze={"enabled": True, "minutes": 7, "count": 6},
        actions=[{"action": LAMP["id"], "offset": 0}, {"action": COFFEE["id"], "offset": None}],
        repeat="custom",
        days=[6, 0, 1, 2, 3],
    )
    checked = model.validate_alarm(good, TRIGGERS, [LAMP, COFFEE])
    assert checked["days"] == [0, 1, 2, 3, 6]
    assert model.validate_alarm(alarm(ring_minutes="indefinite"))["ring_minutes"] == "indefinite"
    assert model.validate_alarm(alarm(when={"kind": "clock", "time": "06:00:00"}))["when"]["time"] == "06:00"
    assert model.validate_alarm(alarm(name=""))["name"] == ""  # a clock alarm is named by its time
    for bad in (
        alarm(ring_minutes=7),
        alarm(ring_minutes=65),
        alarm(snooze={"enabled": True, "minutes": 0, "count": 3}),
        alarm(snooze={"enabled": True, "minutes": 5, "count": 11}),
        alarm(snooze={"enabled": "yes", "minutes": 5, "count": 3}),
        alarm(repeat="fortnightly"),
        alarm(days=[7]),
        alarm(when={"kind": "clock", "time": "25:00"}),
        alarm(when={"kind": "sunrise"}),
        alarm(devices=[{"device": "dev1"}, {"device": "dev1"}]),
        alarm(devices=[{"device": "dev1", "volume": 1.5}]),
        alarm(actions=[{"action": LAMP["id"]}, {"action": LAMP["id"]}]),
        alarm(actions=[{"action": LAMP["id"], "offset": -721}]),
        alarm(window={"after": "05:00", "before": "10:00"}),  # a clock alarm has no window
        alarm(name="", when={"kind": "trigger", "trigger": SUNRISE["id"], "offset": 0}),
        {k: v for k, v in alarm().items() if k != "name"},
    ):
        with pytest.raises(ModelError):
            model.validate_alarm(bad, TRIGGERS, [LAMP, COFFEE])


def test_alarm_against_triggers_and_actions():
    on_door = alarm(when={"kind": "trigger", "trigger": DOOR["id"], "offset": 5}, window={"after": "05:00", "before": "10:00"})
    assert model.validate_alarm(on_door, TRIGGERS)["window"] == {"after": "05:00", "before": "10:00"}
    with pytest.raises(ModelError, match="before"):
        model.validate_alarm({**on_door, "when": {**on_door["when"], "offset": -5}}, TRIGGERS)
    with pytest.raises(ModelError):  # a window belongs to an event trigger only
        model.validate_alarm(
            alarm(when={"kind": "trigger", "trigger": FAJR_A["id"], "offset": -15}, window={"after": "05:00", "before": "10:00"}),
            TRIGGERS,
        )
    with pytest.raises(ModelError, match="trigger"):
        model.validate_alarm(alarm(when={"kind": "trigger", "trigger": "nope0000", "offset": 0}), TRIGGERS)
    with pytest.raises(ModelError, match="action"):
        model.validate_alarm(alarm(actions=[{"action": "nope0000", "offset": None}]), TRIGGERS, [LAMP])
    # Without the lists only the shape is checked.
    assert model.validate_alarm(alarm(actions=[{"action": "nope0000", "offset": None}]))


def test_validation_does_not_change_its_input():
    original = alarm(days=[3, 1], repeat="custom")
    kept = copy.deepcopy(original)
    model.validate_alarm(original)
    assert original == kept


# ----- effective -----

PERSON = {
    "ring_duration": "30",
    "snooze_on": True,
    "snooze_minutes": 5,
    "snooze_limit": 3,
    "conditions": {"condition": "or", "conditions": [{"condition": "state", "entity_id": "binary_sensor.alex_focus", "state": "on"}]},
    "devices": ["dev1", "dev2"],
    "actions": [LAMP, COFFEE],
}


def test_effective_fills_the_persons_defaults():
    eff = model.effective(alarm(actions=[{"action": LAMP["id"], "offset": None}]), PERSON)
    assert eff["ring_minutes"] == 30
    assert eff["snooze"] == {"enabled": True, "minutes": 5, "count": 3}
    assert eff["conditions"] == PERSON["conditions"]
    assert eff["devices"] == [
        {"device": "dev1", "sound": None, "volume": None},
        {"device": "dev2", "sound": None, "volume": None},
    ]
    assert eff["actions"] == [{"action": LAMP["id"], "offset": -15, "when": "asleep"}]
    assert eff["defaults"] == ["ring_minutes", "snooze", "conditions", "devices"]


def test_effective_keeps_the_alarms_own_values():
    own = alarm(
        ring_minutes="indefinite",
        snooze={"enabled": False, "minutes": 7, "count": 6},
        conditions={"condition": "and", "conditions": []},
        devices=[{"device": "dev2", "sound": "Rooster.mp3", "volume": None}],
        actions=[{"action": COFFEE["id"], "offset": -5}, {"action": "gone0000", "offset": None}],
    )
    eff = model.effective(own, {**PERSON, "ring_duration": "indefinite"})
    assert eff["ring_minutes"] == "indefinite"
    assert eff["snooze"] == {"enabled": False, "minutes": 7, "count": 6}
    assert eff["conditions"] == {"condition": "and", "conditions": []}
    assert eff["devices"] == [{"device": "dev2", "sound": "Rooster.mp3", "volume": None}]
    # The coffee maker moved before the alarm: its default "when" follows (asleep); a removed action is left out.
    assert eff["actions"] == [{"action": COFFEE["id"], "offset": -5, "when": "asleep"}]
    assert eff["defaults"] == []


def test_effective_person_values_out_of_range_fall_back():
    eff = model.effective(alarm(), {**PERSON, "ring_duration": "abc", "snooze_on": False, "conditions": None, "devices": []})
    assert eff["ring_minutes"] == 30
    assert eff["snooze"]["enabled"] is False
    assert eff["conditions"] == {"condition": "and", "conditions": []}
    assert eff["devices"] == []


def test_person_store_defaults():
    assert model.PERSON_DEFAULTS["snooze_on"] is True
    assert model.PERSON_DEFAULTS["alarms_on"] is True
    assert model.PERSON_DEFAULTS["ring_duration"] == "30"
    assert (model.PERSON_DEFAULTS["snooze_minutes"], model.PERSON_DEFAULTS["snooze_limit"]) == (5, 3)
    assert model.ALARM_STORE_DEFAULTS == {
        "enabled": False,
        "time": "07:00:00",
        "repeat": "every_day",
        "sound": "random",
        "trigger": None,
        "offset": 0,
    }


# ===== v0.4 (ARCHITECTURE.md "Data shapes"; P4.S2) =====

CITY_A, CITY_B = "c0c0c0a1", "c0c0c0b2"
PLACES = [{"id": CITY_A, "name": "City A"}, {"id": CITY_B, "name": "City B"}]
FAJR_A4 = {**FAJR_A, "place": CITY_A}
FAJR_B4 = {**FAJR_B, "place": CITY_B}
DHUHR_A4 = {**DHUHR_A, "place": CITY_A}
TRIGGERS4 = [FAJR_A4, FAJR_B4, DHUHR_A4, SUNRISE, DOOR]
LAMP4 = {k: v for k, v in LAMP.items() if k not in ("offset", "when", "conditions")}
COFFEE4 = {k: v for k, v in COFFEE.items() if k not in ("offset", "when", "conditions")}
BED_ON = {"condition": "state", "entity_id": "binary_sensor.bed_alex", "state": "on"}
AT_HOME = {"condition": "zone", "entity_id": "person.alex", "zone": "zone.home"}
ASLEEP = {"id": "asleep", "name": "Asleep", "condition": "and", "conditions": [BED_ON]}
HOME = {"id": "h0m0h0m0", "name": "At home", "condition": "and", "conditions": [AT_HOME]}


def entry(action, offset=0, when=None, conditions=None):
    return {"action": action, "offset": offset, "when": when, "conditions": conditions}


# ----- places -----


def test_places_are_checked():
    assert model.validate_places(PLACES) == PLACES
    assert model.validate_places([{"id": CITY_A, "name": "  City A "}]) == [{"id": CITY_A, "name": "City A"}]
    assert model.validate_places([]) == []
    for bad in (
        None,
        [{"id": CITY_A}],
        [{"id": "Bad Id", "name": "City A"}],
        [{"id": CITY_A, "name": " "}],
        [{"id": CITY_A, "name": "x" * 41}],
        [{"id": CITY_A, "name": "City A"}, {"id": CITY_A, "name": "City C"}],
        [{"id": CITY_A, "name": "City A"}, {"id": CITY_B, "name": "city a"}],  # names unique ignoring case
        [{"id": f"p{i:07d}", "name": f"City {i}"} for i in range(model.PLACES_MAX + 1)],
    ):
        with pytest.raises(ModelError):
            model.validate_places(bad)
    assert len(model.validate_places([{"id": f"p{i:07d}", "name": f"City {i}"} for i in range(model.PLACES_MAX)])) == 20


def test_triggers_hold_place_ids():
    assert model.validate_triggers_v4(TRIGGERS4, PLACES) == TRIGGERS4
    assert model.trigger_name_v4(FAJR_B4, PLACES) == "Fajr - City B"
    assert model.trigger_name_v4(SUNRISE, PLACES) == "Sunrise"
    with pytest.raises(ModelError, match="place"):
        model.validate_trigger_v4({**FAJR_A, "place": "c0c0c0c3"}, PLACES)  # no such place
    with pytest.raises(ModelError, match="place"):
        model.validate_trigger_v4({**FAJR_A, "place": "City A"}, PLACES)  # a name, not an id
    with pytest.raises(ModelError, match="names"):
        model.validate_triggers_v4([FAJR_A4, {**FAJR_A4, "id": "f0f0f0f0", "label": " fajr"}], PLACES)
    # The same label in another place is a counterpart, not a duplicate.
    assert len(model.validate_triggers_v4([FAJR_A4, FAJR_B4], PLACES)) == 2


def test_place_rule_follows_the_persons_place():
    assert model.resolve_trigger_v4(TRIGGERS4, FAJR_A4["id"], CITY_B, PLACES) == (FAJR_B4, None)
    assert model.resolve_trigger_v4(TRIGGERS4, FAJR_A4["id"], CITY_A, PLACES) == (FAJR_A4, None)
    assert model.resolve_trigger_v4(TRIGGERS4, FAJR_A4["id"], None, PLACES) == (FAJR_A4, None)
    # A trigger without a place is never re-pointed or held.
    assert model.resolve_trigger_v4(TRIGGERS4, SUNRISE["id"], CITY_B, PLACES) == (SUNRISE, None)
    assert model.resolve_trigger_v4(TRIGGERS4, "nope0000", CITY_B, PLACES) == (None, None)
    # Labels match trimmed and ignoring case; the kind must match too.
    loose = {**FAJR_B4, "label": " FAJR "}
    assert model.resolve_trigger_v4([FAJR_A4, loose], FAJR_A4["id"], CITY_B, PLACES) == (loose, None)
    other_kind = {**DOOR, "id": "e0e0e0e0", "label": "Fajr", "place": CITY_B}
    assert model.resolve_trigger_v4([FAJR_A4, other_kind], FAJR_A4["id"], CITY_B, PLACES)[0] is None


def test_worked_example_4_held_in_city_b_planned_again_in_city_a():
    """The owner's example (#54): City B has no Fajr trigger, so the Fajr alarm is held there."""
    triggers = [FAJR_A4, DHUHR_A4, {**DHUHR_A4, "id": "c2b2c3d4", "place": CITY_B, "entity": "sensor.city_b_dhuhr_prayer"}]
    assert model.resolve_trigger_v4(triggers, FAJR_A4["id"], CITY_B, PLACES) == (None, "No Fajr trigger in City B")
    assert model.resolve_trigger_v4(triggers, FAJR_A4["id"], CITY_A, PLACES) == (FAJR_A4, None)
    # Adding City B's Fajr releases it.
    assert model.resolve_trigger_v4([*triggers, FAJR_B4], FAJR_A4["id"], CITY_B, PLACES) == (FAJR_B4, None)
    # Renaming City B keeps the id: the alarm is still held, the reason names the new name.
    renamed = [PLACES[0], {"id": CITY_B, "name": "City C"}]
    assert model.resolve_trigger_v4(triggers, FAJR_A4["id"], CITY_B, renamed) == (None, "No Fajr trigger in City C")
    # A person's place that no longer exists counts as no place.
    assert model.resolve_trigger_v4(triggers, FAJR_A4["id"], CITY_B, [PLACES[0]]) == (FAJR_A4, None)


# ----- condition sets -----


def test_condition_sets_and_the_default_set():
    sets, default = model.validate_condition_sets([ASLEEP, HOME], "asleep")
    assert (sets, default) == ([ASLEEP, HOME], "asleep")
    assert sets[0] is not ASLEEP and sets[0]["conditions"] is not ASLEEP["conditions"]
    for bad_sets, bad_default in (
        ([], "asleep"),  # the default set must exist
        ([ASLEEP], "h0m0h0m0"),
        ([ASLEEP, {**HOME, "id": "asleep"}], "asleep"),
        ([ASLEEP, {**HOME, "name": " asleep"}], "asleep"),  # names unique ignoring case
        ([{**ASLEEP, "name": ""}], "asleep"),
        ([{**ASLEEP, "condition": "xor"}], "asleep"),
        ([{k: v for k, v in ASLEEP.items() if k != "conditions"}], "asleep"),
        ([ASLEEP, *({**HOME, "id": f"s{i:07d}", "name": f"Set {i}"} for i in range(model.CONDITION_SETS_MAX))], "asleep"),
        ("asleep", "asleep"),
    ):
        with pytest.raises(ModelError):
            model.validate_condition_sets(bad_sets, bad_default)


def test_the_three_conditions_forms():
    assert model.validate_conditions(None, "alarm x") is None
    assert model.validate_conditions({"set": "h0m0h0m0"}, "alarm x", [ASLEEP, HOME]) == {"set": "h0m0h0m0"}
    inline = {"condition": "or", "conditions": [BED_ON]}
    assert model.validate_conditions(inline, "alarm x") == inline
    with pytest.raises(ModelError, match="no condition set"):
        model.validate_conditions({"set": "gone0000"}, "alarm x", [ASLEEP])
    for bad in ({"set": "h0m0h0m0", "condition": "and"}, {"set": 3}, {"condition": "and"}, "asleep"):
        with pytest.raises(ModelError):
            model.validate_conditions(bad, "alarm x")


PERSON4 = {
    "ring_duration": "30",
    "snooze_on": True,
    "snooze_minutes": 5,
    "snooze_limit": 3,
    "condition_sets": [ASLEEP, HOME],
    "default_set": "asleep",
    "devices": ["dev1"],
    "actions": [LAMP4, COFFEE4],
}


def test_resolve_conditions_for_alarms_and_entries():
    plain = {"condition": "and", "conditions": [BED_ON]}
    home = {"condition": "and", "conditions": [AT_HOME]}
    # An alarm: null is the person's default set; an entry: null is none.
    assert model.resolve_conditions(alarm(), PERSON4) == plain
    assert model.resolve_conditions(entry(LAMP4["id"]), PERSON4) is None
    # A library set by reference is live.
    assert model.resolve_conditions(alarm(conditions={"set": "h0m0h0m0"}), PERSON4) == home
    assert model.resolve_conditions(entry(LAMP4["id"], conditions={"set": "h0m0h0m0"}), PERSON4) == home
    changed = {**PERSON4, "condition_sets": [ASLEEP, {**HOME, "condition": "or"}]}
    assert model.resolve_conditions(alarm(conditions={"set": "h0m0h0m0"}), changed)["condition"] == "or"
    # Its own copy.
    own = {"condition": "or", "conditions": [AT_HOME, BED_ON]}
    assert model.resolve_conditions(alarm(conditions=own), PERSON4) == own
    # A set that is gone (never stored, but safe): an alarm falls back to the default set (it rings), an entry to none.
    assert model.resolve_conditions(alarm(conditions={"set": "gone0000"}), PERSON4) == plain
    assert model.resolve_conditions(entry(LAMP4["id"], conditions={"set": "gone0000"}), PERSON4) is None
    # No sets at all: the empty set, which means asleep.
    assert model.resolve_conditions(alarm(), {"condition_sets": [], "default_set": None}) == {"condition": "and", "conditions": []}
    # Results are copies.
    assert model.resolve_conditions(alarm(), PERSON4)["conditions"] is not ASLEEP["conditions"]


# ----- actions and alarm action entries -----


def test_v4_actions_say_only_what():
    assert model.validate_actions_v4([LAMP4, COFFEE4]) == [LAMP4, COFFEE4]
    for field in ("offset", "when", "conditions"):
        with pytest.raises(ModelError, match="alarm"):
            model.validate_action_v4({**LAMP4, field: LAMP[field]})
    with pytest.raises(ModelError):
        model.validate_actions_v4([LAMP4, LAMP4])
    # The kind fields are checked as in v0.3.
    with pytest.raises(ModelError):
        model.validate_action_v4({**LAMP4, "entities": ["switch.fan"]})
    assert model.validate_action_v4({"id": "c1c1c1c1", "name": "Shades", "kind": "cover", "entities": ["cover.bedroom"]})["position"] == 100


def test_alarm_action_entries():
    checked = model.validate_alarm_v4(
        alarm(actions=[{"action": LAMP4["id"]}, entry(COFFEE4["id"], 10, "always", {"set": "h0m0h0m0"})]),
        TRIGGERS4,
        [LAMP4, COFFEE4],
        [ASLEEP, HOME],
    )
    assert checked["actions"] == [entry(LAMP4["id"]), entry(COFFEE4["id"], 10, "always", {"set": "h0m0h0m0"})]
    inline = {"condition": "and", "conditions": [AT_HOME]}
    assert model.validate_alarm_v4(alarm(actions=[entry(LAMP4["id"], -20, None, inline)]))["actions"][0]["conditions"] == inline
    for bad in (
        [entry(LAMP4["id"], None)],  # a v0.3 entry: the offset must be filled in
        [entry(LAMP4["id"], 721)],
        [entry(LAMP4["id"], 0, "sometimes")],
        [entry(LAMP4["id"], 0, None, {"set": "gone0000"})],
        [entry("gone0000")],
        [entry(LAMP4["id"]), entry(LAMP4["id"], 5)],
        ["f1f2f3f4"],
    ):
        with pytest.raises(ModelError):
            model.validate_alarm_v4(alarm(actions=bad), TRIGGERS4, [LAMP4, COFFEE4], [ASLEEP, HOME])


def test_v4_alarm_conditions_forms_and_triggers():
    for form in (None, {"set": "asleep"}, {"condition": "or", "conditions": [BED_ON]}):
        assert model.validate_alarm_v4(alarm(conditions=form), sets=[ASLEEP])["conditions"] == form
    with pytest.raises(ModelError):
        model.validate_alarm_v4(alarm(conditions={"set": "gone0000"}), sets=[ASLEEP])
    on_fajr = alarm(name="Fajr", when={"kind": "trigger", "trigger": FAJR_A4["id"], "offset": -15})
    assert model.validate_alarm_v4(on_fajr, TRIGGERS4)["when"]["offset"] == -15
    # The rest is checked as in v0.3.
    with pytest.raises(ModelError):
        model.validate_alarm_v4({**on_fajr, "when": {"kind": "trigger", "trigger": DOOR["id"], "offset": -5}}, TRIGGERS4)
    with pytest.raises(ModelError):
        model.validate_alarm_v4(alarm(ring_minutes=7))
    source = alarm(actions=[entry(LAMP4["id"], conditions={"condition": "and", "conditions": [BED_ON]})])
    before = copy.deepcopy(source)
    model.validate_alarm_v4(source)
    assert source == before


def test_effective_actions_per_entry():
    own = alarm(
        actions=[
            entry(LAMP4["id"], -20),
            entry(COFFEE4["id"], 10),
            entry(COFFEE4["id"] + "x", 5) | {"action": "gone0000"},
        ]
    )
    assert model.effective_actions(own, PERSON4) == [
        {"action": LAMP4["id"], "offset": -20, "when": "asleep", "conditions": None},
        {"action": COFFEE4["id"], "offset": 10, "when": "always", "conditions": None},
    ]
    # The entry's own when wins; its conditions are resolved.
    own = alarm(actions=[entry(COFFEE4["id"], 10, "asleep", {"set": "h0m0h0m0"}), entry(LAMP4["id"], 0, "always")])
    assert model.effective_actions(own, PERSON4) == [
        {"action": COFFEE4["id"], "offset": 10, "when": "asleep", "conditions": {"condition": "and", "conditions": [AT_HOME]}},
        {"action": LAMP4["id"], "offset": 0, "when": "always", "conditions": None},
    ]
    # The fade's minutes come from the entry's offset (as v0.3, now per entry).
    assert model.fade_minutes({"minutes": None}, model.effective_actions(alarm(actions=[entry(LAMP4["id"], -25)]), PERSON4)[0]["offset"]) == 25


def test_effective_v4_fills_the_persons_defaults():
    eff = model.effective_v4(alarm(actions=[entry(LAMP4["id"], -15)]), PERSON4)
    assert eff["ring_minutes"] == 30
    assert eff["snooze"] == {"enabled": True, "minutes": 5, "count": 3}
    assert eff["conditions"] == {"condition": "and", "conditions": [BED_ON]}
    assert eff["devices"] == [{"device": "dev1", "sound": None, "volume": None}]
    assert eff["actions"] == [{"action": LAMP4["id"], "offset": -15, "when": "asleep", "conditions": None}]
    assert eff["defaults"] == ["ring_minutes", "snooze", "conditions", "devices"]
    eff = model.effective_v4(alarm(conditions={"set": "h0m0h0m0"}), PERSON4)
    assert eff["conditions"] == {"condition": "and", "conditions": [AT_HOME]}
    assert "conditions" not in eff["defaults"]
