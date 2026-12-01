"""Pure tests of the payload builders, one per way of alarming (no Home Assistant)."""

from __future__ import annotations

from custom_components.wakeup import ways
from custom_components.wakeup.ways import Ring, Target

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


def phone(os: str | None, **options) -> Target:
    return Target(key="d1", label="Phone", way="phone", service="mobile_app_alex_phone", os=os, sound="a1.wav", options=options)


def test_default_ways_and_choices():
    assert ways.default_way("person") == "phone"
    assert ways.default_way("device") == "phone"
    assert ways.default_way("notify") == "phone"
    assert ways.default_way("media_player") == "media"
    assert ways.default_way("media_player", "alexa_media") == "alexa"
    assert ways.default_way("siren") == "siren"
    assert ways.default_way("script") == "script"
    assert ways.ways_for("script") == ["script"]
    assert ways.ways_for("media_player") == ["media", "tts", "alexa", "script"]
    assert ways.phone_os("iOS") == "ios"
    assert ways.phone_os("iPadOS") == "ios"
    assert ways.phone_os("Android") == "android"
    assert ways.phone_os(None) is None
    assert ways.playable("Birds.MP3") and not ways.playable("bell.caf")


def test_ios_critical_alert():
    calls = ways.ring_calls(phone("ios"), RING, ways.ROUND_START)
    assert calls == [
        (
            "notify",
            "mobile_app_alex_phone",
            {
                "title": "Work",
                "message": "Wake up, it is 06:30",
                "data": {
                    "push": {
                        "sound": {"name": "a1.wav", "critical": 1, "volume": 1.0},
                        "interruption-level": "critical",
                    },
                    "actions": [
                        {"action": "WAKEUP_SNOOZE", "title": "Snooze 5 min"},
                        {"action": "WAKEUP_STOP", "title": "Stop"},
                    ],
                    "action_data": {"person": "person.alex"},
                    "tag": "wakeup-sub1",
                },
            },
        )
    ]
    target = phone("ios")
    target.volume = 0.4
    assert ways.ring_calls(target, RING)[0][2]["data"]["push"]["sound"]["volume"] == 0.4
    assert phone("ios").repeat == 30


def test_snooze_button_left_out_when_none_left():
    data = ways.ring_calls(phone("ios"), NO_SNOOZE)[0][2]["data"]
    assert data["actions"] == [{"action": "WAKEUP_STOP", "title": "Stop"}]


def test_android_first_round_after_snooze_and_repeat():
    target = phone("android", open_view="sound_view", view_path="/wakeup?person=sub1", alarm_stream_max=True)
    start = ways.ring_calls(target, RING, ways.ROUND_START)
    assert start[0] == (
        "notify",
        "mobile_app_alex_phone",
        {"message": "command_volume_level", "data": {"media_stream": "alarm_stream", "command": 100}},
    )
    assert start[1][2]["data"] == {
        "ttl": 0,
        "priority": "high",
        "channel": "alarm_stream",
        "tag": "wakeup-sub1",
        "actions": [
            {"action": "WAKEUP_SNOOZE", "title": "Snooze 5 min"},
            {"action": "WAKEUP_STOP", "title": "Stop"},
        ],
        "sticky": "true",
    }
    assert start[2] == (
        "notify",
        "mobile_app_alex_phone",
        {"message": "command_webview", "data": {"command": "/wakeup?person=sub1"}},
    )
    after_snooze = ways.ring_calls(target, RING, ways.ROUND_SNOOZE_END)
    assert [c[2]["message"] for c in after_snooze] == ["Wake up, it is 06:30", "command_webview"]
    repeat = ways.ring_calls(target, RING, ways.ROUND_REPEAT)
    assert [c[2]["message"] for c in repeat] == ["Wake up, it is 06:30"]


def test_android_sound_only_without_max_volume():
    target = phone("android", open_view="sound", alarm_stream_max=False)
    assert [c[2]["message"] for c in ways.ring_calls(target, RING, ways.ROUND_START)] == ["Wake up, it is 06:30"]


def test_unknown_os_sends_both_payloads():
    data = ways.ring_calls(phone(None), RING)[0][2]["data"]
    assert data["channel"] == "alarm_stream"
    assert data["push"]["sound"]["critical"] == 1


