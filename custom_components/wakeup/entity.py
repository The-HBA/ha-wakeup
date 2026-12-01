"""Base entity for Wake-up."""

from __future__ import annotations

from homeassistant.helpers.device_registry import DeviceEntryType, DeviceInfo
from homeassistant.helpers.entity import Entity

from .const import DOMAIN, NAME
from .controller import PersonController
from .targets import device_label


class WakeupEntity(Entity):
    """An entity of one person's Wake-up device."""

    _attr_has_entity_name = True
    _attr_should_poll = False

    def __init__(
        self,
        controller: PersonController,
        key: str,
        *,
        translation_key: str | None = None,
        placeholders: dict[str, str] | None = None,
        name: str | None = None,
    ) -> None:
        """Create the entity; ``key`` is unique within the person."""
        self.controller = controller
        self._key = key
        self._attr_unique_id = f"{controller.subentry_id}-{key}"
        controller.hub.created_unique_ids.add(self._attr_unique_id)
        if name is not None:
            self._attr_name = name
        else:
            self._attr_translation_key = translation_key or key
        if placeholders:
            self._attr_translation_placeholders = placeholders
        self._attr_device_info = DeviceInfo(
            identifiers={(DOMAIN, controller.subentry_id)},
            name=f"{controller.subentry.title} wake-up",
            manufacturer=NAME,
            model="Person",
            entry_type=DeviceEntryType.SERVICE,
        )

    async def async_added_to_hass(self) -> None:
        """Follow the controller."""
        self.controller.entity_ids[self._key] = self.entity_id
        self.async_on_remove(self.controller.async_add_listener(self.async_write_ha_state))


def friendly(controller: PersonController, entity_id: str) -> str:
    """A readable name for another entity (or a phone's device ID), used in entity names."""
    if "." not in entity_id:
        return device_label(controller.hass, {"device_id": entity_id})
    state = controller.hass.states.get(entity_id)
    if state is not None and state.name:
        return state.name
    return entity_id.split(".", 1)[-1].replace("_", " ")
