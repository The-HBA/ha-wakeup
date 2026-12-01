/**
 * The contract between the view and the integration (ARCHITECTURE.md, "Websocket commands").
 *
 * The integration's websocket.py builds these shapes; tests/test_websocket.py checks the keys.
 * Times: `HH:MM` strings are the home's local time; ISO strings carry the home's UTC offset.
 * Show times in `hub.time_zone`, not the browser's zone.
 */

// ----- snapshot (`wakeup/subscribe` sends one now and one after every change) -----

export interface Snapshot {
  /** False while the entry is not loaded (a reload): keep showing the last snapshot. */
  loaded: boolean;
  /** The integration version, for the bundle URL check. */
  version: string;
  /** The connection's user is an admin (devices, groups, sensors, sounds, people). */
  admin: boolean;
  /** The person subentry linked to the logged-in user, if any. */
  me: string | null;
  hub: Hub;
  appearance: { home: Appearance; me: Appearance | null };
  people: Person[];
}

export interface Hub {
  /** The hub's sound list: folder files, then typed names. */
  sounds: string[];
  /** Typed names of sounds already on the phones ("default"). */
  typed: string[];
  panel: boolean;
  tts_engine: string | null;
  /** The sounds folder can be used (see `wakeup/sounds/list` for the reason when not). */
  media_ok: boolean;
  prayer_entry: string | null;
  home_zone: string;
  /** Islamic Prayer Times entries, sorted by title. */
  cities: { id: string; title: string }[];
  /** IANA zone of Home Assistant, e.g. "Asia/Riyadh". */
  time_zone: string;
}

export type Accent = "theme" | string; // "theme" or "#rrggbb"
export type Mode = "auto" | "light" | "dark";
export interface Appearance {
  accent: Accent;
  mode: Mode;
}

export type AlarmState = "idle" | "ringing" | "snoozed";
export type Repeat = "every_day" | "sun_thu" | "fri_sat" | "mon_fri" | "sat_sun" | "once" | "custom";
export type Weekday = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";
export type Prayer = "fajr" | "dhuhr" | "jummah";

export interface Person {
  /** Subentry ID: the person's address in every command. */
  id: string;
  name: string;
  /** The person entity, e.g. "person.alex". */
  person: string;
  picture: string | null;
  state: AlarmState;
  /** Asleep now (null: no sensor known); `assumed` when no sensor gave a state. */
  asleep: boolean | null;
  asleep_assumed: boolean;
  ring: Ring | null;
  next: Next | null;
  prayer: PrayerInfo;
  settings: Settings;
  alarms: Alarm[];
  /** Deleted clock alarms, newest last (Restore). */
  trash: TrashedAlarm[];
  devices: Device[];
  groups: Group[];
  sensors: Sensors;
}

export interface Ring {
  ring_id: string;
  /** The alarm's name ("Work", "Fajr", "Test"). */
  alarm: string;
  kind: "clock" | "prayer" | "test";
  prayer: Prayer | null;
  started: string;
  deadline: string | null;
  snoozes: number;
  snooze_limit: number;
  snoozes_left: number;
  snoozed_until: string | null;
  snooze_minutes: number;
  /** Labels of the devices that rang in this ring. */
  devices: string[];
}

export interface Next {
  time: string;
  name: string;
  kind: "clock" | "prayer";
  prayer: Prayer | null;
  alarm_id: string | null;
  estimated: boolean;
  /** Labels of the enabled ring devices. */
  devices: string[];
}

export interface PrayerRow {
  prayer: Prayer;
  enabled: boolean;
  /** Minutes before the prayer time. */
  offset: number;
  /** The next such prayer time (Jummah: the next Friday's Dhuhr), or null. */
  prayer_time: string | null;
  /** When it would ring, or null when off or unknown. */
  alarm_time: string | null;
  estimated: boolean;
}

export interface PrayerInfo {
  /** The person's city (a prayer entry ID), null for the home city. */
  city: string | null;
  city_name: string | null;
  /** Prayer alarms ring only in the home city; false while the person is elsewhere. */
  home_city: boolean;
  rows: PrayerRow[];
}

