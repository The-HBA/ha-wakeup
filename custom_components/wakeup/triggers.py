"""Triggers of the home (ARCHITECTURE.md "Triggers and how each gives the next time", #44).

``TriggerManager`` lives on the hub. Entity-time triggers are read when an alarm is planned;
the manager listens to the entities of the triggers that enabled alarms use and tells those
controllers to plan again. Event triggers (state, numeric_state, a timer or a timer list
finishing) are attached with Home Assistant's own ``async_validate_trigger_config`` and
``async_initialize_triggers``, once per trigger, only while an enabled alarm uses them; each
firing goes to the controllers, a timer's with its name (``detail``, "Kitchen timer finished").
"""

from __future__ import annotations

from collections.abc import Callable
from datetime import datetime
import logging
from typing import TYPE_CHECKING, Any

from homeassistant.const import MAJOR_VERSION, MINOR_VERSION
from homeassistant.core import CALLBACK_TYPE, Event, EventStateChangedData, HomeAssistant, callback
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import config_validation as cv
from homeassistant.helpers.event import async_track_state_change_event
from homeassistant.helpers.trigger import async_initialize_triggers, async_validate_trigger_config
from homeassistant.util import dt as dt_util

from . import engine, model
from .const import DOMAIN

if TYPE_CHECKING:
    from .hub import WakeupHub

_LOGGER = logging.getLogger(__name__)


TIMER_LIST_TOO_OLD = "Timer lists need Home Assistant 2026.12 or newer"


def ha_config(trigger: dict[str, Any]) -> list[dict[str, Any]]:
    """An event trigger's config as Home Assistant's trigger schema reads it."""
    return cv.TRIGGER_SCHEMA([dict(trigger["trigger"])])


def timer_lists_supported() -> bool:
    """True on Home Assistant 2026.12 or newer, where the timer_list domain exists."""
    return (MAJOR_VERSION, MINOR_VERSION) >= (2026, 12)


async def async_validate(hass: HomeAssistant, trigger: dict[str, Any]) -> list[dict[str, Any]]:
    """Home Assistant's check of an event trigger (saving, the preview, attaching); a timer list
    trigger on an older Home Assistant is refused with a message that says why."""
    if (trigger.get("trigger") or {}).get("platform") == model.PLATFORM_TIMER_LIST and not timer_lists_supported():
        raise HomeAssistantError(TIMER_LIST_TOO_OLD)
    return await async_validate_trigger_config(hass, ha_config(trigger))


def timer_detail(hass: HomeAssistant, trigger: dict[str, Any] | None, variables: Any) -> str | None:
    """What a timer trigger's ring says (#72): "Pasta: Kitchen speaker finished" for a timer list
    item named Pasta, "Kitchen timer finished" for a timer helper or an unnamed item; None for
    other triggers. The entity's name is its friendly name, else its entity ID."""
    if not model.is_timer_trigger(trigger):
        return None
    data = variables.get("trigger") if isinstance(variables, dict) else None
    data = data if isinstance(data, dict) else {}
    entity_id = data.get("entity_id")
    if not isinstance(entity_id, str):
        entities = ((trigger or {}).get("trigger") or {}).get("target", {}).get("entity_id") or []
        entity_id = entities[0] if len(entities) == 1 else None
    state = hass.states.get(entity_id) if entity_id else None
    entity_name = state.name if state is not None else entity_id
    timer = data.get("timer")
    item = timer.get("name") if isinstance(timer, dict) else None
    item = item.strip() if isinstance(item, str) else ""
    if item and entity_name:
        return f"{item}: {entity_name} finished"
    if item or entity_name:
        return f"{item or entity_name} finished"
    return None


