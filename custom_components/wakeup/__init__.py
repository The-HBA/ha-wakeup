"""The Wake-up integration: per-person wake-up alarms that ring the home's devices."""

from __future__ import annotations

import logging
from typing import Any
import uuid

from homeassistant.core import HomeAssistant, ServiceCall, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers import config_validation as cv, entity_registry as er
from homeassistant.helpers.typing import ConfigType
from homeassistant.loader import async_get_integration
from homeassistant.util import slugify
import voluptuous as vol

from . import frontend, sounds, ways, websocket
from .const import (
    ATTR_PERSON,
    CONF_PANEL,
    CONF_PERSON,
    CONF_RING_DEVICES,
    CONF_RING_SCRIPT,
    CONF_WAKE_GROUPS,
    CONF_WAKE_SCRIPT,
    DEV_DEVICE_ID,
    DEV_ENTITY,
    DEV_ID,
    DEV_SCRIPT,
    DEV_WAY,
    DOMAIN,
    GRP_FADE,
    GRP_SCRIPT,
    GRP_WAY,
    GRP_WAY_LIGHTS,
    GRP_WAY_SCRIPT,
    PLATFORMS,
    SERVICE_SNOOZE,
    SERVICE_STOP,
    SUBENTRY_PERSON,
)
from .controller import PersonController
from .hub import WakeupConfigEntry, WakeupHub, async_follow_renames
from .snapshot import DATA_VERSION
from .store import SettingsStore

_LOGGER = logging.getLogger(__name__)

CONFIG_SCHEMA = cv.config_entry_only_config_schema(DOMAIN)

SERVICE_SCHEMA = vol.Schema({vol.Required(ATTR_PERSON): cv.entity_id})


async def async_setup(hass: HomeAssistant, config: ConfigType) -> bool:
    """Register the services, the websocket commands, the sound download view and the view's files."""
    integration = await async_get_integration(hass, DOMAIN)
    hass.data[DATA_VERSION] = str(integration.version or "0")
    websocket.async_register(hass)
    hass.http.register_view(sounds.SoundView())
    await frontend.async_setup_static(hass, hass.data[DATA_VERSION])
    async_follow_renames(hass)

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


def _migrate_device(device: dict[str, Any], ring_script: str | None, platform_of: Any) -> dict[str, Any]:
    """A v0.1 ring device in the version 2 shape: the old ringing script, else the target's default way."""
    new = dict(device)
    new.setdefault(DEV_ID, uuid.uuid4().hex[:8])
    if ring_script:
        new[DEV_WAY] = ways.WAY_SCRIPT
        new[DEV_SCRIPT] = ring_script
    else:
        entity = new.get(DEV_ENTITY) or ""
        domain = entity.split(".", 1)[0] if entity else "device"
        new[DEV_WAY] = ways.default_way(domain, platform_of(entity) if entity else None)
        if new[DEV_WAY] == ways.WAY_SCRIPT:
            new[DEV_SCRIPT] = entity
    return new


async def async_migrate_entry(hass: HomeAssistant, entry: WakeupConfigEntry) -> bool:
    """Version 1 to 2 (#32): devices and wake groups keep the old hub scripts, so nothing changes."""
    if entry.version > 2:
        return False  # a newer Wake-up wrote this entry
    if entry.version == 1:
        options = dict(entry.options)
        # v0.1 used these defaults when the option was missing; empty means none was chosen.
        ring_script = options.pop(CONF_RING_SCRIPT, "script.wake_up") or None
        wake_script = options.pop(CONF_WAKE_SCRIPT, "script.wake_lights") or None
        options.setdefault(CONF_PANEL, True)
        registry = er.async_get(hass)

        def platform_of(entity_id: str) -> str | None:
            reg = registry.async_get(entity_id)
            return reg.platform if reg else None

        for subentry in list(entry.subentries.values()):
            if subentry.subentry_type != SUBENTRY_PERSON:
                continue
            data = dict(subentry.data)
            devices = [dict(d) for d in data.get(CONF_RING_DEVICES) or [] if d.get(DEV_ENTITY) or d.get(DEV_DEVICE_ID)]
            if not devices:
                # v0.1 rang the person when no device was chosen; keep that through the script.
                devices = [{DEV_ID: slugify(data[CONF_PERSON]) or "person", DEV_ENTITY: data[CONF_PERSON]}]
            data[CONF_RING_DEVICES] = [_migrate_device(d, ring_script, platform_of) for d in devices]
            groups = []
            for group in data.get(CONF_WAKE_GROUPS) or []:
                group = {**group, GRP_FADE: False}
                if wake_script:
                    group[GRP_WAY] = GRP_WAY_SCRIPT
                    group[GRP_SCRIPT] = wake_script
                else:
                    group[GRP_WAY] = GRP_WAY_LIGHTS
                groups.append(group)
            data[CONF_WAKE_GROUPS] = groups
            hass.config_entries.async_update_subentry(entry, subentry, data=data)
        hass.config_entries.async_update_entry(entry, options=options, version=2, minor_version=1)
        _LOGGER.info("Wake-up settings moved to version 2: devices and wake groups keep their scripts")
    return True


async def async_setup_entry(hass: HomeAssistant, entry: WakeupConfigEntry) -> bool:
    """Set up Wake-up from a config entry."""
    hub = WakeupHub(hass, entry)
    await hub.async_setup()
    entry.runtime_data = hub
    await hass.config_entries.async_forward_entry_setups(entry, PLATFORMS)
    _remove_stale_entities(hass, entry, hub)
    hub.async_start()
    if hub.panel:
        await frontend.async_add_panel(hass, hass.data.get(DATA_VERSION, "0"))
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
        frontend.async_remove_panel(hass)
        await entry.runtime_data.async_unload()
    return unloaded


async def async_remove_entry(hass: HomeAssistant, entry: WakeupConfigEntry) -> None:
    """Delete the stored dashboard values."""
    await SettingsStore(hass, entry.entry_id).async_remove()