/** The person's store values (ARCHITECTURE.md "Store keys"); `wakeup/person/update` changes them. */
export interface Settings {
  city: string | null;
  offset_fajr: number;
  offset_dhuhr: number;
  offset_jummah: number;
  lights_lead: number;
  prayer_fajr: boolean;
  prayer_dhuhr: boolean;
  prayer_jummah: boolean;
  /** "5".."60" in steps of 5, or "indefinite". */
  ring_duration: string;
  snooze_minutes: number;
  snooze_limit: number;
  ring_when_unknown: boolean;
  clock_alarms_on: boolean;
  prayer_alarms_on: boolean;
  /** Maps keyed by asleep sensor entity, device key (Device.key), group id or sound name. */
  use_sensor: Record<string, boolean>;
  ring_on: Record<string, boolean>;
  ring_sound: Record<string, string>;
  volume: Record<string, number>;
  sound_on: Record<string, boolean>;
  wake_on: Record<string, boolean>;
}

export interface Alarm {
  id: string;
  name: string;
  /** "HH:MM", local. */
  time: string;
  repeat: Repeat;
  /** Days for repeat "custom". */
  days: Weekday[];
  /** "random" or a sound name. */
  sound: string;
  enabled: boolean;
  /** When it rings next, or null when off. */
  next: string | null;
}

export interface TrashedAlarm {
  id: string;
  name: string;
  time: string;
  repeat: Repeat;
  days: Weekday[];
}

export type Way = "phone" | "media" | "tts" | "siren" | "alexa" | "script";
export type Target = "person" | "phone" | "media_player" | "siren" | "script" | "notify";

/** A ring device as stored in the person subentry (ARCHITECTURE.md "Data shapes"). */
export interface DeviceConfig {
  id?: string;
  entity?: string;
  device_id?: string;
  way: Way;
  sounds?: string[];
  volume?: number | null;
  repeat_seconds?: number;
  open_view?: "sound" | "sound_view";
  view_path?: string;
  alarm_stream_max?: boolean;
  script?: string;
  tts_engine?: string;
  message?: string;
  tone?: string;
  alexa_type?: "announce" | "tts";
}

export interface Device {
  id: string;
  /** The stored dict, sent back unchanged (with edits) in `wakeup/devices/set`. */
  config: DeviceConfig;
  /** Key in the Settings maps (ring_on, ring_sound, volume). */
  key: string;
  label: string;
  target: Target;
  /** Phones: "ios", "android", or null when unknown. */
  os: "ios" | "android" | null;
  on: boolean;
  /** "random" or a sound name (the device's sound select). */
  sound: string;
  /** The volume used (dashboard value, else the stored one), 0..1, or null. */
  volume: number | null;
  /** The last ring's result for this device: "ok", an error text, or null. */
  result: string | null;
}

/** A wake group as stored (ARCHITECTURE.md "Data shapes", #26). */
export interface GroupConfig {
  id?: string;
  name: string;
  way: "lights" | "script";
  lights?: string[];
  light_areas?: string[];
  turn_off?: string[];
  only_when?: string[];
  script?: string;
  brightness_pct?: number;
  color_temp_kelvin?: number;
  transition?: number;
  fade?: boolean;
  fade_start_pct?: number;
  fade_end_pct?: number;
  fade_start_kelvin?: number;
  fade_end_kelvin?: number;
  fade_minutes?: number;
}

export interface Group {
  id: string;
  config: GroupConfig;
  /** The wake_on map value. */
  on: boolean;
  /** A sunrise fade is running now. */
  fading: boolean;
}

export interface Sensors {
  asleep_mode: "any" | "all";
  sensors: { entity: string; name: string; state: string | null; use: boolean }[];
}

// ----- other answers -----

