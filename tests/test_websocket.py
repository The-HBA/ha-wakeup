"""The view's websocket commands, the snapshot contract and the frontend registration (P2.S8)."""

from __future__ import annotations

import asyncio
from collections.abc import Callable
from typing import Any

from homeassistant.components.frontend import DATA_EXTRA_MODULE_URL, DATA_PANELS
from homeassistant.config_entries import ConfigSubentryData
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.helpers.dispatcher import DATA_DISPATCHER
from homeassistant.loader import async_get_integration
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_fire_time_changed

from custom_components.wakeup import websocket
from custom_components.wakeup.config_flow import new_person
from custom_components.wakeup.const import DOMAIN, SIGNAL_CHANGED, SUBENTRY_PERSON
from custom_components.wakeup.snapshot import build_snapshot

from .conftest import BED, FOCUS, PERSON, SOUNDS, add_city, entity_id, person_data, setup_entry
from .test_alarms import local, move
from .test_ringer import add_phone, messages

pytestmark = pytest.mark.usefixtures("base_states")

# The contract: source-code/frontend/src/types.ts.
SNAPSHOT = {"loaded", "version", "admin", "me", "hub", "appearance", "people"}
HUB = {"sounds", "typed", "panel", "tts_engine", "media_ok", "prayer_entry", "home_zone", "cities", "time_zone"}
PERSON_KEYS = {
    "id", "name", "person", "picture", "state", "asleep", "asleep_assumed", "ring", "next", "prayer",
    "settings", "alarms", "trash", "devices", "groups", "sensors",
}  # fmt: skip
RING = {
    "ring_id", "alarm", "kind", "prayer", "started", "deadline", "snoozes", "snooze_limit", "snoozes_left",
    "snoozed_until", "snooze_minutes", "devices",
}  # fmt: skip
NEXT = {"time", "name", "kind", "prayer", "alarm_id", "estimated", "devices"}
PRAYER_INFO = {"city", "city_name", "home_city", "rows"}
PRAYER_ROW = {"prayer", "enabled", "offset", "prayer_time", "alarm_time", "estimated"}
SETTINGS = {
    "city", "offset_fajr", "offset_dhuhr", "offset_jummah", "lights_lead", "prayer_fajr", "prayer_dhuhr",
    "prayer_jummah", "ring_duration", "snooze_minutes", "snooze_limit", "ring_when_unknown", "clock_alarms_on",
    "prayer_alarms_on", "use_sensor", "ring_on", "ring_sound", "volume", "sound_on", "wake_on",
}  # fmt: skip
ALARM = {"id", "name", "time", "repeat", "days", "sound", "enabled", "next"}
TRASHED = {"id", "name", "time", "repeat", "days"}
DEVICE = {"id", "config", "key", "label", "target", "os", "on", "sound", "volume", "result"}
GROUP = {"id", "config", "on", "fading"}
SENSORS = {"asleep_mode", "sensors"}
SENSOR_ROW = {"entity", "name", "state", "use"}
TARGETS = {
    "people", "phones", "media_players", "sirens", "scripts", "tts", "lights", "areas", "binary_sensors",
    "entities",
}  # fmt: skip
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


