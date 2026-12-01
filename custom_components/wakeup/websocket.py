"""The ``wakeup/`` websocket commands the view uses (ARCHITECTURE.md, "Websocket commands").

The shapes are the contract in source-code/frontend/src/types.ts. Writes to the store never
reload (the controller setters update the entities); writes to subentry data reload the entry,
and ``wakeup/subscribe`` sends a fresh snapshot afterwards. Uploads and deletes of sounds use
Home Assistant's own local media endpoints (#29), so the view calls ``wakeup/sounds/list`` after.
"""

from __future__ import annotations

import asyncio
from collections.abc import Awaitable, Callable
import copy
from datetime import timedelta
import functools
import logging
import re
from types import MappingProxyType
from typing import TYPE_CHECKING, Any
import uuid

from homeassistant.components import websocket_api
from homeassistant.components.http.auth import async_sign_path
from homeassistant.config_entries import (
    SIGNAL_CONFIG_ENTRY_CHANGED,
    ConfigEntry,
    ConfigEntryChange,
    ConfigEntryState,
    ConfigSubentry,
)
from homeassistant.core import CALLBACK_TYPE, HassJob, HomeAssistant, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv, entity_registry as er
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.event import async_call_later, async_track_state_change_event
import voluptuous as vol

from . import sounds as sound_files, ways
from .config_flow import (
    SECTION_FADE,
    WAY_KEYS,
    _apply_way_fields,
    _clean_group,
    _clean_hub,
    new_person,
)
from .const import (
    A_ENABLED,
    A_REPEAT,
    A_SOUND,
    A_TIME,
    ACCENT_THEME,
    ALARM_DAYS,
    ALARM_ID,
    ALARM_NAME,
    ASLEEP_ALL,
    ASLEEP_ANY,
    CONF_ALARMS,
    CONF_ASLEEP_MODE,
    CONF_ASLEEP_SENSORS,
    CONF_HOME_ZONE,
    CONF_PANEL,
    CONF_PRAYER_ENTRY,
    CONF_RING_DEVICES,
    CONF_SOUNDS,
    CONF_TTS_ENGINE,
    CONF_WAKE_GROUPS,
    DEV_DEVICE_ID,
    DEV_ENTITY,
    DEV_ID,
    DEV_REPEAT,
    DEV_SCRIPT,
    DEV_SOUNDS,
    DEV_VOLUME,
    DEV_WAY,
    DOMAIN,
    DURATION_OPTIONS,
    FADE_DEFAULTS,
    GRP_FADE,
    GRP_FADE_END_KELVIN,
    GRP_FADE_END_PCT,
    GRP_FADE_MINUTES,
    GRP_FADE_START_KELVIN,
    GRP_FADE_START_PCT,
    GRP_ID,
    GRP_SCRIPT,
    GRP_WAY,
    GRP_WAY_LIGHTS,
    GRP_WAY_SCRIPT,
    KIND_TEST,
    MODES,
    PRAYER_DOMAIN,
    REPEAT_OPTIONS,
    S_CITY,
    S_RING_SOUND,
    S_SOUND_ON,
    S_USE_SENSOR,
    S_VOLUME,
    S_WAKE_ON,
    SIGNAL_CHANGED,
    SOUND_RANDOM,
    SUBENTRY_PERSON,
    WEEKDAYS,
)
from .snapshot import build_snapshot, build_targets, watched_entities
from .targets import default_way_for, device_ref, phone_from_device, target_domain

if TYPE_CHECKING:
    from .controller import PersonController
    from .hub import WakeupHub

_LOGGER = logging.getLogger(__name__)

DOWNLOAD_VALID = timedelta(hours=1)
# A burst of changes (a reload, a ring starting) sends one snapshot.
DEBOUNCE_SECONDS = 0.2
# A command that arrives during a reload (an earlier write's) waits this long for it.
RELOAD_WAIT_SECONDS = 15
RELOADING = (ConfigEntryState.SETUP_IN_PROGRESS, ConfigEntryState.UNLOAD_IN_PROGRESS, ConfigEntryState.NOT_LOADED)
TARGET_DOMAINS = ("person", "media_player", "siren", "script", "notify")
SETTINGS_MAPS = ("use_sensor", "ring_on", "ring_sound", "volume", "sound_on", "wake_on")

type Handler = Callable[[HomeAssistant, websocket_api.ActiveConnection, dict[str, Any]], Awaitable[None]]


@callback
def async_register(hass: HomeAssistant) -> None:
    """Register the commands (once per Home Assistant run)."""
    for command in (
        ws_subscribe,
        ws_alarm_add,
        ws_alarm_update,
        ws_alarm_delete,
        ws_alarm_restore,
        ws_person_update,
        ws_person_add,
        ws_person_remove,
        ws_devices_set,
        ws_groups_set,
        ws_sensors_set,
        ws_ring_stop,
        ws_ring_snooze,
        ws_ring_test,
        ws_targets,
        ws_sounds_list,
        ws_sounds_rename,
        ws_appearance_set,
        ws_hub_update,
    ):
        websocket_api.async_register_command(hass, command)


