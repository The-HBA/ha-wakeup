"""Config flow for Wake-up: the home's hub entry and one subentry per person."""

from __future__ import annotations

import copy
from typing import Any
import uuid

from homeassistant.config_entries import (
    ConfigEntry,
    ConfigEntryState,
    ConfigFlow,
    ConfigFlowResult,
    ConfigSubentryFlow,
    OptionsFlow,
    SubentryFlowResult,
)
from homeassistant.core import callback
from homeassistant.helpers import selector
import voluptuous as vol

from . import model
from .const import (
    A_ENABLED,
    A_REPEAT,
    A_SOUND,
    A_TIME,
    ALARM_DAYS,
    ALARM_ID,
    ALARM_NAME,
    CONF_ACTIONS,
    CONF_ALARMS,
    CONF_CONDITIONS,
    CONF_HOME_ZONE,
    CONF_PANEL,
    CONF_PERSON,
    CONF_RING_DEVICES,
    CONF_RINGING_FLAG,
    CONF_SNOOZE_TIMER,
    CONF_SOUNDS,
    CONF_TRIGGERS,
    CONF_TTS_ENGINE,
    DEFAULT_HOME_ZONE,
    DEV_ALARM_MAX,
    DEV_ALEXA_TYPE,
    DEV_DEVICE_ID,
    DEV_ENTITY,
    DEV_ID,
    DEV_MESSAGE,
    DEV_OPEN_VIEW,
    DEV_REPEAT,
    DEV_SCRIPT,
    DEV_SOUNDS,
    DEV_TONE,
    DEV_TTS_ENGINE,
    DEV_VIEW_PATH,
    DEV_VOLUME,
    DEV_WAY,
    DOMAIN,
    NAME,
    REPEAT_OPTIONS,
    S_VOLUME,
    SOUND_RANDOM,
    SUBENTRY_PERSON,
    WEEKDAYS,
)
from .targets import default_way_for, device_label, target_domain
from .ways import ALEXA_ANNOUNCE, ALEXA_SOUND, ALEXA_TTS, OPEN_SOUND, OPEN_SOUND_VIEW, ways_for

CHOICE = "choice"
DELETE = "delete"
SECTION_FADE = "sunrise"


def _hub_schema(options: dict[str, Any]) -> vol.Schema:
    return vol.Schema(
        {
            vol.Optional(CONF_SOUNDS, default=list(options.get(CONF_SOUNDS) or [])): selector.TextSelector(
                selector.TextSelectorConfig(multiple=True)
            ),
            vol.Required(
                CONF_HOME_ZONE, default=options.get(CONF_HOME_ZONE, DEFAULT_HOME_ZONE)
            ): selector.EntitySelector(selector.EntitySelectorConfig(domain="zone")),
            vol.Optional(
                CONF_TTS_ENGINE, description={"suggested_value": options.get(CONF_TTS_ENGINE)}
            ): selector.EntitySelector(selector.EntitySelectorConfig(domain="tts")),
            vol.Required(CONF_PANEL, default=options.get(CONF_PANEL, True)): selector.BooleanSelector(),
        }
    )


def _clean_hub(user_input: dict[str, Any]) -> dict[str, Any]:
    sounds = [s.strip() for s in user_input.get(CONF_SOUNDS) or [] if s and s.strip()]
    return {
        CONF_SOUNDS: list(dict.fromkeys(sounds)),
        CONF_HOME_ZONE: user_input[CONF_HOME_ZONE],
        CONF_TTS_ENGINE: user_input.get(CONF_TTS_ENGINE) or None,
        CONF_PANEL: bool(user_input.get(CONF_PANEL, True)),
    }


