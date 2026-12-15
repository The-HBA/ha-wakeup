"""Resolve a ring device to concrete targets at ring time (ARCHITECTURE.md, module map).

A person becomes their Companion app phones, a phone device its notify service and OS, a
media player, siren or Alexa device itself. Looked up at ring time, so renaming a phone
does not break it.
"""

from __future__ import annotations

from dataclasses import dataclass
import random
from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr, entity_registry as er
from homeassistant.util import slugify

from . import audio, sounds as sound_files, ways
from .const import (
    DEV_ALARM_MAX,
    DEV_ALEXA_TYPE,
    DEV_DEVICE_ID,
    DEV_ENTITY,
    DEV_ID,
    DEV_MESSAGE,
    DEV_NAME,
    DEV_NOTIFY,
    DEV_OPEN_VIEW,
    DEV_SOUNDS,
    DEV_TONE,
    DEV_TTS_ENGINE,
    DEV_VIEW_PATH,
    DEV_WAY,
)

MOBILE_APP = "mobile_app"
ALEXA_PLATFORM = "alexa_media"
# Feature bits (MediaPlayerEntityFeature, SirenEntityFeature) read from state attributes.
MEDIA_VOLUME_SET = 4
MEDIA_ANNOUNCE = 1048576
SIREN_TONES = 4
SIREN_VOLUME_SET = 8


class TargetError(Exception):
    """A ring device that cannot ring; the message says why, for the notification."""


@dataclass(frozen=True)
class Phone:
    """A Companion app phone."""

    service: str  # notify service, without "notify."
    os: str | None
    name: str


def device_ref(device: dict[str, Any]) -> str:
    """The entity or device ID a ring device points at (its key in the dashboard maps)."""
    return device.get(DEV_ENTITY) or device.get(DEV_DEVICE_ID) or ""


def target_domain(device: dict[str, Any]) -> str:
    """The target's domain; "device" for a phone picked by device."""
    entity = device.get(DEV_ENTITY)
    if entity:
        return entity.split(".", 1)[0]
    return "device"


def entity_platform(hass: HomeAssistant, entity_id: str) -> str | None:
    """The integration behind an entity, from the entity registry."""
    entry = er.async_get(hass).async_get(entity_id)
    return entry.platform if entry else None


def default_way_for(hass: HomeAssistant, device: dict[str, Any]) -> str:
    """The default way for a ring device's target."""
    entity = device.get(DEV_ENTITY)
    domain = target_domain(device)
    return ways.default_way(domain, entity_platform(hass, entity) if entity else None)


def phone_from_device(hass: HomeAssistant, device_id: str) -> Phone | None:
    """The phone behind a mobile_app device."""
    device = dr.async_get(hass).async_get(device_id)
    if device is None:
        return None
    # A device belongs to one config entry (config_entry_id); older cores only have the set.
    entry_ids = [device.config_entry_id] if hasattr(device, "config_entry_id") else list(device.config_entries)
    for entry_id in entry_ids:
        entry = hass.config_entries.async_get_entry(entry_id)
        if entry is None or entry.domain != MOBILE_APP:
            continue
        name = entry.data.get("device_name") or entry.title
        return Phone(f"mobile_app_{slugify(name)}", ways.phone_os(entry.data.get("os_name")), name)
    return None


def phones_of_person(hass: HomeAssistant, person: str) -> list[Phone]:
    """The Companion app phones among a person's device trackers."""
    state = hass.states.get(person)
    trackers = (state.attributes.get("device_trackers") or []) if state else []
    registry = er.async_get(hass)
    phones: list[Phone] = []
    for tracker in trackers:
        entry = registry.async_get(tracker)
        if entry is None or entry.platform != MOBILE_APP or not entry.device_id:
            continue
        phone = phone_from_device(hass, entry.device_id)
        if phone and phone not in phones:
            phones.append(phone)
    return phones


def phone_from_notify(hass: HomeAssistant, entity: str) -> Phone | None:
    """A v0.1 ring device that names a mobile_app notify entity or service."""
    entry = er.async_get(hass).async_get(entity)
    if entry is not None and entry.platform == MOBILE_APP and entry.device_id:
        return phone_from_device(hass, entry.device_id)
    service = entity.split(".", 1)[-1]
    os_name = None
    for app in hass.config_entries.async_entries(MOBILE_APP):
        name = app.data.get("device_name") or app.title
        if f"mobile_app_{slugify(name)}" == service:
            os_name = app.data.get("os_name")
            break
    return Phone(service, ways.phone_os(os_name), service)