def _hub(hass: HomeAssistant) -> WakeupHub | None:
    entries = hass.config_entries.async_loaded_entries(DOMAIN)
    return entries[0].runtime_data if entries else None


async def _async_hub(hass: HomeAssistant) -> WakeupHub | None:
    """The loaded hub; during a reload (its setup lock held) the hub after it.

    Writes to subentry data reload the entry, so a command sent right after one would
    otherwise find no hub. A disabled or failed entry answers at once.
    """
    if (hub := _hub(hass)) is not None:
        return hub
    entries = hass.config_entries.async_entries(DOMAIN)
    if not entries:
        return None
    entry = entries[0]
    try:
        async with asyncio.timeout(RELOAD_WAIT_SECONDS):
            while entry.state in RELOADING and entry.setup_lock.locked():
                async with entry.setup_lock:
                    pass
                await asyncio.sleep(0)  # a reload scheduled meanwhile takes the lock first
    except TimeoutError:
        _LOGGER.warning("Wake-up did not finish reloading in %s s", RELOAD_WAIT_SECONDS)
    return _hub(hass)


def _no_hub(connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, "Wake-up is not set up or not loaded")


class Refused(Exception):
    """A command that cannot be done; sent as a websocket error."""

    def __init__(self, code: str, message: str) -> None:
        """Keep the error code."""
        super().__init__(message)
        self.code = code


# Also the code of a sound rename during a ring (hub.py).
ERR_NOT_ALLOWED = "not_allowed"


def _invalid(message: str) -> Refused:
    return Refused(websocket_api.ERR_INVALID_FORMAT, message)


