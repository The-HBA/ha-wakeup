"""Ramps: the light fade (#26) and the cover ramp of an action (ARCHITECTURE.md "Actions").

Pure maths first (progress, values per step, clamping, the manual-change tests), then the
shared 30-second stepper ``_Stepper`` (``async_call_later``, Wake-up's own Context, the
manual-change exit, stop) with ``FadeRun`` (each ``light.turn_on`` with a transition that
reaches the clock's value at the next step) and ``CoverRamp`` (``cover.set_cover_position``
from each cover's start to the target, by the clock).
"""

from __future__ import annotations

import asyncio
from collections.abc import Callable, Mapping
from dataclasses import dataclass
from datetime import datetime, timedelta
import logging
from typing import Any

from homeassistant.config_entries import ConfigEntry
from homeassistant.const import STATE_OFF, STATE_ON, STATE_UNAVAILABLE, STATE_UNKNOWN
from homeassistant.core import (
    CALLBACK_TYPE,
    Context,
    Event,
    EventStateChangedData,
    HassJob,
    HomeAssistant,
    State,
    callback,
)
from homeassistant.helpers.event import async_call_later, async_track_state_change_event
from homeassistant.util import dt as dt_util

from .const import (
    FADE_DEFAULTS,
    GRP_FADE_END_KELVIN,
    GRP_FADE_END_PCT,
    GRP_FADE_MINUTES,
    GRP_FADE_START_KELVIN,
    GRP_FADE_START_PCT,
)

_LOGGER = logging.getLogger(__name__)

STEP_SECONDS = 30
CALL_TIMEOUT = 10  # seconds per light and step
# A light's own report (no Wake-up context: the 5-second context window has passed) still
# belongs to the fade while it lies between the light's value before the step and the value
# sent, widened by these margins (lights round brightness and convert kelvin through mireds).
BRIGHTNESS_MARGIN = 13  # of 255, about 5 %
KELVIN_MARGIN = 250
KELVIN_MIN = 1000
KELVIN_MAX = 20000


# ----- pure maths ---------------------------------------------------------------------------


@dataclass(frozen=True)
class FadeSpec:
    """Start and end of a fade: brightness in percent, colour temperature in kelvin."""

    start_pct: float
    end_pct: float
    start_kelvin: int
    end_kelvin: int

    @classmethod
    def from_group(cls, group: Mapping[str, Any]) -> FadeSpec:
        """The group's fade values; an empty field takes the default of #26."""

        def value(key: str) -> float:
            raw = group.get(key)
            try:
                return float(raw) if raw not in (None, "") else float(FADE_DEFAULTS[key])
            except (TypeError, ValueError):
                return float(FADE_DEFAULTS[key])

        return cls.from_values(value(GRP_FADE_START_PCT), value(GRP_FADE_END_PCT), value(GRP_FADE_START_KELVIN), value(GRP_FADE_END_KELVIN))

    @classmethod
    def from_fade(cls, fade: Mapping[str, Any]) -> FadeSpec:
        """A light action's ``fade`` {start_pct, end_pct, start_kelvin, end_kelvin}; empty: the defaults."""
        return cls.from_group({f"fade_{key}": value for key, value in fade.items() if key != "minutes"})

    @classmethod
    def from_values(cls, start_pct: float, end_pct: float, start_kelvin: float, end_kelvin: float) -> FadeSpec:
        """Clamped to 1..100 % and 1000..20000 K."""
        return cls(
            start_pct=min(max(start_pct, 1.0), 100.0),
            end_pct=min(max(end_pct, 1.0), 100.0),
            start_kelvin=int(min(max(start_kelvin, KELVIN_MIN), KELVIN_MAX)),
            end_kelvin=int(min(max(end_kelvin, KELVIN_MIN), KELVIN_MAX)),
        )


def fade_minutes(group: Mapping[str, Any], lights_lead: float) -> float:
    """The fade time: the group's own, else the person's lights lead; never below 0."""
    raw = group.get(GRP_FADE_MINUTES)
    try:
        minutes = float(raw) if raw not in (None, "") else float(lights_lead or 0)
    except (TypeError, ValueError):
        minutes = float(lights_lead or 0)
    return max(minutes, 0.0)


def progress(start: datetime, end: datetime, at: datetime) -> float:
    """How far the fade is at ``at``: 0 at the start, 1 at the end (and for a zero fade time)."""
    total = (end - start).total_seconds()
    if total <= 0:
        return 1.0
    return min(max((at - start).total_seconds() / total, 0.0), 1.0)


def lerp(start: float, end: float, p: float) -> float:
    """The value at progress p between start and end."""
    return start + (end - start) * p


