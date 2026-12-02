"""The view's data: the Snapshot of ``wakeup/subscribe`` and the pickers of ``wakeup/targets``.

The shapes are the contract in source-code/frontend/src/types.ts (ARCHITECTURE.md, "Websocket
commands"); tests/test_websocket.py checks their keys. Built from whatever hub is loaded when sent.
"""

from __future__ import annotations

import copy
from datetime import datetime
from typing import TYPE_CHECKING, Any

from homeassistant.auth.models import User
from homeassistant.core import HomeAssistant
from homeassistant.helpers import area_registry as ar, device_registry as dr, entity_registry as er
from homeassistant.util import dt as dt_util
from homeassistant.util.hass_dict import HassKey

from . import engine, targets as target_lookup, ways
from .const import (
    A_ENABLED,
    A_REPEAT,
    A_SOUND,
    A_TIME,
    ALARM_DAYS,
    ALARM_DEFAULTS,
    ALARM_ID,
    ALARM_NAME,
    APPEARANCE_DEFAULT,
    CONF_HOME_ZONE,
    CONF_PANEL,
    CONF_SOUNDS,
    CONF_TRIGGERS,
    CONF_TTS_ENGINE,
    DEFAULT_HOME_ZONE,
    DEFAULT_PANEL,
    DOMAIN,
    PERSON_DEFAULTS,
    S_DELETED,
    S_RING_ON,
    S_RING_SOUND,
    SOUND_RANDOM,
    WEEKDAYS,
)
from .targets import device_ref

if TYPE_CHECKING:
    from .controller import PersonController
    from .hub import WakeupHub

DATA_VERSION: HassKey[str] = HassKey(f"{DOMAIN}_version")
SETTINGS_MAPS = ("ring_on", "ring_sound", "volume", "sound_on", "action_on")
# Device.target from the target's domain ("device": a phone picked by device).
TARGETS = {"device": "phone", "person": "person", "media_player": "media_player", "siren": "siren"}
TARGETS |= {"script": "script", "notify": "notify"}


def _iso(value: datetime | None) -> str | None:
    return dt_util.as_local(value).isoformat() if value is not None else None


def hhmm(value: Any) -> str:
    """A stored time ("07:00:00") as "07:00"."""
    parsed = engine.parse_time(value)
    return parsed.strftime("%H:%M") if parsed else str(value or "")[:5]


def day_names(days: Any) -> list[str]:
    """Stored weekday numbers as names (Monday 0)."""
    names = []
    for day in days or []:
        try:
            names.append(WEEKDAYS[int(day)])
        except (TypeError, ValueError, IndexError):
            continue
    return names


def _picture(hass: HomeAssistant, entity_id: str) -> str | None:
    state = hass.states.get(entity_id)
    return state.attributes.get("entity_picture") if state else None


def _name(hass: HomeAssistant, entity_id: str) -> str:
    state = hass.states.get(entity_id)
    return state.name if state is not None and state.name else entity_id


# ----- the hub ----------------------------------------------------------------------------


def build_hub(hass: HomeAssistant, hub: WakeupHub | None) -> dict[str, Any]:
    """The hub part; from the entry's options while the hub is not loaded."""
    entries = hass.config_entries.async_entries(DOMAIN)
    options = dict(entries[0].options) if entries else {}
    typed = [s for s in options.get(CONF_SOUNDS) or [] if s]
    return {
        "sounds": hub.sounds if hub else typed,
        "typed": typed,
        "panel": bool(options.get(CONF_PANEL, DEFAULT_PANEL)),
        "tts_engine": options.get(CONF_TTS_ENGINE) or None,
        "media_ok": hub is not None and hub.media_reason is None,
        "home_zone": options.get(CONF_HOME_ZONE) or DEFAULT_HOME_ZONE,
        # Transitional until P3.S5 builds TriggerView: the stored triggers and the places.
        "triggers": copy.deepcopy(hub.triggers.triggers) if hub else list(options.get(CONF_TRIGGERS) or []),
        "places": hub.triggers.places if hub else [],
        "time_zone": hass.config.time_zone,
    }


# ----- one person -------------------------------------------------------------------------


def _settings(c: PersonController) -> dict[str, Any]:
    values = {key: copy.deepcopy(c.setting(key)) for key in PERSON_DEFAULTS}
    for key in SETTINGS_MAPS:
        stored = c.setting(key)
        values[key] = dict(stored) if isinstance(stored, dict) else {}
    return values


