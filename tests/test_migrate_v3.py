"""The version 2 to 3 migration (ARCHITECTURE.md "Migration"): never lose an alarm (RULES.md 8)."""

from __future__ import annotations

import copy
from datetime import UTC, datetime, time, timedelta
from typing import Any

from homeassistant.config_entries import ConfigSubentryData
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_fire_time_changed,
    async_mock_service,
)

from custom_components.wakeup import engine, migrate, model
from custom_components.wakeup.const import DOMAIN, SUBENTRY_PERSON
from custom_components.wakeup.store import SettingsStore

from . import v03_reference as v03
from .conftest import add_city

FOCUS = "binary_sensor.alex_focus"
BED = "binary_sensor.alex_bed"
LIGHTS, SCRIPT = "9a9a9a9a", "8b8b8b8b"
WORK, WEEKEND, NAP, OLD, SAM_ALARM = "a1a1a1a1", "a2a2a2a2", "a3a3a3a3", "d1d1d1d1", "c1c1c1c1"
INACTIVE = ["off", "unavailable", "unknown", "idle", "standby", "closed", "not_home"]

CITY_A = {
    "entry_id": "cityaentry01",
    "title": "City A",
    "fajr": "sensor.city_a_fajr_prayer",
    "dhuhr": "sensor.city_a_dhuhr_prayer",
}

OPTIONS = {
    "sounds": ["Rooster.mp3", "Birds.mp3"],
    "typed": ["default"],
    "prayer_entry": None,
    "home_zone": "zone.home",
    "panel": True,
    "tts_engine": None,
}

ALEX_DATA = {
    "person": "person.alex",
    "asleep_sensors": [FOCUS, BED],
    "asleep_mode": "all",
    "ring_devices": [{"id": "dev1", "entity": "person.alex", "way": "phone"}],
    "ringing_flag": None,
    "snooze_timer": None,
    "wake_groups": [
        {
            "id": LIGHTS,
            "name": "Bedroom",
            "way": "lights",
            "lights": ["light.bedside_alex"],
            "light_areas": ["bedroom"],
            "turn_off": ["fan.bedroom"],
            "only_when": ["media_player.bedroom_tv"],
            "brightness_pct": 80,
            "fade": True,
            "fade_start_pct": 5,
            "fade_end_pct": 90,
            "fade_minutes": 20,
        },
        {
            "id": SCRIPT,
            "name": "Desk PC",
            "way": "script",
            "script": "script.wake_desk",
            "lights": [],
            "light_areas": [],
            "turn_off": [],
            "only_when": [],
            "fade": False,
        },
    ],
    "alarms": [
        {"id": WORK, "name": "Work", "days": []},
        {"id": WEEKEND, "name": "Weekend", "days": []},
        {"id": NAP, "name": "", "days": [6, 0]},
    ],
}

ALEX_STORE = {
    "city": "goneentry999",  # stale: that city was removed; v0.2 rang with the only city left
    "offset_fajr": 20,
    "offset_dhuhr": 10,
    "offset_jummah": 45,
    "lights_lead": 10,
    "prayer_fajr": True,
    "prayer_dhuhr": False,  # one prayer switch off
    "prayer_jummah": True,
    "ring_duration": "45",
    "snooze_minutes": 7,
    "snooze_limit": 6,
    "ring_when_unknown": False,
    "clock_alarms_on": False,  # a master switch off
    "prayer_alarms_on": True,
    "use_sensor": {FOCUS: True, BED: False},  # one asleep sensor unused
    "ring_on": {"person.alex": True},
    "ring_sound": {"person.alex": "Birds.mp3"},
    "wake_on": {LIGHTS: True, SCRIPT: False},
    "sound_on": {"Rooster.mp3": True},
    "volume": {},
    "alarms": {
        WORK: {"enabled": True, "time": "06:00:00", "repeat": "sun_thu", "sound": "random"},
        WEEKEND: {"enabled": False, "time": "08:30:00", "repeat": "once", "sound": "Rooster.mp3"},
        NAP: {"enabled": True, "time": "14:15:00", "repeat": "custom", "sound": "random"},
    },
    "deleted_alarms": [
        {
            "alarm": {"id": OLD, "name": "Old", "days": []},
            "values": {"enabled": True, "time": "05:00:00", "repeat": "every_day", "sound": "random"},
        }
    ],
    "planned": {
        "alarm:a1a1a1a1": "2026-11-29T06:00:00+03:00",
        "prayer:fajr": "2026-11-27T04:15:00+03:00",
        "prayer:dhuhr": "2026-11-27T11:10:00+03:00",  # a Friday: Jummah
    },
    "last_fired": {
        "alarm:a1a1a1a1": "2026-11-26T06:00:00+03:00",
        "prayer:fajr": "2026-11-26T04:20:00+03:00",
        "prayer:dhuhr": "2026-11-26T11:45:00+03:00",  # a Thursday: Dhuhr
    },
    "lights_done": {"prayer:fajr": "2026-11-26T04:20:00+03:00"},
    "fade": {
        LIGHTS: {
            "start": "2026-11-26T04:10:00+03:00",
            "end": "2026-11-26T04:30:00+03:00",
            "fire": "2026-11-26T04:20:00+03:00",
            "lights": ["light.bedside_alex"],
            "left": [],
        }
    },
    "ring": {
        "ring_id": "r1",
        "name": "Fajr",
        "kind": "prayer",
        "prayer": "fajr",
        "started": "2026-11-26T04:20:00+03:00",
        "deadline": "2026-11-26T05:05:00+03:00",
        "snooze_limit": 6,
        "snooze_minutes": 7,
        "snoozes": 1,
        "snoozed_until": None,
        "alarm_sound": None,
        "targets_ok": 1,
        "only_device": None,
        "volumes": {},
    },
}

