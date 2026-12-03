"""Pure payload builders for each way of alarming (ARCHITECTURE.md, "Ways of alarming").

No Home Assistant imports here, so every payload is tested on its own. Each builder returns
a list of ``(domain, service, data)`` calls, run in order for one target.
"""

from __future__ import annotations

from dataclasses import dataclass, field
import math
import re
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
# Phone notification options (ARCHITECTURE.md, "Devices and notifications"): a ring device's
# ``notify`` dict; a missing key takes its default here.
DEFAULT_TITLE = "{alarm}"
DEFAULT_PHONE_MESSAGE = "Wake up, it is {time}"
DEFAULT_AWAKE_TEXT = "Finally! Good morning."
DEFAULT_TIMEOUT_TEXT = "No response after {minutes} min"
BUTTON_SNOOZE = "snooze"
BUTTON_STOP = "stop"
BUTTONS = (BUTTON_SNOOZE, BUTTON_STOP)
# Android: the channel of a ring with critical off (a normal, high-importance notification).
ANDROID_CHANNEL = "Wake-up"
# A phone without a set repeat sends the next notification when its sound has played, at least
# this often (Q18): a repeat replaces the notification and would restart a long sound.
PHONE_MIN_REPEAT = 30
# Seconds between two rounds when the device sets none. 0: the way decides (media players
# ring again when they stop playing, sirens when they turn off, scripts once).
DEFAULT_REPEAT = {
    WAY_PHONE: 30,  # a new notification every 30 s while it rings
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
    # A timer trigger's "Kitchen timer finished" (v0.6, #72): the phone's message when none is set.
    detail: str | None = None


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
    notify: dict[str, Any] = field(default_factory=dict)  # phone notification options

    @property
    def repeat(self) -> int:
        """Seconds between rounds; 0 when the way decides."""
        return self.repeat_seconds or DEFAULT_REPEAT.get(self.way, 0)


def message_text(template: str | None, ring: Ring) -> str:
    """A TTS or Alexa text with {name}, {alarm}, {time} and {detail} filled in."""
    text = template or DEFAULT_MESSAGE
    try:
        return text.format(name=ring.name, alarm=ring.title, time=ring.time, detail=ring.detail or "")
    except (KeyError, IndexError, ValueError):
        return text


def phone_repeat(seconds: float | None) -> int:
    """A phone's seconds between notifications when none is set: the sound's length, at least 30 (Q18)."""
    if not seconds or seconds <= PHONE_MIN_REPEAT:
        return PHONE_MIN_REPEAT
    return math.ceil(seconds)


def notify_text(template: str | None, default: str, ring: Ring, minutes: int | None = None) -> str:
    """A phone title, message or final note with {alarm}, {time}, {person}, {detail} (and {minutes}) filled in.

    A field that is not known stays as typed, so a typo shows instead of losing the note."""
    text = template or default
    fields = {"alarm": ring.title, "time": ring.time, "person": ring.name, "name": ring.name, "detail": ring.detail or ""}
    if minutes is not None:
        fields["minutes"] = str(minutes)
    return re.sub(r"\{(\w+)\}", lambda m: fields.get(m.group(1), m.group(0)), text)


def critical(target: Target) -> bool:
    """True unless the device's notification options turn the critical alert off."""
    return target.notify.get("critical", True) is not False


def phone_actions(ring: Ring, buttons: list[str] | None = None) -> list[dict[str, str]]:
    """The notification buttons chosen (default both): Snooze only while snoozes are left (#33)."""
    chosen = BUTTONS if buttons is None else buttons
    actions = []
    if BUTTON_SNOOZE in chosen and ring.snoozes_left > 0 and ring.snooze_minutes > 0:
        actions.append({"action": ACTION_SNOOZE, "title": f"Snooze {ring.snooze_minutes} min"})
    if BUTTON_STOP in chosen:
        actions.append({"action": ACTION_STOP, "title": "Stop"})
    return actions


def _ios_ring_data(target: Target, ring: Ring) -> dict[str, Any]:
    if critical(target):
        volume = target.volume if target.volume is not None else 1.0
        push: dict[str, Any] = {
            "sound": {"name": target.sound or "default", "critical": 1, "volume": volume},
            "interruption-level": "critical",
        }
    else:  # time-sensitive: through Focus where allowed, but silent mode and the ringer volume hold
        push = {"sound": target.sound or "default", "interruption-level": "time-sensitive"}
    return {
        "push": push,
        "actions": phone_actions(ring, target.notify.get("buttons")),
        "action_data": {"person": ring.person},
        "tag": ring.tag,
    }


def _android_ring_data(target: Target, ring: Ring) -> dict[str, Any]:
    data: dict[str, Any] = {
        "ttl": 0,
        "priority": "high",
        "channel": "alarm_stream" if critical(target) else ANDROID_CHANNEL,
        "tag": ring.tag,
        "actions": phone_actions(ring, target.notify.get("buttons")),
        "sticky": "true",
    }
    if not critical(target):
        data["importance"] = "high"
    return data


def _phone_ring(target: Target, ring: Ring, kind: str) -> list[Call]:
    service = target.service or ""
    title = notify_text(target.notify.get("title"), DEFAULT_TITLE, ring)
    message = notify_text(target.notify.get("message"), ring.detail or DEFAULT_PHONE_MESSAGE, ring)
    if target.os == OS_IOS:
        data = _ios_ring_data(target, ring)
    elif target.os == OS_ANDROID:
        data = _android_ring_data(target, ring)
    else:
        # Unknown OS: both payloads in one; each app ignores the other's keys.
        data = {**_android_ring_data(target, ring), **_ios_ring_data(target, ring)}
    calls: list[Call] = []
    if (
        target.os == OS_ANDROID
        and kind == ROUND_START
        and critical(target)
        and target.options.get("alarm_stream_max", True)
    ):
        calls.append(
            (
                "notify",
                service,
                {"message": "command_volume_level", "data": {"media_stream": "alarm_stream", "command": 100}},
            )
        )
    calls.append(("notify", service, {"title": title, "message": message, "data": data}))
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
                *_volume_call(target),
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
            *_volume_call(target),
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
    title = notify_text(target.notify.get("title"), DEFAULT_TITLE, ring)
    return ("notify", target.service or "", {"title": title, "message": message, "data": data})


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


FINAL_AWAKE = DEFAULT_AWAKE_TEXT


def end_calls(target: Target, ring: Ring, reason: str, minutes: int) -> list[Call]:
    """Cut the sound and send the final note (phones only; #33).

    awake: the awake text ("Finally! Good morning."); duration: the timeout text ("No response
    after N min"); with the final note off, or stopped and superseded: no note (Android's
    notification is cleared). An iPhone critical alert cannot be cut; it ends when its sound ends.
    """
    if target.way == WAY_PHONE:
        texts = {"awake": ("awake_text", DEFAULT_AWAKE_TEXT), "duration": ("timeout_text", DEFAULT_TIMEOUT_TEXT)}
        if reason in texts and target.notify.get("final_note", True) is not False:
            key, default = texts[reason]
            text = notify_text(target.notify.get(key), default, ring, minutes)
            return [*_android_clear(target, ring), _quiet_note(target, ring, text)]
        if target.os == OS_IOS:
            return []
        return [_clear(target, ring)]
    return _media_cut(target)