/** `wakeup/targets` (admin): choices for the device, group and sensor pickers. */
export interface Targets {
  people: { entity: string; name: string; picture: string | null; added: boolean }[];
  phones: { device_id: string; name: string; os: "ios" | "android" | null }[];
  media_players: { entity: string; name: string; alexa: boolean; announce: boolean; volume: boolean }[];
  sirens: { entity: string; name: string; tones: string[] }[];
  scripts: { entity: string; name: string }[];
  tts: { entity: string; name: string }[];
  lights: { entity: string; name: string }[];
  areas: { id: string; name: string }[];
  binary_sensors: { entity: string; name: string }[];
  /** Any entity, for a group's turn_off and only_when lists. */
  entities: { entity: string; name: string }[];
}

/** `wakeup/sounds/list` (built in P2.S7). */
export interface SoundsList {
  media_ok: boolean;
  reason: "no_media_dir" | "folder_error" | null;
  reason_text: string | null;
  folder_id: string | null;
  files: SoundFile[];
  typed: string[];
  sounds: string[];
  /** Extension (".mp3") to content type, for uploads. */
  types: Record<string, string>;
  iphone_max_seconds: number;
  /** {iphone: {formats, max_seconds, steps, note, rename_note}, android: "..."} (sounds.py HELP). */
  help: Record<string, string | string[] | Record<string, unknown>>;
}

export interface SoundFile {
  name: string;
  size: number;
  seconds: number | null;
  type: string;
  playable: boolean;
  iphone_ok: boolean;
  too_long: boolean;
  media_id: string;
  url: string;
}

// ----- commands: type -> fields (answers in comments) -----

export interface Commands {
  "wakeup/alarm/add": {
    person: string;
    time: string;
    name?: string;
    repeat?: Repeat;
    days?: Weekday[];
    sound?: string;
    enabled?: boolean;
  }; // -> { alarm: id }
  "wakeup/alarm/update": {
    person: string;
    alarm: string;
    changes: Partial<Pick<Alarm, "name" | "time" | "repeat" | "days" | "sound" | "enabled">>;
  }; // -> {}
  "wakeup/alarm/delete": { person: string; alarm: string }; // -> { alarm: id } (for Undo)
  "wakeup/alarm/restore": { person: string; alarm?: string }; // -> { alarm: id } (alarm left out: newest)
  /** Scalars replace; maps (use_sensor, ring_on, ...) merge item by item. */
  "wakeup/person/update": { person: string; changes: Partial<Settings> }; // -> {}
  "wakeup/person/add": { entity: string }; // admin -> { person: id }
  "wakeup/person/remove": { person: string }; // admin -> {}
  "wakeup/devices/set": { person: string; devices: DeviceConfig[] }; // admin -> {}
  "wakeup/groups/set": { person: string; groups: GroupConfig[] }; // admin -> {}
  "wakeup/sensors/set": { person: string; asleep_sensors: string[]; asleep_mode: "any" | "all" }; // admin -> {}
  "wakeup/ring/stop": { person: string }; // -> { done }
  "wakeup/ring/snooze": { person: string }; // -> { done } (false: no snoozes left, #33)
  "wakeup/ring/test": { person: string; device?: string }; // -> {} (device: a Device.id); not_allowed when a real alarm rings or every device is off
  "wakeup/targets": Record<string, never>; // admin -> Targets
  "wakeup/sounds/list": Record<string, never>; // -> SoundsList
  "wakeup/sounds/rename": { name: string; new_name: string }; // admin -> { name }
  /** home: admin. `clear` (scope "me" only, without accent and mode) drops the user's own look. */
  "wakeup/appearance/set":
    | { scope: "home" | "me"; accent: Accent; mode: Mode }
    | { scope: "me"; clear: true }; // -> {}
  "wakeup/hub/update": {
    changes: Partial<{
      typed: string[];
      panel: boolean;
      tts_engine: string | null;
      prayer_entry: string | null;
      home_zone: string;
    }>;
  }; // admin -> {}
}

/** Card config (`type: custom:wakeup-card`). */
export interface CardConfig {
  type: string;
  /** A person subentry ID; else the URL's ?person=, the logged-in user's person, the first. */
  person?: string;
  /** "ringing": show only the ringing screen when someone rings (a bedside screen). */
  mode?: "full" | "ringing";
}