SAM_DATA = {
    "person": "person.sam",
    "asleep_sensors": [],
    "asleep_mode": "any",
    "ring_devices": [{"id": "dev9", "entity": "person.sam", "way": "phone"}],
    "ringing_flag": None,
    "snooze_timer": None,
    "wake_groups": [],
    "alarms": [{"id": SAM_ALARM, "name": "School", "days": []}],
}
SAM_STORE: dict[str, Any] = {"alarms": {SAM_ALARM: {"enabled": True, "time": "06:45:00"}}}


def home(**changes: Any) -> dict[str, Any]:
    snapshot = {
        "options": copy.deepcopy(OPTIONS),
        "people": {
            "subalex": {"data": copy.deepcopy(ALEX_DATA), "store": copy.deepcopy(ALEX_STORE)},
            "subsam": {"data": copy.deepcopy(SAM_DATA), "store": copy.deepcopy(SAM_STORE)},
        },
        "prayer_entries": [copy.deepcopy(CITY_A)],
    }
    snapshot.update(changes)
    return snapshot


def trigger(plan: dict[str, Any], label: str, place: str = "City A") -> dict[str, Any]:
    found = [t for t in plan["options"]["triggers"] if t["label"] == label and t["place"] == place]
    assert len(found) == 1, plan["options"]["triggers"]
    return found[0]


def by_id(items: list[dict[str, Any]]) -> dict[str, dict[str, Any]]:
    return {item["id"]: item for item in items}


ZONE = {"condition": "state", "entity_id": "person.alex", "state": "home"}  # v0.2 is_home for zone.home


# ----- the fixture home through plan_v3 -----


def test_hub_options_get_triggers_and_lose_the_prayer_entry():
    plan = migrate.plan_v3(home())
    options = plan["options"]
    assert "prayer_entry" not in options
    assert {k: v for k, v in options.items() if k != "triggers"} == {k: v for k, v in OPTIONS.items() if k != "prayer_entry"}
    fajr, dhuhr = trigger(plan, "Fajr"), trigger(plan, "Dhuhr")
    assert fajr == {"id": fajr["id"], "label": "Fajr", "place": "City A", "kind": "entity_time", "entity": CITY_A["fajr"], "attribute": None}
    assert dhuhr["entity"] == CITY_A["dhuhr"]
    assert len(options["triggers"]) == 2
    assert v03.validate_triggers(options["triggers"]) == options["triggers"]


def test_every_alarm_is_kept_with_its_offsets_days_and_enabled():
    plan = migrate.plan_v3(home())
    alex = plan["people"]["subalex"]
    alarms = by_id(alex["data"]["alarms"])
    assert list(alarms) == [WORK, WEEKEND, NAP, "fajr", "dhuhr", "jummah"]
    fajr, dhuhr = trigger(plan, "Fajr")["id"], trigger(plan, "Dhuhr")["id"]
    all_actions = [{"action": a["id"], "offset": None} for a in alex["data"]["actions"]]
    nulls = {"window": None, "conditions": None, "devices": None, "ring_minutes": None, "snooze": None, "notify_every": None}
    assert alarms["fajr"] == {
        "id": "fajr",
        "name": "Fajr",
        "when": {"kind": "trigger", "trigger": fajr, "offset": -20},
        "repeat": "every_day",
        "days": [],
        **nulls,
        "actions": all_actions,
    }
    assert alarms["dhuhr"]["when"] == {"kind": "trigger", "trigger": dhuhr, "offset": -10}
    assert (alarms["dhuhr"]["repeat"], alarms["dhuhr"]["days"]) == ("custom", [0, 1, 2, 3, 5, 6])
    assert alarms["jummah"]["when"] == {"kind": "trigger", "trigger": dhuhr, "offset": -45}
    assert (alarms["jummah"]["repeat"], alarms["jummah"]["days"]) == ("custom", [4])
    assert alarms[WORK] == {
        "id": WORK,
        "name": "Work",
        "when": {"kind": "clock", "time": "06:00"},
        "repeat": "sun_thu",
        "days": [],
        **nulls,
        "actions": all_actions,
    }
    assert alarms[NAP]["when"] == {"kind": "clock", "time": "14:15"}
    assert (alarms[NAP]["repeat"], alarms[NAP]["days"]) == ("custom", [0, 6])
    assert alarms[NAP]["name"] == ""  # kept as it was (the view names it by its time)

    values = alex["store"]["alarms"]
    assert values["fajr"] == {"enabled": True, "time": "07:00:00", "repeat": "every_day", "sound": "random", "trigger": fajr, "offset": -20}
    assert values["dhuhr"] == {"enabled": False, "time": "07:00:00", "repeat": "custom", "sound": "random", "trigger": dhuhr, "offset": -10}
    assert values["jummah"]["enabled"] is True and values["jummah"]["offset"] == -45
    # The clock master was off: every clock alarm is switched off, nothing else changes.
    assert values[WORK] == {"enabled": False, "time": "06:00:00", "repeat": "sun_thu", "sound": "random", "trigger": None, "offset": 0}
    assert values[WEEKEND] == {"enabled": False, "time": "08:30:00", "repeat": "once", "sound": "Rooster.mp3", "trigger": None, "offset": 0}
    assert values[NAP]["enabled"] is False
    assert alex["store"]["alarms_on"] is True
    assert any(WORK in line and "master" in line for line in plan["log"])
    assert any(NAP in line and "master" in line for line in plan["log"])
    assert not any(WEEKEND in line and "master" in line for line in plan["log"])  # it was off already
    for alarm in alex["data"]["alarms"]:
        assert v03.validate_alarm(alarm, plan["options"]["triggers"], alex["data"]["actions"]) == alarm


