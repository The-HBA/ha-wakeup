"""Device names, the phone notification options and the volume per alarm (P5.S3, RULES.md 8, 19).

Pure payload tests first (every option for iPhone and Android), then the same with Home Assistant
running: the device's name in the snapshot, the per-alarm volume over the device's, a script that
keeps its own volume, and a phone's repeat that follows the sound's length (QUESTIONS.md Q18).
"""

from __future__ import annotations

from pathlib import Path
from typing import Any
import wave

from homeassistant.config_entries import ConfigSubentryData
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
import pytest
from pytest_homeassistant_custom_component.common import MockConfigEntry, async_mock_service

from custom_components.wakeup import model, ways
from custom_components.wakeup.const import DOMAIN, SUBENTRY_PERSON
from custom_components.wakeup.ways import Ring, Target

from .conftest import FOCUS, PERSON, SOUNDS, entity_id, person_data, setup_entry
from .test_alarms import add_alarm, local, move, press
from .test_ringer import add_phone, link_trackers, sub_id
from .test_websocket import error, ok, subscribe

RING = Ring(
    title="Work",
    person="person.alex",
    name="Alex",
    tag="wakeup-sub1",
    time="06:30",
    snoozes_left=2,
    snooze_minutes=5,
)
NO_SNOOZE = Ring(**{**RING.__dict__, "snoozes_left": 0})


def phone(os: str | None, notify: dict[str, Any] | None = None, volume: float | None = None) -> Target:
    return Target(
        key="d1",
        label="Phone",
        way="phone",
        service="mobile_app_alex_phone",
        os=os,
        sound="a1.wav",
        volume=volume,
        notify=notify or {},
    )


def ring_note(calls: list[ways.Call]) -> dict[str, Any]:
    """The ring notification (the call with a title)."""
    return next(data for _d, _s, data in calls if "title" in data)


# ----- pure payloads ---------------------------------------------------------------------


@pytest.mark.parametrize("os", ["ios", "android", None])
def test_defaults_are_the_v04_payload(os) -> None:
    note = ring_note(ways.ring_calls(phone(os), RING))
    assert (note["title"], note["message"]) == ("Work", "Wake up, it is 06:30")
    assert [a["action"] for a in note["data"]["actions"]] == ["WAKEUP_SNOOZE", "WAKEUP_STOP"]
    if os != "android":
        assert note["data"]["push"] == {
            "sound": {"name": "a1.wav", "critical": 1, "volume": 1.0},
            "interruption-level": "critical",
        }
    if os != "ios":
        assert note["data"]["channel"] == "alarm_stream"


@pytest.mark.parametrize("os", ["ios", "android"])
def test_title_and_message_fill_alarm_time_and_person(os) -> None:
    notify = {"title": "{alarm} for {person}", "message": "{person}, it is {time}. {oops}"}
    note = ring_note(ways.ring_calls(phone(os, notify), RING))
    assert note["title"] == "Work for Alex"
    assert note["message"] == "Alex, it is 06:30. {oops}"  # an unknown field stays as typed


def test_iphone_critical_off_is_time_sensitive_with_the_sound() -> None:
    note = ring_note(ways.ring_calls(phone("ios", {"critical": False}, volume=0.4), RING))
    assert note["data"]["push"] == {"sound": "a1.wav", "interruption-level": "time-sensitive"}


def test_android_critical_off_uses_the_normal_channel_with_high_priority() -> None:
    calls = ways.ring_calls(phone("android", {"critical": False}), RING, ways.ROUND_START)
    note = ring_note(calls)
    assert note["data"]["channel"] == ways.ANDROID_CHANNEL
    assert note["data"]["channel"] != "alarm_stream"
    assert (note["data"]["priority"], note["data"]["importance"], note["data"]["ttl"]) == ("high", "high", 0)
    # The alarm stream is not turned up for a normal notification.
    assert not any(data.get("message") == "command_volume_level" for _d, _s, data in calls)


def test_iphone_volume_is_the_target_volume() -> None:
    note = ring_note(ways.ring_calls(phone("ios", volume=0.6), RING))
    assert note["data"]["push"]["sound"]["volume"] == 0.6