async def test_snapshot_keys_match_the_contract(hass, make_hub, hass_ws_client, hass_admin_user) -> None:
    city = springfield(hass)
    hass.states.async_set(
        PERSON, "home", {"friendly_name": "Alex", "user_id": hass_admin_user.id, "entity_picture": "/pic/alex.png"}
    )
    entry = make_hub(
        [{"id": "d0", "entity": PERSON, "way": "phone"}],
        options={"prayer_entry": city.entry_id},
        wake_groups=[{"id": "g1", **GROUP_LIGHTS}],
    )
    client, _ = await loaded(hass, entry, hass_ws_client=hass_ws_client)
    sid = sub_id(entry)
    await ok(client, type="wakeup/person/update", person=sid, changes={"prayer_fajr": True, "prayer_jummah": True})
    alarm = (await ok(client, type="wakeup/alarm/add", person=sid, time="07:15"))["alarm"]
    await hass.async_block_till_done()
    await ok(client, type="wakeup/alarm/add", person=sid, time="08:00", name="Gone")
    await hass.async_block_till_done()
    gone = next(a["id"] for a in subentry_data(entry)["alarms"] if a["name"] == "Gone")
    await ok(client, type="wakeup/alarm/delete", person=sid, alarm=gone)
    await hass.async_block_till_done()
    await ok(client, type="wakeup/ring/test", person=sid)

    snap = await subscribe(client)
    assert set(snap) == SNAPSHOT
    assert snap["loaded"] is True and snap["admin"] is True and snap["me"] == sid
    assert snap["version"] == await version(hass)
    assert set(snap["hub"]) == HUB
    assert snap["hub"]["cities"] == [{"id": city.entry_id, "title": "Springfield"}]
    assert snap["hub"]["time_zone"] == "Europe/Istanbul" and snap["hub"]["typed"] == SOUNDS
    assert snap["appearance"] == {"home": {"accent": "theme", "mode": "auto"}, "me": None}
    (person,) = snap["people"]
    assert set(person) == PERSON_KEYS
    assert person["picture"] == "/pic/alex.png" and person["name"] == "Alex" and person["person"] == PERSON
    assert person["state"] == "ringing" and person["asleep"] is True and person["asleep_assumed"] is False
    assert set(person["ring"]) == RING
    assert person["ring"]["kind"] == "test" and person["ring"]["snooze_minutes"] == 5
    assert set(person["next"]) == NEXT
    assert set(person["prayer"]) == PRAYER_INFO
    assert person["prayer"]["city"] is None and person["prayer"]["city_name"] == "Springfield"
    rows = {r["prayer"]: r for r in person["prayer"]["rows"]}
    assert list(rows) == ["fajr", "dhuhr", "jummah"]
    for row in rows.values():
        assert set(row) == PRAYER_ROW
    assert rows["fajr"]["enabled"] and rows["fajr"]["alarm_time"] is not None
    assert not rows["dhuhr"]["enabled"] and rows["dhuhr"]["alarm_time"] is None and rows["dhuhr"]["prayer_time"]
    assert rows["jummah"]["prayer_time"] is not None  # the next Friday's Dhuhr
    assert set(person["settings"]) == SETTINGS
    (alarm_row,) = person["alarms"]
    assert set(alarm_row) == ALARM
    assert alarm_row["id"] == alarm and alarm_row["time"] == "07:15" and alarm_row["next"] is not None
    (trashed,) = person["trash"]
    assert set(trashed) == TRASHED and trashed == {"id": gone, "name": "Gone", "time": "08:00", "repeat": "every_day", "days": []}
    (device,) = person["devices"]
    assert set(device) == DEVICE
    assert device["config"] == {"id": "d0", "entity": PERSON, "way": "phone"}
    assert device["key"] == PERSON and device["target"] == "person" and device["label"] == "Alex"
    assert device["on"] is True and device["sound"] == "random" and device["result"] is not None
    (group,) = person["groups"]
    assert set(group) == GROUP and group["config"]["name"] == "Bedroom" and group["on"] and not group["fading"]
    assert set(person["sensors"]) == SENSORS
    assert [set(s) for s in person["sensors"]["sensors"]] == [SENSOR_ROW, SENSOR_ROW]
    assert person["sensors"]["sensors"][0] == {"entity": FOCUS, "name": "Alex Focus", "state": "on", "use": True}
    await ok(client, type="wakeup/ring/stop", person=sid)


async def test_snapshot_without_a_loaded_hub(hass, make_hub, hass_ws_client) -> None:
    entry = make_hub()
    client, _ = await loaded(hass, entry, hass_ws_client=hass_ws_client)
    await hass.config_entries.async_unload(entry.entry_id)
    snap = await subscribe(client)
    assert set(snap) == SNAPSHOT and set(snap["hub"]) == HUB
    assert snap["loaded"] is False and snap["people"] == [] and snap["me"] is None
    assert snap["hub"]["sounds"] == SOUNDS and snap["hub"]["media_ok"] is False
    assert build_snapshot(hass, None, None)["admin"] is False
    await setup_entry(hass, entry)
    snap = await latest(hass, client)
    assert snap["loaded"] is True and len(snap["people"]) == 1