def test_a_stale_city_migrates_the_way_v02_rang():
    plan = migrate.plan_v3(home())
    assert plan["people"]["subalex"]["store"]["place"] == "City A"
    # Sam never chose a city: the only city, with Sam's (switched off) prayers kept as alarms.
    sam = plan["people"]["subsam"]
    assert sam["store"]["place"] == "City A"
    assert [a["id"] for a in sam["data"]["alarms"]] == [SAM_ALARM, "fajr", "dhuhr", "jummah"]
    assert [sam["store"]["alarms"][a]["enabled"] for a in ("fajr", "dhuhr", "jummah")] == [False, False, False]
    assert sam["store"]["alarms"][SAM_ALARM] == {
        "enabled": True,
        "time": "06:45:00",
        "repeat": "every_day",
        "sound": "random",
        "trigger": None,
        "offset": 0,
    }
    assert sam["data"]["conditions"] == {"condition": "or", "conditions": []}
    assert sam["data"]["actions"] == []


def test_conditions_from_the_asleep_sensors():
    alex = migrate.plan_v3(home())["people"]["subalex"]
    assert alex["data"]["conditions"] == {
        "condition": "and",
        "conditions": [{"condition": "state", "entity_id": FOCUS, "state": "on"}],
    }
    for key in ("asleep_sensors", "asleep_mode", "wake_groups"):
        assert key not in alex["data"]
    assert alex["data"]["ring_devices"] == ALEX_DATA["ring_devices"]
    assert (alex["data"]["ringing_flag"], alex["data"]["snooze_timer"]) == (None, None)


def test_wake_groups_become_actions():
    alex = migrate.plan_v3(home())["people"]["subalex"]
    actions = alex["data"]["actions"]
    assert len(actions) == 3
    light, off, script = actions
    assert light == {
        "id": LIGHTS,
        "name": "Bedroom",
        "kind": "light",
        "entities": ["light.bedside_alex"],
        "areas": ["bedroom"],
        "offset": -10,
        "when": "asleep",
        "conditions": {
            "condition": "and",
            "conditions": [
                ZONE,
                {"condition": "not", "conditions": [{"condition": "state", "entity_id": "media_player.bedroom_tv", "state": INACTIVE}]},
            ],
        },
        "fade": {"minutes": 20, "start_pct": 5, "end_pct": 90, "start_kelvin": 2200, "end_kelvin": 5000},
    }
    assert len(off["id"]) == 8 and off["id"] not in (LIGHTS, SCRIPT)
    assert off == {
        "id": off["id"],
        "name": "Bedroom off",
        "kind": "off",
        "entities": ["fan.bedroom"],
        "areas": [],
        "offset": -10,
        "when": "asleep",
        "conditions": light["conditions"],
    }
    assert script == {
        "id": SCRIPT,
        "name": "Desk PC",
        "kind": "script",
        "entities": ["script.wake_desk"],
        "areas": [],
        "offset": -10,
        "when": "asleep",
        "conditions": {"condition": "and", "conditions": [ZONE]},
        "variables": {"name": "Desk PC", "lights": [], "light_areas": [], "turn_off": []},
    }
    assert alex["store"]["action_on"] == {LIGHTS: True, off["id"]: True, SCRIPT: False}
    assert v03.validate_actions(actions) == actions


def test_another_home_zone_uses_the_zone_condition():
    plan = migrate.plan_v3(home(options={**copy.deepcopy(OPTIONS), "home_zone": "zone.flat"}))
    light = plan["people"]["subalex"]["data"]["actions"][0]
    assert light["conditions"]["conditions"][0] == {"condition": "zone", "entity_id": "person.alex", "zone": "zone.flat"}


def test_a_lights_group_without_fade_keeps_its_light_values():
    snapshot = home()
    group = snapshot["people"]["subalex"]["data"]["wake_groups"][0]
    group.update(fade=False, turn_off=[], only_when=[], color_temp_kelvin=3000, transition=4)
    snapshot["people"]["subalex"]["store"]["lights_lead"] = 0
    actions = migrate.plan_v3(snapshot)["people"]["subalex"]["data"]["actions"]
    assert [a["kind"] for a in actions] == ["light", "script"]
    light = actions[0]
    assert light["offset"] == 0
    assert (light["brightness_pct"], light["color_temp_kelvin"], light["transition"]) == (80, 3000, 4)
    assert "fade" not in light
    # A fade without its own minutes keeps v0.2's: the lights lead.
    group.update(fade=True, fade_minutes=None)
    snapshot["people"]["subalex"]["store"]["lights_lead"] = 12
    light = migrate.plan_v3(snapshot)["people"]["subalex"]["data"]["actions"][0]
    assert light["fade"]["minutes"] == 12 and light["offset"] == -12