def _alarms(c: PersonController) -> list[dict[str, Any]]:
    alarms = []
    for alarm in c.alarms:
        alarm_id = alarm[ALARM_ID]
        planned = c.planned.get(f"alarm:{alarm_id}")
        when = c.alarm_when(alarm)
        alarms.append(
            {
                "id": alarm_id,
                "name": c.alarm_name(alarm),
                "time": hhmm(when["time"]) if when.get("kind") == "clock" else None,
                "repeat": c.alarm_setting(alarm_id, A_REPEAT),
                "days": day_names(alarm.get(ALARM_DAYS)),
                "sound": c.alarm_setting(alarm_id, A_SOUND),
                "enabled": bool(c.alarm_setting(alarm_id, A_ENABLED)),
                "next": _iso(planned.fire) if planned else None,
                # Transitional until P3.S5 builds AlarmView.
                "config": copy.deepcopy(alarm),
                "trigger": when.get("trigger"),
                "offset": when.get("offset"),
                "error": c.errors.get(alarm_id) or (c.alarm_sets[alarm_id].error if alarm_id in c.alarm_sets else None),
            }
        )
    return alarms


def _trash(c: PersonController) -> list[dict[str, Any]]:
    trash = []
    for item in c.setting(S_DELETED) or []:
        alarm = item.get("alarm") or {}
        values = {**ALARM_DEFAULTS, A_TIME: None, **(item.get("values") or {})}
        if not values.get(A_TIME):
            values[A_TIME] = (alarm.get("when") or {}).get("time") or "07:00"
        trash.append(
            {
                "id": alarm.get(ALARM_ID),
                "name": alarm.get(ALARM_NAME) or "Alarm",
                "time": hhmm(values[A_TIME]),
                "repeat": values[A_REPEAT],
                "days": day_names(alarm.get(ALARM_DAYS)),
            }
        )
    return trash


def phone_os(hass: HomeAssistant, device: dict[str, Any]) -> str | None:
    """The OS of a phone target (one OS for a person whose phones agree), else None."""
    if device.get("device_id"):
        phone = target_lookup.phone_from_device(hass, device["device_id"])
        return phone.os if phone else None
    entity = device.get("entity") or ""
    if entity.startswith("notify."):
        phone = target_lookup.phone_from_notify(hass, entity)
        return phone.os if phone else None
    if entity.startswith("person."):
        found = {p.os for p in target_lookup.phones_of_person(hass, entity)}
        return found.pop() if len(found) == 1 else None
    return None


def _devices(c: PersonController) -> list[dict[str, Any]]:
    hass = c.hass
    sounds = c.hub.sounds
    devices = []
    for device in c.ring_devices:
        ref = device_ref(device)
        target = TARGETS.get(target_lookup.target_domain(device), "person")
        sound = c.map_value(S_RING_SOUND, ref, SOUND_RANDOM)
        result = c.ring_results.get(device.get("id") or ref)
        devices.append(
            {
                "id": device["id"],
                "config": copy.deepcopy(device),
                "key": ref,
                "label": target_lookup.device_label(hass, device),
                "target": target,
                "os": phone_os(hass, device) if target in ("person", "phone", "notify") else None,
                "on": bool(c.map_value(S_RING_ON, ref, True)),
                "sound": sound if sound in sounds else SOUND_RANDOM,
                "volume": c.device_volume(ref),
                "result": result["result"] if result else None,
            }
        )
    return devices


def _ring(c: PersonController) -> dict[str, Any] | None:
    ring = c.ring
    if ring is None:
        return None
    return {
        **c.ringing_attributes(),
        "snooze_minutes": ring.snooze_minutes,
        "devices": [r["label"] for r in c.ring_results.values() if r.get("rang")],
    }


def _device_labels(c: PersonController) -> list[str]:
    return [
        target_lookup.device_label(c.hass, d) for d in c.ring_devices if c.map_value(S_RING_ON, device_ref(d), True)
    ]


def _next(c: PersonController) -> dict[str, Any] | None:
    planned = c.next_alarm()
    if planned is None:
        return None
    return {
        "time": _iso(planned.fire),
        "name": planned.name,
        "kind": planned.kind,
        "trigger": planned.trigger,
        "alarm_id": planned.alarm_id,
        "estimated": planned.estimated,
        "devices": _device_labels(c),
    }


def build_person(c: PersonController, now: datetime) -> dict[str, Any]:
    """One person of the snapshot."""
    return {
        "id": c.subentry_id,
        "name": c.name,
        "person": c.person,
        "picture": _picture(c.hass, c.person),
        "state": c.alarm_state,
        "asleep": c.asleep,
        "asleep_assumed": c.asleep_assumed,
        "ring": _ring(c),
        "next": _next(c),
        "place": c.setting("place"),
        "settings": _settings(c),
        "alarms": _alarms(c),
        "trash": _trash(c),
        "devices": _devices(c),
        # Transitional until P3.S5 builds ConditionView and ActionView.
        "conditions": {"config": copy.deepcopy(c.conditions), "text": c.default_set.describe(c.hass), "error": c.default_set.error},
        "actions": copy.deepcopy(c.actions),
    }