class WakeupConfigFlow(ConfigFlow, domain=DOMAIN):
    """The home's Wake-up entry."""

    VERSION = 3
    MINOR_VERSION = 1

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Choose the sounds, the home zone, the TTS engine and the panel (triggers are made in the view)."""
        if user_input is not None:
            return self.async_create_entry(title=NAME, data={}, options={**_clean_hub(user_input), CONF_TRIGGERS: []})
        return self.async_show_form(step_id="user", data_schema=_hub_schema({}))

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry) -> OptionsFlow:
        """The Configure button."""
        return WakeupOptionsFlow()

    @classmethod
    @callback
    def async_get_supported_subentry_types(
        cls, config_entry: ConfigEntry
    ) -> dict[str, type[ConfigSubentryFlow]]:
        """People are subentries."""
        return {SUBENTRY_PERSON: PersonSubentryFlow}


class WakeupOptionsFlow(OptionsFlow):
    """Change the home's settings (the entry reloads)."""

    async def async_step_init(self, user_input: dict[str, Any] | None = None) -> ConfigFlowResult:
        """Same fields as the first setup."""
        if user_input is not None:
            # The triggers (and anything else the view keeps in the options) stay.
            return self.async_create_entry(data={**self.config_entry.options, **_clean_hub(user_input)})
        return self.async_show_form(
            step_id="init", data_schema=_hub_schema(dict(self.config_entry.options))
        )


def _person_schema(data: dict[str, Any], *, with_person: bool) -> vol.Schema:
    fields: dict[Any, Any] = {}
    if with_person:
        fields[vol.Required(CONF_PERSON)] = selector.EntitySelector(
            selector.EntitySelectorConfig(domain="person")
        )
    devices = [d[DEV_ENTITY] for d in data.get(CONF_RING_DEVICES) or [] if d.get(DEV_ENTITY)]
    fields.update(
        {
            vol.Optional(CONF_RING_DEVICES, default=devices): selector.EntitySelector(
                selector.EntitySelectorConfig(
                    multiple=True,
                    filter=[
                        selector.EntityFilterSelectorConfig(domain="person"),
                        selector.EntityFilterSelectorConfig(domain="notify", integration="mobile_app"),
                        selector.EntityFilterSelectorConfig(domain="media_player"),
                        selector.EntityFilterSelectorConfig(domain="siren"),
                        selector.EntityFilterSelectorConfig(domain="script"),
                    ],
                )
            ),
            vol.Optional(
                CONF_RINGING_FLAG,
                description={"suggested_value": data.get(CONF_RINGING_FLAG)},
            ): selector.EntitySelector(selector.EntitySelectorConfig(domain="input_boolean")),
            vol.Optional(
                CONF_SNOOZE_TIMER,
                description={"suggested_value": data.get(CONF_SNOOZE_TIMER)},
            ): selector.EntitySelector(selector.EntitySelectorConfig(domain="timer")),
        }
    )
    return vol.Schema(fields)


def _merge_devices(hass: Any, old: list[dict[str, Any]], chosen: list[str]) -> list[dict[str, Any]]:
    """Keep each device's settings when the list changes; phones picked by device (the view) stay."""
    by_entity = {d[DEV_ENTITY]: d for d in old if d.get(DEV_ENTITY)}
    merged = []
    for entity in dict.fromkeys(chosen):
        if not entity:
            continue
        device = dict(by_entity.get(entity) or {DEV_ID: uuid.uuid4().hex[:8], DEV_ENTITY: entity})
        device.setdefault(DEV_ID, uuid.uuid4().hex[:8])
        if not device.get(DEV_WAY):
            device[DEV_WAY] = default_way_for(hass, device)
        merged.append(device)
    merged.extend(dict(d) for d in old if not d.get(DEV_ENTITY) and d.get(DEV_DEVICE_ID))
    return merged


