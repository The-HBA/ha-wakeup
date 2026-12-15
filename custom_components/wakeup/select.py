"""Selects: place, ring duration, notify again, per-device sound, per-alarm repeat, sound and trigger."""

from __future__ import annotations

from typing import Any

from homeassistant.components.select import SelectEntity
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddConfigEntryEntitiesCallback

from . import model
from .const import (
    A_OFFSET,
    A_REPEAT,
    A_SOUND,
    A_TRIGGER,
    ALARM_ID,
    DURATION_OPTIONS,
    REPEAT_OPTIONS,
    S_NOTIFY_EVERY,
    S_PLACE,
    S_RING_DURATION,
    S_RING_SOUND,
    SOUND_RANDOM,
)
from .controller import PersonController, device_ref, item_slug
from .entity import WakeupEntity, friendly
from .hub import WakeupConfigEntry


async def async_setup_entry(
    hass: HomeAssistant,
    entry: WakeupConfigEntry,
    async_add_entities: AddConfigEntryEntitiesCallback,
) -> None:
    """Add the selects of every person and alarm."""
    for subentry_id, c in entry.runtime_data.controllers.items():
        # "city": the v0.2 city select's key, so its unique and entity IDs are kept.
        entities: list[SelectEntity] = [PlaceSelect(c, "city", translation_key="place"), DurationSelect(c, "ring_duration"), NotifyEverySelect(c, "notify_every")]
        entities.extend(DeviceSoundSelect(c, device_ref(d)) for d in c.ring_devices)
        for alarm in c.alarms:
            entities.append(AlarmRepeatSelect(c, alarm))
            entities.append(AlarmSoundSelect(c, alarm))
            if (alarm.get("when") or {}).get("kind") == model.WHEN_TRIGGER:
                entities.append(AlarmTriggerSelect(c, alarm))
        async_add_entities(entities, config_subentry_id=subentry_id)
    entry.runtime_data.platforms_done.add("select")


class PlaceSelect(WakeupEntity, SelectEntity):
    """The person's place: alarms on a trigger with a place follow it (the v0.2 city select's unique ID).

    Shows the place names and stores the place id, so renaming a place changes nothing else.
    """

    @property
    def options(self) -> list[str]:
        """The home's places by name."""
        return [p["name"] for p in self.controller.hub.triggers.places]

    @property
    def current_option(self) -> str | None:
        """The chosen place's name (None: none chosen, or a place that no longer exists)."""
        return self.controller.hub.triggers.place_name(self.controller.setting(S_PLACE))

    async def async_select_option(self, option: str) -> None:
        """Choose a place: every alarm on a trigger with a place plans again (or is held)."""
        place = next((p["id"] for p in self.controller.hub.triggers.places if p["name"] == option), None)
        if place is None:
            raise ValueError(f"Unknown place {option}")
        self.controller.async_set(S_PLACE, place)


class DurationSelect(WakeupEntity, SelectEntity):
    """How long an alarm rings without an answer."""

    _attr_options = DURATION_OPTIONS

    @property
    def current_option(self) -> str:
        """The duration."""
        value = str(self.controller.setting(S_RING_DURATION))
        return value if value in DURATION_OPTIONS else "30"

    async def async_select_option(self, option: str) -> None:
        """Change it."""
        self.controller.async_set(S_RING_DURATION, option)


class NotifyEverySelect(WakeupEntity, SelectEntity):
    """Notify again (v0.6.1): a phone's next notification when the sound ends, or every N seconds;
    the default of every alarm that sets none."""

    _attr_options = model.NOTIFY_OPTIONS

    @property
    def current_option(self) -> str:
        """The choice."""
        return str(model.person_notify_every(self.controller.setting(S_NOTIFY_EVERY)))

    async def async_select_option(self, option: str) -> None:
        """Change it."""
        self.controller.async_set(S_NOTIFY_EVERY, option)


class _SoundSelect(WakeupEntity, SelectEntity):
    """Random from the pool, or one sound of the home's list."""

    @property
    def options(self) -> list[str]:
        """Random and every sound."""
        return [SOUND_RANDOM, *self.controller.hub.sounds]

    def _stored(self) -> str:
        raise NotImplementedError

    @property
    def current_option(self) -> str:
        """The chosen sound (random when the stored one left the list)."""
        value = self._stored()
        return value if value in self.options else SOUND_RANDOM