# ----- the snapshot -----------------------------------------------------------------------


def me_of(hass: HomeAssistant, hub: WakeupHub | None, user: User | None) -> str | None:
    """The person subentry whose person entity is linked to this user."""
    if hub is None or user is None:
        return None
    for sid, c in hub.controllers.items():
        state = hass.states.get(c.person)
        if state is not None and state.attributes.get("user_id") == user.id:
            return sid
    return None


def build_snapshot(hass: HomeAssistant, hub: WakeupHub | None, user: User | None) -> dict[str, Any]:
    """The whole Snapshot for one user; ``hub`` None (not loaded) sends no people."""
    loaded = hub is not None and hub.loaded
    now = dt_util.now()
    user_id = user.id if user else None
    return {
        "loaded": loaded,
        "version": hass.data.get(DATA_VERSION, "0"),
        "admin": bool(user and user.is_admin),
        "me": me_of(hass, hub, user) if loaded else None,
        "hub": build_hub(hass, hub if loaded else None),
        "appearance": {
            "home": hub.store.appearance_home() if loaded and hub else dict(APPEARANCE_DEFAULT),
            "me": hub.store.appearance_user(user_id) if loaded and hub else None,
        },
        "people": [build_person(c, now) for c in hub.controllers.values()] if loaded and hub else [],
    }


def watched_entities(hass: HomeAssistant, hub: WakeupHub | None) -> set[str]:
    """Entities whose state the snapshot shows: persons, the default set's entities, trigger entities."""
    if hub is None:
        return set()
    watched: set[str] = set()
    for c in hub.controllers.values():
        watched.add(c.person)
        watched.update(c.default_set.entities)
        watched.update(c.trigger_entities())
    return watched


# ----- the pickers (wakeup/targets) ---------------------------------------------------------


def _states(hass: HomeAssistant, domain: str) -> list[Any]:
    return sorted(hass.states.async_all(domain), key=lambda s: (s.name or s.entity_id).lower())


def _features(state: Any) -> int:
    return int(state.attributes.get("supported_features") or 0)


def _tones(state: Any) -> list[str]:
    tones = state.attributes.get("available_tones") or []
    if isinstance(tones, dict):
        return [str(t) for t in tones]
    return [str(t) for t in tones] if isinstance(tones, list) else []


def build_targets(hass: HomeAssistant, hub: WakeupHub) -> dict[str, Any]:
    """Choices for the device, group and sensor pickers."""
    entities = er.async_get(hass)
    added = {c.person for c in hub.controllers.values()}

    def plain(domain: str | None) -> list[dict[str, str]]:
        states = _states(hass, domain) if domain else sorted(
            hass.states.async_all(), key=lambda s: (s.name or s.entity_id).lower()
        )
        return [{"entity": s.entity_id, "name": s.name or s.entity_id} for s in states]

    phones = []
    devices = dr.async_get(hass)
    for app in hass.config_entries.async_entries("mobile_app"):
        for device in dr.async_entries_for_config_entry(devices, app.entry_id):
            phones.append(
                {
                    "device_id": device.id,
                    "name": device.name_by_user or device.name or app.title,
                    "os": ways.phone_os(app.data.get("os_name")),
                }
            )
    media = []
    for state in _states(hass, "media_player"):
        reg = entities.async_get(state.entity_id)
        features = _features(state)
        media.append(
            {
                "entity": state.entity_id,
                "name": state.name or state.entity_id,
                "alexa": bool(reg and reg.platform == target_lookup.ALEXA_PLATFORM),
                "announce": bool(features & target_lookup.MEDIA_ANNOUNCE),
                "volume": bool(features & target_lookup.MEDIA_VOLUME_SET),
            }
        )
    return {
        "people": [
            {
                "entity": s.entity_id,
                "name": s.name or s.entity_id,
                "picture": s.attributes.get("entity_picture"),
                "added": s.entity_id in added,
            }
            for s in _states(hass, "person")
        ],
        "phones": sorted(phones, key=lambda p: p["name"].lower()),
        "media_players": media,
        "sirens": [
            {"entity": s.entity_id, "name": s.name or s.entity_id, "tones": _tones(s)} for s in _states(hass, "siren")
        ],
        "scripts": plain("script"),
        "tts": plain("tts"),
        "lights": plain("light"),
        "areas": sorted(
            ({"id": a.id, "name": a.name} for a in ar.async_get(hass).async_list_areas()),
            key=lambda a: a["name"].lower(),
        ),
        # Asleep sensor choices; Wake-up's own (asleep, ringing) would be circular.
        "binary_sensors": [
            b
            for b in plain("binary_sensor")
            if not ((reg := entities.async_get(b["entity"])) and reg.platform == DOMAIN)
        ],
        "entities": plain(None),
    }

