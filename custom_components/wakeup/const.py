"""Constants for the Wake-up integration."""

from __future__ import annotations

from typing import Final

from homeassistant.const import Platform

DOMAIN: Final = "wakeup"
NAME: Final = "Wake-up"

PLATFORMS: Final = [
    Platform.BINARY_SENSOR,
    Platform.BUTTON,
    Platform.NUMBER,
    Platform.SELECT,
    Platform.SENSOR,
    Platform.SWITCH,
    Platform.TIME,
]

PRAYER_DOMAIN: Final = "islamic_prayer_times"
# Sensor keys of the core Islamic Prayer Times integration (unique ID "<entry_id>-<key>").
PRAYER_SENSOR_KEYS: Final = {"fajr": "Fajr", "dhuhr": "Dhuhr"}

# Hub options
CONF_SOUNDS: Final = "sounds"
CONF_PRAYER_ENTRY: Final = "prayer_entry"
CONF_HOME_ZONE: Final = "home_zone"
CONF_PANEL: Final = "panel"
CONF_TTS_ENGINE: Final = "tts_engine"
# Version 1 hub options, moved onto the devices and groups by the migration (#32).
CONF_RING_SCRIPT: Final = "ring_script"
CONF_WAKE_SCRIPT: Final = "wake_script"

DEFAULT_HOME_ZONE: Final = "zone.home"
DEFAULT_PANEL: Final = True

# The view (#24, #30): the dispatcher signal sent on every change a snapshot shows.
SIGNAL_CHANGED: Final = f"{DOMAIN}_changed"
# Appearance (#34), in the hub's store under "appearance" {home, users: {user id: ...}}.
ACCENT_THEME: Final = "theme"
MODES: Final = ["auto", "light", "dark"]
APPEARANCE_DEFAULT: Final[dict] = {"accent": ACCENT_THEME, "mode": "auto"}

# Person subentry
SUBENTRY_PERSON: Final = "person"
CONF_PERSON: Final = "person"
CONF_ASLEEP_SENSORS: Final = "asleep_sensors"
CONF_ASLEEP_MODE: Final = "asleep_mode"
CONF_RING_DEVICES: Final = "ring_devices"
CONF_RINGING_FLAG: Final = "ringing_flag"
CONF_SNOOZE_TIMER: Final = "snooze_timer"
CONF_WAKE_GROUPS: Final = "wake_groups"
CONF_ALARMS: Final = "alarms"

ASLEEP_ANY: Final = "any"
ASLEEP_ALL: Final = "all"

# Ring device fields
DEV_ID: Final = "id"
DEV_ENTITY: Final = "entity"
DEV_DEVICE_ID: Final = "device_id"
DEV_WAY: Final = "way"
DEV_SCRIPT: Final = "script"
DEV_OPEN_VIEW: Final = "open_view"
DEV_VIEW_PATH: Final = "view_path"
DEV_ALARM_MAX: Final = "alarm_stream_max"
DEV_TTS_ENGINE: Final = "tts_engine"
DEV_MESSAGE: Final = "message"
DEV_TONE: Final = "tone"
DEV_ALEXA_TYPE: Final = "alexa_type"
DEV_SOUNDS: Final = "sounds"
DEV_VOLUME: Final = "volume"
DEV_REPEAT: Final = "repeat_seconds"

# Wake group fields
GRP_ID: Final = "id"
GRP_NAME: Final = "name"
GRP_LIGHTS: Final = "lights"
GRP_LIGHT_AREAS: Final = "light_areas"
GRP_BRIGHTNESS: Final = "brightness_pct"
GRP_KELVIN: Final = "color_temp_kelvin"
GRP_TRANSITION: Final = "transition"
GRP_TURN_OFF: Final = "turn_off"
GRP_ONLY_WHEN: Final = "only_when"
GRP_WAY: Final = "way"
GRP_SCRIPT: Final = "script"
GRP_FADE: Final = "fade"
GRP_FADE_START_PCT: Final = "fade_start_pct"
GRP_FADE_END_PCT: Final = "fade_end_pct"
GRP_FADE_START_KELVIN: Final = "fade_start_kelvin"
GRP_FADE_END_KELVIN: Final = "fade_end_kelvin"
GRP_FADE_MINUTES: Final = "fade_minutes"
# Sunrise fade defaults (#26): warm and dim to cool and bright.
FADE_DEFAULTS: Final[dict] = {
    GRP_FADE_START_PCT: 1,
    GRP_FADE_END_PCT: 100,
    GRP_FADE_START_KELVIN: 2200,
    GRP_FADE_END_KELVIN: 5000,
}
GRP_WAY_LIGHTS: Final = "lights"
GRP_WAY_SCRIPT: Final = "script"

# Clock alarm fields (subentry)
ALARM_ID: Final = "id"
ALARM_NAME: Final = "name"
ALARM_DAYS: Final = "days"

