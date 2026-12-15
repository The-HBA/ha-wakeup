"""The view's websocket commands, the snapshot contract and the frontend registration (P2.S8)."""

from __future__ import annotations

import asyncio
from collections.abc import Callable
from datetime import timedelta
from typing import Any
from unittest.mock import patch

from homeassistant import core
from homeassistant.components.frontend import DATA_EXTRA_MODULE_URL, DATA_PANELS
from homeassistant.config_entries import ConfigEntryDisabler, ConfigSubentryData
from homeassistant.const import EVENT_HOMEASSISTANT_STARTED
from homeassistant.core import CoreState, HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.dispatcher import DATA_DISPATCHER
from homeassistant.loader import async_get_integration
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_fire_time_changed

from custom_components.wakeup import migrate, websocket
from custom_components.wakeup.config_flow import new_person
from custom_components.wakeup.const import DOMAIN, SIGNAL_CHANGED, SUBENTRY_PERSON
from custom_components.wakeup.snapshot import build_snapshot

from .conftest import (
    BED,
    FOCUS,
    PERSON,
    SOUNDS,
    add_city,
    entity_id,
    make_v3_entry,
    make_v4_entry,
    person_data,
    setup_entry,
)
from .test_alarms import local, move
from .test_ringer import add_phone, messages

pytestmark = pytest.mark.usefixtures("base_states")

# The contract: source-code/frontend/src/types.ts (Snapshot and Commands, v0.4 since P4.S4, v0.5 since P5.S5).
SNAPSHOT = {"loaded", "version", "admin", "me", "hub", "appearance", "people", "failed"}
HUB = {"sounds", "typed", "typed_seconds", "panel", "tts_engine", "media_ok", "home_zone", "triggers", "places", "time_zone", "see_everyone"}
ME = {"person", "setup", "see_everyone"}
PLACE_VIEW = {"id", "name", "triggers", "people", "missing"}
TRIGGER_VIEW = {"config", "name", "next", "estimated", "value", "error", "used_by"}
PERSON_KEYS = {
    "id", "name", "person", "picture", "state", "asleep", "asleep_assumed", "ring", "next", "place",
    "defaults", "asleep_config", "condition_sets", "default_conditions", "alarms", "trash", "devices", "actions",
    "sound_on",
}  # fmt: skip
ASLEEP_VIEW = {"config", "place", "text", "error", "places"}  # v0.5 (P5.S5)
RING = {
    "ring_id", "name", "alarm", "kind", "started", "deadline", "snooze_on", "snoozes", "snooze_limit",
    "snoozes_left", "snoozed_until", "snooze_minutes", "detail", "devices",
}  # fmt: skip
NEXT = {"time", "name", "kind", "trigger", "alarm_id", "estimated", "devices"}
DEFAULTS = {"place", "ring_duration", "snooze_on", "snooze_minutes", "snooze_limit", "notify_every", "ring_when_unknown", "alarms_on"}
ALARM = {
    "config", "enabled", "time", "repeat", "days", "sound", "trigger", "offset", "effective", "next", "estimated",
    "asleep", "held", "error",  # held: v0.4 (P4.S3)
    "minutes", "ends",  # countdowns: v0.6 (P6.S3)
    "skipped",  # Skip next: v0.6 (P6.S6)
}  # fmt: skip
EFFECTIVE = {
    "trigger", "trigger_name", "ring_minutes", "snooze", "devices_text", "ring_asleep", "conditions_text", "defaults", "actions",
    "notify_every",  # v0.6.1
}  # fmt: skip
EFFECTIVE_ACTION = {"action", "name", "offset", "when", "conditions_text", "summary", "places"}
ACTION_VIEW = {"config", "on", "summary", "used_by", "last"}
CONDITION_SET_VIEW = {"config", "text", "error", "default", "used_by"}
TRASHED = {"config", "time", "repeat"}
DEVICE = {"id", "config", "key", "label", "target", "os", "on", "sound", "volume", "result"}
TARGETS = {"people", "phones", "media_players", "sirens", "scripts", "tts", "lights", "areas"}
GROUP_LIGHTS = {"name": "Bedroom", "way": "lights", "lights": ["light.bedside"], "fade": True, "fade_minutes": 20}


@pytest.fixture(autouse=True)
def no_debounce(monkeypatch: pytest.MonkeyPatch) -> None:
    """Snapshots go out on the next loop turn (one test sets a real debounce)."""
    monkeypatch.setattr(websocket, "DEBOUNCE_SECONDS", 0)


@pytest.fixture
def make_hub(hass: HomeAssistant) -> Callable[..., MockConfigEntry]:
    """A version 2 hub entry with Alex and the given ring devices."""

    def _make(devices: list[dict[str, Any]] | None = None, options: dict[str, Any] | None = None, **person: Any):
        entry = MockConfigEntry(
            domain=DOMAIN,
            title="Wake-up",
            data={},
            version=2,
            minor_version=1,
            options={
                "sounds": list(SOUNDS),
                "prayer_entry": None,
                "home_zone": "zone.home",
                "panel": True,
                "tts_engine": None,
                **(options or {}),
            },
            subentries_data=[
                ConfigSubentryData(
                    data=person_data(ring_devices=devices or [{"id": "d0", "entity": PERSON, "way": "phone"}], **person),
                    subentry_type=SUBENTRY_PERSON,
                    title="Alex",
                    unique_id=PERSON,
                )
            ],
        )
        entry.add_to_hass(hass)
        return entry

    return _make


async def ws(client, **msg) -> dict[str, Any]:
    """Send a command; its answer (snapshot events of a subscription on this client are skipped)."""
    await client.send_json_auto_id(msg)
    while (message := await client.receive_json())["type"] == "event":
        pass
    return message


async def version(hass: HomeAssistant) -> str:
    return str((await async_get_integration(hass, DOMAIN)).version)


def springfield(hass: HomeAssistant) -> MockConfigEntry:
    """A city whose prayer sensors show today's times."""
    today = dt_util.now().date()
    return add_city(hass, "Springfield", f"{today}T02:30:00+00:00", f"{today}T09:45:00+00:00")


async def ok(client, **msg) -> Any:
    answer = await ws(client, **msg)
    assert answer["success"], answer
    return answer["result"]


async def error(client, **msg) -> str:
    answer = await ws(client, **msg)
    assert not answer["success"], answer
    return answer["error"]["code"]


async def subscribe(client) -> dict[str, Any]:
    """Subscribe; returns the first snapshot."""
    assert (await ws(client, type="wakeup/subscribe"))["success"]
    event = await client.receive_json()
    assert event["type"] == "event"
    return event["event"]


async def drain(hass: HomeAssistant, client) -> list[dict[str, Any]]:
    """Every snapshot sent so far: a ping's pong comes after the events queued before it.

    Under a frozen clock a timer due now does not run by itself (loop time + clock resolution
    rounds to the same float), so due timers are fired first.
    """
    await hass.async_block_till_done()
    async_fire_time_changed(hass)
    await hass.async_block_till_done()
    await client.send_json_auto_id({"type": "ping"})
    snapshots = []
    while (message := await client.receive_json())["type"] != "pong":
        assert message["type"] == "event", message
        snapshots.append(message["event"])
    return snapshots


async def latest(hass: HomeAssistant, client) -> dict[str, Any]:
    snapshots = await drain(hass, client)
    assert snapshots, "no snapshot was sent"
    return snapshots[-1]


def sub_id(entry: MockConfigEntry) -> str:
    return next(iter(entry.subentries))


def subentry_data(entry: MockConfigEntry) -> dict[str, Any]:
    return dict(entry.subentries[sub_id(entry)].data)


async def loaded(hass: HomeAssistant, entry: MockConfigEntry, read_only_token: str | None = None, *, hass_ws_client):
    """Set up the entry, then make an admin client (and a read-only one): views first (L7)."""
    await setup_entry(hass, entry)
    admin = await hass_ws_client(hass)
    reader = await hass_ws_client(hass, read_only_token) if read_only_token else None
    return admin, reader


# ----- the snapshot -------------------------------------------------------------------------


async def add(client, sid: str, **alarm: Any) -> str:
    """wakeup/alarm/add of a v0.3 alarm (a clock alarm at 07:00 unless given); returns its id."""
    alarm.setdefault("name", "Alarm")
    alarm.setdefault("when", {"kind": "clock", "time": "07:00"})
    return (await ok(client, type="wakeup/alarm/add", person=sid, alarm=alarm))["alarm"]


def clock(time: str) -> dict[str, str]:
    return {"kind": "clock", "time": time}