def test_ring_length_snooze_and_devices_stay_person_defaults():
    store = migrate.plan_v3(home())["people"]["subalex"]["store"]
    assert (store["ring_duration"], store["snooze_minutes"], store["snooze_limit"]) == ("45", 7, 6)
    assert store["snooze_on"] is True
    assert store["ring_when_unknown"] is False
    assert store["ring_on"] == ALEX_STORE["ring_on"] and store["ring_sound"] == ALEX_STORE["ring_sound"]
    assert store["sound_on"] == ALEX_STORE["sound_on"]


def test_store_keys_move_and_old_ones_go():
    store = migrate.plan_v3(home())["people"]["subalex"]["store"]
    for key in (
        "city",
        "offset_fajr",
        "offset_dhuhr",
        "offset_jummah",
        "lights_lead",
        "prayer_fajr",
        "prayer_dhuhr",
        "prayer_jummah",
        "use_sensor",
        "wake_on",
        "clock_alarms_on",
        "prayer_alarms_on",
        "lights_done",
    ):
        assert key not in store, key
    assert store["planned"] == {
        "alarm:a1a1a1a1": "2026-11-29T06:00:00+03:00",
        "alarm:fajr": "2026-11-27T04:15:00+03:00",
        "alarm:jummah": "2026-11-27T11:10:00+03:00",
    }
    assert store["last_fired"] == {
        "alarm:a1a1a1a1": "2026-11-26T06:00:00+03:00",
        "alarm:fajr": "2026-11-26T04:20:00+03:00",
        "alarm:dhuhr": "2026-11-26T11:45:00+03:00",
    }
    # The stored ring is kept and now names its alarm; the fade keeps going under its run key.
    assert store["ring"] == {**ALEX_STORE["ring"], "alarm": "fajr"}
    assert store["fade"] == {f"action:fajr:{LIGHTS}": ALEX_STORE["fade"][LIGHTS]}
    # The trash holds v0.3 alarms now.
    trashed = store["deleted_alarms"][0]
    assert trashed["alarm"]["when"] == {"kind": "clock", "time": "05:00"}
    assert trashed["values"] == {"enabled": False, "time": "05:00:00", "repeat": "every_day", "sound": "random", "trigger": None, "offset": 0}


def test_prayer_switches_move_to_the_alarm_switches():
    plan = migrate.plan_v3(home())
    moves = sorted(plan["unique_id_moves"])
    assert moves == sorted(
        [(f"{sid}-{prayer}", f"{sid}-alarm_{prayer}") for sid in ("subalex", "subsam") for prayer in ("fajr", "dhuhr", "jummah")]
    )


def test_run_twice_changes_nothing():
    first = migrate.plan_v3(home())
    again = migrate.plan_v3(
        {"options": first["options"], "people": first["people"], "prayer_entries": [copy.deepcopy(CITY_A)]}
    )
    assert again["options"] == first["options"]
    assert again["people"] == first["people"]
    assert again["unique_id_moves"] == []


def test_plan_v3_does_not_change_its_input():
    snapshot = home()
    kept = copy.deepcopy(snapshot)
    migrate.plan_v3(snapshot)
    assert snapshot == kept


# ----- other homes -----


def test_two_cities_each_person_their_own():
    city_b = {"entry_id": "citybentry02", "title": "City B", "fajr": "sensor.city_b_fajr_prayer", "dhuhr": None}
    city_c = {"entry_id": "citycentry03", "title": "City C", "fajr": "sensor.city_c_fajr_prayer", "dhuhr": "sensor.city_c_dhuhr_prayer"}
    snapshot = home(prayer_entries=[copy.deepcopy(CITY_A), city_b, city_c], options={**copy.deepcopy(OPTIONS), "prayer_entry": "cityaentry01"})
    snapshot["people"]["subalex"]["store"]["city"] = "citybentry02"
    plan = migrate.plan_v3(snapshot)
    alex, sam = plan["people"]["subalex"], plan["people"]["subsam"]
    assert (alex["store"]["place"], sam["store"]["place"]) == ("City B", "City A")
    assert v03.places(plan["options"]["triggers"]) == ["City A", "City B"]  # City C: nobody followed it
    # City B's Dhuhr sensor is gone: the trigger keeps the expected entity ID and shows "not found" later.
    assert trigger(plan, "Dhuhr", "City B")["entity"] == "sensor.city_b_dhuhr_prayer"
    assert by_id(alex["data"]["alarms"])["fajr"]["when"]["trigger"] == trigger(plan, "Fajr", "City B")["id"]
    assert by_id(sam["data"]["alarms"])["fajr"]["when"]["trigger"] == trigger(plan, "Fajr", "City A")["id"]