def device_label(hass: HomeAssistant, device: dict[str, Any]) -> str:
    """A readable name for a ring device: Wake-up's own name first (RULES.md 19), never a renamed entity.

    A person's phones without a name are "All of <person>'s devices"."""
    if device.get(DEV_NAME):
        return str(device[DEV_NAME])
    entity = device.get(DEV_ENTITY)
    if entity:
        state = hass.states.get(entity)
        if entity.startswith("person.") and device.get(DEV_WAY) in (None, ways.WAY_PHONE):
            name = state.name if state is not None and state.name else entity.split(".", 1)[1]
            return f"All of {name}'s devices"
        if state is not None and state.name:
            return state.name
        return entity
    found = dr.async_get(hass).async_get(device.get(DEV_DEVICE_ID) or "")
    if found is not None:
        return found.name_by_user or found.name or found.id
    return device.get(DEV_DEVICE_ID) or "device"


def _features(hass: HomeAssistant, entity: str) -> int:
    state = hass.states.get(entity)
    return int(state.attributes.get("supported_features") or 0) if state else 0


def _require_state(hass: HomeAssistant, entity: str | None) -> str:
    if not entity or hass.states.get(entity) is None:
        raise TargetError(f"{entity or 'no entity'} does not exist")
    return entity


async def _sound_seconds(hass: HomeAssistant, name: str, typed: dict[str, int] | None = None) -> float | None:
    """The length of a sound: its file in the Wake-up folder, else the length set for a sound only
    on the devices (v0.6.1); None when neither is known."""
    path = sound_files.folder(hass)
    seconds = None
    if path is not None and sound_files.valid_name(name):
        file = path / name
        seconds = await hass.async_add_executor_job(lambda: audio.seconds(file) if file.is_file() else None)
    if seconds is None and typed:
        seconds = typed.get(name)
    return seconds