async def test_snapshot_keys_match_the_contract(hass, make_hub, hass_ws_client, hass_admin_user) -> None:
    hass.states.async_set(
        PERSON, "home", {"friendly_name": "Alex", "user_id": hass_admin_user.id, "entity_picture": "/pic/alex.png"}
    )
    entry = make_hub([{"id": "d0", "entity": PERSON, "way": "phone"}], wake_groups=[{"id": "g1", **GROUP_LIGHTS}])
    client, _ = await loaded(hass, entry, hass_ws_client=hass_ws_client)
    sid = sub_id(entry)
    await ok(client, type="wakeup/person/update", person=sid, changes={"snooze_on": True, "action_on": {"g1": False}})
    alarm = await add(client, sid, name="Work", when=clock("07:15"), actions=[{"action": "g1", "offset": -20}])
    await hass.async_block_till_done()
    gone = await add(client, sid, name="Gone", when=clock("08:00"))
    await hass.async_block_till_done()
    await ok(client, type="wakeup/alarm/delete", person=sid, alarm=gone)
    await hass.async_block_till_done()
    await ok(client, type="wakeup/ring/test", person=sid)

    snap = await subscribe(client)
    assert set(snap) == SNAPSHOT
    assert snap["loaded"] is True and snap["admin"] is True
    assert set(snap["me"]) == ME and snap["me"] == {"person": sid, "setup": None, "see_everyone": True}
    assert snap["version"] == await version(hass)
    assert set(snap["hub"]) == HUB
    assert snap["hub"]["triggers"] == [] and snap["hub"]["places"] == [] and snap["hub"]["see_everyone"] == []
    assert snap["hub"]["time_zone"] == "Europe/Istanbul" and snap["hub"]["typed"] == SOUNDS
    assert snap["appearance"] == {"home": {"accent": "theme", "mode": "auto"}, "me": None}
    (person,) = snap["people"]
    assert set(person) == PERSON_KEYS
    assert person["picture"] == "/pic/alex.png" and person["name"] == "Alex" and person["person"] == PERSON
    assert person["state"] == "ringing" and person["asleep"] is True and person["asleep_assumed"] is False
    assert set(person["ring"]) == RING
    ring = person["ring"]
    assert (ring["kind"], ring["name"], ring["alarm"], ring["snooze_on"], ring["snooze_minutes"]) == ("test", "Test", None, True, 5)
    assert set(person["next"]) == NEXT and person["next"]["alarm_id"] == alarm and person["next"]["kind"] == "clock"
    assert set(person["defaults"]) == DEFAULTS
    assert person["defaults"] == {
        "place": None, "ring_duration": "30", "snooze_on": True, "snooze_minutes": 5, "snooze_limit": 3,
        "notify_every": "sound", "ring_when_unknown": True, "alarms_on": True,
    }  # fmt: skip
    assert person["place"] is None and person["sound_on"] == {}
    # The asleep sensors and the wake group, migrated (versions 3 and 4): the default set "Asleep", then
    # (version 5) Asleep Everywhere; the library is empty and there are no default conditions.
    asleep = person["asleep_config"]
    assert set(asleep) == ASLEEP_VIEW and asleep["place"] is None and asleep["places"] == {}
    assert asleep["text"] == ["Alex Focus is on", "Alex bed is on"] and asleep["error"] is None
    assert asleep["config"]["condition"] == "or" and len(asleep["config"]["conditions"]) == 2 and asleep["config"]["places"] == {}
    assert person["condition_sets"] == [] and person["default_conditions"] == []
    (action,) = person["actions"]
    assert set(action) == ACTION_VIEW
    assert action["config"]["id"] == "g1" and action["config"]["kind"] == "light" and action["on"] is False
    assert action["summary"].startswith("light.bedside on, fade ") and action["summary"].endswith("over 20 min")
    assert action["used_by"] == [{"alarm": alarm, "name": "Work", "offset": -20}] and action["last"] is None
    (row,) = person["alarms"]
    assert set(row) == ALARM and set(row["effective"]) == EFFECTIVE
    assert row["config"]["id"] == alarm and row["config"]["when"] == clock("07:15")
    assert (row["enabled"], row["time"], row["repeat"], row["days"], row["sound"]) == (True, "07:15", "every_day", [], "random")
    assert (row["trigger"], row["offset"], row["estimated"], row["asleep"], row["error"]) == (None, 0, False, True, None)
    assert row["next"] == person["next"]["time"]
    assert row["effective"] == {
        "trigger": None,
        "trigger_name": None,
        "ring_minutes": 30,
        "snooze": {"enabled": True, "minutes": 5, "count": 3},
        "notify_every": "sound",
        "devices_text": "Rings on all of Alex's devices",
        "ring_asleep": True,
        "conditions_text": "No extra conditions",
        "defaults": ["ring_minutes", "snooze", "conditions", "devices", "notify_every"],
        "actions": [row["effective"]["actions"][0]],
    }
    (run,) = row["effective"]["actions"]
    assert set(run) == EFFECTIVE_ACTION and row["held"] is None
    assert (run["action"], run["name"], run["offset"], run["when"]) == ("g1", action["config"]["name"], -20, "asleep")
    assert run["conditions_text"] == "No extra conditions" and run["summary"].endswith("over 20 min")
    assert run["places"] is None
    (trashed,) = person["trash"]
    assert set(trashed) == TRASHED and trashed["config"]["name"] == "Gone"
    assert (trashed["time"], trashed["repeat"]) == ("08:00", "every_day")
    (device,) = person["devices"]
    assert set(device) == DEVICE
    assert device["config"] == {"id": "d0", "entity": PERSON, "way": "phone"}
    assert device["key"] == PERSON and device["target"] == "person" and device["label"] == "All of Alex's devices"  # RULES.md 19
    assert device["on"] is True and device["sound"] == "random" and device["result"] is not None
    await ok(client, type="wakeup/ring/stop", person=sid)


async def test_snapshot_without_a_loaded_hub(hass, make_hub, hass_ws_client) -> None:
    entry = make_hub()
    client, _ = await loaded(hass, entry, hass_ws_client=hass_ws_client)
    await hass.config_entries.async_unload(entry.entry_id)
    snap = await subscribe(client)
    assert set(snap) == SNAPSHOT and set(snap["hub"]) == HUB
    assert snap["loaded"] is False and snap["people"] == [] and snap["me"] == {"person": None, "setup": None, "see_everyone": True}
    assert snap["failed"] is None  # unloaded (a reload in progress), not failed
    assert snap["hub"]["sounds"] == SOUNDS and snap["hub"]["media_ok"] is False
    assert build_snapshot(hass, None, None)["admin"] is False
    # A setup that fails says so (the view then shows "Wake-up failed to load", not a stale screen).
    with patch("custom_components.wakeup.WakeupHub.async_setup", side_effect=RuntimeError("broken")):
        assert not await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done()
    snap = await latest(hass, client)
    assert snap["loaded"] is False and isinstance(snap["failed"], str) and snap["failed"]
    await hass.config_entries.async_unload(entry.entry_id)
    await setup_entry(hass, entry)
    snap = await latest(hass, client)
    assert snap["loaded"] is True and len(snap["people"]) == 1 and snap["failed"] is None


async def test_fresh_snapshots_after_a_store_write_and_a_reload(hass, make_hub, hass_ws_client) -> None:
    entry = make_hub()
    client, _ = await loaded(hass, entry, hass_ws_client=hass_ws_client)
    commands = await hass_ws_client(hass)
    sid = sub_id(entry)
    hub = entry.runtime_data
    snap = await subscribe(client)
    assert snap["people"][0]["defaults"]["snooze_minutes"] == 5

    await ok(commands, type="wakeup/person/update", person=sid, changes={"snooze_minutes": 9})
    snap = await latest(hass, client)
    assert snap["people"][0]["defaults"]["snooze_minutes"] == 9
    assert entry.runtime_data is hub  # a store write does not reload

    await add(commands, sid, when=clock("06:45"), name="Gym")
    snap = await latest(hass, client)
    assert entry.runtime_data is not hub  # a subentry write reloads ...
    assert snap["loaded"] and [a["config"]["name"] for a in snap["people"][0]["alarms"]] == ["Gym"]  # ... and is sent

    await hass.config_entries.async_reload(entry.entry_id)  # the subscription survives reloads
    hass.states.async_set(FOCUS, "off", {"friendly_name": "Alex Focus"})  # a sensor the snapshot shows
    snap = await latest(hass, client)
    assert snap["loaded"] and snap["people"][0]["asleep"] is False


async def test_a_burst_sends_one_snapshot(hass, make_hub, hass_ws_client, monkeypatch) -> None:
    monkeypatch.setattr(websocket, "DEBOUNCE_SECONDS", 0.05)
    entry = make_hub()
    client, _ = await loaded(hass, entry, hass_ws_client=hass_ws_client)
    await subscribe(client)
    controller = entry.runtime_data.controllers[sub_id(entry)]
    for minutes in (6, 7, 8):
        controller.async_set("snooze_minutes", minutes)
    message = await client.receive_json()  # after the debounce
    assert message["event"]["people"][0]["defaults"]["snooze_minutes"] == 8
    assert await drain(hass, client) == []


async def test_unsubscribe_and_close_remove_the_listeners(hass, make_hub, hass_ws_client) -> None:
    entry = make_hub()
    client, _ = await loaded(hass, entry, hass_ws_client=hass_ws_client)
    await client.send_json_auto_id({"type": "wakeup/subscribe"})
    subscription = (await client.receive_json())["id"]
    await client.receive_json()
    assert hass.data[DATA_DISPATCHER].get(SIGNAL_CHANGED)
    await ok(client, type="unsubscribe_events", subscription=subscription)
    assert not hass.data[DATA_DISPATCHER].get(SIGNAL_CHANGED)
    await subscribe(client)
    assert hass.data[DATA_DISPATCHER].get(SIGNAL_CHANGED)
    await client.close()
    for _ in range(100):  # the server notices the close in its own task
        if not hass.data[DATA_DISPATCHER].get(SIGNAL_CHANGED):
            break
        await asyncio.sleep(0.01)
    assert not hass.data[DATA_DISPATCHER].get(SIGNAL_CHANGED)
    entry.runtime_data.controllers[sub_id(entry)].async_set("snooze_minutes", 7)  # nothing to send to
    await hass.async_block_till_done()


# ----- alarms -------------------------------------------------------------------------------


FAJR_A = "sensor.city_a_fajr"
DOOR = "binary_sensor.bedroom_door"
LAMP = "light.bedside_lamp"
CITY_A_ID = migrate.place_id("City A")  # the place id the 3 to 4 migration gives City A
V3_TRIGGERS = [
    {"id": "fajra001", "label": "Fajr", "place": "City A", "kind": "entity_time", "entity": FAJR_A, "attribute": None},
    {"id": "door0001", "label": "Door opened", "place": None, "kind": "event", "trigger": {"platform": "state", "entity_id": DOOR, "to": "on"}},
]
LAMP_ACTION = {"id": "lamp0001", "name": "Bedside lamp", "kind": "on", "entities": [LAMP], "areas": [], "offset": -10, "when": None, "conditions": None}
FOCUS_SET = {"condition": "and", "conditions": [{"condition": "state", "entity_id": FOCUS, "state": "on"}]}


async def v3_hub(hass: HomeAssistant, **person: Any) -> MockConfigEntry:
    """A version 3 entry: the Fajr and door triggers, a lamp action, the script ring device."""
    hass.states.async_set(FAJR_A, (dt_util.now() + timedelta(hours=3)).isoformat(), {"device_class": "timestamp", "friendly_name": "City A Fajr"})
    hass.states.async_set(DOOR, "off", {"friendly_name": "Bedroom door"})
    hass.states.async_set(LAMP, "off", {"friendly_name": "Bedside lamp"})
    person.setdefault("actions", [LAMP_ACTION])
    return await make_v3_entry(hass, triggers=V3_TRIGGERS, **person)


async def test_alarm_entries_take_the_three_conditions_forms(hass, hass_ws_client) -> None:
    """Version 4 (P4.S3): an entry's conditions are none, a library set or its own copy; Home Assistant checks the copy."""
    entry = await v3_hub(hass)
    client, _ = await loaded(hass, entry, hass_ws_client=hass_ws_client)
    sid = sub_id(entry)
    # Version 5 moved the default set to Asleep: make a library set "asleep" to reference.
    await ok(client, type="wakeup/condition_sets/set", person=sid, sets=[{"id": "asleep", "name": "Asleep", **FOCUS_SET}], default_conditions=[])
    await hass.async_block_till_done()
    for conditions in (None, {"set": "asleep"}, FOCUS_SET):
        await add(client, sid, name="Work", when=clock("06:00"), actions=[{"action": "lamp0001", "offset": -10, "when": None, "conditions": conditions}])
        await hass.async_block_till_done()
    assert [a["actions"][0]["conditions"] for a in subentry_data(entry)["alarms"]] == [None, {"set": "asleep"}, FOCUS_SET]
    refused = {"condition": "and", "conditions": [{"condition": "numeric_state", "entity_id": "sensor.bedroom_lux"}]}
    for conditions in (refused, {"set": "gone0000"}):
        bad = {"name": "Bad", "when": clock("06:00"), "actions": [{"action": "lamp0001", "offset": 0, "when": None, "conditions": conditions}]}
        answer = await ws(client, type="wakeup/alarm/add", person=sid, alarm=bad)
        assert answer["error"]["code"] == "invalid_format", conditions
        assert "lamp0001" in answer["error"]["message"] or "gone0000" in answer["error"]["message"], answer
    assert len(subentry_data(entry)["alarms"]) == 3


