/**
 * The contract between the view and the integration (ARCHITECTURE.md, "Websocket commands").
 *
 * The integration's websocket.py builds these shapes; tests/test_websocket.py checks the keys.
 * Times: `HH:MM` strings are the home's local time; ISO strings carry the home's UTC offset.
 * Show times in `hub.time_zone`, not the browser's zone.
 */

// ----- shared shapes -----

export type Accent = "theme" | string; // "theme" or "#rrggbb"
export type Mode = "auto" | "light" | "dark";
export interface Appearance {
  accent: Accent;
  mode: Mode;
}

export type AlarmState = "idle" | "ringing" | "snoozed";
export type Repeat = "every_day" | "sun_thu" | "fri_sat" | "mon_fri" | "sat_sun" | "once" | "custom";
export type Weekday = "mon" | "tue" | "wed" | "thu" | "fri" | "sat" | "sun";

export type Way = "phone" | "media" | "tts" | "siren" | "alexa" | "script";
export type Target = "person" | "phone" | "media_player" | "siren" | "script" | "notify";

/** A ring device as stored in the person subentry (ARCHITECTURE.md "Data shapes"). */
export type NotifyButton = "snooze" | "stop";

/** A phone way's notification options (P5.S3); a missing key takes its default (notify.ts NOTIFY_DEFAULTS). */
export interface NotifyConfig {
  /** Default true; false: iPhone time-sensitive, Android the normal channel with high importance. */
  critical?: boolean;
  /** Templates with {alarm}, {time}, {person}; null: the default. */
  title?: string | null;
  message?: string | null;
  /** Default both; Snooze shows only while snoozes are left. */
  buttons?: NotifyButton[];
  final_note?: boolean;
  /** The final notes; {minutes} is also filled in. */
  awake_text?: string | null;
  timeout_text?: string | null;
}