def test_no_prayer_entry_no_prayer_alarms_logged():
    plan = migrate.plan_v3(home(prayer_entries=[]))
    alex = plan["people"]["subalex"]
    assert [a["id"] for a in alex["data"]["alarms"]] == [WORK, WEEKEND, NAP]
    assert alex["store"]["place"] is None
    assert plan["options"]["triggers"] == []
    assert plan["unique_id_moves"] == []
    assert "prayer:fajr" not in alex["store"]["planned"] and "alarm:fajr" not in alex["store"]["planned"]
    assert any("prayer" in line.lower() and "subalex" in line for line in plan["log"])


def test_same_city_title_twice_gets_two_places():
    twin = {**copy.deepcopy(CITY_A), "entry_id": "cityaentry02", "fajr": "sensor.city_a_fajr_prayer_2", "dhuhr": "sensor.city_a_dhuhr_prayer_2"}
    snapshot = home(prayer_entries=[copy.deepcopy(CITY_A), twin])
    snapshot["people"]["subalex"]["store"]["city"] = "cityaentry01"
    snapshot["people"]["subsam"]["store"]["city"] = "cityaentry02"
    plan = migrate.plan_v3(snapshot)
    places = [plan["people"][sid]["store"]["place"] for sid in ("subalex", "subsam")]
    assert places[0] != places[1]
    assert v03.validate_triggers(plan["options"]["triggers"])


# ----- the next 14 fire times are v0.2's (pure planners, frozen clock and sensor values) -----

NOW = datetime.fromisoformat("2026-11-26T20:00:00+03:00")  # a Thursday
CLOCK_TIMES = {"sensor.city_a_fajr_prayer": time(4, 40), "sensor.city_a_dhuhr_prayer": time(11, 55)}
ISLAMIC_MIDNIGHT = time(23, 40)
V02_DEFAULTS = {"offset_fajr": 0, "offset_dhuhr": 0, "offset_jummah": 0, "prayer_fajr": False, "prayer_dhuhr": False,
                "prayer_jummah": False, "clock_alarms_on": True, "prayer_alarms_on": True}
STALE = False  # True: the sensors keep the first day's values (a city whose sensors stopped updating)


def sensor_value(entity: str, now: datetime) -> datetime:
    """The sensor's value at ``now``: today's time until Islamic midnight, then the next day's."""
    day = NOW.date() if STALE else now.date() + timedelta(days=1 if now.time() > ISLAMIC_MIDNIGHT else 0)
    return datetime.combine(day, CLOCK_TIMES[entity], tzinfo=now.tzinfo)


def _stream(next_after, count: int = 14) -> list[datetime]:
    fires, now = [], NOW
    for _ in range(count):
        fire = next_after(now)
        if fire is None:
            break
        fires.append(fire)
        now = fire
    return fires


def _v02_streams(data: dict[str, Any], store: dict[str, Any], has_city: bool) -> dict[str, list[datetime]]:
    """What v0.2's PersonController.async_reschedule planned, alarm by alarm (controller.py)."""
    s = {**V02_DEFAULTS, **store}
    streams: dict[str, list[datetime]] = {}
    for alarm in data["alarms"] if s["clock_alarms_on"] else []:
        values = {"enabled": False, "time": "07:00:00", "repeat": "every_day", **store["alarms"].get(alarm["id"], {})}
        if values["enabled"]:
            at = engine.parse_time(values["time"])
            streams[alarm["id"]] = _stream(lambda now, a=alarm, v=values, t=at: engine.next_clock_fire(now, t, v["repeat"], a["days"]))
    if has_city and s["prayer_alarms_on"]:
        if s["prayer_fajr"]:
            off = float(s["offset_fajr"])
            streams["fajr"] = _stream(
                lambda now: getattr(engine.next_prayer_fire(now, sensor_value("sensor.city_a_fajr_prayer", now), lambda _d: off), "fire", None)
            )
        if s["prayer_dhuhr"] or s["prayer_jummah"]:
            rule = engine.dhuhr_offset_rule(bool(s["prayer_dhuhr"]), float(s["offset_dhuhr"]), bool(s["prayer_jummah"]), float(s["offset_jummah"]))
            streams["noon"] = _stream(
                lambda now: getattr(engine.next_prayer_fire(now, sensor_value("sensor.city_a_dhuhr_prayer", now), rule), "fire", None)
            )
    return streams


def _v03_streams(person: dict[str, Any], triggers: list[dict[str, Any]]) -> dict[str, list[datetime]]:
    store = person["store"]
    streams: dict[str, list[datetime]] = {}
    for alarm in person["data"]["alarms"]:
        values = store["alarms"][alarm["id"]]
        if not (store["alarms_on"] and values["enabled"]):
            continue
        days = engine.repeat_days(values["repeat"], alarm["days"])
        if alarm["when"]["kind"] == "clock":
            at = engine.parse_time(values["time"])
            streams[alarm["id"]] = _stream(lambda now, a=alarm, v=values, t=at: engine.next_clock_fire(now, t, v["repeat"], a["days"]))
            continue
        chosen = v03.resolve_trigger(triggers, values["trigger"], store["place"])
        streams[alarm["id"]] = _stream(
            lambda now, e=chosen["entity"], o=values["offset"], d=days: getattr(
                engine.next_entity_time_fire(now, sensor_value(e, now), o, d), "fire", None
            )
        )
    return streams