async def test_alarm_add_with_every_field(hass, hass_ws_client) -> None:
    entry = await v3_hub(hass)
    client, _ = await loaded(hass, entry, hass_ws_client=hass_ws_client)
    sub = await hass_ws_client(hass)
    sid = sub_id(entry)
    fields = {
        "name": " Work ",
        "when": clock("05:40"),
        "repeat": "custom",
        "days": [6, 0, 6],
        "conditions": FOCUS_SET,
        "devices": [{"device": "ringscript", "sound": "a1.wav", "volume": 0.5}],
        "ring_minutes": 45,
        "snooze": {"enabled": True, "minutes": 7, "count": 6},
        "notify_every": 30,
        "actions": [{"action": "lamp0001", "offset": -20}],  # when and conditions left out: null
        "sound": "a2.wav",
        "enabled": False,
    }
    alarm_id = await add(client, sid, **fields)
    await hass.async_block_till_done()
    (stored,) = subentry_data(entry)["alarms"]
    assert stored == {
        "id": alarm_id, "name": "Work", "when": clock("05:40"), "repeat": "custom", "days": [0, 6], "window": None,
        "ring_asleep": True, "conditions": FOCUS_SET, "devices": [{"device": "ringscript", "sound": "a1.wav", "volume": 0.5}],
        "ring_minutes": 45, "snooze": {"enabled": True, "minutes": 7, "count": 6}, "notify_every": 30,
        "actions": [{"action": "lamp0001", "offset": -20, "when": None, "conditions": None}],  # a version 4 entry
    }  # fmt: skip
    controller = entry.runtime_data.controllers[sid]
    values = entry.runtime_data.store.alarm_values(sid, alarm_id)
    assert (values["time"], values["repeat"], values["sound"], values["enabled"]) == ("05:40:00", "custom", "a2.wav", False)
    snap = await subscribe(sub)
    (row,) = snap["people"][0]["alarms"]
    assert row["config"] == stored and row["days"] == ["mon", "sun"] and row["next"] is None
    assert row["effective"]["defaults"] == [] and row["effective"]["devices_text"] == "Rings on Alex"
    assert row["effective"]["conditions_text"] == "Alex Focus is on"
    assert hass.states.get(entity_id(hass, entry, f"alarm_{alarm_id}")).state == "off"
    assert snap["people"][0]["actions"][0]["used_by"] == [{"alarm": alarm_id, "name": "Work", "offset": -20}]
    # A trigger alarm, with the defaults: on, every day, random, every setting the person's.
    fajr = await add(client, sid, name="Fajr", when={"kind": "trigger", "trigger": "fajra001", "offset": -15})
    await hass.async_block_till_done()
    controller = entry.runtime_data.controllers[sid]
    values = entry.runtime_data.store.alarm_values(sid, fajr)
    assert (values["trigger"], values["offset"], values["enabled"], values["sound"]) == ("fajra001", -15, True, "random")
    assert controller.alarm(fajr)["devices"] is None and controller.alarm(fajr)["actions"] == []
    snap = await latest(hass, sub)
    row = snap["people"][0]["alarms"][1]
    assert (row["trigger"], row["offset"], row["effective"]["trigger"], row["effective"]["trigger_name"]) == (
        "fajra001", -15, "fajra001", "Fajr - City A"
    )
    assert row["next"] is not None and row["time"] == ""
    bad = [
        {"name": "x", "when": clock("7:00")},
        {"name": "x", "when": clock("24:00")},
        {"name": "x", "when": clock("06:00"), "sound": "nope.wav"},
        {"name": "x", "when": clock("06:00"), "days": [7]},
        {"name": "x", "when": clock("06:00"), "ring_minutes": 7},
        {"name": "x", "when": clock("06:00"), "actions": [{"action": "nope0001", "offset": 0}]},
        {"name": "x", "when": clock("06:00"), "actions": [{"action": "lamp0001", "offset": None}]},  # v0.4: no "action's own" offset
        {"name": "x", "when": clock("06:00"), "actions": [{"action": "lamp0001", "offset": 0, "when": "later"}]},
        {"name": "x", "when": clock("06:00"), "devices": [{"device": "nope", "sound": None, "volume": None}]},
        {"name": "x", "when": clock("06:00"), "window": {"after": "05:00", "before": "09:00"}},
        {"name": "x", "when": {"kind": "trigger", "trigger": "nope0001", "offset": 0}},
        {"name": "x", "when": {"kind": "trigger", "trigger": "door0001", "offset": -5}},  # an event cannot ring before
        {"name": " ", "when": {"kind": "trigger", "trigger": "fajra001", "offset": 0}},  # a trigger alarm needs a name
        {"name": "x", "when": clock("06:00"), "conditions": {"condition": "and", "conditions": [{"condition": "state", "state": "on"}]}},
        {"name": "x", "when": clock("06:00"), "id": "mine0001"},
    ]
    for alarm in bad:
        assert await error(client, type="wakeup/alarm/add", person=sid, alarm=alarm) == "invalid_format", alarm
    assert len(subentry_data(entry)["alarms"]) == 2


async def test_alarm_update_store_and_subentry_parts(hass, hass_ws_client) -> None:
    entry = await v3_hub(hass)
    client, _ = await loaded(hass, entry, hass_ws_client=hass_ws_client)
    sid = sub_id(entry)
    alarm_id = await add(client, sid, name="Work", when=clock("06:00"), enabled=False)
    await hass.async_block_till_done()
    hub = entry.runtime_data
    # The entity-backed values go to the store: no reload.
    changes = {"when": clock("06:20"), "sound": "a3.wav", "enabled": True, "repeat": "mon_fri"}
    await ok(client, type="wakeup/alarm/update", person=sid, alarm=alarm_id, changes=changes)
    await hass.async_block_till_done()
    assert entry.runtime_data is hub
    assert hass.states.get(entity_id(hass, entry, f"alarm_{alarm_id}_time")).state == "06:20:00"
    assert hass.states.get(entity_id(hass, entry, f"alarm_{alarm_id}")).state == "on"
    assert hass.states.get(entity_id(hass, entry, f"alarm_{alarm_id}_repeat")).state == "mon_fri"
    # A name set in the entity settings gives way to the view's new name; definitions reload.
    switch = entity_id(hass, entry, f"alarm_{alarm_id}")
    er.async_get(hass).async_update_entity(switch, name="Old name")
    changes = {"name": "Early", "days": [4], "ring_minutes": 45, "snooze": {"enabled": False, "minutes": 5, "count": 0}}
    await ok(client, type="wakeup/alarm/update", person=sid, alarm=alarm_id, changes=changes)
    await hass.async_block_till_done()
    assert entry.runtime_data is not hub
    (stored,) = subentry_data(entry)["alarms"]
    assert (stored["name"], stored["days"], stored["ring_minutes"], stored["snooze"]["enabled"]) == ("Early", [4], 45, False)
    assert stored["when"] == clock("06:20") and stored["repeat"] == "mon_fri"  # kept in step with the store
    assert er.async_get(hass).async_get(switch).name is None
    # null resets a field to the person's default.
    await ok(client, type="wakeup/alarm/update", person=sid, alarm=alarm_id, changes={"ring_minutes": None, "snooze": None})
    await hass.async_block_till_done()
    (stored,) = subentry_data(entry)["alarms"]
    assert stored["ring_minutes"] is None and stored["snooze"] is None
    # A clock alarm becomes a trigger alarm: its entities change at the reload.
    when = {"kind": "trigger", "trigger": "fajra001", "offset": -10}
    await ok(client, type="wakeup/alarm/update", person=sid, alarm=alarm_id, changes={"when": when})
    await hass.async_block_till_done()
    (stored,) = subentry_data(entry)["alarms"]
    assert stored["when"] == when
    values = entry.runtime_data.store.alarm_values(sid, alarm_id)
    assert (values["trigger"], values["offset"]) == ("fajra001", -10)
    assert float(hass.states.get(entity_id(hass, entry, f"alarm_{alarm_id}_offset")).state) == -10
    with pytest.raises(KeyError):  # the time entity left with the clock
        entity_id(hass, entry, f"alarm_{alarm_id}_time")
    hub = entry.runtime_data
    await ok(client, type="wakeup/alarm/update", person=sid, alarm=alarm_id, changes={"when": {**when, "offset": -25}})
    await hass.async_block_till_done()
    assert entry.runtime_data is hub and entry.runtime_data.store.alarm_values(sid, alarm_id)["offset"] == -25
    bad = [
        {"when": {"kind": "trigger", "trigger": "door0001", "offset": -5}},
        {"window": {"after": "05:00", "before": "09:00"}},
        {"x": 1},
        {"id": "other001"},
        {"name": " "},
        {"actions": [{"action": "nope0001", "offset": 0}]},
        {"actions": [{"action": "lamp0001", "offset": None}]},
    ]
    for changes in bad:
        assert await error(client, type="wakeup/alarm/update", person=sid, alarm=alarm_id, changes=changes) == "invalid_format", changes
    assert await error(client, type="wakeup/alarm/update", person=sid, alarm="nope", changes={}) == "not_found"
    assert entry.runtime_data.store.alarm_values(sid, alarm_id)["offset"] == -25