async def test_fresh_snapshots_after_a_store_write_and_a_reload(hass, make_hub, hass_ws_client) -> None:
    entry = make_hub()
    client, _ = await loaded(hass, entry, hass_ws_client=hass_ws_client)
    commands = await hass_ws_client(hass)
    sid = sub_id(entry)
    hub = entry.runtime_data
    snap = await subscribe(client)
    assert snap["people"][0]["settings"]["snooze_minutes"] == 5

    await ok(commands, type="wakeup/person/update", person=sid, changes={"snooze_minutes": 9})
    snap = await latest(hass, client)
    assert snap["people"][0]["settings"]["snooze_minutes"] == 9
    assert entry.runtime_data is hub  # a store write does not reload

    await ok(commands, type="wakeup/alarm/add", person=sid, time="06:45", name="Gym")
    snap = await latest(hass, client)
    assert entry.runtime_data is not hub  # a subentry write reloads ...
    assert snap["loaded"] and [a["name"] for a in snap["people"][0]["alarms"]] == ["Gym"]  # ... and is sent

    await hass.config_entries.async_reload(entry.entry_id)  # the subscription survives reloads
    hass.states.async_set(FOCUS, "off", {"friendly_name": "Alex Focus"})  # a sensor the snapshot shows
    snap = await latest(hass, client)
    assert snap["loaded"] and snap["people"][0]["asleep"] is False
    assert snap["people"][0]["sensors"]["sensors"][0]["state"] == "off"


async def test_a_burst_sends_one_snapshot(hass, make_hub, hass_ws_client, monkeypatch) -> None:
    monkeypatch.setattr(websocket, "DEBOUNCE_SECONDS", 0.05)
    entry = make_hub()
    client, _ = await loaded(hass, entry, hass_ws_client=hass_ws_client)
    await subscribe(client)
    controller = entry.runtime_data.controllers[sub_id(entry)]
    for minutes in (6, 7, 8):
        controller.async_set("snooze_minutes", minutes)
    message = await client.receive_json()  # after the debounce
    assert message["event"]["people"][0]["settings"]["snooze_minutes"] == 8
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


async def test_alarm_add_with_every_field(hass, make_hub, hass_ws_client) -> None:
    entry = make_hub()
    client, _ = await loaded(hass, entry, hass_ws_client=hass_ws_client)
    sub = await hass_ws_client(hass)
    sid = sub_id(entry)
    result = await ok(
        client,
        type="wakeup/alarm/add",
        person=sid,
        time="05:40",
        name=" Work ",
        repeat="custom",
        days=["sun", "mon", "sun"],
        sound="a2.wav",
        enabled=False,
    )
    await hass.async_block_till_done()
    alarm_id = result["alarm"]
    assert subentry_data(entry)["alarms"] == [{"id": alarm_id, "name": "Work", "days": [0, 6]}]
    snap = await subscribe(sub)
    (alarm,) = snap["people"][0]["alarms"]
    assert alarm == {
        "id": alarm_id, "name": "Work", "time": "05:40", "repeat": "custom", "days": ["mon", "sun"],
        "sound": "a2.wav", "enabled": False, "next": None,
    }  # fmt: skip
    assert hass.states.get(entity_id(hass, entry, f"alarm_{alarm_id}")).state == "off"
    # Defaults: on, every day, random, a free name.
    await ok(client, type="wakeup/alarm/add", person=sid, time="06:00")
    await hass.async_block_till_done()
    snap = await latest(hass, sub)
    second = snap["people"][0]["alarms"][1]
    assert (second["name"], second["enabled"], second["repeat"], second["sound"]) == ("Alarm 2", True, "every_day", "random")
    assert second["next"] is not None
    for bad in ({"time": "7:00"}, {"time": "24:00"}, {"time": "06:00", "sound": "nope.wav"}, {"time": "06:00", "days": ["xyz"]}):
        assert await error(client, type="wakeup/alarm/add", person=sid, **bad) == "invalid_format", bad