def _compare(snapshot: dict[str, Any], *, prefix: bool = False) -> int:
    plan = migrate.plan_v3(snapshot)
    compared = 0
    for sid, person in snapshot["people"].items():
        old = _v02_streams(person["data"], person["store"], has_city=bool(snapshot["prayer_entries"]))
        new = _v03_streams(plan["people"][sid], plan["options"]["triggers"])
        noon = sorted(new.pop("dhuhr", []) + new.pop("jummah", []))[:14]
        if noon:
            new["noon"] = noon
        if prefix:  # v0.2 gave up 8 days after a stale value; v0.3 keeps estimating the same clock time
            assert set(new) == set(old), sid
            for key, fires in old.items():
                assert new[key][: len(fires)] == fires, (sid, key)
        else:
            assert new == old, sid
        compared += sum(len(v) for v in old.values())
    return compared


def test_next_14_fires_equal_v02():
    assert _compare(home()) > 0
    # Every switch on, the clock master on too.
    snapshot = home()
    snapshot["people"]["subalex"]["store"].update(prayer_dhuhr=True, clock_alarms_on=True)
    snapshot["people"]["subsam"]["store"].update(prayer_fajr=True, prayer_dhuhr=True, offset_fajr=240, offset_dhuhr=240)
    assert _compare(snapshot) >= 14 * 6
    # Sensors that stopped updating: v0.2's fires are the start of v0.3's.
    global STALE
    STALE = True
    try:
        assert _compare(snapshot, prefix=True) > 0
    finally:
        STALE = False
    # The prayer master off: v0.2 rang no prayer; v0.3 has them all switched off.
    snapshot["people"]["subalex"]["store"]["prayer_alarms_on"] = False
    _compare(snapshot)


# ----- the Home Assistant wrapper -----


def _v2_entry(hass: HomeAssistant, data: dict[str, Any]) -> MockConfigEntry:
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Wake-up",
        data={},
        version=2,
        minor_version=1,
        options=copy.deepcopy(OPTIONS),
        subentries_data=[ConfigSubentryData(data=data, subentry_type=SUBENTRY_PERSON, title="Alex", unique_id="person.alex")],
    )
    entry.add_to_hass(hass)
    return entry


async def _write_store(hass: HomeAssistant, entry: MockConfigEntry, data: dict[str, Any]) -> None:
    store = SettingsStore(hass, entry.entry_id)
    store.data = copy.deepcopy(data)
    await store.async_flush()


async def _read_store(hass: HomeAssistant, entry: MockConfigEntry) -> dict[str, Any]:
    store = SettingsStore(hass, entry.entry_id)
    await store.async_load()
    return store.data


async def test_wrapper_applies_the_plan(hass: HomeAssistant) -> None:
    city = add_city(hass, "City A", "2026-11-26T01:40:00+00:00", "2026-11-26T08:55:00+00:00")
    entry = _v2_entry(hass, copy.deepcopy(ALEX_DATA))
    sid = next(iter(entry.subentries))
    await _write_store(hass, entry, {"people": {sid: copy.deepcopy(ALEX_STORE)}, "appearance": {"home": {"accent": "theme", "mode": "dark"}}})
    registry = er.async_get(hass)
    fajr_switch = registry.async_get_or_create(
        "switch", DOMAIN, f"{sid}-fajr", config_entry=entry, config_subentry_id=sid, suggested_object_id="alex_wake_up_fajr"
    )

    assert await migrate.async_migrate_v3(hass, entry)
    await hass.async_block_till_done()

    assert (entry.version, entry.minor_version) == (3, 1)
    assert "prayer_entry" not in entry.options
    expected = migrate.plan_v3(
        {
            "options": copy.deepcopy(OPTIONS),
            "people": {sid: {"data": copy.deepcopy(ALEX_DATA), "store": copy.deepcopy(ALEX_STORE)}},
            "prayer_entries": [{"entry_id": city.entry_id, "title": "City A", "fajr": "sensor.city_a_fajr_prayer", "dhuhr": "sensor.city_a_dhuhr_prayer"}],
        }
    )
    assert dict(entry.options) == expected["options"]
    assert dict(entry.subentries[sid].data) == expected["people"][sid]["data"]
    stored = await _read_store(hass, entry)
    assert stored["people"][sid] == expected["people"][sid]["store"]
    assert stored["appearance"] == {"home": {"accent": "theme", "mode": "dark"}}
    assert migrate.V2_BACKUP not in stored
    # The Fajr switch keeps its entity ID as the Fajr alarm's switch.
    moved = registry.async_get(fajr_switch.entity_id)
    assert moved is not None and moved.unique_id == f"{sid}-alarm_fajr"

    # Run twice: nothing changes.
    options, data = dict(entry.options), dict(entry.subentries[sid].data)
    assert await migrate.async_migrate_v3(hass, entry)
    await hass.async_block_till_done()
    assert dict(entry.options) == options and dict(entry.subentries[sid].data) == data
    assert (await _read_store(hass, entry))["people"][sid] == stored["people"][sid]