async def test_delete_then_restore_by_id(hass, make_hub, hass_ws_client) -> None:
    entry = make_hub()
    client, _ = await loaded(hass, entry, hass_ws_client=hass_ws_client)
    sid = sub_id(entry)
    first = await add(client, sid, when=clock("05:10"), name="First")
    await hass.async_block_till_done()
    second = await add(client, sid, when=clock("05:20"), name="Second")
    await hass.async_block_till_done()
    assert await ok(client, type="wakeup/alarm/delete", person=sid, alarm=first) == {"alarm": first}
    await hass.async_block_till_done()
    assert await ok(client, type="wakeup/alarm/delete", person=sid, alarm=second) == {"alarm": second}
    await hass.async_block_till_done()
    assert await error(client, type="wakeup/alarm/delete", person=sid, alarm=first) == "not_found"
    # Undo of the first delete: by its ID, not the newest.
    assert await ok(client, type="wakeup/alarm/restore", person=sid, alarm=first) == {"alarm": first}
    await hass.async_block_till_done()
    snap = await subscribe(client)
    person = snap["people"][0]
    rows = [(a["config"]["id"], a["config"]["name"], a["time"], a["enabled"]) for a in person["alarms"]]
    assert rows == [(first, "First", "05:10", True)]
    assert [t["config"]["id"] for t in person["trash"]] == [second]
    assert await error(client, type="wakeup/alarm/restore", person=sid, alarm=first) == "not_found"
    assert await ok(client, type="wakeup/alarm/restore", person=sid) == {"alarm": second}  # the newest
    await hass.async_block_till_done()
    assert await error(client, type="wakeup/alarm/restore", person=sid) == "not_found"  # nothing left


# ----- people -------------------------------------------------------------------------------


async def test_person_update_merges_maps_and_checks_values(hass, make_hub, hass_ws_client) -> None:
    entry = make_hub()
    client, _ = await loaded(hass, entry, hass_ws_client=hass_ws_client)
    sid = sub_id(entry)
    controller = entry.runtime_data.controllers[sid]
    await ok(client, type="wakeup/person/update", person=sid, changes={"sound_on": {"a1.wav": False}, "volume": {PERSON: 0.4}})
    await ok(
        client,
        type="wakeup/person/update",
        person=sid,
        changes={"sound_on": {"a2.wav": False}, "ring_duration": "indefinite", "snooze_limit": 2, "ring_sound": {PERSON: "a1.wav"}},
    )
    await hass.async_block_till_done()
    assert controller.settings["sound_on"] == {"a1.wav": False, "a2.wav": False}  # merged item by item
    assert controller.setting("ring_duration") == "indefinite" and controller.setting("snooze_limit") == 2
    assert controller.device_volume(PERSON) == 0.4
    # The entities follow the store at once.
    assert hass.states.get(entity_id(hass, entry, "sound_a1_wav")).state == "off"
    assert float(hass.states.get(entity_id(hass, entry, "snooze_limit")).state) == 2
    await ok(client, type="wakeup/person/update", person=sid, changes={"volume": {PERSON: None}})
    assert controller.device_volume(PERSON) is None
    bad = [
        {"ring_duration": "7"},
        {"snooze_minutes": 31},
        {"snooze_minutes": True},
        {"offset_fajr": 2.5},  # a v0.2 key
        {"use_sensor": {FOCUS: False}},  # a v0.2 key
        {"action_on": {"nope": True}},
        {"place": "Nowhere"},
        {"place": "City A"},  # a place name: v0.4 takes ids only
        {"unknown": 1},
        {"ring_on": {"media_player.nowhere": False}},
        {"ring_sound": {PERSON: "nope.wav"}},
        {"city": "no-such-city"},  # a v0.2 key
        {"volume": {PERSON: 1.5}},
    ]
    for changes in bad:
        assert await error(client, type="wakeup/person/update", person=sid, changes=changes) == "invalid_format", changes
    assert controller.setting("snooze_minutes") == 5


async def test_unknown_person_is_not_found(hass, make_hub, hass_ws_client) -> None:
    entry = make_hub()
    client, _ = await loaded(hass, entry, hass_ws_client=hass_ws_client)
    commands = [
        {"type": "wakeup/alarm/add", "alarm": {"name": "x", "when": {"kind": "clock", "time": "06:00"}}},
        {"type": "wakeup/condition_sets/set", "sets": [], "default_conditions": []},
        {"type": "wakeup/asleep/set", "asleep": {"condition": "and", "conditions": [], "places": {}}},
        {"type": "wakeup/conditions/check", "conditions": {"condition": "and", "conditions": []}},
        {"type": "wakeup/actions/set", "actions": []},
        {"type": "wakeup/action/test", "action": "a"},
        {"type": "wakeup/alarm/update", "alarm": "a", "changes": {}},
        {"type": "wakeup/alarm/delete", "alarm": "a"},
        {"type": "wakeup/alarm/restore"},
        {"type": "wakeup/person/update", "changes": {}},
        {"type": "wakeup/person/remove"},
        {"type": "wakeup/devices/set", "devices": []},
        {"type": "wakeup/ring/stop"},
        {"type": "wakeup/ring/snooze"},
        {"type": "wakeup/ring/test"},
    ]
    for command in commands:
        assert await error(client, person="nobody", **command) == "not_found", command
    await hass.config_entries.async_unload(entry.entry_id)
    assert await error(client, type="wakeup/ring/stop", person=sub_id(entry)) == "not_found"  # no hub
    assert await error(client, type="wakeup/targets") == "not_found"


async def test_person_add_and_remove(hass, make_hub, hass_ws_client, hass_read_only_access_token) -> None:
    hass.states.async_set("person.blake", "home", {"friendly_name": "Blake"})
    entry = make_hub()
    client, reader = await loaded(hass, entry, hass_read_only_access_token, hass_ws_client=hass_ws_client)
    # A user who is not an admin adds only the person linked to them (tests/test_permissions.py).
    assert await error(reader, type="wakeup/person/add", entity="person.blake") == "unauthorized"
    added = (await ok(client, type="wakeup/person/add", entity="person.blake"))["person"]
    await hass.async_block_till_done()
    subentry = entry.subentries[added]
    assert (subentry.title, subentry.unique_id, subentry.subentry_type) == ("Blake", "person.blake", "person")
    assert dict(subentry.data) == new_person(hass, "person.blake", {})[1]  # as the config flow adds one
    assert added in entry.runtime_data.controllers
    assert await error(client, type="wakeup/person/add", entity="person.blake") == "invalid_format"
    assert await error(client, type="wakeup/person/add", entity="person.nobody") == "not_found"
    assert await error(client, type="wakeup/person/add", entity="light.blake") == "invalid_format"
    assert await error(reader, type="wakeup/person/remove", person=added) == "unauthorized"
    assert await ok(client, type="wakeup/person/remove", person=added) == {}
    await hass.async_block_till_done()
    assert added not in entry.subentries and added not in entry.runtime_data.controllers


# ----- devices, groups, sensors -------------------------------------------------------------


async def test_devices_set_keeps_ids_and_validates(hass, make_hub, hass_ws_client, hass_read_only_access_token) -> None:
    phone, _tracker, _calls = add_phone(hass, "Bedside Tab", "Android")
    hass.states.async_set("media_player.bedside", "idle", {"friendly_name": "Bedside speaker"})
    hass.states.async_set("siren.hall", "off", {"friendly_name": "Hall siren"})
    hass.states.async_set("script.chime", "off")
    entry = make_hub([{"id": "d0", "entity": PERSON, "way": "phone", "volume": 0.5}])
    client, reader = await loaded(hass, entry, hass_read_only_access_token, hass_ws_client=hass_ws_client)
    sid = sub_id(entry)
    await ok(client, type="wakeup/person/update", person=sid, changes={"volume": {PERSON: 0.9}})
    devices = [
        {"id": "d0", "entity": PERSON, "way": "phone", "volume": 0.3, "tone": "ignored"},
        {"device_id": phone.id, "way": "phone", "open_view": "sound", "alarm_stream_max": False},
        {"entity": "media_player.bedside", "way": "tts", "message": " Up! ", "tts_engine": "tts.cloud", "repeat_seconds": 60},
        {"entity": "siren.hall", "way": "script", "script": "script.chime"},
        {"entity": "script.chime"},
    ]
    assert await error(reader, type="wakeup/devices/set", person=sid, devices=devices) == "unauthorized"
    assert await ok(client, type="wakeup/devices/set", person=sid, devices=devices) == {}
    await hass.async_block_till_done()
    stored = subentry_data(entry)["ring_devices"]
    assert stored[0] == {"id": "d0", "entity": PERSON, "way": "phone", "sounds": [], "volume": 0.3, "repeat_seconds": None}
    assert stored[1]["device_id"] == phone.id and stored[1]["open_view"] == "sound" and stored[1]["alarm_stream_max"] is False
    assert len(stored[1]["id"]) == 8  # a new id
    assert stored[2]["message"] == "Up!" and stored[2]["tts_engine"] == "tts.cloud" and stored[2]["repeat_seconds"] == 60
    assert stored[3]["way"] == "script" and stored[3]["script"] == "script.chime"
    assert stored[4]["way"] == "script" and stored[4]["script"] == "script.chime"
    # The volume changed here: the dashboard's value gives way (as Reconfigure).
    assert entry.runtime_data.controllers[sid].device_volume(PERSON) == 0.3
    snap = await subscribe(client)
    by_key = {d["key"]: d for d in snap["people"][0]["devices"]}
    assert by_key[phone.id]["target"] == "phone" and by_key[phone.id]["os"] == "android"
    assert by_key[phone.id]["label"] == "Bedside Tab"
    assert by_key["media_player.bedside"]["target"] == "media_player" and by_key["media_player.bedside"]["os"] is None
    assert by_key["script.chime"]["config"] == stored[4]

    bad = [
        [{"entity": "siren.hall", "way": "phone"}],  # a way the target cannot use
        [{"entity": "media_player.bedside", "way": "script"}],  # the script way needs a script
        [{"entity": PERSON, "device_id": phone.id}],  # two targets
        [{"way": "phone"}],  # no target
        [{"entity": PERSON}, {"entity": PERSON}],  # twice
        [{"id": "x", "entity": PERSON}, {"id": "x", "entity": "siren.hall"}],  # the same id
        [{"device_id": "not-a-phone"}],
        [{"entity": "light.bedside"}],
        [{"entity": PERSON, "volume": 2}],
        [{"entity": PERSON, "way": "shout"}],
    ]
    for devices in bad:
        assert await error(client, type="wakeup/devices/set", person=sid, devices=devices) == "invalid_format", devices
    assert subentry_data(entry)["ring_devices"] == stored


async def test_removed_commands_are_gone(hass, make_hub, hass_ws_client) -> None:
    """groups/set and sensors/set left in v0.3 (wake groups are actions, asleep sensors conditions),
    conditions/set in v0.4 (condition_sets/set)."""
    entry = make_hub()
    client, _ = await loaded(hass, entry, hass_ws_client=hass_ws_client)
    sid = sub_id(entry)
    assert await error(client, type="wakeup/groups/set", person=sid, groups=[]) == "unknown_command"
    assert await error(client, type="wakeup/sensors/set", person=sid, asleep_sensors=[], asleep_mode="any") == "unknown_command"
    conditions = {"condition": "and", "conditions": []}
    assert await error(client, type="wakeup/conditions/set", person=sid, conditions=conditions) == "unknown_command"  # v0.4