async def test_alarm_update_store_and_subentry_parts(hass, make_hub, hass_ws_client) -> None:
    entry = make_hub()
    client, _ = await loaded(hass, entry, hass_ws_client=hass_ws_client)
    sid = sub_id(entry)
    alarm_id = (await ok(client, type="wakeup/alarm/add", person=sid, time="06:00", enabled=False))["alarm"]
    await hass.async_block_till_done()
    hub = entry.runtime_data
    changes = {"time": "06:20", "sound": "a3.wav", "enabled": True, "repeat": "mon_fri"}
    await ok(client, type="wakeup/alarm/update", person=sid, alarm=alarm_id, changes=changes)
    await hass.async_block_till_done()
    assert entry.runtime_data is hub  # store values: no reload
    assert hass.states.get(entity_id(hass, entry, f"alarm_{alarm_id}_time")).state == "06:20:00"
    assert hass.states.get(entity_id(hass, entry, f"alarm_{alarm_id}")).state == "on"
    # A name set in the entity settings gives way to the view's new name.
    switch = entity_id(hass, entry, f"alarm_{alarm_id}")
    er.async_get(hass).async_update_entity(switch, name="Old name")
    await ok(client, type="wakeup/alarm/update", person=sid, alarm=alarm_id, changes={"name": "Early", "days": ["fri"]})
    await hass.async_block_till_done()
    assert entry.runtime_data is not hub
    assert subentry_data(entry)["alarms"] == [{"id": alarm_id, "name": "Early", "days": [4]}]
    assert er.async_get(hass).async_get(switch).name is None
    assert await error(client, type="wakeup/alarm/update", person=sid, alarm="nope", changes={}) == "not_found"
    assert await error(client, type="wakeup/alarm/update", person=sid, alarm=alarm_id, changes={"x": 1}) == "invalid_format"


async def test_delete_then_restore_by_id(hass, make_hub, hass_ws_client) -> None:
    entry = make_hub()
    client, _ = await loaded(hass, entry, hass_ws_client=hass_ws_client)
    sid = sub_id(entry)
    first = (await ok(client, type="wakeup/alarm/add", person=sid, time="05:10", name="First"))["alarm"]
    await hass.async_block_till_done()
    second = (await ok(client, type="wakeup/alarm/add", person=sid, time="05:20", name="Second"))["alarm"]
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
    assert [(a["id"], a["name"], a["time"], a["enabled"]) for a in person["alarms"]] == [(first, "First", "05:10", True)]
    assert [t["id"] for t in person["trash"]] == [second]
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
    await ok(client, type="wakeup/person/update", person=sid, changes={"use_sensor": {FOCUS: False}, "volume": {PERSON: 0.4}})
    await ok(
        client,
        type="wakeup/person/update",
        person=sid,
        changes={"use_sensor": {BED: False}, "ring_duration": "indefinite", "snooze_limit": 2, "ring_sound": {PERSON: "a1.wav"}},
    )
    await hass.async_block_till_done()
    assert controller.settings["use_sensor"] == {FOCUS: False, BED: False}  # merged item by item
    assert controller.setting("ring_duration") == "indefinite" and controller.setting("snooze_limit") == 2
    assert controller.device_volume(PERSON) == 0.4
    # The entities follow the store at once.
    assert hass.states.get(entity_id(hass, entry, "use_binary_sensor_alex_focus")).state == "off"
    assert float(hass.states.get(entity_id(hass, entry, "snooze_limit")).state) == 2
    await ok(client, type="wakeup/person/update", person=sid, changes={"volume": {PERSON: None}})
    assert controller.device_volume(PERSON) is None
    bad = [
        {"ring_duration": "7"},
        {"snooze_minutes": 31},
        {"snooze_minutes": True},
        {"offset_fajr": 2.5},
        {"unknown": 1},
        {"ring_on": {"media_player.nowhere": False}},
        {"ring_sound": {PERSON: "nope.wav"}},
        {"city": "no-such-city"},
        {"volume": {PERSON: 1.5}},
    ]
    for changes in bad:
        assert await error(client, type="wakeup/person/update", person=sid, changes=changes) == "invalid_format", changes
    assert controller.setting("snooze_minutes") == 5


