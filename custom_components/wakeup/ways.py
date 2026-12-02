"""Pure payload builders for each way of alarming (ARCHITECTURE.md, "Ways of alarming").

No Home Assistant imports here, so every payload is tested on its own. Each builder returns
a list of ``(domain, service, data)`` calls, run in order for one target.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any

WAY_PHONE = "phone"
WAY_MEDIA = "media"
WAY_TTS = "tts"
WAY_SIREN = "siren"
WAY_ALEXA = "alexa"
WAY_SCRIPT = "script"
WAYS = [WAY_PHONE, WAY_MEDIA, WAY_TTS, WAY_SIREN, WAY_ALEXA, WAY_SCRIPT]

OS_IOS = "ios"
OS_ANDROID = "android"

OPEN_SOUND = "sound"
OPEN_SOUND_VIEW = "sound_view"
ALEXA_ANNOUNCE = "announce"
ALEXA_TTS = "tts"
# An Alexa sound (Amazon's built-in sounds, not uploads) played with media_player.play_media (v0.3).
ALEXA_SOUND = "sound"
ALEXA_DEFAULT_SOUND = "amzn_sfx_church_bell_1x_02"

# Why a round is sent: the ring starts (or starts again after a reload or restart), a snooze
# ended, or the way's repeat came round.
ROUND_START = "start"
ROUND_SNOOZE_END = "snooze_end"
ROUND_REPEAT = "repeat"

ACTION_STOP = "WAKEUP_STOP"
ACTION_SNOOZE = "WAKEUP_SNOOZE"

DEFAULT_MESSAGE = "Good morning {name}. It is {time}."
# Seconds between two rounds when the device sets none. 0: the way decides (media players
# ring again when they stop playing, sirens when they turn off, scripts once).
DEFAULT_REPEAT = {
    WAY_PHONE: 30,  # iOS custom notification sounds last under 30 s
    WAY_MEDIA: 0,
    WAY_TTS: 30,
    WAY_SIREN: 0,
    WAY_ALEXA: 30,
    WAY_SCRIPT: 0,
}
# How often a way that repeats "when it stopped" looks at its device.
CHECK_SECONDS = {WAY_MEDIA: 5, WAY_SIREN: 30}
# A media player never seen playing after this long is rung again anyway.
MEDIA_NEVER_PLAYED_SECONDS = 60

PLAYABLE_SUFFIXES = (".mp3", ".wav", ".ogg", ".flac", ".m4a")

Call = tuple[str, str, dict[str, Any]]


def default_way(domain: str, platform: str | None = None) -> str:
    """The way a new ring device gets from its target."""
    if domain == "media_player":
        return WAY_ALEXA if platform == "alexa_media" else WAY_MEDIA
    if domain == "siren":
        return WAY_SIREN
    if domain == "script":
        return WAY_SCRIPT
    return WAY_PHONE  # a person, a phone device or a mobile_app notify target


def ways_for(domain: str) -> list[str]:
    """The ways a target of this domain can use."""
    if domain == "media_player":
        return [WAY_MEDIA, WAY_TTS, WAY_ALEXA, WAY_SCRIPT]
    if domain == "siren":
        return [WAY_SIREN, WAY_SCRIPT]
    if domain == "script":
        return [WAY_SCRIPT]
    return [WAY_PHONE, WAY_SCRIPT]


def phone_os(os_name: str | None) -> str | None:
    """iOS or Android from a Companion app's os_name; None when unknown."""
    name = (os_name or "").strip().lower()
    if name.startswith("android"):
        return OS_ANDROID
    if name in ("ios", "ipados", "macos"):
        return OS_IOS
    return None


def playable(name: str) -> bool:
    """True for a sound file any media player can play."""
    return name.lower().endswith(PLAYABLE_SUFFIXES)


def phone_tag(subentry_id: str) -> str:
    """The tag of every phone notification of one person's ring (#31)."""
    return f"wakeup-{subentry_id}"


@dataclass(frozen=True)
class Ring:
    """What every payload of one round needs."""

    title: str  # the alarm's name
    person: str  # the person entity
    name: str  # the person's name
    tag: str
    time: str  # the local time, "06:00"
    snoozes_left: int
    snooze_minutes: int