# ----- ringing ------------------------------------------------------------------------------


async def test_ring_test_one_device_snooze_and_stop(hass, make_hub, hass_ws_client, freezer) -> None:
    assert await async_setup_component(hass, DOMAIN, {})
    client, sub = await hass_ws_client(hass), await hass_ws_client(hass)  # before the clock moves (L7)
    freezer.move_to(local(2026, 11, 26, 6, 0))
    tab, _tracker, tab_calls = add_phone(hass, "Bedside Tab", "Android")
    kitchen, _tracker2, kitchen_calls = add_phone(hass, "Kitchen Tab", "Android")
    entry = make_hub(
        [
            {"id": "d1", "device_id": tab.id, "way": "phone"},
            {"id": "d2", "device_id": kitchen.id, "way": "phone"},
        ]
    )
    await setup_entry(hass, entry)
    sid = sub_id(entry)
    await ok(client, type="wakeup/person/update", person=sid, changes={"ring_on": {kitchen.id: False}})
    assert await error(client, type="wakeup/ring/test", person=sid, device="nope") == "not_found"
    assert await ok(client, type="wakeup/ring/test", person=sid, device="d2") == {}  # off, but tested on its own
    assert messages(kitchen_calls)[1] == "Wake up, it is 06:00" and tab_calls == []
    snap = await subscribe(sub)
    ring = snap["people"][0]["ring"]
    assert ring["kind"] == "test" and ring["devices"] == ["Kitchen Tab"]

    # A reload restores the test ring on the same one device.
    kitchen_calls.clear()
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert messages(kitchen_calls)[1] == "Wake up, it is 06:00" and tab_calls == []

    assert await ok(client, type="wakeup/ring/snooze", person=sid) == {"done": True}
    assert await ok(client, type="wakeup/ring/snooze", person=sid) == {"done": False}  # snoozed already
    snap = await latest(hass, sub)
    assert snap["people"][0]["state"] == "snoozed" and snap["people"][0]["ring"]["snoozes_left"] == 2
    assert await ok(client, type="wakeup/ring/stop", person=sid) == {"done": True}
    assert await ok(client, type="wakeup/ring/stop", person=sid) == {"done": False}
    snap = await latest(hass, sub)
    assert snap["people"][0]["state"] == "idle" and snap["people"][0]["ring"] is None
    count = len(kitchen_calls)
    await move(hass, freezer, local(2026, 11, 26, 6, 2))
    assert len(kitchen_calls) == count

    # No snoozes left: refused, the ring goes on.
    await ok(client, type="wakeup/person/update", person=sid, changes={"snooze_limit": 0})
    assert await ok(client, type="wakeup/ring/test", person=sid) == {}  # every enabled device: the tab
    assert messages(tab_calls)[1] == "Wake up, it is 06:02"
    assert await ok(client, type="wakeup/ring/snooze", person=sid) == {"done": False}
    assert hass.states.get(entity_id(hass, entry, "alarm_state")).state == "ringing"
    await ok(client, type="wakeup/ring/stop", person=sid)


# ----- pickers, appearance, hub, frontend -----------------------------------------------------


async def test_targets(hass, make_hub, hass_ws_client, hass_read_only_access_token) -> None:
    phone, tracker, _calls = add_phone(hass, "Bedside Tab", "iOS")
    hass.states.async_set("person.blake", "home", {"friendly_name": "Blake", "user_id": "u_blake", "device_trackers": [tracker]})
    hass.states.async_set("media_player.bedside", "idle", {"friendly_name": "Bedside speaker", "supported_features": 4})
    hass.states.async_set("siren.hall", "off", {"friendly_name": "Hall siren", "available_tones": ["bell", "horn"]})
    entry = make_hub()
    client, reader = await loaded(hass, entry, hass_read_only_access_token, hass_ws_client=hass_ws_client)
    assert set(await ok(reader, type="wakeup/targets")) == TARGETS  # v0.4: any user (the setup flow)
    targets = await ok(client, type="wakeup/targets")
    assert set(targets) == TARGETS
    assert {p["entity"]: p["added"] for p in targets["people"]} == {PERSON: True, "person.blake": False}
    # The setup flow: the user linked to each person and the person's Companion phones (by tracker).
    blake = next(p for p in targets["people"] if p["entity"] == "person.blake")
    assert (blake["user_id"], blake["phones"]) == ("u_blake", [phone.id])
    assert next(p for p in targets["people"] if p["entity"] == PERSON)["phones"] == []
    assert targets["phones"] == [{"device_id": phone.id, "name": "Bedside Tab", "os": "ios"}]
    assert targets["media_players"] == [
        {"entity": "media_player.bedside", "name": "Bedside speaker", "alexa": False, "announce": False, "volume": True}
    ]
    assert targets["sirens"] == [{"entity": "siren.hall", "name": "Hall siren", "tones": ["bell", "horn"]}]
    assert any(s["entity"] == "script.wake_up" for s in targets["scripts"])


async def test_appearance_home_and_per_user(
    hass, make_hub, hass_ws_client, hass_read_only_access_token, hass_read_only_user
) -> None:
    entry = make_hub()
    admin, reader = await loaded(hass, entry, hass_read_only_access_token, hass_ws_client=hass_ws_client)
    reader_sub = await hass_ws_client(hass, hass_read_only_access_token)
    assert (await subscribe(reader_sub))["admin"] is False
    assert await error(reader, type="wakeup/appearance/set", scope="home", accent="#112233", mode="dark") == "unauthorized"
    assert await ok(reader, type="wakeup/appearance/set", scope="me", accent="#AABBCC", mode="light") == {}
    snap = await latest(hass, reader_sub)
    assert snap["appearance"] == {"home": {"accent": "theme", "mode": "auto"}, "me": {"accent": "#aabbcc", "mode": "light"}}
    assert await ok(admin, type="wakeup/appearance/set", scope="home", accent="#112233", mode="dark") == {}
    snap = await latest(hass, reader_sub)
    assert snap["appearance"]["home"] == {"accent": "#112233", "mode": "dark"}
    admin_snap = await subscribe(admin)
    assert admin_snap["appearance"] == {"home": {"accent": "#112233", "mode": "dark"}, "me": None}
    for bad in ({"accent": "red", "mode": "dark"}, {"accent": "#12345", "mode": "dark"}, {"accent": "theme", "mode": "dim"}):
        assert await error(reader, type="wakeup/appearance/set", scope="me", **bad) == "invalid_format", bad
    # Stored in the hub's store: kept over a reload, and the people are untouched.
    await hass.config_entries.async_reload(entry.entry_id)
    store = entry.runtime_data.store
    assert store.appearance_user(hass_read_only_user.id) == {"accent": "#aabbcc", "mode": "light"}
    assert set(store.data["people"]) == {sub_id(entry)}
    # Clear: the user's own colours go, the home's apply again.
    assert await error(reader, type="wakeup/appearance/set", scope="me") == "invalid_format"
    assert await error(reader, type="wakeup/appearance/set", scope="me", clear=True, mode="dark") == "invalid_format"
    assert await error(admin, type="wakeup/appearance/set", scope="home", clear=True) == "invalid_format"
    reader_sub = await hass_ws_client(hass, hass_read_only_access_token)
    reader = await hass_ws_client(hass, hass_read_only_access_token)
    await subscribe(reader_sub)
    assert await ok(reader, type="wakeup/appearance/set", scope="me", clear=True) == {}
    snap = await latest(hass, reader_sub)
    assert snap["appearance"] == {"home": {"accent": "#112233", "mode": "dark"}, "me": None}
    assert entry.runtime_data.store.appearance_user(hass_read_only_user.id) is None


async def test_hub_update_and_the_panel(hass, make_hub, hass_ws_client, hass_read_only_access_token) -> None:
    entry = make_hub()
    client, reader = await loaded(hass, entry, hass_read_only_access_token, hass_ws_client=hass_ws_client)
    panel = hass.data[DATA_PANELS]["wakeup"]
    assert panel.sidebar_title == "Wake-up" and panel.sidebar_icon == "mdi:alarm" and not panel.require_admin
    assert panel.config["_panel_custom"]["name"] == "wakeup-panel"
    assert panel.config["_panel_custom"]["module_url"] == f"/wakeup_static/wakeup.js?v={await version(hass)}"
    assert await error(reader, type="wakeup/hub/update", changes={"panel": False}) == "unauthorized"
    changes = {"panel": False, "typed": [" chime ", "default", "chime"]}
    assert await ok(client, type="wakeup/hub/update", changes=changes) == {}
    await hass.async_block_till_done()
    assert "wakeup" not in hass.data[DATA_PANELS]
    assert entry.options["sounds"] == ["chime", "default"] and entry.options["triggers"] == []
    assert entry.options["home_zone"] == "zone.home" and entry.options["panel"] is False
    snap = await subscribe(client)
    assert snap["hub"]["typed"] == ["chime", "default"] and snap["hub"]["panel"] is False
    await ok(client, type="wakeup/hub/update", changes={"panel": True})
    await hass.async_block_till_done()
    assert "wakeup" in hass.data[DATA_PANELS]
    assert await error(client, type="wakeup/hub/update", changes={"prayer_entry": "nowhere"}) == "invalid_format"  # gone
    assert await error(client, type="wakeup/hub/update", changes={"home_zone": "light.x"}) == "invalid_format"
    # A reload keeps the same panel registered all the time (an open view keeps its panel).
    kept = hass.data[DATA_PANELS]["wakeup"]
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    assert hass.data[DATA_PANELS]["wakeup"] is kept
    # Disabled: the panel goes; enabled again: it is back; removed: it goes.
    assert await hass.config_entries.async_set_disabled_by(entry.entry_id, ConfigEntryDisabler.USER)
    await hass.async_block_till_done()
    assert "wakeup" not in hass.data[DATA_PANELS]
    await hass.config_entries.async_set_disabled_by(entry.entry_id, None)
    await hass.async_block_till_done()
    assert "wakeup" in hass.data[DATA_PANELS]
    await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()
    assert "wakeup" not in hass.data[DATA_PANELS]


