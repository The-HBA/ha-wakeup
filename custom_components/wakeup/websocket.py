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
from homeassistant.exceptions import HomeAssistantError, ServiceValidationError
from homeassistant.helpers import config_validation as cv, entity_registry as er
from homeassistant.helpers.dispatcher import async_dispatcher_connect
from homeassistant.helpers.event import async_call_later, async_track_state_change_event
import voluptuous as vol

from . import (
    actions as action_runs,
    conditions as condition_sets,
    entity_states,
    model,
    sounds as sound_files,
    ways,
)
from .config_flow import (
    WAY_KEYS,
    _apply_way_fields,
    _clean_hub,
    new_person,
)
from .const import (
    A_ENABLED,
    A_ENDS,
    A_MINUTES,
    A_OFFSET,
    A_REPEAT,
    A_SOUND,
    A_STARTED,
    A_TIME,
    A_TRIGGER,
    ACCENT_THEME,
    ALARM_ID,
    ALARM_NAME,
    CONF_ACTIONS,
    CONF_ALARMS,
    CONF_ASLEEP,
    CONF_CONDITION_SETS,
    CONF_HOME_ZONE,
    CONF_PANEL,
    CONF_PLACES,
    CONF_RING_DEVICES,
    CONF_SEE_EVERYONE,
    CONF_SOUND_SECONDS,
    CONF_SOUNDS,
    CONF_TRIGGERS,
    CONF_TTS_ENGINE,
    DEV_DEVICE_ID,
    DEV_ENTITY,
    DEV_ID,
    DEV_NAME,
    DEV_NOTIFY,
    DEV_REPEAT,
    DEV_SCRIPT,
    DEV_SOUNDS,
    DEV_VOLUME,
    DEV_WAY,
    DOMAIN,
    DURATION_OPTIONS,
    KIND_TEST,
    MODES,
    S_ACTION_ON,
    S_PLACE,
    S_RING_SOUND,
    S_RING_UNKNOWN,
    S_SOUND_ON,
    S_VOLUME,
    SIGNAL_CHANGED,
    SOUND_RANDOM,
    SUBENTRY_PERSON,
)
from .snapshot import (
    build_snapshot,
    build_targets,
    hhmm,
    may_change,
    may_see,
    watched_entities,
)
from .targets import default_way_for, device_ref, phone_from_device, target_domain
from .triggers import async_validate as async_validate_trigger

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
SETTINGS_MAPS = ("ring_on", "ring_sound", "volume", "sound_on", "action_on")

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
        ws_ring_stop,
        ws_ring_snooze,
        ws_ring_test,
        ws_countdown_extend,
        ws_alarm_skip,
        ws_targets,
        ws_sounds_list,
        ws_sounds_rename,
        ws_appearance_set,
        ws_hub_update,
        ws_condition_sets_set,
        ws_asleep_set,
        ws_conditions_check,
        ws_places_set,
        ws_places_add,
        ws_triggers_add,
        ws_triggers_set,
        ws_trigger_preview,
        ws_actions_set,
        ws_action_test,
        ws_sounds_iphone_copy,
        ws_setup_set,
        ws_entity_states,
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


async def _person(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any], *, see: bool = False
) -> tuple[WakeupHub, PersonController]:
    """The hub and the person the command names, after the one permission check (RULES.md 18).

    ``see``: Stop, Snooze and the "Right now" check, which every user who sees the person may use
    (a shared screen in ``see_everyone``); every other command changes the person."""
    hub = await _loaded_hub(hass)
    controller = hub.controllers.get(msg["person"])
    if controller is None:
        raise Refused(websocket_api.ERR_NOT_FOUND, f"Unknown person {msg['person']}")
    if see:
        if not may_see(hass, hub, controller, connection.user):
            raise Refused(websocket_api.ERR_UNAUTHORIZED, f"You do not see {controller.name}")
    else:
        _may_change(hass, connection, controller)
    return hub, controller


def _may_change(hass: HomeAssistant, connection: websocket_api.ActiveConnection, controller: PersonController) -> None:
    """Admins change every person; other users only their own (ARCHITECTURE.md "Who sees what")."""
    if not may_change(hass, controller, connection.user):
        raise Refused(websocket_api.ERR_UNAUTHORIZED, f"Only an admin or {controller.name} can change {controller.name}'s alarms")


def _require_admin(connection: websocket_api.ActiveConnection, what: str) -> None:
    if not connection.user.is_admin:
        raise Refused(websocket_api.ERR_UNAUTHORIZED, f"Only an admin can {what}")


def _subentry(hub: WakeupHub, controller: PersonController) -> tuple[ConfigSubentry, dict[str, Any]]:
    """The person's subentry and a deep copy of its data to edit (a shallow copy would hide
    the change from Home Assistant, L4)."""
    subentry = hub.entry.subentries[controller.subentry_id]
    return subentry, copy.deepcopy(dict(subentry.data))


# ----- validators ---------------------------------------------------------------------------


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


def _name(value: Any) -> str:
    return value.strip() if isinstance(value, str) else ""