@pytest.mark.parametrize(
    ("buttons", "ring", "expected"),
    [
        (["stop"], RING, ["WAKEUP_STOP"]),
        (["snooze"], RING, ["WAKEUP_SNOOZE"]),
        (["snooze"], NO_SNOOZE, []),
        ([], RING, []),
        (["snooze", "stop"], NO_SNOOZE, ["WAKEUP_STOP"]),
    ],
)
@pytest.mark.parametrize("os", ["ios", "android"])
def test_buttons(os, buttons, ring, expected) -> None:
    note = ring_note(ways.ring_calls(phone(os, {"buttons": buttons}), ring))
    assert [a["action"] for a in note["data"]["actions"]] == expected


@pytest.mark.parametrize("os", ["ios", "android"])
def test_final_note_texts(os) -> None:
    notify = {"awake_text": "{person} is up after {minutes} min", "timeout_text": "{alarm}: nobody after {minutes} min"}
    awake = ways.end_calls(phone(os, notify), RING, "awake", 7)
    timeout = ways.end_calls(phone(os, notify), RING, "duration", 30)
    assert awake[-1][2]["message"] == "Alex is up after 7 min"
    assert timeout[-1][2]["message"] == "Work: nobody after 30 min"
    default = ways.end_calls(phone(os), RING, "duration", 30)
    assert default[-1][2]["message"] == "No response after 30 min"


def test_final_note_off_sends_no_note_but_android_still_cuts_the_sound() -> None:
    for reason in ("awake", "duration"):
        assert ways.end_calls(phone("ios", {"final_note": False}), RING, reason, 5) == []
        android = ways.end_calls(phone("android", {"final_note": False}), RING, reason, 5)
        assert android == [("notify", "mobile_app_alex_phone", {"message": "clear_notification", "data": {"tag": "wakeup-sub1"}})]


@pytest.mark.parametrize(("seconds", "repeat"), [(None, 30), (0, 30), (12.0, 30), (30.0, 30), (43.2, 44), (270.0, 270)])
def test_phone_repeat_follows_the_sound_length(seconds, repeat) -> None:
    assert ways.phone_repeat(seconds) == repeat


def test_alexa_sets_its_volume_first() -> None:
    target = Target(key="a", label="Echo", way="alexa", entity="media_player.echo", volume=0.5,
                    options={"volume_ok": True, "alexa_type": "announce"})  # fmt: skip
    calls = ways.ring_calls(target, RING)
    assert calls[0] == ("media_player", "volume_set", {"entity_id": "media_player.echo", "volume_level": 0.5})
    assert calls[1][:2] == ("notify", "alexa_media")


def test_validate_notify_and_name() -> None:
    assert model.validate_device_name(None) is None
    assert model.validate_device_name("  ") is None
    assert model.validate_device_name(" Alex's iPhone ") == "Alex's iPhone"
    with pytest.raises(model.ModelError):
        model.validate_device_name("x" * 41)
    assert model.validate_notify(None) is None
    full = {"critical": False, "title": "{alarm}", "message": " Up, {person} ", "buttons": ["stop", "snooze", "stop"],
            "final_note": False, "awake_text": "Up", "timeout_text": ""}  # fmt: skip
    assert model.validate_notify(full) == {
        "critical": False, "title": "{alarm}", "message": "Up, {person}", "buttons": ["snooze", "stop"],
        "final_note": False, "awake_text": "Up", "timeout_text": None,
    }  # fmt: skip
    for bad in ({"buttons": ["dance"]}, {"critical": "yes"}, {"title": "x" * 121}, {"other": 1}):
        with pytest.raises(model.ModelError):
            model.validate_notify(bad)


# ----- with Home Assistant ---------------------------------------------------------------

pytestmark_ha = pytest.mark.usefixtures("base_states")


@pytest.fixture
def make_v2(hass: HomeAssistant):
    """A version 2 hub entry with Alex and the given ring devices (as test_ringer.py's)."""

    def _make(devices: list[dict[str, Any]]) -> MockConfigEntry:
        entry = MockConfigEntry(
            domain=DOMAIN,
            title="Wake-up",
            data={},
            version=2,
            minor_version=1,
            options={"sounds": list(SOUNDS), "prayer_entry": None, "home_zone": "zone.home", "panel": True, "tts_engine": None},
            subentries_data=[
                ConfigSubentryData(
                    data=person_data(ring_devices=devices), subentry_type=SUBENTRY_PERSON, title="Alex", unique_id=PERSON
                )
            ],
        )
        entry.add_to_hass(hass)
        return entry

    return _make