async def test_start_listener_is_removed_only_while_pending(hass, make_hub) -> None:
    """Set up before Home Assistant has started: the one-time start listener is removed on an
    unload before the start, and not removed again after it fired (HA logged an error, P4.S6).
    Checked through core's logger, not caplog (the start check runs pytest with -p no:logging)."""
    message = "Unable to remove unknown job listener"
    entry = make_hub()
    hass.set_state(CoreState.not_running)
    before = hass.bus.async_listeners().get(EVENT_HOMEASSISTANT_STARTED, 0)
    with patch.object(core._LOGGER, "exception", wraps=core._LOGGER.exception) as logged:
        # Unloaded before the start: the pending listener goes.
        await setup_entry(hass, entry)
        assert hass.bus.async_listeners().get(EVENT_HOMEASSISTANT_STARTED, 0) == before + 1
        await hass.config_entries.async_unload(entry.entry_id)
        assert hass.bus.async_listeners().get(EVENT_HOMEASSISTANT_STARTED, 0) == before
        # Set up again, started, then reloaded: the fired listener is not removed a second time.
        await setup_entry(hass, entry)
        hass.set_state(CoreState.running)
        hass.bus.async_fire(EVENT_HOMEASSISTANT_STARTED)
        await hass.async_block_till_done()
        await hass.config_entries.async_reload(entry.entry_id)
        await hass.async_block_till_done()
        assert not [c for c in logged.call_args_list if message in str(c.args[0])]


async def test_static_path_and_card_module_are_registered(hass, hass_client) -> None:
    assert await async_setup_component(hass, DOMAIN, {})
    assert f"/wakeup_static/wakeup.js?v={await version(hass)}" in hass.data[DATA_EXTRA_MODULE_URL].urls
    prefixes = {r.canonical for r in hass.http.app.router.resources()}
    assert "/wakeup_static" in prefixes
    http = await hass_client()
    response = await http.get("/wakeup_static/no-such-file.js")
    assert response.status == 404  # a missing file fails nothing


async def test_commands_wait_for_a_reload_in_progress(hass, make_hub, hass_ws_client) -> None:
    """Two reloading commands sent back to back: the second waits for the first one's reload."""
    hass.states.async_set("person.blake", "home", {"friendly_name": "Blake"})
    hass.states.async_set("person.casey", "home", {"friendly_name": "Casey"})
    entry = make_hub()
    client, _ = await loaded(hass, entry, hass_ws_client=hass_ws_client)
    sub = await hass_ws_client(hass)
    await subscribe(sub)
    sid = sub_id(entry)
    sent = [
        {"type": "wakeup/alarm/add", "person": sid, "alarm": {"name": "One", "when": clock("06:10")}},
        {"type": "wakeup/alarm/add", "person": sid, "alarm": {"name": "Two", "when": clock("06:20")}},
        {"type": "wakeup/person/add", "entity": "person.blake"},
        {"type": "wakeup/person/add", "entity": "person.casey"},
    ]
    for msg in sent:
        await client.send_json_auto_id(msg)  # no waiting for the answers in between
    answers = [await client.receive_json() for _ in sent]
    assert all(a["success"] for a in answers), answers
    snap = await latest(hass, sub)
    assert snap["loaded"]
    people = {p["person"]: p for p in snap["people"]}
    assert set(people) == {PERSON, "person.blake", "person.casey"}
    assert [a["config"]["name"] for a in people[PERSON]["alarms"]] == ["One", "Two"]


# ----- review 32c ---------------------------------------------------------------------------


async def test_alarm_with_a_removed_sound_can_still_be_saved(hass, make_hub, hass_ws_client) -> None:
    """The editor sends every field: an unchanged sound the hub no longer has must not block the rest."""
    entry = make_hub()
    client, _ = await loaded(hass, entry, hass_ws_client=hass_ws_client)
    sid = sub_id(entry)
    alarm_id = await add(client, sid, name="Work", when=clock("06:00"), sound="a3.wav")
    await hass.async_block_till_done()
    await ok(client, type="wakeup/hub/update", changes={"typed": ["a1.wav", "a2.wav"]})
    await hass.async_block_till_done()
    assert "a3.wav" not in entry.runtime_data.sounds
    controller = entry.runtime_data.controllers[sid]
    editor = {"name": "Work", "when": clock("06:40"), "repeat": "every_day", "days": [], "sound": "a3.wav", "enabled": True}
    await ok(client, type="wakeup/alarm/update", person=sid, alarm=alarm_id, changes=editor)
    await hass.async_block_till_done()
    controller = entry.runtime_data.controllers[sid]
    assert controller.alarm_setting(alarm_id, "time") == "06:40:00"
    # Choosing a sound the hub does not have is still refused, and nothing is written.
    bad = {"when": clock("07:00"), "sound": "nope.wav"}
    assert await error(client, type="wakeup/alarm/update", person=sid, alarm=alarm_id, changes=bad) == "invalid_format"
    assert controller.alarm_setting(alarm_id, "time") == "06:40:00"


async def test_a_bad_value_beside_a_good_one_writes_nothing(hass, make_hub, hass_ws_client) -> None:
    entry = make_hub()
    client, _ = await loaded(hass, entry, hass_ws_client=hass_ws_client)
    sid = sub_id(entry)
    controller = entry.runtime_data.controllers[sid]
    changes = {"snooze_minutes": 9, "ring_duration": "7", "use_sensor": {FOCUS: False}}
    assert await error(client, type="wakeup/person/update", person=sid, changes=changes) == "invalid_format"
    assert controller.setting("snooze_minutes") == 5 and controller.setting("ring_duration") == "30"
    assert controller.map_value("use_sensor", FOCUS, True) is True


async def test_ring_test_that_does_not_start_is_refused(hass, make_hub, hass_ws_client) -> None:
    """The view said "Test ring sent" for a test that a real alarm or switched-off devices stopped."""
    entry = make_hub([{"id": "d0", "entity": PERSON, "way": "script", "script": "script.wake_up"}])
    client, _ = await loaded(hass, entry, hass_ws_client=hass_ws_client)
    sid = sub_id(entry)
    controller = entry.runtime_data.controllers[sid]
    await ok(client, type="wakeup/person/update", person=sid, changes={"ring_on": {PERSON: False}})
    assert await error(client, type="wakeup/ring/test", person=sid) == "not_allowed"  # every device off
    await ok(client, type="wakeup/person/update", person=sid, changes={"ring_on": {PERSON: True}})
    assert await controller.async_ring("Work", "clock")  # a real alarm (Alex is asleep: Focus on)
    assert await error(client, type="wakeup/ring/test", person=sid) == "not_allowed"
    assert controller.ring is not None and controller.ring.kind == "clock"  # the real ring goes on
    await ok(client, type="wakeup/ring/stop", person=sid)


async def test_undo_of_a_removed_device_keeps_its_dashboard_volume(hass, make_hub, hass_ws_client) -> None:
    hass.states.async_set("media_player.bedside", "idle", {"friendly_name": "Bedside speaker"})
    speaker = {"id": "d1", "entity": "media_player.bedside", "way": "media", "volume": 0.5}
    entry = make_hub([{"id": "d0", "entity": PERSON, "way": "phone"}, speaker])
    client, _ = await loaded(hass, entry, hass_ws_client=hass_ws_client)
    sid = sub_id(entry)
    await ok(client, type="wakeup/person/update", person=sid, changes={"volume": {"media_player.bedside": 0.3}})
    phone = {"id": "d0", "entity": PERSON, "way": "phone"}
    await ok(client, type="wakeup/devices/set", person=sid, devices=[phone])  # removed
    await hass.async_block_till_done()
    await ok(client, type="wakeup/devices/set", person=sid, devices=[phone, speaker])  # Undo
    await hass.async_block_till_done()
    assert entry.runtime_data.controllers[sid].device_volume("media_player.bedside") == 0.3


# ----- v0.3: triggers, conditions, actions (P3.S5) ------------------------------------------------


async def test_trigger_views(hass, hass_ws_client) -> None:
    missing = {"id": "gone0001", "label": "Sunrise", "place": None, "kind": "entity_time", "entity": "sensor.nowhere", "attribute": None}
    entry = await v3_hub(hass)
    hass.config_entries.async_update_entry(entry, options={**entry.options, "triggers": [*V3_TRIGGERS, missing]})
    fajr_at = dt_util.parse_datetime(hass.states.get(FAJR_A).state)
    client, _ = await loaded(hass, entry, hass_ws_client=hass_ws_client)
    sid = sub_id(entry)
    alarm_id = await add(client, sid, name="Fajr", when={"kind": "trigger", "trigger": "fajra001", "offset": -15})
    await hass.async_block_till_done()
    snap = await subscribe(client)
    (place,) = snap["hub"]["places"]
    assert set(place) == PLACE_VIEW
    assert place == {"id": CITY_A_ID, "name": "City A", "triggers": 1, "people": [], "missing": []}
    fajr, door, gone = snap["hub"]["triggers"]
    assert set(fajr) == TRIGGER_VIEW
    assert fajr["config"] == {**V3_TRIGGERS[0], "place": CITY_A_ID} and fajr["name"] == "Fajr - City A"  # version 4: the place id
    assert dt_util.parse_datetime(fajr["value"]) == fajr_at and dt_util.parse_datetime(fajr["next"]) == fajr_at
    assert fajr["estimated"] is False and fajr["error"] is None
    assert fajr["used_by"] == [{"person": sid, "alarm": alarm_id, "name": "Fajr"}]
    assert door["name"] == "Door opened" and door["next"] is None and door["value"] is None and door["used_by"] == []
    assert gone["error"] == "entity not found" and gone["next"] is None
    (row,) = snap["people"][0]["alarms"]
    assert dt_util.parse_datetime(row["next"]) == fajr_at - timedelta(minutes=15)


async def test_triggers_set_checks_and_saves(hass, hass_ws_client, hass_read_only_access_token) -> None:
    entry = await v3_hub(hass)
    client, reader = await loaded(hass, entry, hass_read_only_access_token, hass_ws_client=hass_ws_client)
    sid = sub_id(entry)
    await add(client, sid, name="Fajr", when={"kind": "trigger", "trigger": "fajra001", "offset": -15})
    await hass.async_block_till_done()
    lux = {"label": "Sunlight", "place": None, "kind": "event", "trigger": {"platform": "numeric_state", "entity_id": "sensor.outdoor_lux", "above": 2000}}
    fajr = {**V3_TRIGGERS[0], "place": CITY_A_ID}
    new = [fajr, lux]
    assert await error(reader, type="wakeup/triggers/set", triggers=new) == "unauthorized"
    # v0.4: place ids only; a place name is refused (P4.S4 ended #56's mapping).
    answer = await ws(client, type="wakeup/triggers/set", triggers=[V3_TRIGGERS[0], lux])
    assert answer["error"]["code"] == "invalid_format" and "City A" in answer["error"]["message"]
    assert await ok(client, type="wakeup/triggers/set", triggers=new) == {}
    await hass.async_block_till_done()
    saved = entry.options["triggers"]
    assert saved[0] == fajr and saved[1]["label"] == "Sunlight" and len(saved[1]["id"]) == 8  # a new id
    snap = await subscribe(client)
    assert [t["name"] for t in snap["hub"]["triggers"]] == ["Fajr - City A", "Sunlight"]
    # A trigger an alarm still uses cannot go; the answer names the alarm.
    answer = await ws(client, type="wakeup/triggers/set", triggers=[lux | {"id": saved[1]["id"]}])
    assert answer["error"]["code"] == "not_allowed" and "Fajr" in answer["error"]["message"]
    # Neither can it become an event trigger while the alarm rings before it.
    event = {**V3_TRIGGERS[1], "id": "fajra001"}
    assert await error(client, type="wakeup/triggers/set", triggers=[event]) == "not_allowed"
    bad_platform = {"label": "Clock", "place": None, "kind": "event", "trigger": {"platform": "time", "at": "06:00"}}
    answer = await ws(client, type="wakeup/triggers/set", triggers=[fajr, bad_platform])
    assert answer["error"]["code"] == "invalid_format" and "Clock" in answer["error"]["message"]
    no_limit = {"label": "Dark", "place": None, "kind": "event", "trigger": {"platform": "numeric_state", "entity_id": "sensor.outdoor_lux"}}
    answer = await ws(client, type="wakeup/triggers/set", triggers=[fajr, no_limit])
    assert answer["error"]["code"] == "invalid_format" and "Dark" in answer["error"]["message"]
    twice = [fajr, fajr]
    assert await error(client, type="wakeup/triggers/set", triggers=twice) == "invalid_format"
    assert entry.options["triggers"] == saved