export interface DeviceConfig {
  id?: string;
  /** Wake-up's own label, 1 to 40 characters (RULES.md 19); null: Home Assistant's name, or "All of <person>'s devices". */
  name?: string | null;
  /** Phone ways only. */
  notify?: NotifyConfig | null;
  entity?: string;
  device_id?: string;
  way: Way;
  sounds?: string[];
  volume?: number | null;
  /** Seconds between rounds; null or 0: the way decides (a phone: its sound's length, at least 30 s, Q18). */
  repeat_seconds?: number | null;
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
  /** Key in the person maps (ring_on, ring_sound, volume). */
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

/** `wakeup/targets` (any user): phones, players, sirens, scripts, TTS engines; other entities come
 * from the searchable picker (RULES.md 12). */
export interface Targets {
  /** Home Assistant's people; `user_id` the user linked to each, `phones` its Companion phones (device ids, by tracker). */
  people: { entity: string; name: string; picture: string | null; added: boolean; user_id: string | null; phones: string[] }[];
  phones: { device_id: string; name: string; os: "ios" | "android" | null }[];
  media_players: { entity: string; name: string; alexa: boolean; announce: boolean; volume: boolean }[];
  sirens: { entity: string; name: string; tones: string[] }[];
  scripts: { entity: string; name: string }[];
  tts: { entity: string; name: string }[];
  lights: { entity: string; name: string }[];
  areas: { id: string; name: string }[];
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
  /** v0.3: Home Assistant's ffmpeg was found, so `wakeup/sounds/iphone_copy` can work. */
  ffmpeg_ok?: boolean;
  /** {iphone: {formats, steps, note, rename_note}, android: "...", not_converted: "..."} (sounds.py HELP). */
  help: Record<string, string | string[] | Record<string, unknown>>;
}

export interface SoundFile {
  name: string;
  size: number;
  seconds: number | null;
  type: string;
  playable: boolean;
  iphone_ok: boolean;
  media_id: string;
  url: string;
}

// ----- commands kept from v0.2 with the same fields: type -> fields (answers in comments; who may in RULES.md 18) -----

export interface Commands {
  "wakeup/alarm/delete": { person: string; alarm: string }; // own person -> { alarm: id } (for Undo)
  "wakeup/alarm/restore": { person: string; alarm?: string }; // own person -> { alarm: id } (alarm left out: newest)
  "wakeup/person/remove": { person: string }; // admin -> {}
  "wakeup/devices/set": { person: string; devices: DeviceConfig[] }; // own person -> {}
  "wakeup/ring/stop": { person: string }; // who sees the person -> { done }
  "wakeup/ring/snooze": { person: string }; // who sees the person -> { done } (false: no snoozes left, #33)
  "wakeup/ring/test": { person: string; device?: string }; // own person -> {} (device: a Device.id); not_allowed when a real alarm rings or every device is off
  "wakeup/targets": Record<string, never>; // any user -> Targets
  "wakeup/sounds/list": Record<string, never>; // -> SoundsList
  "wakeup/sounds/rename": { name: string; new_name: string }; // admin -> { name }
  /** home: admin. `clear` (scope "me" only, without accent and mode) drops the user's own look. */
  "wakeup/appearance/set":
    | { scope: "home" | "me"; accent: Accent; mode: Mode }
    | { scope: "me"; clear: true }; // -> {}
}

// ===== v0.4 (ARCHITECTURE.md "Data shapes", "Websocket commands" and "v0.4 changes") =====
// websocket.py and snapshot.py build these shapes (P4.S4); tests/test_websocket.py and
// tests/test_permissions.py check the keys. The v0.3-only shapes were removed in P4.S4.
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

/** A place made by the user; triggers and the person's place hold its id (RULES.md 16). */
export interface Place {
  id: string;
  /** 1 to 40 characters, unique ignoring case. */
  name: string;
}

/** A time read from an entity: its state, or `attribute` (sun.sun next_rising). */
export interface EntityTimeTrigger {
  id: string;
  label: string;
  /** A place id (shown as "label - place name"); the person's place re-points alarms to the same label there. */
  place: string | null;
  kind: "entity_time";
  entity: string;
  attribute: string | null;
}

export interface EventTrigger {
  id: string;
  label: string;
  /** A place id, or null. */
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

/** A reference to a library set: live, a change to the set changes every alarm and entry using it. */
export interface SetRef {
  set: string;
}

/** An alarm's conditions: null is the person's default set; an action entry's: null is none. */
export type ConditionsForm = ConditionSet | SetRef | null;

/** A named set of the person's condition library. */
export interface ConditionSetEntry extends ConditionSet {
  id: string;
  /** 1 to 40 characters, unique ignoring case. */
  name: string;
}

export type ActionKind = "light" | "on" | "off" | "climate" | "cover" | "press" | "script" | "scene" | "service";
export type ActionWhen = "asleep" | "always";

export interface LightFade {
  /** null: the minutes before the alarm (the entry's -offset), else 15. */
  minutes: number | null;
  start_pct: number;
  end_pct: number;
  start_kelvin: number;
  end_kelvin: number;
}

/** One action of the person's library (the Actions tab): only what it does; its time and gate
 * are in each alarm's entry (`wakeup/actions/set` refuses offset, when and conditions). */
export interface ActionConfig {
  id: string;
  name: string;
  kind: ActionKind;
  entities: string[];
  /** Light actions only. */
  areas: string[];
  // light
  brightness_pct?: number | null;
  color_temp_kelvin?: number | null;
  /** Or a colour [r, g, b] 0 to 255, never both (sent only to lights that take it). */
  rgb_color?: number[] | null;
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
  // service ("Any action"): entities and areas stay empty; its targets are in the call
  call?: ServiceCallConfig;
}

/** One Home Assistant action call in HA's own shape (kind service, P4.S8): no templates. */
export interface ServiceCallConfig {
  /** "domain.service" */
  action: string;
  target: Partial<Record<"entity_id" | "device_id" | "area_id" | "floor_id" | "label_id", string[]>>;
  data: Record<string, unknown>;
}

/** A field of an action's description in `hass.services` (a section holds `fields`). */
export interface ServiceField {
  name?: string;
  description?: string;
  required?: boolean;
  advanced?: boolean;
  example?: unknown;
  default?: unknown;
  selector?: Record<string, Record<string, unknown> | null>;
  /** A section of fields (HA 2024.10+). */
  fields?: Record<string, ServiceField>;
  collapsed?: boolean;
}

/** An action's description as Home Assistant's frontend gets it (`hass.services[domain][service]`). */
export interface ServiceDescription {
  name?: string;
  description?: string;
  fields?: Record<string, ServiceField>;
  target?: { entity?: Record<string, unknown>[] | Record<string, unknown>; device?: unknown; area?: unknown } | null;
  /** Present when the action answers with data; `optional: false`: it only answers. */
  response?: { optional: boolean } | null;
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

/** An action chosen by an alarm, with its time and gate. */
export interface AlarmActionEntry {
  action: string;
  /** Minutes from the alarm, -720..720; default 0 (null is refused). */
  offset: number;
  /** null: asleep for offsets of 0 or less, always after. */
  when: ActionWhen | null;
  conditions: ConditionsForm;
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
  conditions: ConditionsForm;
  devices: AlarmDevice[] | null;
  ring_minutes: RingMinutes | null;
  snooze: SnoozeConfig | null;
  actions: AlarmActionEntry[];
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
  /** The alarms that chose it, of the people the user sees. */
  used_by: UsedBy[];
}

export interface PlaceView {
  id: string;
  name: string;
  /** How many triggers are in this place. */
  triggers: number;
  /** Names of the people (of those the user sees) whose place it is. */
  people: string[];
  /** Labels placed triggers in other places have and this place lacks (the "+ Add" hints). */
  missing: string[];
}

/** An alarm's action entry as it runs. */
export interface EffectiveAction {
  action: string;
  name: string;
  offset: number;
  when: ActionWhen;
  /** The entry's conditions in words ("No extra conditions" when it has none). */
  conditions_text: string;
  /** What it does, with this entry's fade minutes. */
  summary: string;
}

export interface AlarmEffective {
  /** The trigger used now (after the place rule), or null for clock alarms and held alarms. */
  trigger: string | null;
  trigger_name: string | null;
  ring_minutes: RingMinutes;
  snooze: SnoozeConfig;
  devices_text: string;
  conditions_text: string;
  defaults: DefaultField[];
  actions: EffectiveAction[];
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
  /** When it rings next; null when off, held, unknown, or on an event trigger. */
  next: string | null;
  estimated: boolean;
  /** The alarm's own asleep result now (null: unknown). */
  asleep: boolean | null;
  /** Why the alarm is held ("No Fajr trigger in City B": no counterpart in the person's place), or null. */
  held: string | null;
  error: string | null;
}

export interface ActionView {
  config: ActionConfig;
  /** The action_on value. */
  on: boolean;
  /** What it does: "Lamp on, fade 1 % to 100 % over 15 min". */
  summary: string;
  /** The alarms that chose it, with their offsets. */
  used_by: { alarm: string; name: string; offset: number }[];
  last: { at: string; result: string } | null;
}

export interface ConditionSetUse {
  alarm: string;
  name: string;
  /** Set when an action entry of the alarm uses the set. */
  action?: string;
}

export interface ConditionSetView {
  config: ConditionSetEntry;
  /** Each item in words. */
  text: string;
  error: string | null;
  /** True for the person's default set (it cannot be deleted). */
  default: boolean;
  /** Alarms (an alarm saying null uses the default set) and action entries using it. */
  used_by: ConditionSetUse[];
}

/** The person's entity-backed defaults and switches (`wakeup/person/update` changes them). */
export interface PersonSettings {
  /** A place id, or null. */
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

export interface Ring {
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

export interface Next {
  time: string;
  name: string;
  kind: "clock" | "trigger";
  alarm_id: string;
  trigger: string | null;
  estimated: boolean;
  devices: string[];
}

export interface TrashedAlarm {
  config: AlarmConfig;
  time: string;
  repeat: Repeat;
}

export interface Person {
  id: string;
  name: string;
  person: string;
  picture: string | null;
  state: AlarmState;
  /** The default set's result now (null: unknown); `asleep_assumed` when every item was unknown. */
  asleep: boolean | null;
  asleep_assumed: boolean;
  ring: Ring | null;
  next: Next | null;
  /** A place id, or null. */
  place: string | null;
  defaults: PersonSettings;
  condition_sets: ConditionSetView[];
  /** The id of the default set. */
  default_set: string;
  alarms: AlarmView[];
  trash: TrashedAlarm[];
  devices: Device[];
  actions: ActionView[];
  /** The sound switches {sound name: on} (missing: on); `wakeup/person/update` sound_on changes them. */
  sound_on: Record<string, boolean>;
}

export interface Hub {
  sounds: string[];
  typed: string[];
  panel: boolean;
  tts_engine: string | null;
  media_ok: boolean;
  home_zone: string;
  time_zone: string;
  triggers: TriggerView[];
  places: PlaceView[];
  /** User ids that see every person (shared screens); sent to admins only, else []. */
  see_everyone: string[];
}

export type SetupState = "done" | "skipped";

/** The signed-in user (RULES.md 17, 18). */
export interface Me {
  /** The person linked to this user, or null. */
  person: string | null;
  /** The setup flow: finished, skipped, or null (show it when the user has no person). */
  setup: SetupState | null;
  /** An admin or in the hub's see_everyone list: every person is in `people`. */
  see_everyone: boolean;
}

export interface Snapshot {
  loaded: boolean;
  /** v0.5: why the entry failed to load (setup error, retry, migration error), else null. */
  failed: string | null;
  version: string;
  admin: boolean;
  me: Me;
  hub: Hub;
  appearance: { home: Appearance; me: Appearance | null };
  /** Only the people this user sees: admins and see_everyone users every person, others their own. */
  people: Person[];
}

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

/** `wakeup/entity/states`: the values the state condition offers (never unknown or unavailable, at most 50). */
export interface EntityStates {
  states: string[];
  /** True when the recorder's history was read. */
  recorded: boolean;
}

/** An item the view made, before the integration gave it an id (per member of a union). */
export type WithoutId<T> = T extends unknown ? Omit<T, "id"> & { id?: string } : never;

/** Commands that are new or changed since v0.2: type -> fields (answers in comments).
 * "Own person" means the person's own user or an admin (RULES.md 18). Removed: groups/set and
 * sensors/set (v0.3), conditions/set (v0.4: condition_sets/set). */
export interface CommandsV4 {
  /** enabled defaults to true and sound to "random"; an empty name (allowed for clock alarms only) becomes "Alarm N". */
  "wakeup/alarm/add": {
    person: string;
    alarm: Partial<Omit<AlarmConfig, "id">> & { name: string; when: AlarmWhen } & Partial<{ enabled: boolean; sound: string }>;
  }; // own person -> { alarm: id }
  /** null resets a field to the person's default. */
  "wakeup/alarm/update": {
    person: string;
    alarm: string;
    changes: Partial<Omit<AlarmConfig, "id">> & Partial<{ enabled: boolean; sound: string }>;
  }; // own person -> {}
  "wakeup/person/update": {
    person: string;
    changes: Partial<PersonSettings> &
      Partial<{
        ring_on: Record<string, boolean>;
        ring_sound: Record<string, string>;
        volume: Record<string, number>;
        sound_on: Record<string, boolean>;
        action_on: Record<string, boolean>;
      }>;
  }; // own person -> {} (place: a place id)
  /** A user who is not an admin adds only the person linked to them (entity may be left out). */
  "wakeup/person/add": { entity?: string }; // -> { person: id } (not_found: no person linked, an admin has to make one)
  "wakeup/condition_sets/set": { person: string; sets: WithoutId<ConditionSetEntry>[]; default_set: string }; // own person -> { copied: names } (invalid_format with HA's text)
  /** The set to check: conditions, else the library set `set`, else what `alarm` (or its entry for `action`) uses now. */
  "wakeup/conditions/check": { person: string; set?: string; conditions?: ConditionSet; alarm?: string; action?: string }; // who sees the person -> ConditionCheck
  "wakeup/places/set": { places: WithoutId<Place>[] }; // admin -> {} (not_allowed lists the triggers of a deleted place)
  "wakeup/places/add": { name: string }; // any user -> { place: id } (not_allowed when the name exists)
  /** A new trigger or action may leave out its id: the integration gives one. */
  "wakeup/triggers/add": { trigger: WithoutId<TriggerConfig> }; // any user -> { trigger: id } (not_allowed when the label is in that place)
  "wakeup/triggers/set": { triggers: WithoutId<TriggerConfig>[] }; // admin -> {} (place ids only; invalid_format names the trigger; not_allowed lists alarms still using a deleted one, or ringing before a new event trigger)
  "wakeup/trigger/preview": { trigger: WithoutId<TriggerConfig> }; // any user -> TriggerPreview
  "wakeup/actions/set": { person: string; actions: WithoutId<ActionConfig>[] }; // own person -> {} (a removed action leaves the alarms that chose it)
  "wakeup/action/test": { person: string; action: string }; // own person -> { result }
  "wakeup/sounds/iphone_copy": { name: string }; // admin -> { name } (not_allowed, not_found, unavailable without ffmpeg, unknown_error with ffmpeg's text)
  "wakeup/hub/update": {
    changes: Partial<{ typed: string[]; panel: boolean; tts_engine: string | null; home_zone: string; see_everyone: string[] }>;
  }; // admin -> {}
  "wakeup/setup/set": { state: SetupState | null }; // any user -> {} (null: run the setup again)
  "wakeup/entity/states": { entity_id: string }; // any user -> EntityStates (not_found)
}

/** Every command the view sends. */
export type AllCommands = Omit<Commands, keyof CommandsV4> & CommandsV4;

/** Card config (`type: custom:wakeup-card`). */
export interface CardConfig {
  type: string;
  /** A person subentry ID; else the URL's ?person=, the logged-in user's person, the first. */
  person?: string;
  /** "ringing": show only the ringing screen when someone rings (a bedside screen). */
  mode?: "full" | "ringing";
}