def _refusals(func: Handler) -> Handler:
    """Send a Refused as the command's error."""

    @functools.wraps(func)
    async def wrapper(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
        try:
            await func(hass, connection, msg)
        except Refused as err:
            connection.send_error(msg["id"], err.code, str(err))

    return wrapper


async def _loaded_hub(hass: HomeAssistant) -> WakeupHub:
    hub = await _async_hub(hass)
    if hub is None:
        raise Refused(websocket_api.ERR_NOT_FOUND, "Wake-up is not set up or not loaded")
    return hub


async def _person(hass: HomeAssistant, msg: dict[str, Any]) -> tuple[WakeupHub, PersonController]:
    hub = await _loaded_hub(hass)
    controller = hub.controllers.get(msg["person"])
    if controller is None:
        raise Refused(websocket_api.ERR_NOT_FOUND, f"Unknown person {msg['person']}")
    return hub, controller


def _subentry(hub: WakeupHub, controller: PersonController) -> tuple[ConfigSubentry, dict[str, Any]]:
    """The person's subentry and a deep copy of its data to edit (a shallow copy would hide
    the change from Home Assistant, L4)."""
    subentry = hub.entry.subentries[controller.subentry_id]
    return subentry, copy.deepcopy(dict(subentry.data))


# ----- validators ---------------------------------------------------------------------------


def _time(value: Any) -> str:
    """"HH:MM" (or "HH:MM:SS") as stored: "HH:MM:SS"."""
    if not isinstance(value, str) or not re.fullmatch(r"([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?", value):
        raise vol.Invalid("a time HH:MM")
    return value if len(value) == 8 else f"{value}:00"


def _whole(low: int, high: int) -> Callable[[Any], int]:
    def validate(value: Any) -> int:
        if isinstance(value, bool) or not isinstance(value, int | float) or value != int(value):
            raise vol.Invalid("a whole number")
        if not low <= int(value) <= high:
            raise vol.Invalid(f"a number from {low} to {high}")
        return int(value)

    return validate


def _number(low: float, high: float) -> Callable[[Any], float]:
    def validate(value: Any) -> float:
        if isinstance(value, bool) or not isinstance(value, int | float):
            raise vol.Invalid("a number")
        if not low <= value <= high:
            raise vol.Invalid(f"a number from {low} to {high}")
        return float(value)

    return validate


def _days(days: list[str]) -> list[int]:
    return sorted({WEEKDAYS.index(d) for d in days})


def _name(value: Any) -> str:
    return value.strip() if isinstance(value, str) else ""


ALARM_FIELDS = {
    vol.Optional("name"): str,
    vol.Optional("time"): _time,
    vol.Optional("repeat"): vol.In(REPEAT_OPTIONS),
    vol.Optional("days"): [vol.In(WEEKDAYS)],
    vol.Optional("sound"): str,
    vol.Optional("enabled"): bool,
}

PERSON_CHANGES = vol.Schema(
    {
        vol.Optional("city"): vol.Any(None, str),
        vol.Optional("offset_fajr"): _whole(0, 240),
        vol.Optional("offset_dhuhr"): _whole(0, 240),
        vol.Optional("offset_jummah"): _whole(0, 240),
        vol.Optional("lights_lead"): _whole(0, 120),
        vol.Optional("prayer_fajr"): bool,
        vol.Optional("prayer_dhuhr"): bool,
        vol.Optional("prayer_jummah"): bool,
        vol.Optional("ring_duration"): vol.In(DURATION_OPTIONS),
        vol.Optional("snooze_minutes"): _whole(0, 30),
        vol.Optional("snooze_limit"): _whole(0, 10),
        vol.Optional("ring_when_unknown"): bool,
        vol.Optional("clock_alarms_on"): bool,
        vol.Optional("prayer_alarms_on"): bool,
        vol.Optional("use_sensor"): {str: bool},
        vol.Optional("ring_on"): {str: bool},
        vol.Optional("ring_sound"): {str: str},
        vol.Optional("volume"): {str: vol.Any(None, _number(0, 1))},
        vol.Optional("sound_on"): {str: bool},
        vol.Optional("wake_on"): {str: bool},
    }
)

OPTIONAL_TEXT = vol.Any(None, str)

DEVICE_CONFIG = vol.Schema(
    {
        vol.Optional("id"): vol.Any(None, str),
        vol.Optional("entity"): vol.Any(None, cv.entity_domain(list(TARGET_DOMAINS))),
        vol.Optional("device_id"): vol.Any(None, str),
        vol.Optional("way"): vol.Any(None, vol.In(ways.WAYS)),
        vol.Optional("sounds"): vol.Any(None, [str]),
        vol.Optional("volume"): vol.Any(None, _number(0, 1)),
        vol.Optional("repeat_seconds"): vol.Any(None, _whole(0, 900)),
        vol.Optional("open_view"): vol.Any(None, vol.In([ways.OPEN_SOUND, ways.OPEN_SOUND_VIEW])),
        vol.Optional("view_path"): OPTIONAL_TEXT,
        vol.Optional("alarm_stream_max"): vol.Any(None, bool),
        vol.Optional("script"): vol.Any(None, "", cv.entity_domain("script")),
        vol.Optional("tts_engine"): vol.Any(None, "", cv.entity_domain("tts")),
        vol.Optional("message"): OPTIONAL_TEXT,
        vol.Optional("tone"): OPTIONAL_TEXT,
        vol.Optional("alexa_type"): vol.Any(None, vol.In([ways.ALEXA_ANNOUNCE, ways.ALEXA_TTS])),
    }
)

PERCENT = vol.Any(None, _whole(1, 100))
KELVIN = vol.Any(None, _whole(2000, 6500))

GROUP_CONFIG = vol.Schema(
    {
        vol.Optional("id"): vol.Any(None, str),
        vol.Required("name"): str,
        vol.Required("way"): vol.In([GRP_WAY_LIGHTS, GRP_WAY_SCRIPT]),
        vol.Optional("lights"): vol.Any(None, [cv.entity_domain("light")]),
        vol.Optional("light_areas"): vol.Any(None, [str]),
        vol.Optional("turn_off"): vol.Any(None, [cv.entity_id]),
        vol.Optional("only_when"): vol.Any(None, [cv.entity_id]),
        vol.Optional("script"): vol.Any(None, "", cv.entity_domain("script")),
        vol.Optional("brightness_pct"): PERCENT,
        vol.Optional("color_temp_kelvin"): KELVIN,
        vol.Optional("transition"): vol.Any(None, _number(0, 600)),
        vol.Optional("fade"): vol.Any(None, bool),
        vol.Optional("fade_start_pct"): PERCENT,
        vol.Optional("fade_end_pct"): PERCENT,
        vol.Optional("fade_start_kelvin"): KELVIN,
        vol.Optional("fade_end_kelvin"): KELVIN,
        vol.Optional("fade_minutes"): vol.Any(None, _number(0, 120)),
    }
)

HUB_CHANGES = vol.Schema(
    {
        vol.Optional("typed"): [str],
        vol.Optional("panel"): bool,
        vol.Optional("tts_engine"): vol.Any(None, cv.entity_domain("tts")),
        vol.Optional("prayer_entry"): vol.Any(None, str),
        vol.Optional("home_zone"): cv.entity_domain("zone"),
    }
)


def _sound_ok(hub: WakeupHub, sound: str) -> None:
    if sound != SOUND_RANDOM and sound not in hub.sounds:
        raise _invalid(f"Unknown sound {sound}")


# ----- the snapshot subscription --------------------------------------------------------------


class _Subscription:
    """One ``wakeup/subscribe``: a snapshot now and after every change, from whatever hub is loaded.

    Bound to dispatcher signals, not to a hub, so it survives entry reloads.
    """

    def __init__(self, hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg_id: int) -> None:
        self.hass = hass
        self.connection = connection
        self.msg_id = msg_id
        self._job = HassJob(self._send, "wakeup snapshot", cancel_on_shutdown=True)
        self._pending: CALLBACK_TYPE | None = None
        self._closed = False
        self._watched: set[str] = set()
        self._state_unsub: CALLBACK_TYPE | None = None
        self._unsubs = [
            async_dispatcher_connect(hass, SIGNAL_CHANGED, self.async_schedule),
            async_dispatcher_connect(hass, SIGNAL_CONFIG_ENTRY_CHANGED, self._entry_changed),
        ]

    @callback
    def _entry_changed(self, _change: ConfigEntryChange, entry: ConfigEntry) -> None:
        if entry.domain in (DOMAIN, PRAYER_DOMAIN):
            self.async_schedule()

    @callback
    def async_schedule(self, *_args: Any) -> None:
        """Send a snapshot soon (one for a burst of changes)."""
        if self._pending is None and not self._closed:
            self._pending = async_call_later(self.hass, DEBOUNCE_SECONDS, self._job)

    @callback
    def _send(self, _now: Any = None) -> None:
        self._pending = None
        self.async_send()

    @callback
    def async_send(self) -> None:
        """Send a snapshot now."""
        if self._closed:
            return
        hub = _hub(self.hass)
        user = self.connection.user
        try:
            snapshot = build_snapshot(self.hass, hub, user)
        except Exception:
            _LOGGER.exception("Could not build the Wake-up snapshot")
            hub = None
            snapshot = build_snapshot(self.hass, None, user)
        self.connection.send_message(websocket_api.event_message(self.msg_id, snapshot))
        self._track(watched_entities(self.hass, hub))

    @callback
    def _track(self, watched: set[str]) -> None:
        if watched == self._watched:
            return
        if self._state_unsub:
            self._state_unsub()
            self._state_unsub = None
        self._watched = watched
        if watched:
            self._state_unsub = async_track_state_change_event(self.hass, sorted(watched), self.async_schedule)

    @callback
    def async_close(self) -> None:
        """The connection closed or unsubscribed."""
        self._closed = True
        if self._pending:
            self._pending()
            self._pending = None
        if self._state_unsub:
            self._state_unsub()
            self._state_unsub = None
        for unsub in self._unsubs:
            unsub()
        self._unsubs.clear()


@websocket_api.websocket_command({vol.Required("type"): "wakeup/subscribe"})
@callback
def ws_subscribe(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """A Snapshot now and after every change."""
    subscription = _Subscription(hass, connection, msg["id"])
    connection.subscriptions[msg["id"]] = subscription.async_close
    connection.send_result(msg["id"])
    subscription.async_send()


# ----- clock alarms -------------------------------------------------------------------------


@websocket_api.websocket_command(
    {
        vol.Required("type"): "wakeup/alarm/add",
        vol.Required("person"): str,
        vol.Required("time"): _time,
        **{k: v for k, v in ALARM_FIELDS.items() if str(k) != "time"},
    }
)
@websocket_api.async_response
@_refusals
async def ws_alarm_add(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """A new clock alarm with every given field (on unless enabled is false); the entry reloads."""
    hub, controller = await _person(hass, msg)
    sound = msg.get("sound", SOUND_RANDOM)
    _sound_ok(hub, sound)
    alarm_id = hub.async_add_alarm(
        controller.subentry_id,
        name=_name(msg.get("name")) or None,
        days=_days(msg.get("days") or []),
        values={
            A_TIME: msg["time"],
            A_REPEAT: msg.get("repeat", "every_day"),
            A_SOUND: sound,
            A_ENABLED: msg.get("enabled", True),
        },
    )
    connection.send_result(msg["id"], {"alarm": alarm_id})


def _alarm(controller: PersonController, alarm_id: str) -> dict[str, Any]:
    alarm = next((a for a in controller.alarms if a[ALARM_ID] == alarm_id), None)
    if alarm is None:
        raise Refused(websocket_api.ERR_NOT_FOUND, f"Unknown alarm {alarm_id}")
    return alarm


@websocket_api.websocket_command(
    {
        vol.Required("type"): "wakeup/alarm/update",
        vol.Required("person"): str,
        vol.Required("alarm"): str,
        vol.Required("changes"): vol.Schema(ALARM_FIELDS),
    }
)
@websocket_api.async_response
@_refusals
async def ws_alarm_update(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Time, repeat, sound and on/off go to the store; a new name or days reload the entry."""
    hub, controller = await _person(hass, msg)
    alarm = _alarm(controller, msg["alarm"])
    changes = msg["changes"]
    # The editor sends every field: a sound removed from the hub stays allowed while unchanged
    # (it counts as random), so the alarm's other fields can still be saved.
    if "sound" in changes and changes["sound"] != controller.alarm_setting(alarm[ALARM_ID], A_SOUND):
        _sound_ok(hub, changes["sound"])
    for key, store_key in (("time", A_TIME), ("repeat", A_REPEAT), ("sound", A_SOUND), ("enabled", A_ENABLED)):
        if key in changes:
            controller.async_set_alarm(alarm[ALARM_ID], store_key, changes[key])
    new = dict(alarm)
    if name := _name(changes.get("name")):
        new[ALARM_NAME] = name
    if "days" in changes:
        new[ALARM_DAYS] = _days(changes["days"])
    if new != alarm:
        if new.get(ALARM_NAME) != alarm.get(ALARM_NAME):
            # A name given in the entity settings would hide the new one (controller.alarm_name).
            registry = er.async_get(hass)
            if (entity_id := controller.entity_ids.get(f"alarm_{alarm[ALARM_ID]}")) and (
                reg := registry.async_get(entity_id)
            ) and reg.name:
                registry.async_update_entity(entity_id, name=None)
        subentry, data = _subentry(hub, controller)
        data[CONF_ALARMS] = [new if a[ALARM_ID] == alarm[ALARM_ID] else a for a in data.get(CONF_ALARMS) or []]
        hass.config_entries.async_update_subentry(hub.entry, subentry, data=data)
    connection.send_result(msg["id"], {})


@websocket_api.websocket_command(
    {vol.Required("type"): "wakeup/alarm/delete", vol.Required("person"): str, vol.Required("alarm"): str}
)
@websocket_api.async_response
@_refusals
async def ws_alarm_delete(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Delete a clock alarm, kept for Undo (restore by its ID); the entry reloads."""
    hub, controller = await _person(hass, msg)
    alarm = _alarm(controller, msg["alarm"])
    hub.async_delete_alarm(controller.subentry_id, alarm[ALARM_ID])
    connection.send_result(msg["id"], {"alarm": alarm[ALARM_ID]})


@websocket_api.websocket_command(
    {vol.Required("type"): "wakeup/alarm/restore", vol.Required("person"): str, vol.Optional("alarm"): str}
)
@websocket_api.async_response
@_refusals
async def ws_alarm_restore(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Bring back a deleted clock alarm (this one, or the newest); the entry reloads."""
    hub, controller = await _person(hass, msg)
    try:
        alarm_id = hub.async_restore_alarm(controller.subentry_id, msg.get("alarm"))
    except ServiceValidationError as err:
        raise Refused(websocket_api.ERR_NOT_FOUND, "No such deleted alarm") from err
    connection.send_result(msg["id"], {"alarm": alarm_id})


# ----- people -------------------------------------------------------------------------------


def _check_person_changes(hub: WakeupHub, controller: PersonController, changes: dict[str, Any]) -> None:
    """Values the schema cannot know: cities, sounds and the map items of this person."""
    if (city := changes.get(S_CITY)) is not None and city not in {e.entry_id for e in hub.prayer_entries()}:
        raise _invalid(f"Unknown city {city}")
    known = {
        S_USE_SENSOR: set(controller.asleep_sensors),
        "ring_on": {device_ref(d) for d in controller.ring_devices},
        S_RING_SOUND: {device_ref(d) for d in controller.ring_devices},
        S_VOLUME: {device_ref(d) for d in controller.ring_devices},
        S_SOUND_ON: set(hub.sounds),
        S_WAKE_ON: {g[GRP_ID] for g in controller.wake_groups},
    }
    for key, items in known.items():
        for item in changes.get(key) or {}:
            if item not in items:
                raise _invalid(f"Unknown {key} item {item}")
    for sound in (changes.get(S_RING_SOUND) or {}).values():
        _sound_ok(hub, sound)


@websocket_api.websocket_command(
    {
        vol.Required("type"): "wakeup/person/update",
        vol.Required("person"): str,
        vol.Required("changes"): PERSON_CHANGES,
    }
)
@websocket_api.async_response
@_refusals
async def ws_person_update(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Scalars replace; maps merge item by item (a volume of null drops the dashboard value)."""
    hub, controller = await _person(hass, msg)
    changes = msg["changes"]
    _check_person_changes(hub, controller, changes)
    for key, value in changes.items():
        if key not in SETTINGS_MAPS:
            controller.async_set(key, value)
            continue
        for item, item_value in value.items():
            if key == S_VOLUME and item_value is None:
                controller.settings.setdefault(S_VOLUME, {}).pop(item, None)
                hub.store.async_save()
                controller.notify_listeners()
            else:
                controller.async_set_map(key, item, item_value)
    connection.send_result(msg["id"], {})


@websocket_api.websocket_command({vol.Required("type"): "wakeup/person/add", vol.Required("entity"): cv.entity_domain("person")})
@websocket_api.require_admin
@websocket_api.async_response
@_refusals
async def ws_person_add(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Add a person as the config flow's Add person does; the entry reloads."""
    hub = await _loaded_hub(hass)
    person = msg["entity"]
    if hass.states.get(person) is None:
        raise Refused(websocket_api.ERR_NOT_FOUND, f"Unknown person {person}")
    if any(s.unique_id == person for s in hub.entry.subentries.values()):
        raise _invalid(f"{person} is already added")
    title, data = new_person(hass, person, {})
    subentry = ConfigSubentry(
        data=MappingProxyType(data), subentry_type=SUBENTRY_PERSON, title=title, unique_id=person
    )
    hass.config_entries.async_add_subentry(hub.entry, subentry)
    connection.send_result(msg["id"], {"person": subentry.subentry_id})


@websocket_api.websocket_command({vol.Required("type"): "wakeup/person/remove", vol.Required("person"): str})
@websocket_api.require_admin
@websocket_api.async_response
@_refusals
async def ws_person_remove(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Remove a person (their dashboard values are pruned at the reload)."""
    hub, controller = await _person(hass, msg)
    hass.config_entries.async_remove_subentry(hub.entry, controller.subentry_id)
    connection.send_result(msg["id"], {})


# ----- devices, groups, sensors (subentry data: the entry reloads) ---------------------------


def _clean_device(hass: HomeAssistant, config: dict[str, Any]) -> dict[str, Any]:
    """One ring device from the view, checked as Reconfigure checks it."""
    entity, device_id = config.get("entity") or None, config.get("device_id") or None
    if (entity is None) == (device_id is None):
        raise _invalid("A ring device needs exactly one of entity and device_id")
    device: dict[str, Any] = {DEV_ID: config.get("id") or uuid.uuid4().hex[:8]}
    if entity:
        device[DEV_ENTITY] = entity
    else:
        if phone_from_device(hass, device_id) is None:
            raise _invalid(f"{device_id} is not a Companion app phone")
        device[DEV_DEVICE_ID] = device_id
    domain = target_domain(device)
    way = config.get("way") or default_way_for(hass, device)
    if way not in ways.ways_for(domain):
        raise _invalid(f"The way {way} cannot be used for {entity or device_id}")
    if way == ways.WAY_SCRIPT and domain != "script" and not config.get(DEV_SCRIPT):
        raise _invalid(f"The script way of {entity or device_id} needs a script")
    device[DEV_SOUNDS] = [s for s in config.get("sounds") or [] if s]
    device[DEV_VOLUME] = config.get("volume")
    device[DEV_REPEAT] = config.get("repeat_seconds") or None
    way_fields = {k: config[k] for k in WAY_KEYS.get(domain, ()) if k in config}
    _apply_way_fields(device, {**way_fields, DEV_WAY: way})
    return device


@websocket_api.websocket_command(
    {
        vol.Required("type"): "wakeup/devices/set",
        vol.Required("person"): str,
        vol.Required("devices"): [DEVICE_CONFIG],
    }
)
@websocket_api.require_admin
@websocket_api.async_response
@_refusals
async def ws_devices_set(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """The person's whole ring device list; ids are kept or given."""
    hub, controller = await _person(hass, msg)
    devices = [_clean_device(hass, config) for config in msg["devices"]]
    refs = [device_ref(d) for d in devices]
    if len(set(refs)) != len(refs):
        raise _invalid("A target is in the list twice")
    if len({d[DEV_ID] for d in devices}) != len(devices):
        raise _invalid("Two ring devices have the same id")
    subentry, data = _subentry(hub, controller)
    # As Reconfigure: a volume changed here wins over the dashboard's (the store first, L8).
    old = {device_ref(d): d.get(DEV_VOLUME) for d in data.get(CONF_RING_DEVICES) or []}
    volumes = controller.settings.setdefault(S_VOLUME, {})
    for device in devices:
        ref = device_ref(device)
        # A device added back (Undo of a removal) keeps its dashboard volume.
        if ref in volumes and ref in old and device.get(DEV_VOLUME) != old[ref]:
            volumes.pop(ref)
    hub.store.async_save()
    data[CONF_RING_DEVICES] = devices
    hass.config_entries.async_update_subentry(hub.entry, subentry, data=data)
    connection.send_result(msg["id"], {})


def _group_input(config: dict[str, Any]) -> dict[str, Any]:
    """A group from the view in the shape of the Reconfigure form, for its cleaning."""
    fade = {
        GRP_FADE: config[GRP_FADE] if config.get(GRP_FADE) is not None else True,
        **{
            k: config[k] if config.get(k) is not None else FADE_DEFAULTS[k]
            for k in (GRP_FADE_START_PCT, GRP_FADE_END_PCT, GRP_FADE_START_KELVIN, GRP_FADE_END_KELVIN)
        },
        GRP_FADE_MINUTES: config.get(GRP_FADE_MINUTES),
    }
    return {**config, SECTION_FADE: fade}


@websocket_api.websocket_command(
    {
        vol.Required("type"): "wakeup/groups/set",
        vol.Required("person"): str,
        vol.Required("groups"): [GROUP_CONFIG],
    }
)
@websocket_api.require_admin
@websocket_api.async_response
@_refusals
async def ws_groups_set(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """The person's whole wake group list; ids are kept or given."""
    hub, controller = await _person(hass, msg)
    groups = []
    for config in msg["groups"]:
        if config[GRP_WAY] == GRP_WAY_SCRIPT and not config.get(GRP_SCRIPT):
            raise _invalid(f"The script way of {config['name']} needs a script")
        groups.append(_clean_group(config.get("id") or uuid.uuid4().hex[:8], _group_input(config)))
    if len({g[GRP_ID] for g in groups}) != len(groups):
        raise _invalid("Two wake groups have the same id")
    subentry, data = _subentry(hub, controller)
    data[CONF_WAKE_GROUPS] = groups
    hass.config_entries.async_update_subentry(hub.entry, subentry, data=data)
    connection.send_result(msg["id"], {})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "wakeup/sensors/set",
        vol.Required("person"): str,
        vol.Required("asleep_sensors"): [cv.entity_domain("binary_sensor")],
        vol.Required("asleep_mode"): vol.In([ASLEEP_ANY, ASLEEP_ALL]),
    }
)
@websocket_api.require_admin
@websocket_api.async_response
@_refusals
async def ws_sensors_set(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """The person's asleep sensors and how they combine."""
    hub, controller = await _person(hass, msg)
    subentry, data = _subentry(hub, controller)
    data[CONF_ASLEEP_SENSORS] = list(dict.fromkeys(msg["asleep_sensors"]))
    data[CONF_ASLEEP_MODE] = msg["asleep_mode"]
    hass.config_entries.async_update_subentry(hub.entry, subentry, data=data)
    connection.send_result(msg["id"], {})


# ----- ringing ------------------------------------------------------------------------------


@websocket_api.websocket_command({vol.Required("type"): "wakeup/ring/stop", vol.Required("person"): str})
@websocket_api.async_response
@_refusals
async def ws_ring_stop(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Stop the ring; done is false when nothing rang."""
    _, controller = await _person(hass, msg)
    connection.send_result(msg["id"], {"done": controller.async_stop()})


@websocket_api.websocket_command({vol.Required("type"): "wakeup/ring/snooze", vol.Required("person"): str})
@websocket_api.async_response
@_refusals
async def ws_ring_snooze(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Snooze the ring; done is false when nothing rang or no snoozes are left (#33)."""
    _, controller = await _person(hass, msg)
    connection.send_result(msg["id"], {"done": controller.async_snooze()})


@websocket_api.websocket_command(
    {vol.Required("type"): "wakeup/ring/test", vol.Required("person"): str, vol.Optional("device"): str}
)
@websocket_api.async_response
@_refusals
async def ws_ring_test(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """A test ring of one device, or of every enabled device as the Test button."""
    _, controller = await _person(hass, msg)
    device = msg.get("device")
    if device is not None and not any(d.get(DEV_ID) == device for d in controller.ring_devices):
        raise Refused(websocket_api.ERR_NOT_FOUND, f"Unknown ring device {device}")
    if not await controller.async_ring("Test", KIND_TEST, only_device=device):
        reason = (
            "An alarm is ringing: stop it before a test"
            if controller.ring is not None
            else "Nothing could ring: every device is off"
        )
        raise Refused(ERR_NOT_ALLOWED, reason)
    connection.send_result(msg["id"], {})


# ----- pickers, appearance, hub ---------------------------------------------------------------


@websocket_api.websocket_command({vol.Required("type"): "wakeup/targets"})
@websocket_api.require_admin
@websocket_api.async_response
@_refusals
async def ws_targets(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Choices for the device, group and sensor pickers."""
    connection.send_result(msg["id"], build_targets(hass, await _loaded_hub(hass)))


@websocket_api.websocket_command(
    {
        vol.Required("type"): "wakeup/appearance/set",
        vol.Required("scope"): vol.In(["home", "me"]),
        vol.Optional("accent"): vol.Any(ACCENT_THEME, vol.Match(r"^#[0-9a-fA-F]{6}$")),
        vol.Optional("mode"): vol.In(MODES),
        # scope "me" only: drop the user's own colours, so the home's apply again.
        vol.Optional("clear"): True,
    }
)
@websocket_api.async_response
@_refusals
async def ws_appearance_set(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """The home's colours (admins) or the user's own (#34); stored, so no reload."""
    hub = await _loaded_hub(hass)
    if msg["scope"] == "home" and not connection.user.is_admin:
        raise Refused(websocket_api.ERR_UNAUTHORIZED, "Only an admin can change the home's colours")
    user_id = None if msg["scope"] == "home" else connection.user.id
    if msg.get("clear"):
        if user_id is None or "accent" in msg or "mode" in msg:
            raise Refused(websocket_api.ERR_INVALID_FORMAT, "clear is for scope me, without accent and mode")
        hub.store.set_appearance(user_id, None)
    elif "accent" not in msg or "mode" not in msg:
        raise Refused(websocket_api.ERR_INVALID_FORMAT, "accent and mode are required")
    else:
        hub.store.set_appearance(user_id, {"accent": msg["accent"].lower(), "mode": msg["mode"]})
    hub.async_view_changed()
    connection.send_result(msg["id"], {})


@websocket_api.websocket_command(
    {vol.Required("type"): "wakeup/hub/update", vol.Required("changes"): HUB_CHANGES}
)
@websocket_api.require_admin
@websocket_api.async_response
@_refusals
async def ws_hub_update(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """The hub options (as Configure); a change reloads the entry."""
    hub = await _loaded_hub(hass)
    changes = msg["changes"]
    entry_id = changes.get("prayer_entry")
    if entry_id is not None and entry_id not in {e.entry_id for e in hub.prayer_entries()}:
        raise _invalid(f"Unknown city {entry_id}")
    options = dict(hub.entry.options)
    form = {
        CONF_SOUNDS: changes.get("typed", options.get(CONF_SOUNDS)),
        CONF_PANEL: changes.get("panel", hub.panel),
        CONF_TTS_ENGINE: changes.get("tts_engine", options.get(CONF_TTS_ENGINE)),
        CONF_PRAYER_ENTRY: changes.get("prayer_entry", options.get(CONF_PRAYER_ENTRY)),
        CONF_HOME_ZONE: changes.get("home_zone", hub.home_zone),
    }
    hass.config_entries.async_update_entry(hub.entry, options={**options, **_clean_hub(form)})
    connection.send_result(msg["id"], {})


# ----- sounds (P2.S7) -------------------------------------------------------------------------


@websocket_api.websocket_command({vol.Required("type"): "wakeup/sounds/list"})
@websocket_api.async_response
async def ws_sounds_list(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """The folder's files with signed download links, the typed names, and the help to show."""
    hub = await _async_hub(hass)
    if hub is None:
        _no_hub(connection, msg)
        return
    files = await sound_files.async_file_infos(hass)
    if files is not None:
        await hub.async_refresh_sounds([f["name"] for f in files])
    for info in files or []:
        info["url"] = sound_files.encode_signed(
            async_sign_path(
                hass,
                sound_files.download_path(info["name"]),
                DOWNLOAD_VALID,
                refresh_token_id=connection.refresh_token_id,
            )
        )
    # A read error is shown for this answer only; the hub keeps its last list.
    reason = hub.media_reason or (sound_files.FOLDER_ERROR if files is None else None)
    connection.send_result(
        msg["id"],
        {
            "media_ok": reason is None,
            "reason": reason,
            "reason_text": sound_files.REASONS.get(reason) if reason else None,
            "folder_id": sound_files.folder_id(hass) if reason is None else None,
            "files": files if reason is None and files is not None else [],
            "typed": hub.typed_sounds,
            "sounds": hub.sounds,
            "types": dict(sound_files.CONTENT_TYPES),
            "iphone_max_seconds": sound_files.IPHONE_MAX_SECONDS,
            "help": sound_files.HELP,
        },
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "wakeup/sounds/rename",
        vol.Required("name"): str,
        vol.Required("new_name"): str,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def ws_sounds_rename(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Rename a sound file and every reference to it (#29); answers the new name."""
    hub = await _async_hub(hass)
    if hub is None:
        _no_hub(connection, msg)
        return
    if hub.media_reason is not None:
        connection.send_error(msg["id"], websocket_api.ERR_NOT_FOUND, sound_files.REASONS[hub.media_reason])
        return
    try:
        new = await hub.async_rename_sound(msg["name"], msg["new_name"])
    except sound_files.SoundError as err:
        connection.send_error(msg["id"], err.code, str(err))
        return
    connection.send_result(msg["id"], {"name": new})