async def test_unknown_person_is_not_found(hass, make_hub, hass_ws_client) -> None:
    entry = make_hub()
    client, _ = await loaded(hass, entry, hass_ws_client=hass_ws_client)
    commands = [
        {"type": "wakeup/alarm/add", "time": "06:00"},
        {"type": "wakeup/alarm/update", "alarm": "a", "changes": {}},
        {"type": "wakeup/alarm/delete", "alarm": "a"},
        {"type": "wakeup/alarm/restore"},
        {"type": "wakeup/person/update", "changes": {}},
        {"type": "wakeup/person/remove"},
        {"type": "wakeup/devices/set", "devices": []},
        {"type": "wakeup/groups/set", "groups": []},
        {"type": "wakeup/sensors/set", "asleep_sensors": [], "asleep_mode": "any"},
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


async def test_groups_set(hass, make_hub, hass_ws_client, hass_read_only_access_token) -> None:
    entry = make_hub(wake_groups=[{"id": "g1", **GROUP_LIGHTS}])
    client, reader = await loaded(hass, entry, hass_read_only_access_token, hass_ws_client=hass_ws_client)
    sid = sub_id(entry)
    groups = [
        {"id": "g1", "name": " Bedroom ", "way": "lights", "lights": ["light.bedside"], "fade": False, "brightness_pct": 40},
        {"name": "Kitchen", "way": "script", "script": "script.wake_lights", "only_when": ["switch.bedroom_ac"]},
    ]
    assert await error(reader, type="wakeup/groups/set", person=sid, groups=groups) == "unauthorized"
    assert await ok(client, type="wakeup/groups/set", person=sid, groups=groups) == {}
    await hass.async_block_till_done()
    stored = subentry_data(entry)["wake_groups"]
    assert stored[0]["id"] == "g1" and stored[0]["name"] == "Bedroom" and stored[0]["fade"] is False
    assert stored[0]["brightness_pct"] == 40 and stored[0]["fade_start_kelvin"] == 2200
    assert len(stored[1]["id"]) == 8 and stored[1]["way"] == "script" and stored[1]["fade"] is True
    snap = await subscribe(client)
    assert [g["config"] for g in snap["people"][0]["groups"]] == stored
    bad = [
        [{"name": "No script", "way": "script"}],
        [{"name": "A", "way": "lights", "brightness_pct": 0}],
        [{"name": "A", "way": "lights", "lights": ["switch.x"]}],
        [{"name": "A", "way": "candles"}],
        [{"id": "x", "name": "A", "way": "lights"}, {"id": "x", "name": "B", "way": "lights"}],
    ]
    for groups in bad:
        assert await error(client, type="wakeup/groups/set", person=sid, groups=groups) == "invalid_format", groups


async def test_sensors_set(hass, make_hub, hass_ws_client, hass_read_only_access_token) -> None:
    entry = make_hub()
    client, reader = await loaded(hass, entry, hass_read_only_access_token, hass_ws_client=hass_ws_client)
    sid = sub_id(entry)
    fields = {"person": sid, "asleep_sensors": [BED], "asleep_mode": "all"}
    assert await error(reader, type="wakeup/sensors/set", **fields) == "unauthorized"
    assert await ok(client, type="wakeup/sensors/set", **fields) == {}
    await hass.async_block_till_done()
    data = subentry_data(entry)
    assert data["asleep_sensors"] == [BED] and data["asleep_mode"] == "all"
    assert entry.runtime_data.controllers[sid].asleep_sensors == [BED]
    assert await error(client, type="wakeup/sensors/set", **{**fields, "asleep_sensors": ["switch.x"]}) == "invalid_format"
    assert await error(client, type="wakeup/sensors/set", **{**fields, "asleep_mode": "most"}) == "invalid_format"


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
    phone, _tracker, _calls = add_phone(hass, "Bedside Tab", "iOS")
    hass.states.async_set("media_player.bedside", "idle", {"friendly_name": "Bedside speaker", "supported_features": 4})
    hass.states.async_set("siren.hall", "off", {"friendly_name": "Hall siren", "available_tones": ["bell", "horn"]})
    hass.states.async_set("person.blake", "home", {"friendly_name": "Blake"})
    entry = make_hub()
    client, reader = await loaded(hass, entry, hass_read_only_access_token, hass_ws_client=hass_ws_client)
    assert await error(reader, type="wakeup/targets") == "unauthorized"
    targets = await ok(client, type="wakeup/targets")
    assert set(targets) == TARGETS
    assert {p["entity"]: p["added"] for p in targets["people"]} == {PERSON: True, "person.blake": False}
    assert targets["phones"] == [{"device_id": phone.id, "name": "Bedside Tab", "os": "ios"}]
    assert targets["media_players"] == [
        {"entity": "media_player.bedside", "name": "Bedside speaker", "alexa": False, "announce": False, "volume": True}
    ]
    assert targets["sirens"] == [{"entity": "siren.hall", "name": "Hall siren", "tones": ["bell", "horn"]}]
    assert any(s["entity"] == "script.wake_up" for s in targets["scripts"])
    assert [s["entity"] for s in targets["binary_sensors"]] == [BED, FOCUS]
    assert any(e["entity"] == "switch.bedroom_ac" for e in targets["entities"])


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
    city = springfield(hass)
    entry = make_hub()
    client, reader = await loaded(hass, entry, hass_read_only_access_token, hass_ws_client=hass_ws_client)
    panel = hass.data[DATA_PANELS]["wakeup"]
    assert panel.sidebar_title == "Wake-up" and panel.sidebar_icon == "mdi:alarm" and not panel.require_admin
    assert panel.config["_panel_custom"]["name"] == "wakeup-panel"
    assert panel.config["_panel_custom"]["module_url"] == f"/wakeup_static/wakeup.js?v={await version(hass)}"
    assert await error(reader, type="wakeup/hub/update", changes={"panel": False}) == "unauthorized"
    changes = {"panel": False, "typed": [" chime ", "default", "chime"], "prayer_entry": city.entry_id}
    assert await ok(client, type="wakeup/hub/update", changes=changes) == {}
    await hass.async_block_till_done()
    assert "wakeup" not in hass.data[DATA_PANELS]
    assert entry.options["sounds"] == ["chime", "default"] and entry.options["prayer_entry"] == city.entry_id
    assert entry.options["home_zone"] == "zone.home" and entry.options["panel"] is False
    snap = await subscribe(client)
    assert snap["hub"]["typed"] == ["chime", "default"] and snap["hub"]["panel"] is False
    await ok(client, type="wakeup/hub/update", changes={"panel": True})
    await hass.async_block_till_done()
    assert "wakeup" in hass.data[DATA_PANELS]
    assert await error(client, type="wakeup/hub/update", changes={"prayer_entry": "nowhere"}) == "invalid_format"
    assert await error(client, type="wakeup/hub/update", changes={"home_zone": "light.x"}) == "invalid_format"
    await hass.config_entries.async_unload(entry.entry_id)
    assert "wakeup" not in hass.data[DATA_PANELS]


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
        {"type": "wakeup/alarm/add", "person": sid, "time": "06:10", "name": "One"},
        {"type": "wakeup/alarm/add", "person": sid, "time": "06:20", "name": "Two"},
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
    assert [a["name"] for a in people[PERSON]["alarms"]] == ["One", "Two"]


# ----- review 32c ---------------------------------------------------------------------------


async def test_alarm_with_a_removed_sound_can_still_be_saved(hass, make_hub, hass_ws_client) -> None:
    """The editor sends every field: an unchanged sound the hub no longer has must not block the rest."""
    entry = make_hub()
    client, _ = await loaded(hass, entry, hass_ws_client=hass_ws_client)
    sid = sub_id(entry)
    alarm_id = (await ok(client, type="wakeup/alarm/add", person=sid, time="06:00", sound="a3.wav"))["alarm"]
    await hass.async_block_till_done()
    await ok(client, type="wakeup/hub/update", changes={"typed": ["a1.wav", "a2.wav"]})
    await hass.async_block_till_done()
    assert "a3.wav" not in entry.runtime_data.sounds
    controller = entry.runtime_data.controllers[sid]
    editor = {"name": "Work", "time": "06:40", "repeat": "every_day", "days": [], "sound": "a3.wav", "enabled": True}
    await ok(client, type="wakeup/alarm/update", person=sid, alarm=alarm_id, changes=editor)
    await hass.async_block_till_done()
    controller = entry.runtime_data.controllers[sid]
    assert controller.alarm_setting(alarm_id, "time") == "06:40:00"
    # Choosing a sound the hub does not have is still refused, and nothing is written.
    bad = {"time": "07:00", "sound": "nope.wav"}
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