def clamp_kelvin(kelvin: float, low: Any, high: Any) -> int:
    """Kelvin within the light's range (a missing bound does not clamp)."""
    value = float(kelvin)
    if isinstance(low, (int, float)) and value < low:
        value = float(low)
    if isinstance(high, (int, float)) and value > high:
        value = float(high)
    return round(value)


@dataclass(frozen=True)
class LightCaps:
    """What a light can do, read from its state attributes."""

    brightness: bool
    kelvin: bool
    min_kelvin: int | None = None
    max_kelvin: int | None = None


def light_caps(attributes: Mapping[str, Any]) -> LightCaps:
    """A light dims unless it is on/off only; it takes kelvin only with the color_temp mode."""
    modes = {str(m) for m in attributes.get("supported_color_modes") or []}
    if not modes:
        return LightCaps(brightness=True, kelvin=False)
    return LightCaps(
        brightness=bool(modes - {"onoff", "unknown"}),
        kelvin="color_temp" in modes,
        min_kelvin=attributes.get("min_color_temp_kelvin"),
        max_kelvin=attributes.get("max_color_temp_kelvin"),
    )


def step_data(spec: FadeSpec, p: float, caps: LightCaps) -> dict[str, Any]:
    """The light.turn_on values at progress p for one light (without entity and transition)."""
    data: dict[str, Any] = {}
    if caps.brightness:
        data["brightness_pct"] = min(max(round(lerp(spec.start_pct, spec.end_pct, p)), 1), 100)
    if caps.kelvin:
        kelvin = lerp(spec.start_kelvin, spec.end_kelvin, p)
        data["color_temp_kelvin"] = clamp_kelvin(kelvin, caps.min_kelvin, caps.max_kelvin)
    return data


@dataclass(frozen=True)
class Step:
    """One step: the progress to reach, the transition to reach it, and whether it is the last."""

    p: float
    transition: float
    last: bool


def next_step(start: datetime, end: datetime, now: datetime) -> Step:
    """Aim at the clock's value at the next step, so the lights reach the end values on time."""
    if now >= end:
        return Step(1.0, 0.0, True)
    target = min(now + timedelta(seconds=STEP_SECONDS), end)
    return Step(progress(start, end, target), (target - now).total_seconds(), target >= end)


def pct_to_255(pct: float) -> int:
    """Brightness percent to Home Assistant's 0-255 attribute."""
    return round(float(pct) * 255 / 100)


@dataclass(frozen=True)
class Band:
    """What a light may report while a step is in flight: from its value before to the sent value."""

    brightness: tuple[int, int] | None
    kelvin: tuple[int, int] | None


def band_for(state: State | None, data: Mapping[str, Any]) -> Band:
    """The band of one step, from the light's state before the call and the values sent.

    A value whose before is unknown is not judged: a light turned on from off may start at
    its last colour or its own minimum brightness, and a light in a colour mode has no kelvin.
    Off, a user's change and an automation's change still count during such a step.
    """
    if state is None or state.state != STATE_ON:
        return Band(None, None)
    attributes = state.attributes
    brightness = None
    before = attributes.get("brightness")
    if "brightness_pct" in data and isinstance(before, (int, float)):
        sent = pct_to_255(data["brightness_pct"])
        brightness = (round(min(before, sent)), round(max(before, sent)))
    kelvin = None
    before_k = attributes.get("color_temp_kelvin")
    if "color_temp_kelvin" in data and isinstance(before_k, (int, float)):
        sent_k = int(data["color_temp_kelvin"])
        kelvin = (round(min(before_k, sent_k)), round(max(before_k, sent_k)))
    return Band(brightness, kelvin)


def looks_manual(state: str, attributes: Mapping[str, Any], band: Band | None) -> bool:
    """A report without Wake-up's context: True when it does not fit the step in flight.

    Off always counts as a change by hand; unavailable and unknown never do (the light comes
    back into the fade). Colour reports without a kelvin value are not judged.
    """
    if state == STATE_OFF:
        return True
    if state != STATE_ON or band is None:
        return False
    brightness = attributes.get("brightness")
    if band.brightness and isinstance(brightness, (int, float)):
        low, high = band.brightness
        if not low - BRIGHTNESS_MARGIN <= brightness <= high + BRIGHTNESS_MARGIN:
            return True
    kelvin = attributes.get("color_temp_kelvin")
    if band.kelvin and isinstance(kelvin, (int, float)):
        low, high = band.kelvin
        if not low - KELVIN_MARGIN <= kelvin <= high + KELVIN_MARGIN:
            return True
    return False