class DeviceSoundSelect(_SoundSelect):
    """The sound of one ring device."""

    def __init__(self, controller: PersonController, entity_id: str) -> None:
        """Create the select."""
        self._device = entity_id
        super().__init__(
            controller,
            f"ring_{item_slug(entity_id)}_sound",
            translation_key="ring_device_sound",
            placeholders={"device": friendly(controller, entity_id)},
        )

    def _stored(self) -> str:
        return self.controller.map_value(S_RING_SOUND, self._device, SOUND_RANDOM)

    async def async_select_option(self, option: str) -> None:
        """Change it."""
        self.controller.async_set_map(S_RING_SOUND, self._device, option)


class AlarmSoundSelect(_SoundSelect):
    """The sound of one alarm (overrides the devices' sounds)."""

    def __init__(self, controller: PersonController, alarm: dict[str, Any]) -> None:
        """Create the select."""
        self._alarm_id = alarm[ALARM_ID]
        super().__init__(
            controller,
            f"alarm_{self._alarm_id}_sound",
            translation_key="alarm_sound",
            placeholders={"alarm": controller.alarm_name(alarm)},
        )

    def _stored(self) -> str:
        return self.controller.alarm_setting(self._alarm_id, A_SOUND)

    async def async_select_option(self, option: str) -> None:
        """Change it."""
        self.controller.async_set_alarm(self._alarm_id, A_SOUND, option)


class AlarmRepeatSelect(WakeupEntity, SelectEntity):
    """Which days an alarm rings."""

    def __init__(self, controller: PersonController, alarm: dict[str, Any]) -> None:
        """Create the select (a countdown's is fixed: once)."""
        self._alarm_id = alarm[ALARM_ID]
        self._countdown = (alarm.get("when") or {}).get("kind") == model.WHEN_COUNTDOWN
        self._attr_options = ["once"] if self._countdown else REPEAT_OPTIONS
        super().__init__(
            controller,
            f"alarm_{self._alarm_id}_repeat",
            translation_key="alarm_repeat",
            placeholders={"alarm": controller.alarm_name(alarm)},
        )

    @property
    def current_option(self) -> str:
        """The repeat."""
        if self._countdown:
            return "once"
        value = self.controller.alarm_setting(self._alarm_id, A_REPEAT)
        return value if value in REPEAT_OPTIONS else "every_day"

    async def async_select_option(self, option: str) -> None:
        """Change it (a countdown's stays once)."""
        if not self._countdown:
            self.controller.async_set_alarm(self._alarm_id, A_REPEAT, option)


def trigger_choices(triggers: list[dict[str, Any]], places: list[dict[str, Any]]) -> dict[str, str]:
    """{shown name: trigger id}; a name two triggers share gets the id beside it."""
    names = [model.trigger_name(t, places) for t in triggers]
    return {(name if names.count(name) == 1 else f"{name} ({t['id']})"): t["id"] for name, t in zip(names, triggers, strict=True)}


class AlarmTriggerSelect(WakeupEntity, SelectEntity):
    """The trigger an alarm rings from (alarms on a trigger only); the person's place applies on top."""

    def __init__(self, controller: PersonController, alarm: dict[str, Any]) -> None:
        """Create the select."""
        self._alarm_id = alarm[ALARM_ID]
        super().__init__(
            controller,
            f"alarm_{self._alarm_id}_trigger",
            translation_key="alarm_trigger",
            placeholders={"alarm": controller.alarm_name(alarm)},
        )

    def _choices(self) -> dict[str, str]:
        return trigger_choices(self.controller.hub.triggers.triggers, self.controller.hub.triggers.places)

    @property
    def options(self) -> list[str]:
        """The home's triggers by their shown names."""
        return list(self._choices())

    @property
    def current_option(self) -> str | None:
        """The chosen trigger (None when it is gone)."""
        alarm = self.controller.alarm(self._alarm_id)
        chosen = self.controller.alarm_when(alarm).get("trigger") if alarm else None
        return next((name for name, trigger_id in self._choices().items() if trigger_id == chosen), None)

    async def async_select_option(self, option: str) -> None:
        """Choose a trigger; an event trigger cannot ring before it fires, so a negative offset becomes 0."""
        trigger_id = self._choices()[option]
        trigger = self.controller.hub.triggers.get(trigger_id)
        c = self.controller
        alarm = c.alarm(self._alarm_id)
        if trigger is not None and trigger["kind"] == model.KIND_EVENT and alarm and c.alarm_when(alarm)["offset"] < 0:
            c.hub.store.alarm(c.subentry_id, self._alarm_id)[A_OFFSET] = 0
        c.async_set_alarm(self._alarm_id, A_TRIGGER, trigger_id)
