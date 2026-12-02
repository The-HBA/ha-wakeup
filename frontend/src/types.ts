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
  /** "sound" (v0.3): an Alexa built-in sound ID per round (AlarmDevice.sound, else the device's sound select). */
  alexa_type?: "announce" | "tts" | "sound";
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
  /** v0.3: Home Assistant's ffmpeg was found, so `wakeup/sounds/iphone_copy` can work. */
  ffmpeg_ok?: boolean;
  /** {iphone: {formats, max_seconds, steps, note, rename_note}, android: "...", not_converted: "..."} (sounds.py HELP). */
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

// ===== v0.3 (ARCHITECTURE.md "Data shapes" and "Websocket commands") =====
// Written first in P3.S2; websocket.py builds them from P3.S5 and tests/test_websocket.py checks
// the keys. The view switches to these in P3.S6, when the v0.2 shapes above are removed.
// `null` in an AlarmConfig field always means "the person's default" (Q3).

export interface Duration {
  hours?: number;
  minutes?: number;
  seconds?: number;
}

/** Exactly what Home Assistant's trigger schema takes; the view offers state and numeric_state only. */
export type EventTriggerConfig =
  | {
      platform: "state";
      entity_id: string | string[];
      from?: string | string[];
      to?: string | string[];
      for?: Duration;
    }
  | {
      platform: "numeric_state";
      entity_id: string | string[];
      above?: number | string;
      below?: number | string;
      for?: Duration;
    };

/** A time read from an entity: its state, or `attribute` (sun.sun next_rising). */
export interface EntityTimeTrigger {
  id: string;
  label: string;
  /** Shown as "label - place"; the person's place re-points alarms to the same label there. */
  place: string | null;
  kind: "entity_time";
  entity: string;
  attribute: string | null;
}

export interface EventTrigger {
  id: string;
  label: string;
  place: string | null;
  kind: "event";
  trigger: EventTriggerConfig;
}

/** One trigger of the hub's options (`wakeup/triggers/set` sends the full list). */
export type TriggerConfig = EntityTimeTrigger | EventTrigger;

/** Any Home Assistant condition config; the view's forms write state, not, numeric_state, zone and time. */
export interface ConditionItem {
  condition: string;
  [key: string]: unknown;
}

export interface ConditionSet {
  condition: "and" | "or";
  conditions: ConditionItem[];
}

export type ActionKind = "light" | "on" | "off" | "climate" | "cover" | "press" | "script" | "scene";
/** null: asleep for offsets up to 0, always after the alarm. */
export type ActionWhen = "asleep" | "always";

export interface LightFade {
  /** null: the minutes before the alarm (-offset), else 15. */
  minutes: number | null;
  start_pct: number;
  end_pct: number;
  start_kelvin: number;
  end_kelvin: number;
}

/** One action of the person's library (the Actions tab); `wakeup/actions/set` sends the full list. */
export interface ActionConfig {
  id: string;
  name: string;
  kind: ActionKind;
  entities: string[];
  /** Light actions only. */
  areas: string[];
  /** Minutes before (negative) or after the alarm; an alarm may override it. */
  offset: number;
  when: ActionWhen | null;
  /** The action's own conditions (a zone: no lights in an empty house). */
  conditions: ConditionSet | null;
  // light
  brightness_pct?: number | null;
  color_temp_kelvin?: number | null;
  transition?: number | null;
  fade?: LightFade | null;
  // climate
  hvac_mode?: string;
  temperature?: number | null;
  // cover
  position?: number;
  ramp_minutes?: number;
  // script
  variables?: Record<string, unknown>;
}

export type AlarmWhen = { kind: "clock"; time: string } | { kind: "trigger"; trigger: string; offset: number };
export type RingMinutes = 5 | 10 | 15 | 20 | 25 | 30 | 35 | 40 | 45 | 50 | 55 | 60 | "indefinite";

export interface AlarmDevice {
  /** A ring device's id. */
  device: string;
  /** A sound name (an Alexa sound ID for alexa_type "sound"); null: the device's own. */
  sound: string | null;
  volume: number | null;
}

export interface SnoozeConfig {
  enabled: boolean;
  /** 1..30 */
  minutes: number;
  /** 0..10 */
  count: number;
}