def _way_fields(device: dict[str, Any]) -> dict[Any, Any]:
    """The way of alarming and its options, only those that apply to the device's target."""
    domain = target_domain(device)
    way = device.get(DEV_WAY)

    def suggested(key: str) -> dict[str, Any]:
        value = device.get(key)
        return {"suggested_value": value} if value not in (None, "") else {}

    fields: dict[Any, Any] = {}
    choices = ways_for(domain)
    if len(choices) > 1:
        fields[vol.Required(DEV_WAY, default=way if way in choices else choices[0])] = selector.SelectSelector(
            selector.SelectSelectorConfig(options=choices, translation_key="way")
        )
    if domain != "script":
        # A default, not a suggestion: a page saved without touching it keeps the script way working.
        script_key = (
            vol.Optional(DEV_SCRIPT, default=device[DEV_SCRIPT]) if device.get(DEV_SCRIPT) else vol.Optional(DEV_SCRIPT)
        )
        fields[script_key] = selector.EntitySelector(
            selector.EntitySelectorConfig(domain="script")
        )
    if domain in ("person", "notify", "device"):
        fields[vol.Required(DEV_OPEN_VIEW, default=device.get(DEV_OPEN_VIEW) or OPEN_SOUND_VIEW)] = (
            selector.SelectSelector(
                selector.SelectSelectorConfig(options=[OPEN_SOUND_VIEW, OPEN_SOUND], translation_key="open_view")
            )
        )
        fields[vol.Optional(DEV_VIEW_PATH, description=suggested(DEV_VIEW_PATH))] = selector.TextSelector()
        fields[vol.Required(DEV_ALARM_MAX, default=device.get(DEV_ALARM_MAX, True) is not False)] = (
            selector.BooleanSelector()
        )
    if domain == "media_player":
        fields[vol.Optional(DEV_TTS_ENGINE, description=suggested(DEV_TTS_ENGINE))] = selector.EntitySelector(
            selector.EntitySelectorConfig(domain="tts")
        )
        fields[vol.Optional(DEV_MESSAGE, description=suggested(DEV_MESSAGE))] = selector.TextSelector()
        fields[vol.Required(DEV_ALEXA_TYPE, default=device.get(DEV_ALEXA_TYPE) or ALEXA_ANNOUNCE)] = (
            selector.SelectSelector(
                selector.SelectSelectorConfig(options=[ALEXA_ANNOUNCE, ALEXA_TTS, ALEXA_SOUND], translation_key="alexa_type")
            )
        )
    if domain == "siren":
        fields[vol.Optional(DEV_TONE, description=suggested(DEV_TONE))] = selector.TextSelector()
    return fields


# The way options that apply to each target domain ("device": a phone picked by device).
WAY_KEYS: dict[str, tuple[str, ...]] = {
    "person": (DEV_SCRIPT, DEV_OPEN_VIEW, DEV_VIEW_PATH, DEV_ALARM_MAX),
    "notify": (DEV_SCRIPT, DEV_OPEN_VIEW, DEV_VIEW_PATH, DEV_ALARM_MAX),
    "device": (DEV_SCRIPT, DEV_OPEN_VIEW, DEV_VIEW_PATH, DEV_ALARM_MAX),
    "media_player": (DEV_SCRIPT, DEV_TTS_ENGINE, DEV_MESSAGE, DEV_ALEXA_TYPE),
    "siren": (DEV_SCRIPT, DEV_TONE),
}


def _apply_way_fields(device: dict[str, Any], user_input: dict[str, Any]) -> None:
    """Store the way fields the page showed; empty optional fields are removed."""
    domain = target_domain(device)
    choices = ways_for(domain)
    device[DEV_WAY] = user_input.get(DEV_WAY) if user_input.get(DEV_WAY) in choices else choices[0]
    if domain == "script":
        device[DEV_SCRIPT] = device[DEV_ENTITY]
    for key in WAY_KEYS.get(domain, ()):
        value = user_input.get(key)
        if isinstance(value, str):
            value = value.strip()
        if value in (None, ""):
            device.pop(key, None)
        else:
            device[key] = value


def new_person(hass: Any, person: str, user_input: dict[str, Any]) -> tuple[str, dict[str, Any]]:
    """The title and data of a new person subentry (the flow's Add person, and the view's)."""
    state = hass.states.get(person)
    title = state.name if state and state.name else person.split(".", 1)[-1]
    data = _clean_person_data(hass, user_input, {})
    data[CONF_PERSON] = person
    data[CONF_CONDITIONS] = {"condition": "and", "conditions": []}
    data[CONF_ACTIONS] = []
    data[CONF_ALARMS] = []
    return title, data


