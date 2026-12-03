"""The ring loop with Home Assistant running: each way, each end reason, snooze, restore, migration."""

from __future__ import annotations

from collections.abc import Callable
from typing import Any
from unittest.mock import patch

from homeassistant.components import persistent_notification
from homeassistant.config_entries import ConfigSubentryData
from homeassistant.core import HomeAssistant, ServiceCall
from homeassistant.helpers import area_registry as ar, device_registry as dr, entity_registry as er
import pytest
from pytest_homeassistant_custom_component.common import (
    MockConfigEntry,
    async_capture_events,
    async_mock_service,
)

from custom_components.wakeup.const import DOMAIN, SUBENTRY_PERSON

from .conftest import FOCUS, PERSON, SOUNDS, entity_id, person_data, setup_entry
from .test_alarms import add_alarm, choose_actions, local, move, press

pytestmark = pytest.mark.usefixtures("base_states")



@pytest.fixture
def make_v2(hass: HomeAssistant) -> Callable[..., MockConfigEntry]:
    """A version 2 hub entry with Alex and the given ring devices (migrated to version 3 at setup)."""

    def _make(devices: list[dict[str, Any]], options: dict[str, Any] | None = None, **person: Any) -> MockConfigEntry:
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
                    data=person_data(ring_devices=devices, **person),
                    subentry_type=SUBENTRY_PERSON,
                    title="Alex",
                    unique_id=PERSON,
                )
            ],
        )
        entry.add_to_hass(hass)
        return entry

    return _make


def add_phone(hass: HomeAssistant, name: str, os_name: str) -> tuple[dr.DeviceEntry, str, list[ServiceCall]]:
    """A Companion app phone: its mobile_app entry, device, device tracker and notify service."""
    app = MockConfigEntry(domain="mobile_app", title=name, data={"device_name": name, "os_name": os_name})
    app.add_to_hass(hass)
    device = dr.async_get(hass).async_get_or_create(
        config_entry_id=app.entry_id, identifiers={("mobile_app", name)}, name=name
    )
    tracker = er.async_get(hass).async_get_or_create(
        "device_tracker", "mobile_app", f"{name}-tracker", device_id=device.id, config_entry=app
    )
    service = "mobile_app_" + name.lower().replace(" ", "_")
    return device, tracker.entity_id, async_mock_service(hass, "notify", service)


def link_trackers(hass: HomeAssistant, *trackers: str) -> None:
    hass.states.async_set(PERSON, "home", {"friendly_name": "Alex", "device_trackers": list(trackers)})


def messages(calls: list[ServiceCall]) -> list[str]:
    return [c.data["message"] for c in calls]


def sub_id(entry: MockConfigEntry) -> str:
    return next(iter(entry.subentries))


# ----- phones ----------------------------------------------------------------------------