async def test_wrapper_resumes_after_a_stop_between_store_and_subentry(hass: HomeAssistant) -> None:
    """The store is written first (L8); if Home Assistant stops before the subentry, no offset is lost."""
    add_city(hass, "City A", "2026-11-26T01:40:00+00:00", "2026-11-26T08:55:00+00:00")
    entry = _v2_entry(hass, copy.deepcopy(ALEX_DATA))
    sid = next(iter(entry.subentries))
    await _write_store(hass, entry, {"people": {sid: copy.deepcopy(ALEX_STORE)}})
    reference = _v2_entry(hass, copy.deepcopy(ALEX_DATA))
    ref_sid = next(iter(reference.subentries))
    await _write_store(hass, reference, {"people": {ref_sid: copy.deepcopy(ALEX_STORE)}})
    assert await migrate.async_migrate_v3(hass, reference)

    # A first run that stopped after the store: the store is v0.3 (offsets gone), the subentry still v0.2.
    real_update = hass.config_entries.async_update_subentry

    def stop(*_args: Any, **_kwargs: Any) -> bool:
        raise RuntimeError("Home Assistant stopped")

    hass.config_entries.async_update_subentry = stop  # type: ignore[method-assign]
    try:
        await migrate.async_migrate_v3(hass, entry)
    except RuntimeError:
        pass
    finally:
        hass.config_entries.async_update_subentry = real_update  # type: ignore[method-assign]
    assert entry.version == 2
    assert "offset_fajr" not in (await _read_store(hass, entry))["people"][sid]

    assert await migrate.async_migrate_v3(hass, entry)
    await hass.async_block_till_done()
    assert entry.version == 3
    assert dict(entry.subentries[sid].data) == dict(reference.subentries[ref_sid].data)
    assert dict(entry.options) == dict(reference.options)
    assert (await _read_store(hass, entry))["people"][sid] == (await _read_store(hass, reference))["people"][ref_sid]


async def test_async_migrate_entry_runs_v2_to_3_and_refuses_newer(hass: HomeAssistant) -> None:
    from custom_components.wakeup import async_migrate_entry

    add_city(hass, "City A", "2026-11-26T01:40:00+00:00", "2026-11-26T08:55:00+00:00")
    entry = _v2_entry(hass, copy.deepcopy(ALEX_DATA))
    assert await async_migrate_entry(hass, entry)
    # On through versions 3 and 4 to 5 (P4.S3, P5.S5); a version 6 entry is a newer Wake-up's.
    assert (entry.version, entry.minor_version) == (5, 1) and "prayer_entry" not in entry.options
    assert not migrate.is_v2_person(dict(next(iter(entry.subentries.values())).data))
    entry5 = MockConfigEntry(domain=DOMAIN, data={}, version=6)
    entry5.add_to_hass(hass)
    assert not await async_migrate_entry(hass, entry5)


# ----- the migration end to end in Home Assistant -----


def _local(text: str) -> datetime:
    return datetime.fromisoformat(text)


async def _set_sensors(hass: HomeAssistant, now: datetime) -> None:
    for entity in CLOCK_TIMES:
        hass.states.async_set(entity, sensor_value(entity, now).astimezone(UTC).isoformat(), {"device_class": "timestamp"})
    await hass.async_block_till_done()


def _two_people_entry(hass: HomeAssistant, alex: dict[str, Any], sam: dict[str, Any]) -> MockConfigEntry:
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Wake-up",
        data={},
        version=2,
        minor_version=1,
        options=copy.deepcopy(OPTIONS),
        subentries_data=[
            ConfigSubentryData(data=alex, subentry_type=SUBENTRY_PERSON, title="Alex", unique_id="person.alex"),
            ConfigSubentryData(data=sam, subentry_type=SUBENTRY_PERSON, title="Sam", unique_id="person.sam"),
        ],
    )
    entry.add_to_hass(hass)
    return entry