@dataclass
class Target:
    """One concrete thing that rings: a phone, a player, a siren, an Alexa device."""

    key: str  # the ring device's id
    label: str
    way: str
    entity: str | None = None  # media player or siren
    service: str | None = None  # notify service of a phone, without "notify."
    os: str | None = None
    sound: str | None = None  # file name for phones
    media_url: str | None = None  # playable URL for media players
    volume: float | None = None
    repeat_seconds: int = 0
    options: dict[str, Any] = field(default_factory=dict)

    @property
    def repeat(self) -> int:
        """Seconds between rounds; 0 when the way decides."""
        return self.repeat_seconds or DEFAULT_REPEAT.get(self.way, 0)


def message_text(template: str | None, ring: Ring) -> str:
    """A TTS or Alexa text with {name}, {alarm} and {time} filled in."""
    text = template or DEFAULT_MESSAGE
    try:
        return text.format(name=ring.name, alarm=ring.title, time=ring.time)
    except (KeyError, IndexError, ValueError):
        return text


def phone_actions(ring: Ring) -> list[dict[str, str]]:
    """The notification buttons: Snooze only while snoozes are left (#33)."""
    actions = []
    if ring.snoozes_left > 0 and ring.snooze_minutes > 0:
        actions.append({"action": ACTION_SNOOZE, "title": f"Snooze {ring.snooze_minutes} min"})
    actions.append({"action": ACTION_STOP, "title": "Stop"})
    return actions


def _ios_ring_data(target: Target, ring: Ring) -> dict[str, Any]:
    volume = target.volume if target.volume is not None else 1.0
    return {
        "push": {
            "sound": {"name": target.sound or "default", "critical": 1, "volume": volume},
            "interruption-level": "critical",
        },
        "actions": phone_actions(ring),
        "action_data": {"person": ring.person},
        "tag": ring.tag,
    }


def _android_ring_data(ring: Ring) -> dict[str, Any]:
    return {
        "ttl": 0,
        "priority": "high",
        "channel": "alarm_stream",
        "tag": ring.tag,
        "actions": phone_actions(ring),
        "sticky": "true",
    }


def _phone_ring(target: Target, ring: Ring, kind: str) -> list[Call]:
    service = target.service or ""
    message = f"Wake up, it is {ring.time}"
    if target.os == OS_IOS:
        data = _ios_ring_data(target, ring)
    elif target.os == OS_ANDROID:
        data = _android_ring_data(ring)
    else:
        # Unknown OS: both payloads in one; each app ignores the other's keys.
        data = {**_android_ring_data(ring), **_ios_ring_data(target, ring)}
    calls: list[Call] = []
    if target.os == OS_ANDROID and kind == ROUND_START and target.options.get("alarm_stream_max", True):
        calls.append(
            (
                "notify",
                service,
                {"message": "command_volume_level", "data": {"media_stream": "alarm_stream", "command": 100}},
            )
        )
    calls.append(("notify", service, {"title": ring.title, "message": message, "data": data}))
    open_view = target.options.get("open_view", OPEN_SOUND_VIEW)
    if target.os == OS_ANDROID and kind in (ROUND_START, ROUND_SNOOZE_END) and open_view == OPEN_SOUND_VIEW:
        view = target.options.get("view_path") or "/wakeup"
        calls.append(("notify", service, {"message": "command_webview", "data": {"command": view}}))
    return calls


def _volume_call(target: Target) -> list[Call]:
    if target.volume is None or not target.options.get("volume_ok", True):
        return []
    return [("media_player", "volume_set", {"entity_id": target.entity, "volume_level": target.volume})]