async def test_trigger_preview(hass, hass_ws_client, hass_read_only_access_token) -> None:
    entry = await v3_hub(hass)
    client, reader = await loaded(hass, entry, hass_read_only_access_token, hass_ws_client=hass_ws_client)
    fajr_at = dt_util.parse_datetime(hass.states.get(FAJR_A).state)
    preview = await ok(client, type="wakeup/trigger/preview", trigger=V3_TRIGGERS[0])
    assert preview["ok"] is True and preview["error"] is None
    assert dt_util.parse_datetime(preview["value"]) == fajr_at and dt_util.parse_datetime(preview["next"]) == fajr_at
    missing = {**V3_TRIGGERS[0], "entity": "sensor.nowhere"}
    preview = await ok(client, type="wakeup/trigger/preview", trigger=missing)
    assert preview["ok"] is False and preview["error"]
    assert (await ok(client, type="wakeup/trigger/preview", trigger=V3_TRIGGERS[1]))["ok"] is True
    unsaved = {k: v for k, v in V3_TRIGGERS[1].items() if k != "id"}  # a trigger not saved yet has no id
    assert (await ok(client, type="wakeup/trigger/preview", trigger=unsaved))["ok"] is True
    assert (await ok(reader, type="wakeup/trigger/preview", trigger=unsaved))["ok"] is True  # v0.4: any user (the setup flow)


async def test_condition_sets_set_copies_what_a_removed_set_held(hass, hass_ws_client, hass_read_only_access_token, hass_read_only_user) -> None:
    entry = await v3_hub(hass)
    client, reader = await loaded(hass, entry, hass_read_only_access_token, hass_ws_client=hass_ws_client)
    sid = sub_id(entry)
    # Version 5: the v0.4 default set became Asleep, so the library starts empty; "Night" stands in for it.
    assert subentry_data(entry)["condition_sets"] == []
    asleep = {"id": "night001", "name": "Night", **FOCUS_SET}
    bed = {"id": "bedset01", "name": "In bed", "condition": "or", "conditions": [{"condition": "state", "entity_id": BED, "state": "on"}]}
    sets = [asleep, bed]
    assert await error(reader, type="wakeup/condition_sets/set", person=sid, sets=sets, default_conditions=[asleep["id"]]) == "unauthorized"
    hass.states.async_set(PERSON, "home", {"friendly_name": "Alex", "user_id": hass_read_only_user.id})  # now the reader's own
    assert await ok(reader, type="wakeup/condition_sets/set", person=sid, sets=sets, default_conditions=[asleep["id"]]) == {"copied": []}
    await hass.async_block_till_done()
    assert subentry_data(entry)["condition_sets"] == sets
    # Alarms and entries use the set by reference; the snapshot says who.
    work = await add(client, sid, name="Work", when=clock("06:00"), conditions={"set": "bedset01"},
                     actions=[{"action": "lamp0001", "offset": -10, "conditions": {"set": "bedset01"}}])  # fmt: skip
    await hass.async_block_till_done()
    snap = await subscribe(client)
    views = {v["config"]["id"]: v for v in snap["people"][0]["condition_sets"]}
    assert views["bedset01"]["used_by"] == [{"alarm": work, "name": "Work"}, {"alarm": work, "name": "Work", "action": "lamp0001"}]
    assert set(views["bedset01"]) == CONDITION_SET_VIEW
    assert views["bedset01"]["default"] is False and views[asleep["id"]]["default"] is True
    assert views["bedset01"]["text"] == "Alex bed is on"
    (row,) = snap["people"][0]["alarms"]
    assert row["effective"]["conditions_text"] == "Alex bed is on"
    assert row["effective"]["actions"][0]["conditions_text"] == "Alex bed is on"
    # A new set without an id gets one; the default can move to it. Removing "In bed" copies it in.
    focus = {"name": "Focus", "condition": "and", "conditions": [{"condition": "state", "entity_id": FOCUS, "state": "on"}]}
    answer = await ok(client, type="wakeup/condition_sets/set", person=sid, sets=[asleep, {**focus, "id": "focus001"}], default_conditions=["focus001"])
    assert answer == {"copied": ["Work", "Work: Bedside lamp"]}
    await hass.async_block_till_done()
    data = subentry_data(entry)
    assert data["default_conditions"] == ["focus001"] and [s["name"] for s in data["condition_sets"]] == ["Night", "Focus"]
    (stored,) = data["alarms"]
    inline = {"condition": "or", "conditions": bed["conditions"]}
    assert stored["conditions"] == inline and stored["actions"][0]["conditions"] == inline  # nothing rings differently
    answer = await ok(client, type="wakeup/condition_sets/set", person=sid, sets=[*data["condition_sets"], {**focus, "name": "Late"}], default_conditions=["focus001"])
    await hass.async_block_till_done()
    assert len(subentry_data(entry)["condition_sets"][2]["id"]) == 8  # a new id
    refused = {"id": "lux00001", "name": "Dark", "condition": "and", "conditions": [{"condition": "numeric_state", "entity_id": "sensor.bedroom_lux"}]}
    bad = [
        ([asleep, refused], [asleep["id"]]),  # Home Assistant refuses an item: its text names the set
        ([asleep], ["gone0001"]),  # a default condition must be one of them
        ([asleep, {**bed, "name": "night "}], [asleep["id"]]),  # names unique ignoring case
        ([{**asleep, "condition": "xor"}], [asleep["id"]]),
    ]
    before = subentry_data(entry)["condition_sets"]
    for sets, default in bad:
        answer = await ws(client, type="wakeup/condition_sets/set", person=sid, sets=sets, default_conditions=default)
        assert answer["error"]["code"] == "invalid_format", sets
    answer = await ws(client, type="wakeup/condition_sets/set", person=sid, sets=[asleep, refused], default_conditions=[asleep["id"]])
    assert "Dark" in answer["error"]["message"] and "above" in answer["error"]["message"]
    assert subentry_data(entry)["condition_sets"] == before


async def test_places_set_and_add(hass, hass_ws_client, hass_read_only_access_token) -> None:
    entry = await v3_hub(hass)
    client, reader = await loaded(hass, entry, hass_read_only_access_token, hass_ws_client=hass_ws_client)
    sid = sub_id(entry)
    # Any user adds a place; a name that exists (ignoring case) is refused.
    city_b = (await ok(reader, type="wakeup/places/add", name=" City B "))["place"]
    await hass.async_block_till_done()
    assert entry.options["places"][-1] == {"id": city_b, "name": "City B"}
    assert await error(reader, type="wakeup/places/add", name="city b") == "not_allowed"
    assert await error(reader, type="wakeup/places/add", name=" ") == "invalid_format"
    await ok(client, type="wakeup/person/update", person=sid, changes={"place": city_b})
    snap = await subscribe(client)
    places = {p["name"]: p for p in snap["hub"]["places"]}
    assert places["City B"] == {"id": city_b, "name": "City B", "triggers": 0, "people": ["Alex"], "missing": ["Fajr"]}
    assert places["City A"]["missing"] == [] and snap["people"][0]["place"] == city_b
    # A "Fajr" of another kind in City B is no counterpart (resolve_trigger compares label and kind):
    # Fajr stays missing there, and Alex's Fajr alarm stays held.
    door_fajr = {"label": "fajr ", "place": city_b, "kind": "event", "trigger": {"platform": "state", "entity_id": DOOR, "to": "on"}}
    await ok(reader, type="wakeup/triggers/add", trigger=door_fajr)
    await hass.async_block_till_done()
    snap = await subscribe(client)
    places = {p["name"]: p for p in snap["hub"]["places"]}
    assert places["City B"]["missing"] == ["Fajr"] and places["City B"]["triggers"] == 1
    assert places["City A"]["missing"] == ["fajr"]  # City A lacks City B's event "fajr"
    trigger_ids = [t["id"] for t in entry.options["triggers"] if t["place"] == city_b]
    assert await ok(client, type="wakeup/triggers/set", triggers=[t for t in entry.options["triggers"] if t["id"] not in trigger_ids]) == {}
    await hass.async_block_till_done()
    assert snap["people"][0]["defaults"]["place"] == city_b
    # Admins rename (the id stays) and delete; a place with triggers cannot go.
    renamed = [{"id": CITY_A_ID, "name": "City A1"}, {"id": city_b, "name": "City B"}]
    assert await error(reader, type="wakeup/places/set", places=renamed) == "unauthorized"
    assert await ok(client, type="wakeup/places/set", places=renamed) == {}
    await hass.async_block_till_done()
    assert entry.options["places"] == renamed and entry.options["triggers"][0]["place"] == CITY_A_ID
    answer = await ws(client, type="wakeup/places/set", places=[renamed[1]])
    assert answer["error"]["code"] == "not_allowed" and "Fajr" in answer["error"]["message"]
    # Deleting the person's place gives them none.
    assert await ok(client, type="wakeup/places/set", places=[renamed[0], {"name": "City C"}]) == {}
    await hass.async_block_till_done()
    assert [p["name"] for p in entry.options["places"]] == ["City A1", "City C"]
    assert entry.runtime_data.controllers[sid].setting("place") is None
    for places in ([{"id": "x1", "name": "A"}, {"id": "x2", "name": "a"}], [{"id": "Bad id", "name": "A"}], [{"name": "x" * 41}]):
        assert await error(client, type="wakeup/places/set", places=[renamed[0], *places]) == "invalid_format", places