async def async_resolve(
    hass: HomeAssistant,
    device: dict[str, Any],
    *,
    person: str,
    subentry_id: str,
    sounds: list[str],
    volume: float | None,
    repeat: int,
    hub_tts_engine: str | None,
    notify_own: int | str | None = None,
    notify_default: int | str = "sound",
    sound_seconds: dict[str, int] | None = None,
) -> list[ways.Target]:
    """The targets of one ring device (not for the script way). Raises TargetError.

    A phone's seconds between notifications (Notify again, v0.6.1): the alarm's own choice
    (``notify_own``), else the device's ``repeat``, else ``notify_default``; "sound" waits for
    the sound's length on an iPhone (Q18; at least 30 s, 30 when unknown), Android plays its own.
    """
    way = device.get(DEV_WAY) or default_way_for(hass, device)
    label = device_label(hass, device)
    base = {
        "key": device.get(DEV_ID) or slugify(device_ref(device)),
        "label": label,
        "way": way,
        "volume": volume,
        "repeat_seconds": repeat,
    }
    entity = device.get(DEV_ENTITY)
    if way == ways.WAY_PHONE:
        if device.get(DEV_DEVICE_ID):
            phone = phone_from_device(hass, device[DEV_DEVICE_ID])
            phones = [phone] if phone else []
        elif entity and entity.startswith("person."):
            phones = phones_of_person(hass, entity)
        elif entity and entity.startswith("notify."):
            phone = phone_from_notify(hass, entity)
            phones = [phone] if phone else []
        else:
            raise TargetError(f"{label} is not a phone")
        if not phones:
            # A person's phones: the person's name, not the label ("All of Alex's devices").
            who = label
            if entity and entity.startswith("person.") and not device.get(DEV_NAME):
                state = hass.states.get(entity)
                who = state.name if state is not None and state.name else entity
            raise TargetError(f"no Companion app phone found for {who}")
        options = {
            "open_view": device.get(DEV_OPEN_VIEW) or ways.OPEN_SOUND_VIEW,
            "view_path": device.get(DEV_VIEW_PATH) or f"/wakeup?person={subentry_id}",
            "alarm_stream_max": device.get(DEV_ALARM_MAX, True) is not False,
        }
        sound = random.choice(sounds) if sounds else None
        notify = dict(device.get(DEV_NOTIFY) or {})
        every = notify_own if notify_own is not None else (repeat or notify_default)
        repeat = every if isinstance(every, int) and not isinstance(every, bool) else 0
        repeat_for = {}  # Q18: when the sound ends: its length (at least 30 s); Android plays its own
        if not repeat:
            seconds = await _sound_seconds(hass, sound, sound_seconds) if sound else None
            repeat_for = {"ios": ways.phone_repeat(seconds), None: ways.phone_repeat(seconds)}
        targets = []
        missing = []
        for phone in phones:
            if not hass.services.has_service("notify", phone.service):
                missing.append(f"notify.{phone.service}")
                continue
            targets.append(
                ways.Target(
                    **{
                        **base,
                        "label": phone.name if len(phones) > 1 else label,
                        "repeat_seconds": repeat or repeat_for.get(phone.os, 0),
                    },
                    service=phone.service,
                    os=phone.os,
                    sound=sound,
                    options=dict(options),
                    notify=dict(notify),
                )
            )
        if not targets:
            raise TargetError(f"{', '.join(missing)} does not exist")
        return targets

    entity = _require_state(hass, entity)
    if way == ways.WAY_MEDIA:
        playable = await sound_files.async_playable_files(hass)
        if not playable:
            raise TargetError("no playable sound (mp3, wav, ogg, flac, m4a) in the Wake-up media folder")
        chosen = [s for s in sounds if s in playable] or playable
        name = random.choice(chosen)
        try:
            url = await sound_files.async_sound_url(hass, name, entity)
        except Exception as err:
            raise TargetError(f"cannot make a URL for {name}: {err}") from err
        features = _features(hass, entity)
        return [
            ways.Target(
                **base,
                entity=entity,
                sound=name,
                media_url=url,
                options={
                    "volume_ok": bool(features & MEDIA_VOLUME_SET),
                    "announce_ok": bool(features & MEDIA_ANNOUNCE),
                },
            )
        ]
    if way == ways.WAY_TTS:
        engine = device.get(DEV_TTS_ENGINE) or hub_tts_engine
        if not engine:
            raise TargetError(f"no TTS engine chosen for {label}")
        _require_state(hass, engine)
        return [
            ways.Target(
                **base,
                entity=entity,
                options={
                    "tts_engine": engine,
                    "message": device.get(DEV_MESSAGE),
                    "volume_ok": bool(_features(hass, entity) & MEDIA_VOLUME_SET),
                },
            )
        ]
    if way == ways.WAY_SIREN:
        features = _features(hass, entity)
        return [
            ways.Target(
                **base,
                entity=entity,
                options={
                    "tone": device.get(DEV_TONE),
                    "tones_ok": bool(features & SIREN_TONES),
                    "volume_ok": bool(features & SIREN_VOLUME_SET),
                },
            )
        ]
    if way == ways.WAY_ALEXA and device.get(DEV_ALEXA_TYPE) == ways.ALEXA_SOUND:
        # An Alexa sound ID (no file extension), chosen per alarm and device; else the default.
        _require_state(hass, entity)
        ids = [s for s in [*sounds, *(device.get(DEV_SOUNDS) or [])] if s and "." not in s]
        return [
            ways.Target(
                **base,
                entity=entity,
                sound=ids[0] if ids else ways.ALEXA_DEFAULT_SOUND,
                options={
                    "alexa_type": ways.ALEXA_SOUND,
                    "volume_ok": bool(_features(hass, entity) & MEDIA_VOLUME_SET),
                },
            )
        ]
    if way == ways.WAY_ALEXA:
        if not hass.services.has_service("notify", "alexa_media"):
            raise TargetError("notify.alexa_media does not exist (is Alexa Media Player installed?)")
        return [
            ways.Target(
                **base,
                entity=entity,
                options={
                    "message": device.get(DEV_MESSAGE),
                    "alexa_type": device.get(DEV_ALEXA_TYPE),
                    "volume_ok": bool(_features(hass, entity) & MEDIA_VOLUME_SET),
                },
            )
        ]
    raise TargetError(f"unknown way {way}")