def timer_value(hass: HomeAssistant, trigger: dict[str, Any]) -> tuple[str | None, str | None]:
    """A timer trigger's TriggerView ``(value, error)``: "running, finishes 14:32", "paused" or
    "idle" for a timer helper, "2 running" for a timer list; several entities joined by ", "."""
    values: list[str] = []
    errors: list[str] = []
    for entity_id in (trigger.get("trigger") or {}).get("target", {}).get("entity_id") or []:
        state = hass.states.get(entity_id)
        prefix = "" if len(trigger["trigger"]["target"]["entity_id"]) == 1 else f"{state.name if state else entity_id}: "
        if state is None:
            errors.append(f"{prefix}entity not found")
        elif state.state in ("unavailable", "unknown"):
            errors.append(f"{prefix}{state.state}")
        elif entity_id.startswith("timer_list."):
            values.append(f"{prefix}{state.state} running")
        elif state.state == "active":
            finishes = dt_util.parse_datetime(str(state.attributes.get("finishes_at") or ""))
            shown = dt_util.as_local(finishes).strftime("%H:%M") if finishes else None
            values.append(f"{prefix}running, finishes {shown}" if shown else f"{prefix}running")
        else:
            values.append(f"{prefix}{state.state}")
    return (", ".join(values) or None, ", ".join(errors) or None)