def write_wav(path: Path, seconds: int) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(path), "wb") as out:
        out.setnchannels(1)
        out.setsampwidth(1)
        out.setframerate(1000)
        out.writeframes(b"\x80" * 1000 * seconds)


async def set_alarm_devices(hass: HomeAssistant, entry, devices: list[dict[str, Any]]) -> None:
    """Give the newest alarm its own devices (as the view's editor does)."""
    subentry = entry.subentries[sub_id(entry)]
    data = dict(subentry.data)
    alarms = [dict(a) for a in data["alarms"]]
    alarms[-1]["devices"] = devices
    data["alarms"] = alarms
    hass.config_entries.async_update_subentry(entry, subentry, data=data)
    await hass.async_block_till_done()


@pytestmark_ha
async def test_names_in_the_snapshot_and_the_ha_entity_untouched(hass, make_v2, hass_ws_client) -> None:
    hass.states.async_set("media_player.echo", "idle", {"friendly_name": "Echo Dot 3", "supported_features": 4})
    entry = make_v2([{"id": "d0", "entity": PERSON, "way": "phone"}, {"id": "m1", "entity": "media_player.echo", "way": "media"}])
    await setup_entry(hass, entry)
    client = await hass_ws_client(hass)
    snap = await subscribe(client)
    labels = {d["id"]: d["label"] for d in snap["people"][0]["devices"]}
    assert labels == {"d0": "All of Alex's devices", "m1": "Echo Dot 3"}

    sid = sub_id(entry)
    devices = [
        {"id": "d0", "entity": PERSON, "way": "phone", "name": "Alex's phones",
         "notify": {"critical": False, "buttons": ["stop"]}},
        {"id": "m1", "entity": "media_player.echo", "way": "media", "name": " Bedroom speaker "},
    ]  # fmt: skip
    await ok(client, type="wakeup/devices/set", person=sid, devices=devices)
    await hass.async_block_till_done()
    stored = {d["id"]: d for d in entry.subentries[sid].data["ring_devices"]}
    assert stored["m1"]["name"] == "Bedroom speaker"
    assert stored["d0"]["notify"]["critical"] is False
    assert "notify" not in stored["m1"]  # only phone ways have notification options
    client = await hass_ws_client(hass)
    snap = await subscribe(client)
    person = snap["people"][0]
    assert {d["id"]: d["label"] for d in person["devices"]} == {"d0": "Alex's phones", "m1": "Bedroom speaker"}
    assert hass.states.get("media_player.echo").name == "Echo Dot 3"  # Home Assistant's name stays
    assert er.async_get(hass).async_get("media_player.echo") is None  # and nothing was registered or renamed

    too_long = [{"id": "m1", "entity": "media_player.echo", "way": "media", "name": "x" * 41}]
    assert await error(client, type="wakeup/devices/set", person=sid, devices=too_long) == "invalid_format"
    bad_button = [{"id": "d0", "entity": PERSON, "way": "phone", "notify": {"buttons": ["dance"]}}]
    assert await error(client, type="wakeup/devices/set", person=sid, devices=bad_button) == "invalid_format"