async def test_iphone_repeats_and_ends_awake_with_a_final_note(hass, make_v2, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    _device, tracker, calls = add_phone(hass, "Alex Phone", "iOS")
    link_trackers(hass, tracker)
    entry = make_v2([{"id": "d1", "entity": PERSON, "way": "phone"}])
    await setup_entry(hass, entry)
    ended = async_capture_events(hass, "wakeup_ring_ended")
    await add_alarm(hass, entry, "06:30:00")
    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    assert len(calls) == 1
    data = calls[0].data
    assert data["title"] == "Alarm 1"
    assert data["data"]["push"]["sound"]["critical"] == 1
    assert data["data"]["push"]["sound"]["name"] in SOUNDS
    assert data["data"]["tag"] == f"wakeup-{sub_id(entry)}"
    assert data["data"]["action_data"] == {"person": PERSON}
    # The ring_targets sensor counts the device that rang.
    sensor = hass.states.get(entity_id(hass, entry, "ring_targets"))
    assert sensor.state == "1"
    assert sensor.attributes["devices"] == {"All of Alex's devices": {"way": "phone", "result": "ok"}}  # RULES.md 19

    await move(hass, freezer, local(2026, 11, 26, 6, 30, 30))
    assert len(calls) == 2  # an iPhone critical alert repeats every 30 s

    ring_id = hass.states.get(entity_id(hass, entry, "ringing")).attributes["ring_id"]
    hass.states.async_set(FOCUS, "off")  # awake
    await hass.async_block_till_done()
    assert messages(calls)[-1] == "Finally! Good morning."
    assert [e.data for e in ended] == [{"person": PERSON, "ring_id": ring_id, "reason": "awake"}]
    await move(hass, freezer, local(2026, 11, 26, 6, 31, 30))
    assert len(calls) == 3  # no more rounds after the end


async def test_android_by_device_opens_the_view_and_stop_clears(hass, make_v2, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    device, _tracker, calls = add_phone(hass, "Bedside Tab", "Android")
    entry = make_v2([{"id": "d1", "device_id": device.id, "way": "phone"}])
    await setup_entry(hass, entry)
    ended = async_capture_events(hass, "wakeup_ring_ended")
    await press(hass, entity_id(hass, entry, "test"))
    assert messages(calls) == ["command_volume_level", "Wake up, it is 06:00", "command_webview"]
    assert calls[2].data["data"]["command"] == f"/wakeup?person={sub_id(entry)}"
    assert calls[1].data["data"]["channel"] == "alarm_stream"
    # Entities are named after the phone, keyed by its device ID.
    assert hass.states.get(entity_id(hass, entry, f"ring_{device.id.lower()}")).name == "Alex wake-up Ring Bedside Tab"

    await move(hass, freezer, local(2026, 11, 26, 6, 0, 30))
    assert messages(calls)[3:] == ["Wake up, it is 06:00"]  # repeats: no volume, no view

    await press(hass, entity_id(hass, entry, "stop"))
    assert calls[-1].data == {"message": "clear_notification", "data": {"tag": f"wakeup-{sub_id(entry)}"}}
    assert ended[-1].data["reason"] == "stopped"
    count = len(calls)
    await move(hass, freezer, local(2026, 11, 26, 6, 1, 30))
    assert len(calls) == count


async def test_snooze_pauses_and_the_view_opens_again(hass, make_v2, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    device, _tracker, calls = add_phone(hass, "Bedside Tab", "Android")
    entry = make_v2([{"id": "d1", "device_id": device.id, "way": "phone"}])
    await setup_entry(hass, entry)
    await add_alarm(hass, entry, "06:30:00")
    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    calls.clear()
    await press(hass, entity_id(hass, entry, "snooze"))
    assert messages(calls) == ["clear_notification", "Snoozed until 06:35, 2 left"]
    await move(hass, freezer, local(2026, 11, 26, 6, 32))
    assert len(calls) == 2  # no rounds while snoozed
    await move(hass, freezer, local(2026, 11, 26, 6, 35, 1))
    assert messages(calls)[2:] == ["Wake up, it is 06:35", "command_webview"]
    actions = calls[2].data["data"]["actions"]
    assert actions[0] == {"action": "WAKEUP_SNOOZE", "title": "Snooze 5 min"}


async def test_android_sound_only(hass, make_v2, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    device, _tracker, calls = add_phone(hass, "Bedside Tab", "Android")
    entry = make_v2(
        [{"id": "d1", "device_id": device.id, "way": "phone", "open_view": "sound", "alarm_stream_max": False}]
    )
    await setup_entry(hass, entry)
    await press(hass, entity_id(hass, entry, "test"))
    assert messages(calls) == ["Wake up, it is 06:00"]


async def test_snooze_with_none_left_is_refused_and_the_ring_goes_on(hass, make_v2, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    _device, tracker, calls = add_phone(hass, "Alex Phone", "iOS")
    link_trackers(hass, tracker)
    entry = make_v2([{"id": "d1", "entity": PERSON, "way": "phone"}])
    await setup_entry(hass, entry)
    await hass.services.async_call(
        "number", "set_value", {"entity_id": entity_id(hass, entry, "snooze_limit"), "value": 0}, blocking=True
    )
    await add_alarm(hass, entry, "06:30:00")
    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    assert calls[0].data["data"]["actions"] == [{"action": "WAKEUP_STOP", "title": "Stop"}]
    await press(hass, entity_id(hass, entry, "snooze"))
    hass.bus.async_fire("mobile_app_notification_action", {"action": "WAKEUP_SNOOZE", "action_data": {"person": PERSON}})
    await hass.async_block_till_done()
    assert hass.states.get(entity_id(hass, entry, "alarm_state")).state == "ringing"
    assert len(calls) == 1  # no snooze note
    await move(hass, freezer, local(2026, 11, 26, 6, 30, 30))
    assert len(calls) == 2  # still ringing


async def test_duration_end_sends_no_response(hass, make_v2, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    device, _tracker, calls = add_phone(hass, "Bedside Tab", "Android")
    entry = make_v2([{"id": "d1", "device_id": device.id, "way": "phone"}])
    await setup_entry(hass, entry)
    ended = async_capture_events(hass, "wakeup_ring_ended")
    await press(hass, entity_id(hass, entry, "test"))  # 1 minute, ends 60 s after the deadline
    for second in range(30, 121, 30):
        await move(hass, freezer, local(2026, 11, 26, 6, second // 60, second % 60))
    await move(hass, freezer, local(2026, 11, 26, 6, 2, 1))
    assert hass.states.get(entity_id(hass, entry, "ringing")).attributes["last_end_reason"] == "duration"
    assert messages(calls)[-1] == "No response after 2 min"
    assert ended[-1].data["reason"] == "duration"


async def test_newer_ring_supersedes_the_old_one(hass, make_v2, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    device, _tracker, calls = add_phone(hass, "Bedside Tab", "Android")
    entry = make_v2([{"id": "d1", "device_id": device.id, "way": "phone"}])
    await setup_entry(hass, entry)
    ended = async_capture_events(hass, "wakeup_ring_ended")
    await press(hass, entity_id(hass, entry, "test"))
    first = hass.states.get(entity_id(hass, entry, "ringing")).attributes["ring_id"]
    calls.clear()
    await press(hass, entity_id(hass, entry, "test"))
    assert [e.data["reason"] for e in ended] == ["superseded"]
    assert ended[0].data["ring_id"] == first
    # The old notification is cleared before the new ring starts.
    assert messages(calls) == ["clear_notification", "command_volume_level", "Wake up, it is 06:00", "command_webview"]
    await move(hass, freezer, local(2026, 11, 26, 6, 0, 30))
    assert messages(calls).count("Wake up, it is 06:00") == 2  # one chain of rounds, not two


async def test_phone_buttons_by_tag(hass, make_v2, freezer) -> None:
    """Android sends the data fields back, not action_data (#31)."""
    freezer.move_to(local(2026, 11, 26, 6, 0))
    device, _tracker, _calls = add_phone(hass, "Bedside Tab", "Android")
    entry = make_v2([{"id": "d1", "device_id": device.id, "way": "phone"}])
    await setup_entry(hass, entry)
    await press(hass, entity_id(hass, entry, "test"))
    ringing = entity_id(hass, entry, "ringing")
    hass.bus.async_fire("mobile_app_notification_action", {"action": "WAKEUP_STOP", "tag": "wakeup-someone-else"})
    await hass.async_block_till_done()
    assert hass.states.get(ringing).state == "on"
    tag = f"wakeup-{sub_id(entry)}"
    hass.bus.async_fire("mobile_app_notification_action", {"action": "WAKEUP_SNOOZE", "tag": tag})
    await hass.async_block_till_done()
    assert hass.states.get(ringing).attributes["snoozes"] == 1
    hass.bus.async_fire("mobile_app_notification_action", {"action": "WAKEUP_STOP", "tag": tag})
    await hass.async_block_till_done()
    assert hass.states.get(ringing).state == "off"


async def test_ring_restored_after_a_reload_rings_again(hass, make_v2, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    device, _tracker, calls = add_phone(hass, "Bedside Tab", "Android")
    entry = make_v2([{"id": "d1", "device_id": device.id, "way": "phone"}])
    await setup_entry(hass, entry)
    await add_alarm(hass, entry, "06:30:00")
    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    ring_id = hass.states.get(entity_id(hass, entry, "ringing")).attributes["ring_id"]
    calls.clear()
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    state = hass.states.get(entity_id(hass, entry, "ringing"))
    assert state.state == "on" and state.attributes["ring_id"] != ring_id
    assert messages(calls) == ["command_volume_level", "Wake up, it is 06:30", "command_webview"]
    await move(hass, freezer, local(2026, 11, 26, 6, 30, 30))
    assert messages(calls)[-1] == "Wake up, it is 06:30"  # the round chain runs again


# ----- other ways --------------------------------------------------------------------------


async def test_media_way_plays_again_when_stopped_and_restores_the_volume(hass, make_v2, freezer, tmp_path) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    (tmp_path / "wakeup").mkdir()
    (tmp_path / "wakeup" / "birds.mp3").write_bytes(b"x")
    (tmp_path / "wakeup" / "bell.caf").write_bytes(b"x")
    hass.config.media_dirs = {"local": str(tmp_path)}
    player = "media_player.bedside"
    hass.states.async_set(player, "idle", {"friendly_name": "Bedside", "supported_features": 4 | 512 | 1048576, "volume_level": 0.2})
    play = async_mock_service(hass, "media_player", "play_media")
    volume = async_mock_service(hass, "media_player", "volume_set")
    stop = async_mock_service(hass, "media_player", "media_stop")
    entry = make_v2([{"id": "m1", "entity": player, "way": "media", "volume": 0.4}])
    await setup_entry(hass, entry)
    with patch("custom_components.wakeup.sounds.async_sound_url", return_value="http://ha.local/birds.mp3") as url:
        await press(hass, entity_id(hass, entry, "test"))
    assert url.call_args.args[1] == "birds.mp3"  # a typed name is not playable: random among the folder's files
    assert [c.data["volume_level"] for c in volume] == [0.4]
    assert play[0].data == {
        "entity_id": player,
        "media_content_id": "http://ha.local/birds.mp3",
        "media_content_type": "music",
        "announce": True,
    }
    hass.states.async_set(player, "playing", {"volume_level": 0.4, "supported_features": 4 | 512 | 1048576})
    await move(hass, freezer, local(2026, 11, 26, 6, 0, 5))
    assert len(play) == 1
    hass.states.async_set(player, "idle", {"volume_level": 0.4, "supported_features": 4 | 512 | 1048576})
    await move(hass, freezer, local(2026, 11, 26, 6, 0, 10))
    assert len(play) == 2  # it stopped playing: ring again
    await press(hass, entity_id(hass, entry, "stop"))
    assert [c.data for c in stop] == [{"entity_id": player}]
    assert volume[-1].data == {"entity_id": player, "volume_level": 0.2}  # the volume before the ring


async def test_media_way_without_a_playable_sound_reports_it(hass, make_v2, freezer, tmp_path) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    hass.config.media_dirs = {"local": str(tmp_path)}
    hass.states.async_set("media_player.bedside", "idle", {"friendly_name": "Bedside"})
    entry = make_v2([{"id": "m1", "entity": "media_player.bedside", "way": "media"}])
    await setup_entry(hass, entry)
    await press(hass, entity_id(hass, entry, "test"))
    note = persistent_notification._async_get_or_create_notifications(hass)[f"wakeup_nothing_rang_{sub_id(entry)}"]
    assert "Bedside (media): no playable sound" in note["message"]
    sensor = hass.states.get(entity_id(hass, entry, "ring_targets"))
    assert sensor.state == "0"
    assert sensor.attributes["devices"]["Bedside"]["result"].startswith("no playable sound")


async def test_tts_way_uses_the_hub_engine(hass, make_v2, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    hass.states.async_set("media_player.kitchen", "idle", {"friendly_name": "Kitchen"})
    hass.states.async_set("tts.cloud", "unknown")
    speak = async_mock_service(hass, "tts", "speak")
    entry = make_v2(
        [{"id": "t1", "entity": "media_player.kitchen", "way": "tts", "message": "Up, {name}! {alarm}"}],
        options={"tts_engine": "tts.cloud"},
    )
    await setup_entry(hass, entry)
    await press(hass, entity_id(hass, entry, "test"))
    assert speak[0].data == {
        "entity_id": "tts.cloud",
        "media_player_entity_id": "media_player.kitchen",
        "message": "Up, Alex! Test",
    }
    await move(hass, freezer, local(2026, 11, 26, 6, 0, 30))
    assert len(speak) == 2


async def test_siren_way_turns_on_again_and_off_at_the_end(hass, make_v2, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    hass.states.async_set("siren.hall", "off", {"friendly_name": "Hall siren", "supported_features": 4 | 8})
    on = async_mock_service(hass, "siren", "turn_on")
    off = async_mock_service(hass, "siren", "turn_off")
    entry = make_v2([{"id": "s1", "entity": "siren.hall", "way": "siren", "tone": "bell", "volume": 0.5}])
    await setup_entry(hass, entry)
    await press(hass, entity_id(hass, entry, "test"))
    assert on[0].data == {"entity_id": "siren.hall", "tone": "bell", "volume_level": 0.5}
    hass.states.async_set("siren.hall", "on", {"supported_features": 12})
    await move(hass, freezer, local(2026, 11, 26, 6, 0, 30))
    assert len(on) == 1
    hass.states.async_set("siren.hall", "off", {"supported_features": 12})  # turned off at the siren
    await move(hass, freezer, local(2026, 11, 26, 6, 1, 0))
    assert len(on) == 2
    await press(hass, entity_id(hass, entry, "stop"))
    assert [c.data for c in off] == [{"entity_id": "siren.hall"}]


async def test_alexa_way(hass, make_v2, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    er.async_get(hass).async_get_or_create("media_player", "alexa_media", "echo1", suggested_object_id="echo")
    hass.states.async_set("media_player.echo", "idle", {"friendly_name": "Echo"})
    notify = async_mock_service(hass, "notify", "alexa_media")
    entry = make_v2([{"id": "a1", "entity": "media_player.echo"}])  # no way: Alexa by its platform
    await setup_entry(hass, entry)
    await press(hass, entity_id(hass, entry, "test"))
    assert notify[0].data == {
        "message": "Good morning Alex. It is 06:00.",
        "target": ["media_player.echo"],
        "data": {"type": "announce", "method": "all"},
    }


async def test_script_way_with_the_old_variables(hass, make_v2, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    hass.states.async_set("script.my_ring", "off")
    entry = make_v2([{"id": "x1", "entity": PERSON, "way": "script", "script": "script.my_ring", "volume": 0.6}])
    await setup_entry(hass, entry)
    await press(hass, entity_id(hass, entry, "test"))
    assert len(script_calls) == 1
    variables = script_calls[0].data["variables"]
    assert script_calls[0].data["entity_id"] == "script.my_ring"
    assert variables["ring_devices"] == [PERSON]
    assert variables["volume"] == 0.6
    assert variables["ring_id"] == hass.states.get(entity_id(hass, entry, "ringing")).attributes["ring_id"]
    await move(hass, freezer, local(2026, 11, 26, 6, 0, 30))
    assert len(script_calls) == 1  # once per ring; the script repeats itself


async def test_every_device_off_notifies_and_does_not_ring(hass, make_v2, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_v2([{"id": "d1", "entity": PERSON, "way": "phone"}])
    await setup_entry(hass, entry)
    await hass.services.async_call(
        "switch", "turn_off", {"entity_id": entity_id(hass, entry, "ring_person_alex")}, blocking=True
    )
    await press(hass, entity_id(hass, entry, "test"))
    assert hass.states.get(entity_id(hass, entry, "ringing")).state == "off"
    note = persistent_notification._async_get_or_create_notifications(hass)[f"wakeup_nothing_rang_{sub_id(entry)}"]
    assert note["message"] == "Nothing could ring for Alex's Test alarm: every device is off."


async def test_one_device_failing_does_not_stop_the_others(hass, make_v2, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    _device, tracker, calls = add_phone(hass, "Alex Phone", "iOS")
    link_trackers(hass, tracker)
    hass.states.async_set("siren.hall", "off", {"friendly_name": "Hall siren"})
    entry = make_v2(
        [
            {"id": "d1", "entity": PERSON, "way": "phone"},
            {"id": "s1", "entity": "siren.hall", "way": "siren"},  # siren.turn_on is not registered
        ]
    )
    await setup_entry(hass, entry)
    await press(hass, entity_id(hass, entry, "test"))
    assert len(calls) == 1
    sensor = hass.states.get(entity_id(hass, entry, "ring_targets"))
    assert sensor.state == "1"
    assert sensor.attributes["devices"]["Hall siren"]["result"] != "ok"
    assert f"wakeup_nothing_rang_{sub_id(entry)}" not in persistent_notification._async_get_or_create_notifications(hass)


async def test_person_without_a_phone_is_reported_and_stop_works(hass, make_v2, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_v2([])  # no device chosen: the person's phones, and Alex has none
    await setup_entry(hass, entry)
    await press(hass, entity_id(hass, entry, "test"))
    note = persistent_notification._async_get_or_create_notifications(hass)[f"wakeup_nothing_rang_{sub_id(entry)}"]
    assert "no Companion app phone found for Alex" in note["message"]
    assert hass.states.get(entity_id(hass, entry, "ringing")).state == "on"
    await press(hass, entity_id(hass, entry, "stop"))
    assert hass.states.get(entity_id(hass, entry, "ringing")).state == "off"


# ----- wake groups ---------------------------------------------------------------------------


async def test_wake_group_lights_way(hass, make_v2, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    on = async_mock_service(hass, "light", "turn_on")
    off = async_mock_service(hass, "homeassistant", "turn_off")
    group = {
        "id": "g1",
        "name": "Bedroom",
        "way": "lights",
        "lights": ["light.bedside"],
        "light_areas": ["bedroom"],
        "brightness_pct": 60,
        "color_temp_kelvin": 3000,
        "transition": 10,
        "turn_off": ["switch.bedroom_ac"],
        "fade": False,
    }
    # P5.S4: with a colour temperature, the area's lights are judged one by one by their colour
    # modes (ARCHITECTURE.md "Light actions"), so the call names them instead of the area.
    bedroom = ar.async_get(hass).async_create("Bedroom")
    ceiling = er.async_get(hass).async_get_or_create("light", "demo", "ceiling", suggested_object_id="bedroom_ceiling")
    er.async_get(hass).async_update_entity(ceiling.entity_id, area_id=bedroom.id)
    hass.states.async_set(ceiling.entity_id, "off", {"supported_color_modes": ["color_temp"]})
    group["light_areas"] = [bedroom.id]
    entry = make_v2([{"id": "d1", "entity": PERSON, "way": "phone"}], wake_groups=[group])
    await setup_entry(hass, entry)
    await choose_actions(hass, entry, await add_alarm(hass, entry, "06:30:00"))  # the light and "Bedroom off" actions
    await move(hass, freezer, local(2026, 11, 26, 6, 25))
    assert [c.data for c in off] == [{"entity_id": ["switch.bedroom_ac"]}]
    assert [c.data for c in on] == [
        {
            "entity_id": ["light.bedside", ceiling.entity_id],
            "brightness_pct": 60,
            "color_temp_kelvin": 3000,
            "transition": 10,
        }
    ]


# ----- migration -----------------------------------------------------------------------------


async def test_migration_keeps_the_old_scripts(hass, make_entry, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    hass.states.async_set("media_player.bedside", "idle", {"friendly_name": "Bedside"})
    group = {"id": "g1", "name": "Bedroom", "lights": ["light.bedside"], "only_when": []}
    entry = make_entry(
        ring_devices=[{"entity": PERSON, "volume": 0.7}, {"entity": "media_player.bedside", "sounds": ["a3.wav"]}],
        wake_groups=[group],
    )
    assert entry.version == 1
    await setup_entry(hass, entry)
    assert (entry.version, entry.minor_version) == (5, 1)  # through versions 2, 3 and 4 to 5
    assert "ring_script" not in entry.options and "wake_script" not in entry.options
    assert entry.options["panel"] is True
    data = next(iter(entry.subentries.values())).data
    devices = data["ring_devices"]
    assert all(len(d["id"]) == 8 for d in devices) and devices[0]["id"] != devices[1]["id"]
    assert [{k: v for k, v in d.items() if k != "id"} for d in devices] == [
        {"entity": PERSON, "volume": 0.7, "way": "script", "script": "script.wake_up"},
        {"entity": "media_player.bedside", "sounds": ["a3.wav"], "way": "script", "script": "script.wake_up"},
    ]
    # The group kept the old wake-actions script (version 2), then became a script action (version 3).
    assert "wake_groups" not in data
    (action,) = data["actions"]
    assert (action["id"], action["kind"], action["entities"]) == ("g1", "script", ["script.wake_lights"])
    assert action["variables"]["lights"] == ["light.bedside"]
    # The migrated home rings through its script with the v0.1 variables.
    await press(hass, entity_id(hass, entry, "test"))
    assert [c.data["entity_id"] for c in script_calls] == ["script.wake_up", "script.wake_up"]
    assert script_calls[0].data["variables"]["ring_devices"] == [PERSON]
    assert script_calls[0].data["variables"]["volume"] == 0.7
    assert script_calls[1].data["variables"]["sounds"] == ["a3.wav"]


async def test_migration_without_scripts_gives_the_default_ways(hass, make_entry) -> None:
    entry = make_entry(
        {"ring_script": "", "wake_script": None},
        ring_devices=[],
        wake_groups=[{"id": "g1", "name": "Bedroom", "lights": ["light.bedside"]}],
    )
    await setup_entry(hass, entry)
    data = next(iter(entry.subentries.values())).data
    assert data["ring_devices"] == [{"id": "person_alex", "entity": PERSON, "way": "phone"}]
    (action,) = data["actions"]
    assert (action["kind"], action["entities"]) == ("light", ["light.bedside"])
    assert "fade" not in action


async def test_newer_entry_version_is_not_loaded(hass, make_v2) -> None:
    entry = make_v2([])
    hass.config_entries.async_update_entry(entry, version=6)  # version 5 is v0.5's own (P5.S5)
    assert not await hass.config_entries.async_setup(entry.entry_id)


# ----- Reconfigure -------------------------------------------------------------------------


async def test_reconfigure_sets_the_way_per_device(hass, make_v2) -> None:
    from homeassistant import config_entries
    from homeassistant.data_entry_flow import FlowResultType

    hass.states.async_set("media_player.kitchen", "idle", {"friendly_name": "Kitchen"})
    entry = make_v2([{"id": "m1", "entity": "media_player.kitchen", "way": "media"}])
    await setup_entry(hass, entry)
    result = await hass.config_entries.subentries.async_init(
        (entry.entry_id, SUBENTRY_PERSON),
        context={"source": config_entries.SOURCE_RECONFIGURE, "subentry_id": sub_id(entry)},
    )
    result = await hass.config_entries.subentries.async_configure(result["flow_id"], {"next_step_id": "devices"})
    keys = {str(k) for k in result["data_schema"].schema}
    assert {"way", "script", "tts_engine", "message", "alexa_type"} <= keys
    assert "open_view" not in keys  # phone options only for phones
    # The script way needs a script.
    result = await hass.config_entries.subentries.async_configure(result["flow_id"], {"way": "script"})
    assert result["errors"] == {"script": "script_needed"}
    result = await hass.config_entries.subentries.async_configure(
        result["flow_id"], {"way": "tts", "tts_engine": "tts.cloud", "message": " Up, {name} "}
    )
    assert result["type"] is FlowResultType.ABORT
    await hass.async_block_till_done()
    device = next(iter(entry.subentries.values())).data["ring_devices"][0]
    assert device["way"] == "tts"
    assert device["tts_engine"] == "tts.cloud"
    assert device["message"] == "Up, {name}"
    assert device["id"] == "m1"


# ----- review 29a: races, retries, restore ----------------------------------------------------


async def test_native_ring_survives_a_restart(hass, make_v2, freezer) -> None:
    from .test_review import restart, started

    freezer.move_to(local(2026, 11, 26, 6, 0))
    device, _tracker, calls = add_phone(hass, "Bedside Tab", "Android")
    entry = make_v2([{"id": "d1", "device_id": device.id, "way": "phone"}])
    await setup_entry(hass, entry)
    await add_alarm(hass, entry, "06:30:00")
    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    calls.clear()
    await restart(hass, entry, freezer, local(2026, 11, 26, 6, 40))
    assert calls == []  # nothing before Home Assistant has started
    await started(hass)
    assert messages(calls) == ["command_volume_level", "Wake up, it is 06:40", "command_webview"]
    await move(hass, freezer, local(2026, 11, 26, 6, 40, 30))
    assert messages(calls)[-1] == "Wake up, it is 06:40"


async def test_native_ring_restored_while_snoozed_rings_when_the_snooze_ends(hass, make_v2, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    device, _tracker, calls = add_phone(hass, "Bedside Tab", "Android")
    entry = make_v2([{"id": "d1", "device_id": device.id, "way": "phone"}])
    await setup_entry(hass, entry)
    await add_alarm(hass, entry, "06:30:00")
    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    await press(hass, entity_id(hass, entry, "snooze"))
    calls.clear()
    await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done()
    await move(hass, freezer, local(2026, 11, 26, 6, 33))
    assert calls == []
    await move(hass, freezer, local(2026, 11, 26, 6, 35, 1))
    assert "Wake up, it is 06:35" in messages(calls)
    await move(hass, freezer, local(2026, 11, 26, 6, 35, 31))
    assert messages(calls).count("Wake up, it is 06:35") == 2


async def test_overlapping_rings_leave_one_loop(hass, make_v2, freezer) -> None:
    """Two alarms starting together: the second waits, supersedes the first, one loop rings."""
    freezer.move_to(local(2026, 11, 26, 6, 0))
    device, _tracker, calls = add_phone(hass, "Bedside Tab", "Android")
    entry = make_v2([{"id": "d1", "device_id": device.id, "way": "phone"}])
    await setup_entry(hass, entry)
    controller = next(iter(entry.runtime_data.controllers.values()))
    ended = async_capture_events(hass, "wakeup_ring_ended")
    await press(hass, entity_id(hass, entry, "test"))
    # Two more rings at once while the first is going.
    hass.async_create_task(controller.async_ring("Work", "clock"))
    hass.async_create_task(controller.async_ring("Fajr", "prayer", "fajr"))
    await hass.async_block_till_done()
    assert [e.data["reason"] for e in ended] == ["superseded", "superseded"]
    assert len({e.data["ring_id"] for e in ended}) == 2
    assert controller.ring.name == "Fajr"
    calls.clear()
    await move(hass, freezer, local(2026, 11, 26, 6, 0, 30))
    assert messages(calls) == ["Wake up, it is 06:00"]  # one chain of rounds
    await press(hass, entity_id(hass, entry, "stop"))
    calls.clear()
    await move(hass, freezer, local(2026, 11, 26, 6, 1, 30))
    assert calls == []  # nothing left ringing


async def test_stop_during_a_round_in_flight_wins(hass, make_v2, freezer) -> None:
    """A Stop pressed while a round's calls are on their way: no ring call goes out after the cut."""
    import asyncio

    freezer.move_to(local(2026, 11, 26, 6, 0))
    device, _tracker, _calls = add_phone(hass, "Bedside Tab", "Android")
    sent: list[str] = []
    gate = asyncio.Event()
    in_flight = asyncio.Event()

    async def slow_notify(call: ServiceCall) -> None:
        if call.data["message"] == "command_volume_level":
            in_flight.set()
            await gate.wait()  # the first call of the round hangs on the network
        sent.append(call.data["message"])

    hass.services.async_register("notify", "mobile_app_bedside_tab", slow_notify)
    entry = make_v2([{"id": "d1", "device_id": device.id, "way": "phone"}])
    await setup_entry(hass, entry)
    hass.async_create_task(press(hass, entity_id(hass, entry, "test")))
    # Let the tasks run until the first call is on its way (the clock is frozen; a fixed number of
    # yields was too few under the full suite's load, 2026-12-03).
    for _ in range(2000):
        if in_flight.is_set():
            break
        await asyncio.sleep(0)
    assert in_flight.is_set()
    controller = next(iter(entry.runtime_data.controllers.values()))
    assert controller.ring is not None and sent == []
    controller.async_stop()
    for _ in range(20):  # let the tasks run (the clock is frozen)
        await asyncio.sleep(0)
    assert sent == []  # the cut waits for the call in flight
    gate.set()
    await hass.async_block_till_done()
    assert sent == ["command_volume_level", "clear_notification"]


async def test_failed_device_is_tried_again(hass, make_v2, freezer) -> None:
    """Contract step 3: the ring stays and the next rounds keep trying."""
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_v2([{"id": "d1", "entity": PERSON, "way": "phone"}])
    await setup_entry(hass, entry)
    await press(hass, entity_id(hass, entry, "test"))  # Alex has no phone yet
    assert hass.states.get(entity_id(hass, entry, "ring_targets")).state == "0"
    _device, tracker, calls = add_phone(hass, "Alex Phone", "iOS")
    link_trackers(hass, tracker)
    await move(hass, freezer, local(2026, 11, 26, 6, 0, 30))
    assert len(calls) == 1
    assert hass.states.get(entity_id(hass, entry, "ring_targets")).state == "1"
    assert f"wakeup_nothing_rang_{sub_id(entry)}" not in persistent_notification._async_get_or_create_notifications(hass)
    await move(hass, freezer, local(2026, 11, 26, 6, 1, 0))
    assert len(calls) == 2  # and it repeats from then on


async def test_unexpected_error_in_one_device_does_not_stop_the_others(hass, make_v2, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    _device, tracker, calls = add_phone(hass, "Alex Phone", "iOS")
    link_trackers(hass, tracker)
    hass.states.async_set("media_player.bedside", "idle", {"friendly_name": "Bedside"})
    entry = make_v2(
        [{"id": "m1", "entity": "media_player.bedside", "way": "media"}, {"id": "d1", "entity": PERSON, "way": "phone"}]
    )
    await setup_entry(hass, entry)
    with patch("custom_components.wakeup.sounds.async_playable_files", side_effect=OSError("disk gone")):
        await press(hass, entity_id(hass, entry, "test"))
    assert len(calls) == 1
    devices = hass.states.get(entity_id(hass, entry, "ring_targets")).attributes["devices"]
    assert devices["Bedside"]["result"] == "disk gone"


async def test_media_volume_is_restored_after_a_reload(hass, make_v2, freezer, tmp_path) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    (tmp_path / "wakeup").mkdir()
    (tmp_path / "wakeup" / "birds.mp3").write_bytes(b"x")
    hass.config.media_dirs = {"local": str(tmp_path)}
    player = "media_player.bedside"
    hass.states.async_set(player, "idle", {"friendly_name": "Bedside", "supported_features": 4 | 512, "volume_level": 0.2})
    async_mock_service(hass, "media_player", "play_media")
    async_mock_service(hass, "media_player", "media_stop")
    volume = async_mock_service(hass, "media_player", "volume_set")
    entry = make_v2([{"id": "m1", "entity": player, "way": "media", "volume": 0.9}])
    await setup_entry(hass, entry)
    with patch("custom_components.wakeup.sounds.async_sound_url", return_value="http://ha.local/birds.mp3"):
        await press(hass, entity_id(hass, entry, "test"))
        hass.states.async_set(player, "idle", {"friendly_name": "Bedside", "supported_features": 4 | 512, "volume_level": 0.9})
        await hass.config_entries.async_reload(entry.entry_id)
        await hass.async_block_till_done()
    await press(hass, entity_id(hass, entry, "stop"))
    assert volume[-1].data == {"entity_id": player, "volume_level": 0.2}  # the volume before the ring


async def test_migration_passes_every_v01_variable(hass, make_entry, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    entry = make_entry(
        ring_devices=[{"entity": PERSON, "volume": 0.7, "repeat_seconds": 45}],
        ringing_flag="input_boolean.alex_alarm_active",
        snooze_timer="timer.alex_snooze",
    )
    await setup_entry(hass, entry)
    await add_alarm(hass, entry, "06:30:00")
    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    variables = script_calls[0].data["variables"]
    ringing = entity_id(hass, entry, "ringing")
    assert variables == {
        "person": PERSON,
        "ring_id": hass.states.get(ringing).attributes["ring_id"],
        "ringing_entity": ringing,
        "asleep_entity": entity_id(hass, entry, "asleep"),
        "ring_devices": [PERSON],
        "duration_minutes": 30,
        "title": "Alarm 1",
        "snooze_minutes": 5,
        "snooze_limit": 3,
        "sounds": SOUNDS,
        "volume": 0.7,
        "repeat_every": 45,
        "ringing_flag": "input_boolean.alex_alarm_active",
        "snooze_timer": "timer.alex_snooze",
    }


async def test_migration_of_an_entry_without_script_options_uses_the_v01_defaults(hass, make_entry) -> None:
    entry = make_entry()
    options = {k: v for k, v in entry.options.items() if k not in ("ring_script", "wake_script")}
    hass.config_entries.async_update_entry(entry, options=options)
    await setup_entry(hass, entry)
    device = next(iter(entry.subentries.values())).data["ring_devices"][0]
    assert (device["way"], device["script"]) == ("script", "script.wake_up")
