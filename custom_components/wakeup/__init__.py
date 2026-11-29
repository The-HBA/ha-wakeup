"""The Wake-up integration: per-person wake-up alarms that call the home's scripts."""

from __future__ import annotations

import logging

from homeassistant.core import HomeAssistant, ServiceCall, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv, entity_registry as er
from homeassistant.helpers.typing import ConfigType
import voluptuous as vol

from .const import ATTR_PERSON, DOMAIN, PLATFORMS, SERVICE_SNOOZE, SERVICE_STOP
from .controller import PersonController
from .hub import WakeupConfigEntry, WakeupHub
from .store import SettingsStore

_LOGGER = logging.getLogger(__name__)

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

SERVICE_SCHEMA = vol.Schema({vol.Required(ATTR_PERSON): cv.entity_id})


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register the services."""

    def _controllers(call: ServiceCall) -> list[PersonController]:
        person = call.data[ATTR_PERSON]
        found = [
            controller
            for entry in hass.config_entries.async_loaded_entries(DOMAIN)
            for controller in entry.runtime_data.controllers.values()
            if controller.person == person
        ]
        if not found:
            raise ServiceValidationError(
                translation_domain=DOMAIN,
                translation_key="unknown_person",
                translation_placeholders={"person": person},
            )
        return found

    async def _stop(call: ServiceCall) -> None:
        for controller in _controllers(call):
            controller.async_stop()

    async def _snooze(call: ServiceCall) -> None:
        for controller in _controllers(call):
            controller.async_snooze()

    hass.services.async_register(DOMAIN, SERVICE_STOP, _stop, schema=SERVICE_SCHEMA)
    hass.services.async_register(DOMAIN, SERVICE_SNOOZE, _snooze, schema=SERVICE_SCHEMA)
    return True


async def async_setup_entry(hass: HomeAssistant, entry: WakeupConfigEntry) -> bool:
    """Set up Wake-up from a config entry."""
    hub = WakeupHub(hass, entry)
    await hub.async_setup()
    entry.runtime_data = hub
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    _remove_stale_entities(hass, entry, hub)
    hub.async_start()
    entry.async_on_unload(entry.add_update_listener(_async_update_listener))
    return True


@callback
def _remove_stale_entities(hass: HomeAssistant, entry: WakeupConfigEntry, hub: WakeupHub) -> None:
    """Remove entities of deleted alarms, sounds, devices, sensors or groups."""
    missing = {str(platform) for platform in PLATFORMS} - hub.platforms_done
    if missing:
        _LOGGER.warning("Not removing old entities: these platforms did not set up: %s", ", ".join(sorted(missing)))
        return
    registry = er.async_get(hass)
    for reg_entry in er.async_entries_for_config_entry(registry, entry.entry_id):
        if reg_entry.unique_id not in hub.created_unique_ids:
            registry.async_remove(reg_entry.entity_id)


async def _async_update_listener(hass: HomeAssistant, entry: WakeupConfigEntry) -> None:
    """Options or a person changed: reload."""
    hass.config_entries.async_schedule_reload(entry.entry_id)


async def async_unload_entry(hass: HomeAssistant, entry: WakeupConfigEntry) -> bool:
    """Unload a config entry."""
    unloaded = await hass.config_entries.async_unload_platforms(entry, PLATFORMS)
    if unloaded:
        await entry.runtime_data.async_unload()
    return unloaded


async def async_remove_entry(hass: HomeAssistant, entry: WakeupConfigEntry) -> None:
    """Delete the stored dashboard values."""
    await SettingsStore(hass, entry.entry_id).async_remove()