# Store keys (values set from the dashboard)
S_CITY: Final = "city"
S_OFFSET_FAJR: Final = "offset_fajr"
S_OFFSET_DHUHR: Final = "offset_dhuhr"
S_OFFSET_JUMMAH: Final = "offset_jummah"
S_LIGHTS_LEAD: Final = "lights_lead"
S_PRAYER_FAJR: Final = "prayer_fajr"
S_PRAYER_DHUHR: Final = "prayer_dhuhr"
S_PRAYER_JUMMAH: Final = "prayer_jummah"
S_RING_DURATION: Final = "ring_duration"
S_SNOOZE_MINUTES: Final = "snooze_minutes"
S_SNOOZE_LIMIT: Final = "snooze_limit"
S_USE_SENSOR: Final = "use_sensor"
S_RING_ON: Final = "ring_on"
S_RING_SOUND: Final = "ring_sound"
S_WAKE_ON: Final = "wake_on"
S_SOUND_ON: Final = "sound_on"
S_RING_UNKNOWN: Final = "ring_when_unknown"
S_ALARMS: Final = "alarms"
S_PLANNED: Final = "planned"
S_LAST_FIRED: Final = "last_fired"
S_LIGHTS_DONE: Final = "lights_done"
S_RING: Final = "ring"
S_FADE: Final = "fade"
S_DELETED: Final = "deleted_alarms"
S_VOLUME: Final = "volume"
S_CLOCK_ON: Final = "clock_alarms_on"
S_PRAYER_ON: Final = "prayer_alarms_on"
# Deleted clock alarms kept per person for the Restore button, newest last.
DELETED_KEEP: Final = 10

A_ENABLED: Final = "enabled"
A_TIME: Final = "time"
A_REPEAT: Final = "repeat"
A_SOUND: Final = "sound"

SOUND_RANDOM: Final = "random"
DURATION_INDEFINITE: Final = "indefinite"
DURATION_OPTIONS: Final = [str(m) for m in range(5, 61, 5)] + [DURATION_INDEFINITE]

REPEAT_OPTIONS: Final = [
    "every_day",
    "sun_thu",
    "fri_sat",
    "mon_fri",
    "sat_sun",
    "once",
    "custom",
]
WEEKDAYS: Final = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]

PERSON_DEFAULTS: Final[dict] = {
    S_CITY: None,
    S_OFFSET_FAJR: 0,
    S_OFFSET_DHUHR: 0,
    S_OFFSET_JUMMAH: 0,
    S_LIGHTS_LEAD: 5,
    S_PRAYER_FAJR: False,
    S_PRAYER_DHUHR: False,
    S_PRAYER_JUMMAH: False,
    S_RING_DURATION: "30",
    S_SNOOZE_MINUTES: 5,
    S_SNOOZE_LIMIT: 3,
    S_RING_UNKNOWN: True,
    S_CLOCK_ON: True,
    S_PRAYER_ON: True,
}
ALARM_DEFAULTS: Final[dict] = {
    A_ENABLED: False,
    A_TIME: "07:00:00",
    A_REPEAT: "every_day",
    A_SOUND: SOUND_RANDOM,
}

# Ring end reasons (#33)
END_AWAKE: Final = "awake"
END_STOPPED: Final = "stopped"
END_DURATION: Final = "duration"
END_SUPERSEDED: Final = "superseded"

# Ringing
STATE_IDLE: Final = "idle"
STATE_RINGING: Final = "ringing"
STATE_SNOOZED: Final = "snoozed"
KIND_CLOCK: Final = "clock"
KIND_PRAYER: Final = "prayer"
KIND_TEST: Final = "test"
SOURCE_PRAYER_FAJR: Final = "prayer:fajr"
SOURCE_PRAYER_DHUHR: Final = "prayer:dhuhr"
TEST_DURATION_MINUTES: Final = 1
ASSUMED_ASLEEP_MAX_MINUTES: Final = 60
END_GRACE_SECONDS: Final = 60
CATCH_UP_MINUTES: Final = 10
# A stored Indefinite ring is restored after a reload or restart for at most this long.
RESTORE_INDEFINITE_HOURS: Final = 12

# Events and phone actions
EVENT_ALARM: Final = "wakeup_alarm"
EVENT_STOP: Final = "wakeup_stop"
EVENT_SNOOZE: Final = "wakeup_snooze"
EVENT_RING_ENDED: Final = "wakeup_ring_ended"
EVENT_PHONE_ACTION: Final = "mobile_app_notification_action"
ACTION_STOP: Final = "WAKEUP_STOP"
ACTION_SNOOZE: Final = "WAKEUP_SNOOZE"
EVENT_SOURCE: Final = "source"
SOURCE_SELF: Final = "wakeup"

SERVICE_STOP: Final = "stop"
SERVICE_SNOOZE: Final = "snooze"
ATTR_PERSON: Final = "person"

# States that do not count as "active" for a wake group's "only when" entities.
INACTIVE_STATES: Final = frozenset(
    {"off", "unavailable", "unknown", "none", "", "idle", "standby", "closed", "not_home"}
)