export interface AlarmAction {
  action: string;
  /** null: the action's own offset. */
  offset: number | null;
}

export type DefaultField = "ring_minutes" | "snooze" | "conditions" | "devices";

/** One alarm as stored in the person subentry (model.py validate_alarm). */
export interface AlarmConfig {
  id: string;
  name: string;
  when: AlarmWhen;
  repeat: Repeat;
  /** Weekdays for repeat "custom", Monday 0 to Sunday 6 (AlarmView.days has the names). */
  days: number[];
  /** Event triggers only: when a firing counts ("HH:MM", crosses midnight when after > before). */
  window: { after: string; before: string } | null;
  conditions: ConditionSet | null;
  devices: AlarmDevice[] | null;
  ring_minutes: RingMinutes | null;
  snooze: SnoozeConfig | null;
  actions: AlarmAction[];
}

export interface UsedBy {
  person: string;
  alarm: string;
  name: string;
}

export interface TriggerView {
  config: TriggerConfig;
  /** "Fajr - City A". */
  name: string;
  /** The next trigger time (entity time), or null (unknown, or an event trigger). */
  next: string | null;
  estimated: boolean;
  /** The entity's value as read, or null. */
  value: string | null;
  /** Why there is no time ("entity not found", "unavailable"), or null. */
  error: string | null;
  used_by: UsedBy[];
}

export interface AlarmEffective {
  /** The trigger used now (after the place rule), or null for clock alarms. */
  trigger: string | null;
  trigger_name: string | null;
  ring_minutes: RingMinutes;
  snooze: SnoozeConfig;
  devices_text: string;
  conditions_text: string;
  defaults: DefaultField[];
}

export interface AlarmView {
  config: AlarmConfig;
  // The alarm's entity-backed store values.
  enabled: boolean;
  /** "HH:MM", clock alarms; "" for an alarm on a trigger. */
  time: string;
  repeat: Repeat;
  days: Weekday[];
  /** "random" or a sound name. */
  sound: string;
  trigger: string | null;
  offset: number;
  effective: AlarmEffective;
  /** When it rings next; null when off, unknown, or on an event trigger. */
  next: string | null;
  estimated: boolean;
  /** The alarm's own asleep result now (null: unknown). */
  asleep: boolean | null;
  error: string | null;
}

export interface ActionView {
  config: ActionConfig;
  /** The action_on value. */
  on: boolean;
  /** "Lamp on, fade 1 % to 100 % over 15 min". */
  summary: string;
  used_by: UsedBy[];
  last: { at: string; result: string } | null;
}

export interface ConditionView {
  config: ConditionSet;
  /** Each item in words. */
  text: string;
  error: string | null;
}

/** The person's entity-backed defaults and switches (`wakeup/person/update` changes them). */
export interface PersonSettingsV3 {
  place: string | null;
  /** "5".."60" or "indefinite". */
  ring_duration: string;
  snooze_on: boolean;
  snooze_minutes: number;
  snooze_limit: number;
  ring_when_unknown: boolean;
  /** The master switch of all the person's alarms. */
  alarms_on: boolean;
}

export interface RingV3 {
  ring_id: string;
  /** The alarm's name. */
  name: string;
  /** The alarm's id (null for a test ring). */
  alarm: string | null;
  /** A ring stored by v0.2 as "prayer" shows as "trigger". */
  kind: "clock" | "trigger" | "test";
  started: string;
  deadline: string | null;
  snooze_on: boolean;
  snoozes: number;
  snooze_limit: number;
  snoozes_left: number;
  snoozed_until: string | null;
  snooze_minutes: number;
  devices: string[];
}

export interface NextV3 {
  time: string;
  name: string;
  kind: "clock" | "trigger";
  alarm_id: string;
  trigger: string | null;
  estimated: boolean;
  devices: string[];
}

export interface TrashedAlarmV3 {
  config: AlarmConfig;
  time: string;
  repeat: Repeat;
}