async def test_every_migrated_alarm_fires_14_times_as_v02_did(hass: HomeAssistant, freezer) -> None:
    """RULES.md 8: set up a v0.2 entry (the migration runs), then run the clock for 14 fires of
    every alarm with prayer sensors that move to the next day at Islamic midnight."""
    await hass.config.async_set_time_zone("Europe/Istanbul")
    freezer.move_to(NOW)
    add_city(hass, "City A", "2026-11-26T01:40:00+00:00", "2026-11-26T08:55:00+00:00")
    await _set_sensors(hass, NOW)
    alex_store = copy.deepcopy(ALEX_STORE)
    alex_store.update(prayer_dhuhr=True, clock_alarms_on=True)
    for key in ("ring", "fade", "planned", "last_fired", "lights_done"):
        alex_store.pop(key)
    sam_store = copy.deepcopy(SAM_STORE)
    sam_store.update(prayer_fajr=True, offset_fajr=240)
    entry = _two_people_entry(hass, copy.deepcopy(ALEX_DATA), copy.deepcopy(SAM_DATA))
    alex_sid, sam_sid = list(entry.subentries)
    await _write_store(hass, entry, {"people": {alex_sid: copy.deepcopy(alex_store), sam_sid: copy.deepcopy(sam_store)}})
    expected = {
        alex_sid: _v02_streams(ALEX_DATA, alex_store, has_city=True),
        sam_sid: _v02_streams(SAM_DATA, sam_store, has_city=True),
    }
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert entry.version == 5  # through versions 3 and 4 (P4.S3, P5.S5)
    hub = entry.runtime_data

    seen: dict[str, dict[str, list[datetime]]] = {sid: {} for sid in expected}
    last: dict[str, dict[str, str]] = {sid: {} for sid in expected}
    now = NOW

    def done() -> bool:
        for sid, streams in expected.items():
            got = seen[sid]
            noon = len(got.get("dhuhr", [])) + len(got.get("jummah", []))
            for key, fires in streams.items():
                count = noon if key == "noon" else len(got.get(key, []))
                if count < len(fires):
                    return False
        return True

    while not done():
        assert now < NOW + timedelta(days=120), seen
        fires = [p.fire for c in hub.controllers.values() for p in c.planned.values()]
        boundary = datetime.combine(now.date(), ISLAMIC_MIDNIGHT, tzinfo=now.tzinfo) + timedelta(seconds=1)
        if boundary <= now:
            boundary += timedelta(days=1)
        now = min([*fires, boundary])
        freezer.move_to(now)
        async_fire_time_changed(hass, now)
        await hass.async_block_till_done()
        if now == boundary:
            await _set_sensors(hass, now)
        for sid, controller in hub.controllers.items():
            for key, iso in (controller.settings.get("last_fired") or {}).items():
                if last[sid].get(key) != iso:
                    last[sid][key] = iso
                    seen[sid].setdefault(key.split(":", 1)[1], []).append(_local(iso))

    for sid, streams in expected.items():
        got = {k: v for k, v in seen[sid].items() if k not in ("dhuhr", "jummah")}
        noon = sorted(seen[sid].get("dhuhr", []) + seen[sid].get("jummah", []))
        if noon:
            got["noon"] = noon
        assert set(got) == set(streams), sid
        for key, fires in streams.items():
            assert got[key][: len(fires)] == fires, (sid, key)


async def test_a_stored_ring_resumes_and_the_fajr_switch_keeps_its_entity_id(hass: HomeAssistant, freezer) -> None:
    await hass.config.async_set_time_zone("Europe/Istanbul")
    freezer.move_to(_local("2026-11-26T04:30:00+03:00"))
    add_city(hass, "City A", "2026-11-26T01:40:00+00:00", "2026-11-26T08:55:00+00:00")
    calls = async_mock_service(hass, "script", "turn_on")
    hass.states.async_set("script.wake_up", "off")
    data = copy.deepcopy(ALEX_DATA)
    data["ring_devices"] = [{"id": "dev1", "entity": "script.wake_up", "way": "script", "script": "script.wake_up"}]
    entry = _v2_entry(hass, data)
    sid = next(iter(entry.subentries))
    await _write_store(hass, entry, {"people": {sid: copy.deepcopy(ALEX_STORE)}})
    registry = er.async_get(hass)
    fajr = registry.async_get_or_create(
        "switch", DOMAIN, f"{sid}-fajr", config_entry=entry, config_subentry_id=sid, suggested_object_id="alex_wake_up_fajr"
    )
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert entry.version == 5  # through versions 3 and 4 (P4.S3, P5.S5)
    assert registry.async_get(fajr.entity_id).unique_id == f"{sid}-alarm_fajr"
    assert hass.states.get(fajr.entity_id).state == "on"  # prayer_fajr and the prayer master were on
    ringing = registry.async_get_entity_id("binary_sensor", DOMAIN, f"{sid}-ringing")
    state = hass.states.get(ringing)
    assert state.state == "on"
    assert state.attributes["alarm"] == "Fajr" and state.attributes["alarm_id"] == "fajr"
    assert calls and calls[-1].data["variables"]["title"] == "Fajr"
    assert calls[-1].data["variables"]["snooze_minutes"] == 7


async def test_setup_redoes_pending_unique_id_moves_and_drops_a_leftover_backup(hass: HomeAssistant) -> None:
    """A power cut can save the entry (version 3) before the registry or the store's last write."""
    from .conftest import make_v3_entry

    entry = await make_v3_entry(
        hass,
        alarms=[{**model.new_alarm("Fajr", {"kind": "trigger", "trigger": "fajra001", "offset": -20}, alarm_id="fajr")}],
        triggers=[{"id": "fajra001", "label": "Fajr", "place": None, "kind": "entity_time", "entity": "sensor.city_a_fajr", "attribute": None}],
    )
    sid = next(iter(entry.subentries))
    store = SettingsStore(hass, entry.entry_id)
    store.data = {"people": {sid: {"alarms": {"fajr": {"enabled": True, "trigger": "fajra001", "offset": -20}}}}, migrate.V2_BACKUP: {sid: {"city": None}}}
    await store.async_flush()
    registry = er.async_get(hass)
    fajr = registry.async_get_or_create(
        "switch", DOMAIN, f"{sid}-fajr", config_entry=entry, config_subentry_id=sid, suggested_object_id="alex_wake_up_fajr"
    )
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    assert registry.async_get(fajr.entity_id).unique_id == f"{sid}-alarm_fajr"
    assert hass.states.get(fajr.entity_id).state == "on"
    assert await hass.config_entries.async_unload(entry.entry_id)
    assert migrate.V2_BACKUP not in await _read_store(hass, entry)