async def test_triggers_add_for_any_user(hass, hass_ws_client, hass_read_only_access_token) -> None:
    entry = await v3_hub(hass)
    client, reader = await loaded(hass, entry, hass_read_only_access_token, hass_ws_client=hass_ws_client)
    city_b = (await ok(reader, type="wakeup/places/add", name="City B"))["place"]
    await hass.async_block_till_done()
    fajr_b = {"label": "Fajr", "place": city_b, "kind": "entity_time", "entity": "sensor.city_b_fajr", "attribute": None}
    added = (await ok(reader, type="wakeup/triggers/add", trigger=fajr_b))["trigger"]
    await hass.async_block_till_done()
    assert entry.options["triggers"][-1] == {**fajr_b, "id": added} and len(entry.options["triggers"]) == 3
    # The same label in the same place exists already; a place must be an id; HA checks an event trigger.
    assert await error(reader, type="wakeup/triggers/add", trigger={**fajr_b, "label": " fajr"}) == "not_allowed"
    assert await error(reader, type="wakeup/triggers/add", trigger={**fajr_b, "place": "City B"}) == "invalid_format"
    no_limit = {"label": "Dark", "place": None, "kind": "event", "trigger": {"platform": "numeric_state", "entity_id": "sensor.outdoor_lux"}}
    assert await error(reader, type="wakeup/triggers/add", trigger=no_limit) == "invalid_format"
    assert len(entry.options["triggers"]) == 3
    snap = await subscribe(client)
    assert [p["missing"] for p in snap["hub"]["places"]] == [[], []]


async def test_held_alarm_in_the_snapshot(hass, hass_ws_client) -> None:
    entry = await v3_hub(hass)
    client, _ = await loaded(hass, entry, hass_ws_client=hass_ws_client)
    sid = sub_id(entry)
    fajr = await add(client, sid, name="Fajr", when={"kind": "trigger", "trigger": "fajra001", "offset": 0})
    await hass.async_block_till_done()
    city_b = (await ok(client, type="wakeup/places/add", name="City B"))["place"]
    await hass.async_block_till_done()
    await ok(client, type="wakeup/person/update", person=sid, changes={"place": city_b})
    snap = await subscribe(client)
    (row,) = snap["people"][0]["alarms"]
    assert row["config"]["id"] == fajr and row["held"] == "No Fajr trigger in City B" and row["next"] is None
    assert row["enabled"] is True  # the switch keeps the user's choice (RULES.md 16)


async def test_conditions_check_right_now(hass, hass_ws_client) -> None:
    entry = await v3_hub(hass)
    client, _ = await loaded(hass, entry, hass_ws_client=hass_ws_client)
    sid = sub_id(entry)
    both = {"condition": "and", "conditions": [{"condition": "state", "entity_id": FOCUS, "state": "on"}, {"condition": "state", "entity_id": BED, "state": "on"}]}
    # Version 5: a library set "Night" as the default condition (the v0.4 default set became Asleep).
    await ok(client, type="wakeup/condition_sets/set", person=sid, sets=[{"id": "night001", "name": "Night", **both}], default_conditions=["night001"])
    await hass.async_block_till_done()
    check = await ok(client, type="wakeup/conditions/check", person=sid, conditions=both)
    assert check == {
        "result": True,
        "assumed": False,
        "items": [{"text": "Alex Focus is on", "result": True, "frozen": False}, {"text": "Alex bed is on", "result": None, "frozen": False}],
    }
    only_bed = {"condition": "and", "conditions": [{"condition": "state", "entity_id": BED, "state": "on"}]}
    check = await ok(client, type="wakeup/conditions/check", person=sid, conditions=only_bed)
    assert (check["result"], check["assumed"]) == (True, True)  # every item unknown: ring_when_unknown (on)
    await ok(client, type="wakeup/person/update", person=sid, changes={"ring_when_unknown": False})
    check = await ok(client, type="wakeup/conditions/check", person=sid, conditions=only_bed)
    assert (check["result"], check["assumed"]) == (False, True)
    # An alarm's occurrence keeps the result of an entity its own action changes (frozen).
    alarm_id = await add(client, sid, name="Work", when=clock("23:59"))
    await hass.async_block_till_done()
    controller = entry.runtime_data.controllers[sid]
    fire = (dt_util.now() + timedelta(hours=1)).isoformat()
    controller.settings["occurrence"] = {alarm_id: {"fire": fire, "first_check": fire, "gate": True, "frozen": {FOCUS: False}, "done": []}}
    check = await ok(client, type="wakeup/conditions/check", person=sid, conditions=both, alarm=alarm_id)
    assert check["items"][0] == {"text": "Alex Focus is on", "result": False, "frozen": True} and check["result"] is False
    assert await error(client, type="wakeup/conditions/check", person=sid, conditions=both, alarm="nope") == "not_found"
    refused = {"condition": "and", "conditions": [{"condition": "numeric_state", "entity_id": "sensor.bedroom_lux"}]}
    assert await error(client, type="wakeup/conditions/check", person=sid, conditions=refused) == "invalid_format"
    # v0.4: a library set by id, or what an alarm or one of its action entries uses now.
    default = "night001"
    check = await ok(client, type="wakeup/conditions/check", person=sid, set=default, alarm=alarm_id)
    assert check["items"][0]["frozen"] is True and len(check["items"]) == len(both["conditions"])
    # v0.5: an alarm's whole check, Asleep's item (the focus) first, then its default conditions.
    whole = await ok(client, type="wakeup/conditions/check", person=sid, alarm=alarm_id)
    assert [i["text"] for i in whole["items"]] == ["Alex Focus is on", "Alex Focus is on", "Alex bed is on"]
    assert whole["items"][0]["frozen"] is True and whole["items"][1:] == check["items"]
    assert await error(client, type="wakeup/conditions/check", person=sid, set="gone0001") == "not_found"
    assert await error(client, type="wakeup/conditions/check", person=sid) == "invalid_format"  # nothing to check
    both_ways = {"set": default, "conditions": only_bed}
    assert await error(client, type="wakeup/conditions/check", person=sid, **both_ways) == "invalid_format"
    entry_alarm = await add(client, sid, name="Lamp", when=clock("23:58"), actions=[{"action": "lamp0001", "offset": -5, "conditions": only_bed}])
    await hass.async_block_till_done()
    check = await ok(client, type="wakeup/conditions/check", person=sid, alarm=entry_alarm, action="lamp0001")
    assert [i["text"] for i in check["items"]] == ["Alex bed is on"]
    assert await error(client, type="wakeup/conditions/check", person=sid, alarm=alarm_id, action="lamp0001") == "not_found"
    assert await error(client, type="wakeup/conditions/check", person=sid, action="lamp0001") == "invalid_format"  # needs alarm


async def test_actions_set_and_removed_actions_leave_the_alarms(hass, hass_ws_client, hass_read_only_access_token) -> None:
    entry = await v3_hub(hass)
    client, reader = await loaded(hass, entry, hass_read_only_access_token, hass_ws_client=hass_ws_client)
    sid = sub_id(entry)
    alarm_id = await add(client, sid, name="Work", when=clock("06:00"), actions=[{"action": "lamp0001", "offset": -10}])
    await hass.async_block_till_done()
    await ok(client, type="wakeup/person/update", person=sid, changes={"action_on": {"lamp0001": False}})
    heater = {"name": "Heater", "kind": "on", "entities": ["switch.bedroom_heater"], "areas": []}  # v0.4: only what it does
    assert await error(reader, type="wakeup/actions/set", person=sid, actions=[heater]) == "unauthorized"
    assert await ok(client, type="wakeup/actions/set", person=sid, actions=[heater]) == {}
    await hass.async_block_till_done()
    (saved,) = subentry_data(entry)["actions"]
    assert saved["name"] == "Heater" and len(saved["id"]) == 8
    (stored,) = subentry_data(entry)["alarms"]
    assert stored["id"] == alarm_id and stored["actions"] == []  # the lamp left the alarm
    assert "lamp0001" not in (entry.runtime_data.controllers[sid].setting("action_on") or {})
    assert hass.states.get(entity_id(hass, entry, f"action_{saved['id']}")).state == "on"
    bad = [
        [{**heater, "kind": "shout"}],
        [{**heater, "entities": ["not an entity"]}],
        [{**heater, "offset": -30}],  # v0.4: the time belongs to each alarm's entry (#55: refused, not dropped)
        [{**heater, "id": "same0001"}, {**heater, "id": "same0001"}],
    ]
    for actions in bad:
        assert await error(client, type="wakeup/actions/set", person=sid, actions=actions) == "invalid_format", actions
    assert subentry_data(entry)["actions"] == [saved]


async def test_action_test_runs_it_now(hass, hass_ws_client, hass_read_only_access_token) -> None:
    entry = await v3_hub(hass)
    client, reader = await loaded(hass, entry, hass_read_only_access_token, hass_ws_client=hass_ws_client)
    sid = sub_id(entry)
    calls = []

    async def turn_on(call) -> None:
        calls.append(call)

    hass.services.async_register("homeassistant", "turn_on", turn_on)
    assert await error(reader, type="wakeup/action/test", person=sid, action="lamp0001") == "unauthorized"
    assert await ok(client, type="wakeup/action/test", person=sid, action="lamp0001") == {"result": "done"}
    assert [c.data["entity_id"] for c in calls] == [[LAMP]]
    snap = await subscribe(client)
    last = snap["people"][0]["actions"][0]["last"]
    assert last["result"] == "done" and dt_util.parse_datetime(last["at"]) is not None
    assert await error(client, type="wakeup/action/test", person=sid, action="nope0001") == "not_found"

    async def broken(call) -> None:
        raise RuntimeError("no answer")

    hass.services.async_register("homeassistant", "turn_on", broken)
    assert await ok(client, type="wakeup/action/test", person=sid, action="lamp0001") == {"result": "failed"}


async def test_a_library_set_home_assistant_refuses_shows_its_error(hass, hass_ws_client) -> None:
    """A set stored before Home Assistant refused it (an older HA, a removed integration) says why."""
    broken = {"id": "dark0001", "name": "Dark", "condition": "and", "conditions": [{"condition": "numeric_state", "entity_id": "sensor.bedroom_lux"}]}
    entry = await make_v4_entry(hass, condition_sets=[{**FOCUS_SET, "id": "asleep", "name": "Asleep"}, broken])
    client, _ = await loaded(hass, entry, hass_ws_client=hass_ws_client)
    snap = await subscribe(client)
    views = {v["config"]["id"]: v for v in snap["people"][0]["condition_sets"]}
    assert "asleep" not in views  # version 5: the default set became Asleep
    assert snap["people"][0]["asleep_config"]["error"] is None
    assert views["dark0001"]["error"] and "above" in views["dark0001"]["error"] and views["dark0001"]["used_by"] == []