export interface PersonV3 {
  id: string;
  name: string;
  person: string;
  picture: string | null;
  state: AlarmState;
  /** The default set's result now (null: unknown); `asleep_assumed` when every item was unknown. */
  asleep: boolean | null;
  asleep_assumed: boolean;
  ring: RingV3 | null;
  next: NextV3 | null;
  place: string | null;
  defaults: PersonSettingsV3;
  conditions: ConditionView;
  alarms: AlarmView[];
  trash: TrashedAlarmV3[];
  devices: Device[];
  actions: ActionView[];
  /** The sound switches {sound name: on} (missing: on); `wakeup/person/update` sound_on changes them. */
  sound_on: Record<string, boolean>;
}

export interface HubV3 {
  sounds: string[];
  typed: string[];
  panel: boolean;
  tts_engine: string | null;
  media_ok: boolean;
  home_zone: string;
  time_zone: string;
  triggers: TriggerView[];
  /** Distinct trigger places, sorted. */
  places: string[];
}

export interface SnapshotV3 {
  loaded: boolean;
  version: string;
  admin: boolean;
  me: string | null;
  hub: HubV3;
  appearance: { home: Appearance; me: Appearance | null };
  people: PersonV3[];
}

/** `wakeup/targets` (admin) in v0.3: other entities come from the searchable picker (RULES.md 12). */
export type TargetsV3 = Omit<Targets, "binary_sensors" | "entities">;

/** `wakeup/conditions/check`: the form's "Right now" line. */
export interface ConditionCheck {
  result: boolean;
  assumed: boolean;
  items: { text: string; result: boolean | null; frozen: boolean }[];
}

/** `wakeup/trigger/preview`. */
export interface TriggerPreview {
  ok: boolean;
  value: string | null;
  next: string | null;
  error: string | null;
}

/** An item the view made, before the integration gave it an id (per member of a union). */
export type WithoutId<T> = T extends unknown ? Omit<T, "id"> & { id?: string } : never;

/** v0.3 commands: type -> fields (answers in comments). Kept from v0.2 with the same fields:
 * alarm/delete, alarm/restore, person/add, person/remove, devices/set, ring/stop, ring/snooze,
 * ring/test, targets, sounds/list, sounds/rename, appearance/set. Removed: groups/set, sensors/set. */
export interface CommandsV3 {
  /** enabled defaults to true and sound to "random"; an empty name (allowed for clock alarms only) becomes "Alarm N". */
  "wakeup/alarm/add": {
    person: string;
    alarm: Partial<Omit<AlarmConfig, "id">> & { name: string; when: AlarmWhen } & Partial<{ enabled: boolean; sound: string }>;
  }; // -> { alarm: id }
  /** null resets a field to the person's default. */
  "wakeup/alarm/update": {
    person: string;
    alarm: string;
    changes: Partial<Omit<AlarmConfig, "id">> & Partial<{ enabled: boolean; sound: string }>;
  }; // -> {}
  "wakeup/person/update": {
    person: string;
    changes: Partial<PersonSettingsV3> &
      Partial<{
        ring_on: Record<string, boolean>;
        ring_sound: Record<string, string>;
        volume: Record<string, number>;
        sound_on: Record<string, boolean>;
        action_on: Record<string, boolean>;
      }>;
  }; // -> {}
  "wakeup/conditions/set": { person: string; conditions: ConditionSet }; // own person, else admin -> {} (invalid_format with HA's text)
  "wakeup/conditions/check": { person: string; conditions: ConditionSet; alarm?: string }; // -> ConditionCheck
  /** A new trigger or action may leave out its id: the integration gives one. */
  "wakeup/triggers/set": { triggers: WithoutId<TriggerConfig>[] }; // admin -> {} (invalid_format names the trigger; not_allowed lists alarms still using a deleted one, or ringing before a new event trigger)
  "wakeup/trigger/preview": { trigger: WithoutId<TriggerConfig> }; // admin -> TriggerPreview
  "wakeup/actions/set": { person: string; actions: WithoutId<ActionConfig>[] }; // admin -> {} (a removed action leaves the alarms that chose it)
  "wakeup/action/test": { person: string; action: string }; // admin -> { result }
  "wakeup/sounds/iphone_copy": { name: string }; // admin -> { name } (not_allowed, not_found, unavailable without ffmpeg, unknown_error with ffmpeg's text)
  "wakeup/hub/update": {
    changes: Partial<{ typed: string[]; panel: boolean; tts_engine: string | null; home_zone: string }>;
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