def test_phone_end_snooze_and_cut():
    ios, android = phone("ios"), phone("android")
    assert ways.end_calls(ios, RING, "awake", 7)[0][2]["message"] == "Finally! Good morning."
    assert ways.end_calls(ios, RING, "awake", 7)[0][2]["data"]["push"]["sound"] == "none"
    # Android: the alarm notification is cleared first (the cut), then the quiet note.
    duration = ways.end_calls(android, RING, "duration", 30)
    assert [c[2]["message"] for c in duration] == ["clear_notification", "No response after 30 min"]
    assert duration[1][2]["data"]["tag"] == "wakeup-sub1"
    # Stopped or superseded: no note; Android's notification is cleared, an iPhone's cannot be.
    assert ways.end_calls(ios, RING, "stopped", 3) == []
    assert ways.end_calls(android, RING, "superseded", 3) == [
        ("notify", "mobile_app_alex_phone", {"message": "clear_notification", "data": {"tag": "wakeup-sub1"}})
    ]
    assert ways.snooze_calls(android, RING, "06:35", 2)[0][2]["message"] == "clear_notification"
    assert len(ways.snooze_calls(ios, RING, "06:35", 2)) == 1  # an iPhone alert cannot be cut
    note = ways.snooze_calls(android, RING, "06:35", 2)[1][2]
    assert note["message"] == "Snoozed until 06:35, 2 left"
    assert note["data"]["importance"] == "low"


def test_media_tts_siren_alexa():
    media = Target(
        key="m",
        label="Bedside",
        way="media",
        entity="media_player.bedside",
        media_url="http://ha.local/a1.mp3",
        volume=0.4,
        options={"volume_ok": True, "announce_ok": True},
    )
    assert ways.ring_calls(media, RING) == [
        ("media_player", "volume_set", {"entity_id": "media_player.bedside", "volume_level": 0.4}),
        (
            "media_player",
            "play_media",
            {
                "entity_id": "media_player.bedside",
                "media_content_id": "http://ha.local/a1.mp3",
                "media_content_type": "music",
                "announce": True,
            },
        ),
    ]
    assert media.repeat == 0  # rings again when it stops playing
    assert ways.end_calls(media, RING, "stopped", 1) == [
        ("media_player", "media_stop", {"entity_id": "media_player.bedside"})
    ]
    media.options = {"volume_ok": False}
    assert [c[1] for c in ways.ring_calls(media, RING)] == ["play_media"]

    tts = Target(
        key="t",
        label="Kitchen",
        way="tts",
        entity="media_player.kitchen",
        options={"tts_engine": "tts.cloud", "message": "Hi {name}, {alarm} at {time}"},
    )
    assert ways.ring_calls(tts, RING) == [
        (
            "tts",
            "speak",
            {"entity_id": "tts.cloud", "media_player_entity_id": "media_player.kitchen", "message": "Hi Alex, Work at 06:30"},
        )
    ]
    tts.options["message"] = None
    assert ways.ring_calls(tts, RING)[0][2]["message"] == "Good morning Alex. It is 06:30."
    tts.options["message"] = "Broken {nothing}"
    assert ways.ring_calls(tts, RING)[0][2]["message"] == "Broken {nothing}"

    siren = Target(
        key="s",
        label="Siren",
        way="siren",
        entity="siren.hall",
        volume=0.5,
        options={"tone": "bell", "tones_ok": True, "volume_ok": True},
    )
    assert ways.ring_calls(siren, RING) == [
        ("siren", "turn_on", {"entity_id": "siren.hall", "tone": "bell", "volume_level": 0.5})
    ]
    siren.options = {"tone": "bell"}  # the siren supports neither
    assert ways.ring_calls(siren, RING) == [("siren", "turn_on", {"entity_id": "siren.hall"})]
    assert ways.snooze_calls(siren, RING, "06:35", 1) == [("siren", "turn_off", {"entity_id": "siren.hall"})]

    alexa = Target(key="a", label="Echo", way="alexa", entity="media_player.echo", options={})
    assert ways.ring_calls(alexa, RING) == [
        (
            "notify",
            "alexa_media",
            {
                "message": "Good morning Alex. It is 06:30.",
                "target": ["media_player.echo"],
                "data": {"type": "announce", "method": "all"},
            },
        )
    ]
    alexa.options = {"alexa_type": "tts"}
    assert ways.ring_calls(alexa, RING)[0][2]["data"] == {"type": "tts"}
    assert ways.end_calls(alexa, RING, "awake", 1) == []