PERSON_CHANGES = vol.Schema(
    {
        vol.Optional("place"): vol.Any(None, str),
        vol.Optional("ring_duration"): vol.In(DURATION_OPTIONS),
        vol.Optional("snooze_on"): bool,
        vol.Optional("snooze_minutes"): _whole(0, 30),
        vol.Optional("snooze_limit"): _whole(0, 10),
        vol.Optional("notify_every"): vol.In(model.NOTIFY_OPTIONS),
        vol.Optional("ring_when_unknown"): bool,
        vol.Optional("alarms_on"): bool,
        vol.Optional("ring_on"): {str: bool},
        vol.Optional("ring_sound"): {str: str},
        vol.Optional("volume"): {str: vol.Any(None, _number(0, 1))},
        vol.Optional("sound_on"): {str: bool},
        vol.Optional("action_on"): {str: bool},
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
        vol.Optional("alexa_type"): vol.Any(None, vol.In([ways.ALEXA_ANNOUNCE, ways.ALEXA_TTS, ways.ALEXA_SOUND])),
        vol.Optional("name"): vol.Any(None, str),  # checked by model.validate_device_name
        vol.Optional("notify"): vol.Any(None, dict),  # checked by model.validate_notify
    }
)

HUB_CHANGES = vol.Schema(
    {
        vol.Optional("typed"): [str],
        vol.Optional("typed_seconds"): {str: vol.Any(None, _whole(1, 3600))},
        vol.Optional("panel"): bool,
        vol.Optional("tts_engine"): vol.Any(None, cv.entity_domain("tts")),
        vol.Optional("home_zone"): cv.entity_domain("zone"),
        vol.Optional("see_everyone"): [str],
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
        if entry.domain == DOMAIN:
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


# ----- alarms (v0.3) -----------------------------------------------------------------------

# Entity-backed values of an alarm (the store, no reload); the rest is the subentry's Alarm.
ALARM_VALUES = {vol.Optional("enabled"): bool, vol.Optional("sound"): str}
ALARM_KEYS = (
    "name", "when", "repeat", "days", "window", "ring_asleep", "conditions", "devices", "ring_minutes", "snooze", "actions",
    "notify_every",
)
ALARM_SCHEMA = vol.Schema({**{vol.Optional(k): object for k in ALARM_KEYS}, **ALARM_VALUES})


def _model_error(err: model.ModelError) -> Refused:
    return _invalid(str(err))


async def _check_conditions(hass: HomeAssistant, value: Any, where: str) -> dict[str, Any] | None:
    """A ConditionSet checked for its shape, then by Home Assistant (its text in the error)."""
    if value is None:
        return None
    try:
        checked = model.validate_condition_set(value, where)
    except model.ModelError as err:
        raise _model_error(err) from err
    if (problem := await condition_sets.async_validate(hass, checked)) is not None:
        raise _invalid(f"{where}: {problem}")
    return checked


async def _check_conditions_form(hass: HomeAssistant, value: Any, where: str) -> Any:
    """A conditions form: None, a set reference or an alarm's ``{none: true}`` as it is (the model
    checked them), a ConditionSet by Home Assistant too."""
    if value is None or (isinstance(value, dict) and ("set" in value or "none" in value)):
        return value
    return await _check_conditions(hass, value, where)


async def _checked_alarm(hass: HomeAssistant, hub: WakeupHub, c: PersonController, alarm: dict[str, Any]) -> dict[str, Any]:
    """One alarm checked against the home's triggers, the person's actions, condition sets and ring devices."""
    try:
        checked = model.validate_alarm(alarm, hub.triggers.triggers, c.actions, c.condition_sets)
    except model.ModelError as err:
        raise _model_error(err) from err
    known = {d[DEV_ID] for d in c.ring_devices}
    for device in checked["devices"] or []:
        if device["device"] not in known:
            raise _invalid(f"Unknown ring device {device['device']}")
    checked["conditions"] = await _check_conditions_form(
        hass, checked["conditions"], "the alarm's conditions"
    )
    for entry in checked["actions"]:
        entry["conditions"] = await _check_conditions_form(
            hass, entry["conditions"], f"the conditions of the action {entry['action']}"
        )
    return checked


def _when_values(when: dict[str, Any]) -> dict[str, Any]:
    """The store values that hold an alarm's when (#47: the store wins at run time)."""
    if when["kind"] == model.WHEN_CLOCK:
        return {A_TIME: f"{when['time'][:5]}:00"}
    if when["kind"] == model.WHEN_COUNTDOWN:
        return {A_MINUTES: when["minutes"]}
    return {A_TRIGGER: when["trigger"], A_OFFSET: when["offset"]}


@websocket_api.websocket_command(
    {vol.Required("type"): "wakeup/alarm/add", vol.Required("person"): str, vol.Required("alarm"): ALARM_SCHEMA}
)
@websocket_api.async_response
@_refusals
async def ws_alarm_add(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """A new alarm (fields left out are the person's defaults; on unless enabled is false); the entry reloads."""
    hub, controller = await _person(hass, connection, msg)
    fields = dict(msg["alarm"])
    sound = fields.pop("sound", SOUND_RANDOM)
    enabled = fields.pop("enabled", True)
    _sound_ok(hub, sound)
    if "name" not in fields or "when" not in fields:
        raise _invalid("An alarm needs a name and a when")
    fields["name"] = _name(fields["name"])
    checked = await _checked_alarm(hass, hub, controller, {**fields, "id": model.new_id()})
    values = {**_when_values(checked["when"]), A_REPEAT: checked["repeat"], A_SOUND: sound, A_ENABLED: enabled}
    alarm_id = hub.async_add_alarm(controller.subentry_id, alarm=checked, values=values)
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
        vol.Required("changes"): ALARM_SCHEMA,
    }
)
@websocket_api.async_response
@_refusals
async def ws_alarm_update(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Any Alarm field (null: the person's default), plus enabled and sound.

    The entity-backed values (on/off, sound, repeat, and the time or the trigger and offset while
    the kind stays) go to the store without a reload; any other change writes the subentry and
    the entry reloads, with the subentry's when and repeat kept in step with the store.
    """
    hub, controller = await _person(hass, connection, msg)
    old = _alarm(controller, msg["alarm"])
    alarm_id = old[ALARM_ID]
    changes = dict(msg["changes"])
    # The editor sends every field: a sound removed from the hub stays allowed while unchanged
    # (it counts as random), so the alarm's other fields can still be saved.
    if "sound" in changes and changes["sound"] != controller.alarm_setting(alarm_id, A_SOUND):
        _sound_ok(hub, changes["sound"])
    current = {**copy.deepcopy(old), "when": controller.alarm_when(old), "repeat": controller.alarm_setting(alarm_id, A_REPEAT)}
    if current["when"]["kind"] == model.WHEN_CLOCK:
        current["when"] = {"kind": model.WHEN_CLOCK, "time": hhmm(current["when"]["time"])}
    new = {**current, **{k: v for k, v in changes.items() if k in ALARM_KEYS}}
    if "name" in changes:
        new["name"] = _name(changes["name"])
    checked = await _checked_alarm(hass, hub, controller, new)
    store = hub.store.alarm(controller.subentry_id, alarm_id)
    controller.clear_skip(alarm_id)  # a changed alarm rings as it now says (Skip next)
    # The when first: switching a countdown on in the same update starts it with the new minutes (review 60a).
    store.update({**_when_values(checked["when"]), A_REPEAT: checked["repeat"]})
    for key in ("enabled", "sound"):
        if key in changes:
            controller.async_set_alarm(alarm_id, key, changes[key])
    controller.async_set_alarm(alarm_id, A_REPEAT, checked["repeat"])  # saves and plans again
    if checked["when"]["kind"] != model.WHEN_COUNTDOWN:
        # No longer a countdown: nothing runs. Last: until the reload the controller still sees
        # the old kind, and enabled or a re-plan would start it again (review 60a, round 2).
        store.update({A_ENDS: None, A_STARTED: None})
        hub.store.async_save()
    # The subentry changes only when more than the entity-backed values did.
    same_kind = (old.get("when") or {}).get("kind") == checked["when"]["kind"]
    comparable = {**checked, "when": old.get("when"), "repeat": old.get("repeat")} if same_kind else checked
    if comparable != {k: old.get(k) for k in checked}:
        if checked["name"] != old.get(ALARM_NAME):
            # A name given in the entity settings would hide the new one (controller.alarm_name).
            registry = er.async_get(hass)
            if (entity_id := controller.entity_ids.get(f"alarm_{alarm_id}")) and (
                reg := registry.async_get(entity_id)
            ) and reg.name:
                registry.async_update_entity(entity_id, name=None)
        subentry, data = _subentry(hub, controller)
        data[CONF_ALARMS] = [checked if a[ALARM_ID] == alarm_id else a for a in data.get(CONF_ALARMS) or []]
        hass.config_entries.async_update_subentry(hub.entry, subentry, data=data)
    connection.send_result(msg["id"], {})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "wakeup/countdown/extend",
        vol.Required("person"): str,
        vol.Required("alarm"): str,
        vol.Required("minutes"): vol.All(int, vol.Range(min=model.EXTEND_MINUTES[0], max=model.EXTEND_MINUTES[1])),
    }
)
@websocket_api.async_response
@_refusals
async def ws_countdown_extend(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Add minutes to a running countdown (the view's "+ 5 min"); ``not_allowed`` when it is not running."""
    _, controller = await _person(hass, connection, msg)
    alarm = _alarm(controller, msg["alarm"])
    if not controller.async_extend_countdown(alarm[ALARM_ID], msg["minutes"]):
        raise Refused(ERR_NOT_ALLOWED, f"{controller.alarm_name(alarm)} is not counting down")
    ends = controller.countdown_ends(alarm[ALARM_ID])
    connection.send_result(msg["id"], {"ends": ends.isoformat() if ends else None})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "wakeup/alarm/skip",
        vol.Required("person"): str,
        vol.Required("alarm"): str,
        vol.Optional("skip", default=True): bool,
    }
)
@websocket_api.async_response
@_refusals
async def ws_alarm_skip(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Skip an alarm's next ring (the Next alarm card), or undo that with ``skip: false``.

    Answers ``{skipped: ISO, off, undo}``: a once alarm or a countdown switches off (``off`` true); its
    undo is switching it on again; an event alarm's wait is dropped (``undo`` false). ``not_allowed`` when no ring is planned (or none was skipped)."""
    _, controller = await _person(hass, connection, msg)
    alarm = _alarm(controller, msg["alarm"])
    alarm_id = alarm[ALARM_ID]
    if not msg["skip"]:
        if not controller.async_unskip(alarm_id):
            raise Refused(ERR_NOT_ALLOWED, f"{controller.alarm_name(alarm)} has no skipped ring")
        connection.send_result(msg["id"], {"skipped": None, "off": False, "undo": False})
        return
    answer = controller.async_skip_next(alarm_id)
    if answer is None:
        raise Refused(ERR_NOT_ALLOWED, f"{controller.alarm_name(alarm)} has no ring planned")
    connection.send_result(msg["id"], answer)


@websocket_api.websocket_command(
    {vol.Required("type"): "wakeup/alarm/delete", vol.Required("person"): str, vol.Required("alarm"): str}
)
@websocket_api.async_response
@_refusals
async def ws_alarm_delete(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Delete a clock alarm, kept for Undo (restore by its ID); the entry reloads."""
    hub, controller = await _person(hass, connection, msg)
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
    hub, controller = await _person(hass, connection, msg)
    try:
        alarm_id = hub.async_restore_alarm(controller.subentry_id, msg.get("alarm"))
    except ServiceValidationError as err:
        raise Refused(websocket_api.ERR_NOT_FOUND, "No such deleted alarm") from err
    connection.send_result(msg["id"], {"alarm": alarm_id})


# ----- people -------------------------------------------------------------------------------


def _check_person_changes(hub: WakeupHub, controller: PersonController, changes: dict[str, Any]) -> None:
    """Values the schema cannot know: places, sounds and the map items of this person."""
    if (place := changes.get("place")) is not None and not any(p["id"] == place for p in hub.triggers.places):
        raise _invalid(f"Unknown place {place}")
    known = {
        "ring_on": {device_ref(d) for d in controller.ring_devices},
        S_RING_SOUND: {device_ref(d) for d in controller.ring_devices},
        S_VOLUME: {device_ref(d) for d in controller.ring_devices},
        S_SOUND_ON: set(hub.sounds),
        "action_on": {a["id"] for a in controller.actions},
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
    hub, controller = await _person(hass, connection, msg)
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


def _linked_person(hass: HomeAssistant, user_id: str) -> str | None:
    """The Home Assistant person entity linked to this user, if any."""
    return next((s.entity_id for s in hass.states.async_all("person") if s.attributes.get("user_id") == user_id), None)


@websocket_api.websocket_command({vol.Required("type"): "wakeup/person/add", vol.Optional("entity"): cv.entity_domain("person")})
@websocket_api.async_response
@_refusals
async def ws_person_add(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Add a person as the config flow's Add person does; the entry reloads.

    An admin adds any person (``entity`` required); another user only the person linked to
    their own user (``entity`` may be left out), as the setup flow does (RULES.md 18)."""
    hub = await _loaded_hub(hass)
    person = msg.get("entity")
    if not connection.user.is_admin:
        linked = _linked_person(hass, connection.user.id)
        if person is not None and person != linked:
            raise Refused(websocket_api.ERR_UNAUTHORIZED, "You can add only the person linked to your user")
        if linked is None:
            raise Refused(
                websocket_api.ERR_NOT_FOUND,
                "No Home Assistant person is linked to your user: an admin has to create a Home Assistant person for you first",
            )
        person = linked
    if person is None:
        raise _invalid("Choose the person to add")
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
    hub, controller = await _person(hass, connection, msg)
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
    try:
        name = model.validate_device_name(config.get("name"))
        notify = model.validate_notify(config.get("notify")) if way == ways.WAY_PHONE else None
    except model.ModelError as err:
        raise _invalid(str(err)) from err
    if name:
        device[DEV_NAME] = name
    if notify:
        device[DEV_NOTIFY] = notify
    return device


@websocket_api.websocket_command(
    {
        vol.Required("type"): "wakeup/devices/set",
        vol.Required("person"): str,
        vol.Required("devices"): [DEVICE_CONFIG],
    }
)
@websocket_api.async_response
@_refusals
async def ws_devices_set(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """The person's whole ring device list (their own user or an admin); ids are kept or given."""
    hub, controller = await _person(hass, connection, msg)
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


# ----- ringing ------------------------------------------------------------------------------


@websocket_api.websocket_command({vol.Required("type"): "wakeup/ring/stop", vol.Required("person"): str})
@websocket_api.async_response
@_refusals
async def ws_ring_stop(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Stop the ring (every user who sees the person); done is false when nothing rang."""
    _, controller = await _person(hass, connection, msg, see=True)
    connection.send_result(msg["id"], {"done": controller.async_stop()})


@websocket_api.websocket_command({vol.Required("type"): "wakeup/ring/snooze", vol.Required("person"): str})
@websocket_api.async_response
@_refusals
async def ws_ring_snooze(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Snooze the ring; done is false when nothing rang or no snoozes are left (#33); refused
    (``not_allowed``) when this alarm's snooze is off, and the ring goes on. Every user who sees the person."""
    _, controller = await _person(hass, connection, msg, see=True)
    if controller.ring is not None and not controller.ring.snooze_on:
        raise Refused(ERR_NOT_ALLOWED, "Snooze is off for this alarm")
    connection.send_result(msg["id"], {"done": controller.async_snooze()})


@websocket_api.websocket_command(
    {vol.Required("type"): "wakeup/ring/test", vol.Required("person"): str, vol.Optional("device"): str}
)
@websocket_api.async_response
@_refusals
async def ws_ring_test(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """A test ring of one device, or of every enabled device as the Test button."""
    _, controller = await _person(hass, connection, msg)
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
@websocket_api.async_response
@_refusals
async def ws_targets(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Choices for the device and light pickers (any user: the setup flow's "where it rings")."""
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
    """The hub options (as Configure) and ``see_everyone``; a change reloads the entry."""
    hub = await _loaded_hub(hass)
    changes = msg["changes"]
    options = dict(hub.entry.options)
    if "see_everyone" in changes:
        users = list(dict.fromkeys(changes["see_everyone"]))
        for user_id in users:
            if await hass.auth.async_get_user(user_id) is None:
                raise _invalid(f"Unknown user {user_id}")
        options[CONF_SEE_EVERYONE] = users
    if "typed" in changes or "typed_seconds" in changes:
        # Lengths of sounds only on the devices (v0.6.1): kept for names still typed, set ones merged.
        typed = {s.strip() for s in changes.get("typed", options.get(CONF_SOUNDS)) or [] if s and s.strip()}
        lengths = {**(options.get(CONF_SOUND_SECONDS) or {}), **changes.get("typed_seconds", {})}
        options[CONF_SOUND_SECONDS] = {k: int(v) for k, v in lengths.items() if k in typed and v}
    form = {
        CONF_SOUNDS: changes.get("typed", options.get(CONF_SOUNDS)),
        CONF_PANEL: changes.get("panel", hub.panel),
        CONF_TTS_ENGINE: changes.get("tts_engine", options.get(CONF_TTS_ENGINE)),
        CONF_HOME_ZONE: changes.get("home_zone", hub.home_zone),
    }
    hass.config_entries.async_update_entry(hub.entry, options={**options, **_clean_hub(form)})
    connection.send_result(msg["id"], {})


# ----- condition sets, places, triggers, actions (v0.4) ------------------------------------------


def _with_ids(items: list[Any]) -> list[Any]:
    """New items from the view come without an id: give each one."""
    return [{**item, "id": item.get("id") or model.new_id()} if isinstance(item, dict) else item for item in items]


@websocket_api.websocket_command(
    {
        vol.Required("type"): "wakeup/condition_sets/set",
        vol.Required("person"): str,
        vol.Required("sets"): list,
        vol.Required("default_conditions"): list,
    }
)
@websocket_api.async_response
@_refusals
async def ws_condition_sets_set(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """The person's whole condition library and its default conditions (v0.5: set ids, used by
    alarms saying null); the entry reloads.

    A set left out that an alarm or an action entry referenced becomes an inline copy there, so
    nothing rings differently (RULES.md 8); the answer names them (``copied``). A set left out
    leaves the default conditions."""
    hub, controller = await _person(hass, connection, msg)
    subentry, data = _subentry(hub, controller)
    try:
        new, copied = model.replace_condition_sets(data, _with_ids(msg["sets"]), msg["default_conditions"])
    except model.ModelError as err:
        raise _model_error(err) from err
    for item in new[CONF_CONDITION_SETS]:
        if (problem := await condition_sets.async_validate(hass, item)) is not None:
            raise _invalid(f"The condition set {item['name']}: {problem}")
    hass.config_entries.async_update_subentry(hub.entry, subentry, data=new)
    connection.send_result(msg["id"], {"copied": copied})


@websocket_api.websocket_command(
    {vol.Required("type"): "wakeup/asleep/set", vol.Required("person"): str, vol.Required("asleep"): dict}
)
@websocket_api.async_response
@_refusals
async def ws_asleep_set(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """The person's asleep entries (v0.5): Everywhere and per place; entity states only, each
    place known, each item accepted by Home Assistant. The entry reloads."""
    hub, controller = await _person(hass, connection, msg)
    try:
        asleep = model.validate_asleep(msg["asleep"], hub.triggers.places)
    except model.ModelError as err:
        raise _model_error(err) from err
    for place in [None, *asleep["places"]]:
        where = "Asleep" if place is None else f"Asleep in {hub.triggers.place_name(place) or place}"
        if (problem := await condition_sets.async_validate(hass, model.asleep_for(asleep, place))) is not None:
            raise _invalid(f"{where}: {problem}")
    subentry, data = _subentry(hub, controller)
    data[CONF_ASLEEP] = asleep
    hass.config_entries.async_update_subentry(hub.entry, subentry, data=data)
    connection.send_result(msg["id"], {})


def _entry(alarm: dict[str, Any], action_id: str) -> dict[str, Any]:
    entry = next((e for e in alarm.get("actions") or [] if e.get("action") == action_id), None)
    if entry is None:
        raise Refused(websocket_api.ERR_NOT_FOUND, f"The alarm has no action {action_id}")
    return entry


@websocket_api.websocket_command(
    {
        vol.Required("type"): "wakeup/conditions/check",
        vol.Required("person"): str,
        vol.Optional("set"): str,
        vol.Optional("conditions"): dict,
        vol.Optional("alarm"): str,
        vol.Optional("action"): str,
    }
)
@websocket_api.async_response
@_refusals
async def ws_conditions_check(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """A set now, item by item (the form's "Right now" line), with the unknown rule and, for an
    alarm, the items its occurrence keeps (frozen).

    The set: ``conditions`` (unsaved), else the library set ``set``, else what ``alarm`` (or its
    entry for ``action``) uses now: an alarm's whole ring check (v0.5: the asleep entry of the
    person's place when it asks for asleep, then its extra conditions); an entry without
    conditions has no items."""
    _, controller = await _person(hass, connection, msg, see=True)
    if "set" in msg and "conditions" in msg:
        raise _invalid("Send set or conditions, not both")
    if "action" in msg and "alarm" not in msg:
        raise _invalid("An action's conditions need its alarm")
    alarm = _alarm(controller, msg["alarm"]) if "alarm" in msg else None
    frozen = controller.frozen_items(alarm[ALARM_ID]) if alarm is not None else None
    if "conditions" in msg:
        checked = await _check_conditions(hass, msg["conditions"], "the conditions")
    elif "set" in msg:
        found = next((s for s in controller.condition_sets if s.get("id") == msg["set"]), None)
        if found is None:
            raise Refused(websocket_api.ERR_NOT_FOUND, f"Unknown condition set {msg['set']}")
        checked = {"condition": found.get("condition", "and"), "conditions": found.get("conditions") or []}
    elif alarm is not None and "action" not in msg:
        checked = None
    elif alarm is not None:
        checked = model.resolve_conditions(_entry(alarm, msg["action"]), controller.library) or model.empty_set()
    else:
        raise _invalid("Send set, conditions or alarm")
    compiled: condition_sets.CompiledSet | condition_sets.Check = (
        controller.alarm_set(alarm[ALARM_ID]) if checked is None and alarm is not None
        else await condition_sets.async_compile(hass, checked)
    )
    result = compiled.evaluate(hass, frozen)
    unknown_rule = bool(controller.setting(S_RING_UNKNOWN))
    items = [
        {"text": text, "result": value, "frozen": bool(frozen and item.entities and item.key in frozen)}
        for item, text, value in zip(compiled.items, compiled.describe(hass), result.items, strict=True)
    ]
    connection.send_result(
        msg["id"],
        {"result": unknown_rule if result.unknown else bool(result.value), "assumed": result.unknown, "items": items},
    )


def _save_hub_options(hass: HomeAssistant, hub: WakeupHub, **changes: Any) -> None:
    hass.config_entries.async_update_entry(hub.entry, options={**hub.entry.options, **changes})


@websocket_api.websocket_command({vol.Required("type"): "wakeup/places/set", vol.Required("places"): list})
@websocket_api.async_response
@_refusals
async def ws_places_set(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """The home's whole place list (admins): rename keeps the id; a place with triggers or used by
    an action cannot go (the answer lists them); a person whose place goes has none, and its
    asleep entries go (v0.5). The entry reloads."""
    _require_admin(connection, "change or delete places")
    hub = await _loaded_hub(hass)
    try:
        places = model.validate_places(_with_ids(msg["places"]))
    except model.ModelError as err:
        raise _model_error(err) from err
    kept = {p["id"] for p in places}
    used = [hub.triggers.name(t) for t in hub.triggers.triggers if t.get("place") and t["place"] not in kept]
    if used:
        raise Refused(ERR_NOT_ALLOWED, "A place left out still has triggers: " + ", ".join(used))
    acting = [
        f"{action.get('name') or action.get('id')} ({c.name})"
        for c in hub.controllers.values()
        for action in c.actions
        if any(place not in kept for place in action.get("places") or [])
    ]
    if acting:
        raise Refused(ERR_NOT_ALLOWED, "A place left out is still used by the actions: " + ", ".join(acting))
    for c in hub.controllers.values():
        if c.setting(S_PLACE) is not None and c.setting(S_PLACE) not in kept:
            c.settings[S_PLACE] = None  # the store first: the subentry and options writes reload (L8)
    hub.store.async_save()
    for c in list(hub.controllers.values()):
        entries = c.asleep_config.get("places") or {}
        if any(place not in kept for place in entries):
            subentry, data = _subentry(hub, c)
            data[CONF_ASLEEP] = {**data.get(CONF_ASLEEP, {}), "places": {k: v for k, v in entries.items() if k in kept}}
            hass.config_entries.async_update_subentry(hub.entry, subentry, data=data)
    _save_hub_options(hass, hub, **{CONF_PLACES: places})
    connection.send_result(msg["id"], {})


@websocket_api.websocket_command({vol.Required("type"): "wakeup/places/add", vol.Required("name"): str})
@websocket_api.async_response
@_refusals
async def ws_places_add(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """One new place (any user: the setup flow); refused when the name exists. The entry reloads."""
    hub = await _loaded_hub(hass)
    name = _name(msg["name"])
    if any(model.label_key(p["name"]) == model.label_key(name) for p in hub.triggers.places):
        raise Refused(ERR_NOT_ALLOWED, f"There is a place {name} already")
    place = {"id": model.new_id(), "name": name}
    try:
        places = model.validate_places([*hub.triggers.places, place])
    except model.ModelError as err:
        raise _model_error(err) from err
    _save_hub_options(hass, hub, **{CONF_PLACES: places})
    connection.send_result(msg["id"], {"place": place["id"]})


async def _checked_trigger(hass: HomeAssistant, hub: WakeupHub, item: Any) -> dict[str, Any]:
    """One trigger: its shape and a known place id, then Home Assistant's check of an event trigger."""
    try:
        trigger = model.validate_trigger(item, hub.triggers.places)
    except model.ModelError as err:
        label = item.get("label") if isinstance(item, dict) else None
        raise _invalid(f"The trigger {label or '(no name)'}: {err}") from err
    if trigger["kind"] == model.KIND_EVENT:
        try:
            await async_validate_trigger(hass, trigger)
        except (vol.Invalid, HomeAssistantError) as err:
            raise _invalid(f"The trigger {hub.triggers.name(trigger)}: {err}") from err
    return trigger


@websocket_api.websocket_command({vol.Required("type"): "wakeup/triggers/add", vol.Required("trigger"): dict})
@websocket_api.async_response
@_refusals
async def ws_triggers_add(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """One new trigger (any user: the setup flow); refused when its label is in its place
    already. Changing or deleting triggers stays with admins. The entry reloads."""
    hub = await _loaded_hub(hass)
    trigger = await _checked_trigger(hass, hub, {**msg["trigger"], "id": model.new_id()})
    key = model.label_key(trigger["label"])
    if any(t.get("place") == trigger["place"] and model.label_key(t["label"]) == key for t in hub.triggers.triggers):
        raise Refused(ERR_NOT_ALLOWED, f"There is a trigger {hub.triggers.name(trigger)} already")
    try:
        triggers = model.validate_triggers([*hub.triggers.triggers, trigger], hub.triggers.places)
    except model.ModelError as err:
        raise _model_error(err) from err
    _save_hub_options(hass, hub, **{CONF_TRIGGERS: triggers})
    connection.send_result(msg["id"], {"trigger": trigger["id"]})


@websocket_api.websocket_command({vol.Required("type"): "wakeup/triggers/set", vol.Required("triggers"): list})
@websocket_api.require_admin
@websocket_api.async_response
@_refusals
async def ws_triggers_set(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """The home's whole trigger list (place ids only); refused while an alarm still uses a
    trigger left out, or rings before one that became an event trigger. The entry reloads."""
    hub = await _loaded_hub(hass)
    checked = [await _checked_trigger(hass, hub, item) for item in _with_ids(msg["triggers"])]
    try:
        triggers = model.validate_triggers(checked, hub.triggers.places)
    except model.ModelError as err:
        raise _model_error(err) from err
    by_id = {t["id"]: t for t in triggers}
    gone, before = [], []
    for c in hub.controllers.values():
        for alarm in c.alarms:
            when = c.alarm_when(alarm)
            if when.get("kind") != model.WHEN_TRIGGER:
                continue
            trigger = by_id.get(when.get("trigger"))
            if trigger is None and hub.triggers.get(when.get("trigger")) is not None:
                gone.append(f"{c.alarm_name(alarm)} ({c.name})")
            elif trigger is not None and trigger["kind"] == model.KIND_EVENT and when["offset"] < 0:
                before.append(f"{c.alarm_name(alarm)} ({c.name})")
    if gone:
        raise Refused(ERR_NOT_ALLOWED, "A trigger left out is still used by: " + ", ".join(gone))
    if before:
        raise Refused(ERR_NOT_ALLOWED, "An event trigger cannot ring before it fires; these alarms do: " + ", ".join(before))
    _save_hub_options(hass, hub, **{CONF_TRIGGERS: triggers})
    connection.send_result(msg["id"], {})


@websocket_api.websocket_command({vol.Required("type"): "wakeup/trigger/preview", vol.Required("trigger"): dict})
@websocket_api.async_response
@_refusals
async def ws_trigger_preview(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """One unsaved trigger: its value and next time now, or why it has none (any user)."""
    hub = await _loaded_hub(hass)
    trigger = msg["trigger"]
    connection.send_result(msg["id"], await hub.triggers.async_preview({**trigger, "id": trigger.get("id") or model.new_id()}))


@websocket_api.websocket_command(
    {vol.Required("type"): "wakeup/actions/set", vol.Required("person"): str, vol.Required("actions"): list}
)
@websocket_api.async_response
@_refusals
async def ws_actions_set(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """The person's whole action library, only what each action does (its time is in each
    alarm's entry); an action left out leaves the alarms that chose it. The entry reloads."""
    hub, controller = await _person(hass, connection, msg)
    try:
        actions = model.validate_actions(_with_ids(msg["actions"]), hub.triggers.places)
    except model.ModelError as err:
        raise _model_error(err) from err
    # "Any action": HA checks each new or changed call (a stored one whose action has gone stays,
    # so the rest of the library can still be saved; its run reports the failure).
    stored = {a.get("id"): a.get("call") for a in controller.actions if a.get("kind") == model.ACTION_SERVICE}
    for action in actions:
        if action["kind"] == model.ACTION_SERVICE and stored.get(action["id"]) != action["call"]:
            # Wake-up runs calls under its own Context, without a user, so Home Assistant's
            # admin-only actions (homeassistant.stop, backups) would pass: only admins write calls.
            if not connection.user.is_admin:
                raise Refused(websocket_api.ERR_UNAUTHORIZED, "Only an admin can add or change an Any action")
            try:
                await action_runs.async_validate_call(hass, action["call"])
            except action_runs.CallError as err:
                raise _invalid(f"action {action['name']}: {err}") from err
    kept = {a["id"] for a in actions}
    # The switches of removed actions go (the store first: the subentry write can reload at once, L8).
    action_on = controller.settings.get(S_ACTION_ON)
    if isinstance(action_on, dict):
        for action_id in [a for a in action_on if a not in kept]:
            action_on.pop(action_id)
    hub.store.async_save()
    subentry, data = _subentry(hub, controller)
    data[CONF_ACTIONS] = actions
    data[CONF_ALARMS] = [
        {**a, "actions": [chosen for chosen in a.get("actions") or [] if chosen.get("action") in kept]}
        for a in data.get(CONF_ALARMS) or []
    ]
    hass.config_entries.async_update_subentry(hub.entry, subentry, data=data)
    connection.send_result(msg["id"], {})


@websocket_api.websocket_command(
    {vol.Required("type"): "wakeup/action/test", vol.Required("person"): str, vol.Required("action"): str}
)
@websocket_api.async_response
@_refusals
async def ws_action_test(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """Run one action now without its gate (the Test button); answers done or failed."""
    _, controller = await _person(hass, connection, msg)
    if controller.action_runner.action(msg["action"]) is None:
        raise Refused(websocket_api.ERR_NOT_FOUND, f"Unknown action {msg['action']}")
    connection.send_result(msg["id"], {"result": await controller.action_runner.async_test(msg["action"])})


# ----- the setup flow and real states (v0.4) ------------------------------------------------------


@websocket_api.websocket_command(
    {vol.Required("type"): "wakeup/setup/set", vol.Required("state"): vol.Any(None, "done", "skipped")}
)
@websocket_api.async_response
@_refusals
async def ws_setup_set(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """The signed-in user finished or skipped the setup flow (null: Run the setup again); stored, no reload."""
    hub = await _loaded_hub(hass)
    hub.store.set_setup(connection.user.id, msg["state"])
    hub.async_view_changed()
    connection.send_result(msg["id"], {})


@websocket_api.websocket_command({vol.Required("type"): "wakeup/entity/states", vol.Required("entity_id"): cv.entity_id})
@websocket_api.async_response
@_refusals
async def ws_entity_states(hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]) -> None:
    """The values a state condition offers for one entity (any user)."""
    if hass.states.get(msg["entity_id"]) is None:
        raise Refused(websocket_api.ERR_NOT_FOUND, f"Unknown entity {msg['entity_id']}")
    states, recorded = await entity_states.async_states(hass, msg["entity_id"])
    connection.send_result(msg["id"], {"states": states, "recorded": recorded})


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
            "typed_seconds": hub.sound_seconds,
            "sounds": hub.sounds,
            "types": dict(sound_files.CONTENT_TYPES),
            "ffmpeg_ok": await sound_files.async_ffmpeg_ok(hass),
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


@websocket_api.websocket_command({vol.Required("type"): "wakeup/sounds/iphone_copy", vol.Required("name"): str})
@websocket_api.require_admin
@websocket_api.async_response
async def ws_sounds_iphone_copy(
    hass: HomeAssistant, connection: websocket_api.ActiveConnection, msg: dict[str, Any]
) -> None:
    """Make "<stem> iPhone.wav" beside a sound with Home Assistant's ffmpeg (Q6); answers its name."""
    hub = await _async_hub(hass)
    if hub is None:
        _no_hub(connection, msg)
        return
    try:
        new = await hub.async_iphone_copy(msg["name"])
    except sound_files.SoundError as err:
        connection.send_error(msg["id"], err.code, str(err))
        return
    connection.send_result(msg["id"], {"name": new})