class TriggerManager:
    """The hub's triggers, their listeners and their attachments."""

    def __init__(
        self, hass: HomeAssistant, hub: WakeupHub, raw: list[Any] | None, places: list[Any] | None = None
    ) -> None:
        """Check the places and each trigger's shape; a trigger that cannot be read is left out with its error."""
        self.hass = hass
        self.hub = hub
        try:
            self.places: list[dict[str, Any]] = model.validate_places(list(places or []))
        except model.ModelError as err:
            # Only a broken store: keep the places that read, so the names still show.
            _LOGGER.warning("Wake-up: the places cannot be read: %s", err)
            self.places = [
                p
                for p in places or []
                if isinstance(p, dict) and isinstance(p.get("id"), str) and isinstance(p.get("name"), str)
            ]
        self.triggers: list[dict[str, Any]] = []
        self.errors: dict[str, str] = {}
        known = {p["id"] for p in self.places}
        for item in raw or []:
            try:
                checked = model.validate_trigger(item)
            except model.ModelError as err:
                trigger_id = item.get("id") if isinstance(item, dict) else None
                self.errors[str(trigger_id)] = str(err)
                _LOGGER.warning("Wake-up: a trigger cannot be read and is left out: %s", err)
                continue
            if checked["place"] is not None and checked["place"] not in known:
                # Kept (an alarm on it must not be lost, RULES.md 8); it shows without a place name.
                _LOGGER.warning("Wake-up: the trigger %s names a place that does not exist", checked["id"])
            self.triggers.append(checked)
        self._entities: frozenset[str] = frozenset()
        self._state_unsub: CALLBACK_TYPE | None = None
        self._events: dict[str, CALLBACK_TYPE] = {}
        self._attaching: set[str] = set()
        self._wanted: set[str] = set()
        self._stopped = False

    # ----- reading -----

    def get(self, trigger_id: str | None) -> dict[str, Any] | None:
        """One trigger by ID."""
        return next((t for t in self.triggers if t["id"] == trigger_id), None)

    def resolve(self, trigger_id: str | None, place: str | None) -> tuple[dict[str, Any] | None, str | None]:
        """The place rule (RULES.md 16): ``(the trigger an alarm uses while the person is in
        ``place``, None)``, or ``(None, the held reason)``; ``(None, None)`` when it is gone."""
        return model.resolve_trigger(self.triggers, trigger_id, place, self.places)

    def name(self, trigger: dict[str, Any]) -> str:
        """A trigger's shown name: "label - place name" when it has a place."""
        return model.trigger_name(trigger, self.places)

    def place_name(self, place_id: str | None) -> str | None:
        """A place's name by its id (None: no such place)."""
        return model.place_name(self.places, place_id)

    def value(self, trigger: dict[str, Any], now: datetime | None = None) -> datetime | None:
        """An entity-time trigger's time now (None: it has no time)."""
        now = now or dt_util.now()
        return engine.parse_entity_time(self.hass.states.get(trigger["entity"]), trigger.get("attribute"), now)

    async def async_preview(self, trigger: Any) -> dict[str, Any]:
        """One unsaved trigger for the view: {ok, value, next, error}."""
        try:
            # The place does not change a trigger's time: an unsaved trigger may name a place being made.
            checked = model.validate_trigger({**trigger, "place": None} if isinstance(trigger, dict) else trigger)
            if checked["kind"] == model.KIND_EVENT:
                await async_validate(self.hass, checked)
                return {"ok": True, "value": None, "next": None, "error": None}
        except Exception as err:
            return {"ok": False, "value": None, "next": None, "error": str(err)}
        now = dt_util.now()
        value = self.value(checked, now)
        if value is None:
            return {"ok": False, "value": None, "next": None, "error": f"{checked['entity']} has no time now"}
        fire = engine.next_entity_time_fire(now, value, 0, range(7))
        return {"ok": True, "value": value.isoformat(), "next": fire.fire.isoformat() if fire else None, "error": None}

    # ----- listening -----

    @callback
    def async_update(self) -> None:
        """Follow what the controllers' enabled alarms use now."""
        if self._stopped:
            return
        entities: set[str] = set()
        wanted: set[str] = set()
        for controller in self.hub.controllers.values():
            entities |= controller.trigger_entities()
            wanted |= controller.event_trigger_ids()
        if frozenset(entities) != self._entities:
            if self._state_unsub:
                self._state_unsub()
                self._state_unsub = None
            self._entities = frozenset(entities)
            if entities:
                self._state_unsub = async_track_state_change_event(self.hass, sorted(entities), self._entity_changed)
        self._wanted = wanted
        for trigger_id in list(self._events):
            if trigger_id not in wanted:
                self._events.pop(trigger_id)()
        for trigger_id in wanted - set(self._events) - self._attaching:
            self._attaching.add(trigger_id)
            self.hub.entry.async_create_task(self.hass, self._async_attach(trigger_id), f"wakeup trigger {trigger_id}")

    @callback
    def _entity_changed(self, event: Event[EventStateChangedData]) -> None:
        entity_id = event.data["entity_id"]
        for controller in list(self.hub.controllers.values()):
            if entity_id in controller.trigger_entities():
                controller.async_reschedule()

    async def _async_attach(self, trigger_id: str) -> None:
        try:
            trigger = self.get(trigger_id)
            if trigger is None or self._stopped:
                return
            config = await async_validate(self.hass, trigger)
            remove = await async_initialize_triggers(
                self.hass, config, self._make_action(trigger_id), DOMAIN, self.name(trigger), self._log
            )
        except Exception as err:
            self.errors[trigger_id] = str(err)
            _LOGGER.warning("Wake-up: the trigger %s cannot be attached: %s", trigger_id, err)
            return
        finally:
            self._attaching.discard(trigger_id)
        if remove is None:
            return
        if self._stopped or trigger_id not in self._wanted or trigger_id in self._events:
            remove()
            return
        self.errors.pop(trigger_id, None)
        self._events[trigger_id] = remove

    def _make_action(self, trigger_id: str) -> Callable[..., None]:
        @callback
        def _fired(variables: Any = None, _context: Any = None) -> None:
            if self._stopped:
                return
            try:  # the name only adds words: it must never cost the ring (RULES.md 8)
                detail = timer_detail(self.hass, self.get(trigger_id), variables)
            except Exception:
                _LOGGER.exception("Wake-up: the timer of %s could not be named", trigger_id)
                detail = None
            for controller in list(self.hub.controllers.values()):
                controller.async_event_fired(trigger_id, detail)

        return _fired

    @staticmethod
    def _log(level: int, message: str, **_kwargs: Any) -> None:
        _LOGGER.log(level, "Wake-up trigger: %s", message)

    @callback
    def async_stop(self) -> None:
        """Detach everything (unload)."""
        self._stopped = True
        if self._state_unsub:
            self._state_unsub()
            self._state_unsub = None
        for remove in self._events.values():
            remove()
        self._events.clear()