# ----- covers -----------------------------------------------------------------------------------

COVER_MARGIN = 5  # percent: a cover reporting outside its step's band was moved by hand


def cover_position(start: float, end: float, p: float) -> int:
    """A cover's position at progress p, 0..100."""
    return min(max(round(lerp(start, end, p)), 0), 100)


def cover_band(before: Any, sent: int) -> tuple[int, int] | None:
    """What a cover may report while a step is in flight (None: its position before is unknown)."""
    if not isinstance(before, (int, float)):
        return None
    return (round(min(before, sent)), round(max(before, sent)))


def cover_moved_by_hand(position: Any, band: tuple[int, int] | None) -> bool:
    """A cover's own report outside the step's band, widened by COVER_MARGIN."""
    if band is None or not isinstance(position, (int, float)):
        return False
    low, high = band
    return not low - COVER_MARGIN <= position <= high + COVER_MARGIN


# ----- the runs ---------------------------------------------------------------------------------


class _Stepper:
    """The shared 30-second stepper: one step by the clock, the next 30 s later, the manual-change
    exit (an entity changed by hand leaves; none left ends the run), stop.

    ``on_leave(entity)`` is called when an entity leaves (so the owner can store it); ``on_done()``
    when the run reached its end or nothing is left. ``stop()`` ends it quietly (ring ended,
    unload); the entities stay as they are.
    """

    what = "ramp"

    def __init__(
        self,
        hass: HomeAssistant,
        entry: ConfigEntry,
        *,
        name: str,
        entities: list[str],
        start: datetime,
        end: datetime,
        left: list[str] | None = None,
        on_leave: Callable[[str], None] | None = None,
        on_done: Callable[[], None] | None = None,
    ) -> None:
        """Prepare the run; nothing is sent until async_begin."""
        self.hass = hass
        self.entry = entry
        self.name = name
        self.start = start
        self.end = end
        self.left: list[str] = list(left or [])
        self.entities: list[str] = [e for e in dict.fromkeys(entities) if e not in self.left]
        self.context = Context()
        self.done = False
        self.steps = 0
        self._on_leave = on_leave
        self._on_done = on_done
        self._timer: CALLBACK_TYPE | None = None
        self._unsub_state: CALLBACK_TYPE | None = None

    async def async_begin(self) -> None:
        """Watch the entities for changes by hand, then send the first step."""
        if not self.entities:
            self._finish()
            return
        self._unsub_state = async_track_state_change_event(self.hass, self.entities, self._state_changed)
        await self.async_step()

    async def async_step(self) -> None:
        """Send every entity its value for the next step, then plan the one after."""
        self._timer = None
        if self.done:
            return
        step = next_step(self.start, self.end, dt_util.now())
        calls = self._calls(step)
        self.steps += 1
        if calls:
            await asyncio.gather(*calls)
        if self.done:
            return
        if step.last:
            _LOGGER.debug("%s: the %s reached its end", self.name, self.what)
            self._finish()
            return
        self._timer = async_call_later(self.hass, STEP_SECONDS, HassJob(self._tick, cancel_on_shutdown=True))

    def _calls(self, step: Step) -> list[Any]:
        raise NotImplementedError

    def _judge(self, entity: str, new: State) -> str | None:
        """Why a report without Wake-up's context means a change by hand (None: it does not)."""
        raise NotImplementedError

    @callback
    def _tick(self, _now: datetime) -> None:
        self._timer = None
        if not self.done:
            self.entry.async_create_task(self.hass, self.async_step(), f"wakeup {self.what} step")

    async def _call(self, entity: str, domain: str, service: str, data: dict[str, Any]) -> None:
        if self.done or entity not in self.entities:
            return
        try:
            async with asyncio.timeout(CALL_TIMEOUT):
                await self.hass.services.async_call(domain, service, data, blocking=True, context=self.context)
        except TimeoutError:
            _LOGGER.warning("%s: %s gave no answer within %s s during the %s", self.name, entity, CALL_TIMEOUT, self.what)
        except Exception as err:  # one entity must not stop the others
            _LOGGER.warning("%s: %s step for %s failed: %s", self.name, self.what, entity, err)

    @callback
    def _state_changed(self, event: Event[EventStateChangedData]) -> None:
        entity = event.data["entity_id"]
        if self.done or entity not in self.entities:
            return
        new = event.data["new_state"]
        if new is None:
            self._leave(entity, "was removed")
            return
        context = new.context
        if self.context.id in (context.id, context.parent_id):
            return  # Wake-up's own step
        if new.state in (STATE_UNAVAILABLE, STATE_UNKNOWN):
            return
        if why := self._judge(entity, new):
            self._leave(entity, why)

    @callback
    def _leave(self, entity: str, why: str) -> None:
        _LOGGER.info("%s: %s %s, so it leaves the %s", self.name, entity, why, self.what)
        self.entities.remove(entity)
        self.left.append(entity)
        self._forget(entity)
        if self._on_leave is not None:
            self._on_leave(entity)
        if not self.entities:
            self._finish()

    def _forget(self, entity: str) -> None:
        """Drop what the run keeps about an entity that left."""

    @callback
    def _finish(self) -> None:
        if self.done:
            return
        self.stop()
        if self._on_done is not None:
            self._on_done()

    @callback
    def stop(self) -> None:
        """End the run now; the entities stay as they are."""
        self.done = True
        if self._timer is not None:
            self._timer()
            self._timer = None
        if self._unsub_state is not None:
            self._unsub_state()
            self._unsub_state = None