@pytestmark_ha
async def test_options_reach_a_real_ring(hass, make_v2, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    _device, tracker, calls = add_phone(hass, "Alex Phone", "iOS")
    link_trackers(hass, tracker)
    notify = {"critical": False, "title": "{alarm}!", "message": "Up, {person}", "buttons": ["stop"],
              "final_note": True, "awake_text": "Morning, {person}"}  # fmt: skip
    entry = make_v2([{"id": "d1", "entity": PERSON, "way": "phone", "name": "Alex's phones", "notify": notify}])
    await setup_entry(hass, entry)
    await add_alarm(hass, entry, "06:30:00")
    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    data = calls[0].data
    assert (data["title"], data["message"]) == ("Alarm 1!", "Up, Alex")
    assert data["data"]["push"]["interruption-level"] == "time-sensitive"
    assert [a["action"] for a in data["data"]["actions"]] == ["WAKEUP_STOP"]
    sensor = hass.states.get(entity_id(hass, entry, "ring_targets"))
    assert list(sensor.attributes["devices"]) == ["Alex's phones"]
    hass.states.async_set(FOCUS, "off")
    await hass.async_block_till_done()
    assert calls[-1].data["message"] == "Morning, Alex"


@pytestmark_ha
async def test_the_alarm_volume_wins_over_the_device_volume(hass, make_v2, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    _device, tracker, calls = add_phone(hass, "Alex Phone", "iOS")
    link_trackers(hass, tracker)
    entry = make_v2([{"id": "d1", "entity": PERSON, "way": "phone", "volume": 0.8}])
    await setup_entry(hass, entry)
    await press(hass, entity_id(hass, entry, "test"))
    assert calls[-1].data["data"]["push"]["sound"]["volume"] == 0.8  # the device's
    await press(hass, entity_id(hass, entry, "stop"))
    await add_alarm(hass, entry, "06:30:00")
    await set_alarm_devices(hass, entry, [{"device": "d1", "sound": None, "volume": 0.3}])
    calls.clear()
    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    assert calls[0].data["data"]["push"]["sound"]["volume"] == 0.3  # the alarm's


@pytestmark_ha
async def test_a_script_way_ignores_the_alarm_volume(hass, make_v2, script_calls, freezer) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    hass.states.async_set("script.my_ring", "off")
    entry = make_v2([{"id": "x1", "entity": PERSON, "way": "script", "script": "script.my_ring", "volume": 0.6}])
    await setup_entry(hass, entry)
    await add_alarm(hass, entry, "06:30:00")
    await set_alarm_devices(hass, entry, [{"device": "x1", "sound": None, "volume": 0.2}])
    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    assert len(script_calls) == 1
    assert script_calls[0].data["variables"]["volume"] == 0.6  # set in the script's device, as v0.1


@pytestmark_ha
async def test_the_alarm_volume_reaches_a_media_player(hass, make_v2, freezer, media_folder) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    write_wav(media_folder / "wakeup" / "birds.wav", 2)
    player = "media_player.bedside"
    hass.states.async_set(player, "idle", {"friendly_name": "Bedside", "supported_features": 4 | 512, "volume_level": 0.2})
    async_mock_service(hass, "media_player", "play_media")
    volume = async_mock_service(hass, "media_player", "volume_set")
    entry = make_v2([{"id": "m1", "entity": player, "way": "media", "volume": 0.4}])
    await setup_entry(hass, entry)
    await add_alarm(hass, entry, "06:30:00")
    await set_alarm_devices(hass, entry, [{"device": "m1", "sound": None, "volume": 0.9}])
    await move(hass, freezer, local(2026, 11, 26, 6, 30))
    assert [c.data["volume_level"] for c in volume] == [0.9]


@pytestmark_ha
async def test_iphone_repeat_waits_for_a_long_sound(hass, make_v2, freezer, media_folder) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    write_wav(media_folder / "wakeup" / "long.wav", 43)
    _device, tracker, calls = add_phone(hass, "Alex Phone", "iOS")
    link_trackers(hass, tracker)
    entry = make_v2([{"id": "d1", "entity": PERSON, "way": "phone", "sounds": ["long.wav"]}])
    await setup_entry(hass, entry)
    await press(hass, entity_id(hass, entry, "test"))
    assert calls[-1].data["data"]["push"]["sound"]["name"] == "long.wav"
    assert len(calls) == 1
    await move(hass, freezer, local(2026, 11, 26, 6, 0, 31))
    assert len(calls) == 1  # not cut at 30 s
    await move(hass, freezer, local(2026, 11, 26, 6, 0, 44))
    assert len(calls) == 2  # the next one when the 43 s sound has played


@pytestmark_ha
async def test_a_set_repeat_still_wins(hass, make_v2, freezer, media_folder) -> None:
    freezer.move_to(local(2026, 11, 26, 6, 0))
    write_wav(media_folder / "wakeup" / "long.wav", 43)
    _device, tracker, calls = add_phone(hass, "Alex Phone", "iOS")
    link_trackers(hass, tracker)
    entry = make_v2([{"id": "d1", "entity": PERSON, "way": "phone", "sounds": ["long.wav"], "repeat_seconds": 20}])
    await setup_entry(hass, entry)
    await press(hass, entity_id(hass, entry, "test"))
    await move(hass, freezer, local(2026, 11, 26, 6, 0, 21))
    assert len(calls) == 2