def _clean_person_data(hass: Any, user_input: dict[str, Any], old: dict[str, Any]) -> dict[str, Any]:
    data = dict(old)
    data[CONF_RING_DEVICES] = _merge_devices(
        hass, old.get(CONF_RING_DEVICES) or [], list(user_input.get(CONF_RING_DEVICES) or [])
    )
    data[CONF_RINGING_FLAG] = user_input.get(CONF_RINGING_FLAG) or None
    data[CONF_SNOOZE_TIMER] = user_input.get(CONF_SNOOZE_TIMER) or None
    return data


def _free_alarm_name(alarms: list[dict[str, Any]]) -> str:
    """The first "Alarm N" not in use (the hub's New alarm button uses the same rule)."""
    names = {a.get(ALARM_NAME) for a in alarms}
    number = len(alarms) + 1
    while f"Alarm {number}" in names:
        number += 1
    return f"Alarm {number}"


class PersonSubentryFlow(ConfigSubentryFlow):
    """Add or change a person."""

    def __init__(self) -> None:
        """Flow state."""
        self._data: dict[str, Any] = {}
        self._device_index = 0
        self._edit_id: str | None = None
        self._volume_changed: set[str] = set()

    def _sounds(self) -> list[str]:
        """The hub's sound list: the folder's files and the typed names (#27)."""
        hub = self._hub()
        return list(hub.sounds) if hub is not None else list(self._get_entry().options.get(CONF_SOUNDS) or [])

    def _hub(self) -> Any:
        """The loaded hub, or None (values set from the dashboard live in its store)."""
        entry = self._get_entry()
        return getattr(entry, "runtime_data", None) if entry.state is ConfigEntryState.LOADED else None

    # ----- add ----------------------------------------------------------------

    async def async_step_user(self, user_input: dict[str, Any] | None = None) -> SubentryFlowResult:
        """Choose the person and the ring devices (asleep conditions are set in the view)."""
        errors: dict[str, str] = {}
        if user_input is not None:
            person = user_input[CONF_PERSON]
            entry = self._get_entry()
            if any(s.unique_id == person for s in entry.subentries.values()):
                return self.async_abort(reason="already_configured")
            title, data = new_person(self.hass, person, user_input)
            return self.async_create_entry(title=title, data=data, unique_id=person)
        return self.async_show_form(
            step_id="user", data_schema=_person_schema({}, with_person=True), errors=errors
        )

    def _clean_person(self, user_input: dict[str, Any], old: dict[str, Any]) -> dict[str, Any]:
        return _clean_person_data(self.hass, user_input, old)

    # ----- reconfigure ------------------------------------------------------------

    async def async_step_reconfigure(self, user_input: dict[str, Any] | None = None) -> SubentryFlowResult:
        """What to change."""
        # A deep copy: editing the subentry's own lists in place would hide the change from
        # Home Assistant, so the entry would not reload.
        self._data = copy.deepcopy(dict(self._get_reconfigure_subentry().data))
        options = ["person", "devices", "add_alarm"]
        if self._data.get(CONF_ALARMS):
            options.append("pick_alarm")
        return self.async_show_menu(step_id="reconfigure", menu_options=options)

    @callback
    def _save(self) -> SubentryFlowResult:
        if self._volume_changed and (hub := self._hub()):
            volumes = hub.store.person(self._get_reconfigure_subentry().subentry_id)[S_VOLUME]
            for entity in self._volume_changed:
                volumes.pop(entity, None)
            hub.store.async_save()
        return self.async_update_and_abort(
            self._get_entry(), self._get_reconfigure_subentry(), data=self._data
        )

    async def async_step_person(self, user_input: dict[str, Any] | None = None) -> SubentryFlowResult:
        """Ring devices and the optional helpers."""
        if user_input is not None:
            self._data = self._clean_person(user_input, self._data)
            return self._save()
        return self.async_show_form(
            step_id="person", data_schema=_person_schema(self._data, with_person=False)
        )

    async def async_step_devices(self, user_input: dict[str, Any] | None = None) -> SubentryFlowResult:
        """Each ring device's own sounds, volume and repeat, one device per page."""
        devices = self._data.get(CONF_RING_DEVICES) or _merge_devices(self.hass, [], [self._data[CONF_PERSON]])
        self._data[CONF_RING_DEVICES] = devices
        errors: dict[str, str] = {}
        if user_input is not None and (
            user_input.get(DEV_WAY) == "script"
            and target_domain(devices[self._device_index]) != "script"
            and not user_input.get(DEV_SCRIPT)
        ):
            errors[DEV_SCRIPT] = "script_needed"
        elif user_input is not None:
            device = devices[self._device_index]
            device[DEV_SOUNDS] = [s for s in user_input.get(DEV_SOUNDS) or [] if s]
            volume = user_input.get(DEV_VOLUME)
            volume = float(volume) if volume not in (None, "") else None
            if volume != device.get(DEV_VOLUME):
                # The newest change wins: the dashboard's volume is dropped when this saves.
                self._volume_changed.add(device.get(DEV_ENTITY) or device.get(DEV_DEVICE_ID))
            device[DEV_VOLUME] = volume
            repeat = user_input.get(DEV_REPEAT)
            device[DEV_REPEAT] = int(repeat) if repeat else None
            _apply_way_fields(device, user_input)
            self._device_index += 1
            if self._device_index >= len(devices):
                return self._save()
        device = devices[self._device_index]
        name = device_label(self.hass, device)
        schema = vol.Schema(
            {
                vol.Optional(DEV_SOUNDS, default=list(device.get(DEV_SOUNDS) or [])): selector.SelectSelector(
                    selector.SelectSelectorConfig(options=self._sounds(), multiple=True, custom_value=True)
                ),
                vol.Optional(
                    DEV_VOLUME, description={"suggested_value": device.get(DEV_VOLUME)}
                ): selector.NumberSelector(
                    selector.NumberSelectorConfig(min=0, max=1, step=0.05, mode=selector.NumberSelectorMode.SLIDER)
                ),
                vol.Optional(
                    DEV_REPEAT, description={"suggested_value": device.get(DEV_REPEAT)}
                ): selector.NumberSelector(
                    selector.NumberSelectorConfig(min=10, max=900, step=5, unit_of_measurement="s", mode=selector.NumberSelectorMode.BOX)
                ),
                **_way_fields(device),
            }
        )
        return self.async_show_form(
            step_id="devices",
            data_schema=schema,
            errors=errors,
            description_placeholders={
                "device": name,
                "number": str(self._device_index + 1),
                "total": str(len(devices)),
            },
        )

    async def async_step_add_alarm(self, user_input: dict[str, Any] | None = None) -> SubentryFlowResult:
        """A new clock alarm with its time, repeat, sound and on/off."""
        alarms = list(self._data.get(CONF_ALARMS) or [])
        hub = self._hub()
        if hub is None:
            # Time, repeat, sound and on/off live in the loaded hub's store.
            return self.async_abort(reason="not_loaded")
        if user_input is not None:
            alarm_id = uuid.uuid4().hex[:8]
            days = sorted({WEEKDAYS.index(d) for d in user_input.get(ALARM_DAYS) or [] if d in WEEKDAYS})
            name = (user_input.get(ALARM_NAME) or "").strip() or _free_alarm_name(alarms)
            values = hub.store.alarm(self._get_reconfigure_subentry().subentry_id, alarm_id)
            values[A_TIME] = user_input.get(A_TIME) or values.get(A_TIME) or "07:00:00"
            alarm = model.new_alarm(name, {"kind": model.WHEN_CLOCK, "time": str(values[A_TIME])[:5]}, alarm_id=alarm_id)
            alarm[ALARM_DAYS] = days
            alarms.append(alarm)
            values[A_REPEAT] = user_input.get(A_REPEAT) or values[A_REPEAT]
            values[A_SOUND] = user_input.get(A_SOUND) or SOUND_RANDOM
            values[A_ENABLED] = bool(user_input.get(A_ENABLED, True))
            hub.store.async_save()
            self._data[CONF_ALARMS] = alarms
            return self._save()
        schema = vol.Schema(
            {
                vol.Required(ALARM_NAME, default=_free_alarm_name(alarms)): selector.TextSelector(),
                vol.Required(A_TIME, default="07:00:00"): selector.TimeSelector(),
                vol.Required(A_REPEAT, default="every_day"): selector.SelectSelector(
                    selector.SelectSelectorConfig(options=REPEAT_OPTIONS, translation_key="repeat")
                ),
                vol.Optional(ALARM_DAYS, default=[]): selector.SelectSelector(
                    selector.SelectSelectorConfig(options=WEEKDAYS, multiple=True, translation_key="weekday")
                ),
                vol.Required(A_SOUND, default=SOUND_RANDOM): selector.SelectSelector(
                    selector.SelectSelectorConfig(options=[SOUND_RANDOM, *self._sounds()], translation_key="sound")
                ),
                vol.Required(A_ENABLED, default=True): selector.BooleanSelector(),
            }
        )
        return self.async_show_form(step_id="add_alarm", data_schema=schema)

    async def async_step_pick_alarm(self, user_input: dict[str, Any] | None = None) -> SubentryFlowResult:
        """Which alarm to change."""
        alarms = self._data.get(CONF_ALARMS) or []
        if user_input is not None:
            self._edit_id = user_input[CHOICE]
            return await self.async_step_edit_alarm()
        return self.async_show_form(
            step_id="pick_alarm",
            data_schema=vol.Schema(
                {
                    vol.Required(CHOICE): selector.SelectSelector(
                        selector.SelectSelectorConfig(
                            options=[
                                selector.SelectOptionDict(value=a[ALARM_ID], label=a.get(ALARM_NAME) or a[ALARM_ID])
                                for a in alarms
                            ]
                        )
                    )
                }
            ),
        )

    async def async_step_edit_alarm(self, user_input: dict[str, Any] | None = None) -> SubentryFlowResult:
        """Rename an alarm, set its custom days, or delete it."""
        alarms = list(self._data.get(CONF_ALARMS) or [])
        alarm = next((a for a in alarms if a[ALARM_ID] == self._edit_id), None)
        if alarm is None:
            return self.async_abort(reason="unknown_item")
        if user_input is not None:
            if user_input.get(DELETE):
                hub = self._hub()
                if hub is None:
                    # Restore needs the alarm's values from the loaded hub's store.
                    return self.async_abort(reason="not_loaded")
                alarms = [a for a in alarms if a[ALARM_ID] != self._edit_id]
                hub.trash_alarm(self._get_reconfigure_subentry().subentry_id, alarm)
            else:
                days = sorted({WEEKDAYS.index(d) for d in user_input.get(ALARM_DAYS) or [] if d in WEEKDAYS})
                name = (user_input.get(ALARM_NAME) or "").strip() or alarm.get(ALARM_NAME) or "Alarm"
                alarms = [
                    {**a, ALARM_NAME: name, ALARM_DAYS: days} if a[ALARM_ID] == self._edit_id else a
                    for a in alarms
                ]
            self._data[CONF_ALARMS] = alarms
            return self._save()
        schema = vol.Schema(
            {
                vol.Required(ALARM_NAME, default=alarm.get(ALARM_NAME, "")): selector.TextSelector(),
                vol.Optional(
                    ALARM_DAYS, default=[WEEKDAYS[d] for d in alarm.get(ALARM_DAYS) or [] if 0 <= d <= 6]
                ): selector.SelectSelector(
                    selector.SelectSelectorConfig(options=WEEKDAYS, multiple=True, translation_key="weekday")
                ),
                vol.Optional(DELETE, default=False): selector.BooleanSelector(),
            }
        )
        return self.async_show_form(
            step_id="edit_alarm",
            data_schema=schema,
            description_placeholders={"alarm": alarm.get(ALARM_NAME) or ""},
        )