class FadeRun(_Stepper):
    """One light fade: the lights from the fade's start values to its end values."""

    what = "sunrise fade"

    def __init__(
        self,
        hass: HomeAssistant,
        entry: ConfigEntry,
        *,
        name: str,
        lights: list[str],
        spec: FadeSpec,
        start: datetime,
        end: datetime,
        left: list[str] | None = None,
        on_leave: Callable[[str], None] | None = None,
        on_done: Callable[[], None] | None = None,
    ) -> None:
        """Prepare the fade; nothing is sent until async_begin."""
        super().__init__(
            hass, entry, name=name, entities=lights, start=start, end=end, left=left, on_leave=on_leave, on_done=on_done
        )
        self.spec = spec
        self._bands: dict[str, Band] = {}

    @property
    def lights(self) -> list[str]:
        """The lights still in the fade."""
        return self.entities

    def _calls(self, step: Step) -> list[Any]:
        calls = []
        for light in list(self.entities):
            state = self.hass.states.get(light)
            if state is None or state.state in (STATE_UNAVAILABLE, STATE_UNKNOWN):
                self._bands.pop(light, None)  # its values when it comes back are not judged
                continue  # tried again at the next step
            data = step_data(self.spec, step.p, light_caps(state.attributes))
            self._bands[light] = band_for(state, data)
            data["entity_id"] = light
            if step.transition >= 1:
                data["transition"] = round(step.transition)
            calls.append(self._call(light, "light", "turn_on", data))
        return calls

    def _judge(self, entity: str, new: State) -> str | None:
        if new.state == STATE_OFF:
            return "was turned off"
        if new.context.user_id or new.context.parent_id:
            return "was changed by a user or an automation"
        if looks_manual(new.state, new.attributes, self._bands.get(entity)):
            return "was changed on the light"
        return None

    def _forget(self, entity: str) -> None:
        self._bands.pop(entity, None)


class CoverRamp(_Stepper):
    """One cover ramp: each cover from its position at the ramp's start to the target."""

    what = "cover ramp"

    def __init__(
        self,
        hass: HomeAssistant,
        entry: ConfigEntry,
        *,
        name: str,
        covers: list[str],
        origin: Mapping[str, float],
        target: int,
        start: datetime,
        end: datetime,
        left: list[str] | None = None,
        on_leave: Callable[[str], None] | None = None,
        on_done: Callable[[], None] | None = None,
    ) -> None:
        """Prepare the ramp; ``origin`` {cover: position at the ramp's start}."""
        super().__init__(
            hass, entry, name=name, entities=covers, start=start, end=end, left=left, on_leave=on_leave, on_done=on_done
        )
        self.origin = dict(origin)
        self.target = target
        self._bands: dict[str, tuple[int, int] | None] = {}

    def _calls(self, step: Step) -> list[Any]:
        calls = []
        for cover in list(self.entities):
            state = self.hass.states.get(cover)
            if state is None or state.state in (STATE_UNAVAILABLE, STATE_UNKNOWN):
                self._bands.pop(cover, None)
                continue
            position = cover_position(self.origin.get(cover, 0), self.target, step.p)
            self._bands[cover] = cover_band(state.attributes.get("current_position"), position)
            calls.append(self._call(cover, "cover", "set_cover_position", {"entity_id": cover, "position": position}))
        return calls

    def _judge(self, entity: str, new: State) -> str | None:
        if new.context.user_id or new.context.parent_id:
            return "was moved by a user or an automation"
        if cover_moved_by_hand(new.attributes.get("current_position"), self._bands.get(entity)):
            return "was moved by hand"
        return None

    def _forget(self, entity: str) -> None:
        self._bands.pop(entity, None)