def ring_calls(target: Target, ring: Ring, kind: str = ROUND_START) -> list[Call]:
    """The calls of one round for one target (the script way is built by the ringer)."""
    way = target.way
    if way == WAY_PHONE:
        return _phone_ring(target, ring, kind)
    if way == WAY_MEDIA:
        data: dict[str, Any] = {
            "entity_id": target.entity,
            "media_content_id": target.media_url,
            "media_content_type": "music",
        }
        if target.options.get("announce_ok"):
            data["announce"] = True
        return [*_volume_call(target), ("media_player", "play_media", data)]
    if way == WAY_TTS:
        return [
            *_volume_call(target),
            (
                "tts",
                "speak",
                {
                    "entity_id": target.options.get("tts_engine"),
                    "media_player_entity_id": target.entity,
                    "message": message_text(target.options.get("message"), ring),
                },
            ),
        ]
    if way == WAY_SIREN:
        data = {"entity_id": target.entity}
        tone = target.options.get("tone")
        if tone and target.options.get("tones_ok"):
            data["tone"] = tone
        if target.volume is not None and target.options.get("volume_ok"):
            data["volume_level"] = target.volume
        return [("siren", "turn_on", data)]
    if way == WAY_ALEXA:
        kind_ = target.options.get("alexa_type") or ALEXA_ANNOUNCE
        if kind_ == ALEXA_SOUND:
            return [
                (
                    "media_player",
                    "play_media",
                    {
                        "entity_id": target.entity,
                        "media_content_type": "sound",
                        "media_content_id": target.sound or ALEXA_DEFAULT_SOUND,
                    },
                )
            ]
        alexa_data: dict[str, Any] = {"type": kind_}
        if kind_ == ALEXA_ANNOUNCE:
            alexa_data["method"] = "all"
        return [
            (
                "notify",
                "alexa_media",
                {
                    "message": message_text(target.options.get("message"), ring),
                    "target": [target.entity],
                    "data": alexa_data,
                },
            )
        ]
    return []


def _android_clear(target: Target, ring: Ring) -> list[Call]:
    """Android: clear the alarm notification first, so its alarm-stream sound stops (the cut)."""
    return [_clear(target, ring)] if target.os == OS_ANDROID else []


def _clear(target: Target, ring: Ring) -> Call:
    return ("notify", target.service or "", {"message": "clear_notification", "data": {"tag": ring.tag}})


def _quiet_note(target: Target, ring: Ring, message: str) -> Call:
    """A phone note without sound; on Android it replaces the alarm notification (same tag)."""
    if target.os == OS_ANDROID:
        data: dict[str, Any] = {"tag": ring.tag, "channel": "Wake-up notes", "importance": "low"}
    elif target.os == OS_IOS:
        data = {"tag": ring.tag, "push": {"sound": "none", "interruption-level": "active"}}
    else:
        data = {
            "tag": ring.tag,
            "channel": "Wake-up notes",
            "importance": "low",
            "push": {"sound": "none", "interruption-level": "active"},
        }
    return ("notify", target.service or "", {"title": ring.title, "message": message, "data": data})


def _media_cut(target: Target) -> list[Call]:
    if target.way in (WAY_MEDIA, WAY_TTS):
        return [("media_player", "media_stop", {"entity_id": target.entity})]
    if target.way == WAY_SIREN:
        return [("siren", "turn_off", {"entity_id": target.entity})]
    return []


def snooze_calls(target: Target, ring: Ring, until: str, left: int) -> list[Call]:
    """Cut the sound and say until when it is snoozed."""
    if target.way == WAY_PHONE:
        return [*_android_clear(target, ring), _quiet_note(target, ring, f"Snoozed until {until}, {left} left")]
    return _media_cut(target)


FINAL_AWAKE = "Finally! Good morning."


def end_calls(target: Target, ring: Ring, reason: str, minutes: int) -> list[Call]:
    """Cut the sound and send the final note (phones only; #33).

    awake: "Finally! Good morning."; duration: "No response after N min"; stopped and
    superseded: no note (Android's notification is cleared). An iPhone critical alert cannot
    be cut; it ends by itself within 30 s.
    """
    if target.way == WAY_PHONE:
        if reason == "awake":
            return [*_android_clear(target, ring), _quiet_note(target, ring, FINAL_AWAKE)]
        if reason == "duration":
            return [*_android_clear(target, ring), _quiet_note(target, ring, f"No response after {minutes} min")]
        if target.os == OS_IOS:
            return []
        return [_clear(target, ring)]
    return _media_cut(target)
