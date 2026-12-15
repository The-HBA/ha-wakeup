"""Constants for the Wake-up integration."""

from __future__ import annotations

from typing import Final

from homeassistant.const import Platform

from . import model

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
CONF_HOME_ZONE: Final = "home_zone"
CONF_PANEL: Final = "panel"
CONF_TTS_ENGINE: Final = "tts_engine"
# Lengths set for sounds only on the devices {name: seconds} (v0.6.1: Notify again waits for them).
CONF_SOUND_SECONDS: Final = "sound_seconds"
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

# Person subentry (version 3: person, ring_devices, ringing_flag, snooze_timer, conditions,
# actions, alarms; the version 2 key wake_groups is read only by the migrations)
SUBENTRY_PERSON: Final = "person"
CONF_PERSON: Final = "person"
CONF_RING_DEVICES: Final = "ring_devices"
CONF_RINGING_FLAG: Final = "ringing_flag"
CONF_SNOOZE_TIMER: Final = "snooze_timer"
CONF_WAKE_GROUPS: Final = "wake_groups"
CONF_ALARMS: Final = "alarms"
CONF_CONDITIONS: Final = "conditions"  # version 3 only (the migration reads it)
CONF_CONDITION_SETS: Final = "condition_sets"
CONF_DEFAULT_SET: Final = "default_set"
CONF_DEFAULT_CONDITIONS: Final = "default_conditions"  # v0.5: replaces default_set
CONF_ASLEEP: Final = "asleep"  # v0.5: Everywhere and per place
CONF_PLACES: Final = "places"
CONF_ACTIONS: Final = "actions"
CONF_TRIGGERS: Final = "triggers"
# v0.4 (P4.S4): user ids that see every person in the view (shared screens such as a bedside tablet).
CONF_SEE_EVERYONE: Final = "see_everyone"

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
DEV_NAME: Final = "name"  # Wake-up's own label (RULES.md 19)
DEV_NOTIFY: Final = "notify"  # phone notification options (P5.S3)
DEV_REPEAT: Final = "repeat_seconds"

# Version 2 wake group fields (read by the migration, migrate.py)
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

# Store keys (values set from the dashboard; version 3, ARCHITECTURE.md "Store per subentry")
S_PLACE: Final = "place"
S_RING_DURATION: Final = "ring_duration"
S_SNOOZE_ON: Final = "snooze_on"
S_SNOOZE_MINUTES: Final = "snooze_minutes"
S_SNOOZE_LIMIT: Final = "snooze_limit"
S_NOTIFY_EVERY: Final = "notify_every"
S_ALARMS_ON: Final = "alarms_on"
S_RING_ON: Final = "ring_on"
S_RING_SOUND: Final = "ring_sound"
S_ACTION_ON: Final = "action_on"
S_SOUND_ON: Final = "sound_on"
S_RING_UNKNOWN: Final = "ring_when_unknown"
S_ALARMS: Final = "alarms"
S_PLANNED: Final = "planned"
# The trigger value each planned entity-time alarm was planned from {alarm id: {entity, value}},
# so the rollover rule keeps a planned fire across a reload or restart (engine.keep_planned).
S_PLANNED_VALUE: Final = "planned_value"
S_LAST_FIRED: Final = "last_fired"
S_RING: Final = "ring"
S_FADE: Final = "fade"
S_RAMPS: Final = "ramps"
S_OCCURRENCE: Final = "occurrence"
S_PENDING: Final = "pending"
# A timer trigger's name kept beside its pending fire (v0.6): {alarm id: "Kitchen timer finished"}.
S_PENDING_DETAIL: Final = "pending_detail"
# A skipped next ring (v0.6, the Next alarm card's "Skip next"): {alarm id: the skipped fire, ISO}.
# The planners step past it; any change to the alarm, or the time passing, drops it.
S_SKIP: Final = "skip"
S_DELETED: Final = "deleted_alarms"
S_VOLUME: Final = "volume"
# Deleted alarms kept per person for the Restore button, newest last.
DELETED_KEEP: Final = 10

A_ENABLED: Final = "enabled"
A_TIME: Final = "time"
A_REPEAT: Final = "repeat"
A_SOUND: Final = "sound"
A_TRIGGER: Final = "trigger"
A_OFFSET: Final = "offset"
# Countdown alarms (v0.6): the minutes, and while it runs its end and start (ISO or None).
A_MINUTES: Final = "minutes"
A_ENDS: Final = "ends"
A_STARTED: Final = "started"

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

PERSON_DEFAULTS: Final[dict] = model.PERSON_DEFAULTS
ALARM_DEFAULTS: Final[dict] = model.ALARM_STORE_DEFAULTS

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
KIND_TRIGGER: Final = "trigger"
KIND_TEST: Final = "test"
TEST_DURATION_MINUTES: Final = 1
ASSUMED_ASLEEP_MAX_MINUTES: Final = 60
END_GRACE_SECONDS: Final = 60
CATCH_UP_MINUTES: Final = 10
# An entity-time alarm does not ring again within this many minutes after it rang (#46).
DOUBLE_RING_MINUTES: Final = 60
# During a ring the alarm's asleep set is checked this often (time windows) besides on changes.
AWAKE_CHECK_SECONDS: Final = 60
# A stored Indefinite ring is restored after a reload or restart for at most this long.
RESTORE_INDEFINITE_HOURS: Final = 12

# Events and phone actions
EVENT_ALARM: Final = "wakeup_alarm"
EVENT_STOP: Final = "wakeup_stop"
EVENT_SNOOZE: Final = "wakeup_snooze"
EVENT_RING_ENDED: Final = "wakeup_ring_ended"
EVENT_ACTION: Final = "wakeup_action"
EVENT_PHONE_ACTION: Final = "mobile_app_notification_action"
ACTION_STOP: Final = "WAKEUP_STOP"
ACTION_SNOOZE: Final = "WAKEUP_SNOOZE"
EVENT_SOURCE: Final = "source"
SOURCE_SELF: Final = "wakeup"

SERVICE_STOP: Final = "stop"
SERVICE_SNOOZE: Final = "snooze"
ATTR_PERSON: Final = "person"
