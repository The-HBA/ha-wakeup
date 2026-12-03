/**
 * Development and screenshot harness: a fake `hass` with made-up people, triggers, actions,
 * alarms, devices, sounds and about 400 made-up entities, answering the view's v0.4 commands
 * from memory. Bundled by `npm run dev:build` into dev/out. Every name here is made up.
 *
 * URL parameters: el=panel|card, tab=alarms|triggers|actions|devices|sounds|settings,
 * editor=<alarm id>|new, picker=1, restore=1, adddevice=1, expand=<device id>,
 * help=<sound name>, soundshelp=1, notify=<device id>, look=1, pickaction=1 (with editor),
 * set=<set id>|new (the set sheet), condition=set:<index>|set:new (with set) or alarm:<index>|alarm:new
 * (with editor), entry=<action id> (with editor: that entry's sheet, or a new one), entrycustom=1,
 * copyactions=1 (with editor), setname=<text> (the "Save as a named set" field open),
 * condkind=state|numeric|zone|time, query=<text typed into the first picker>,
 * trigger=<index>|new, trigkind=entity_time|event, action=<index>|new, lightdo=on, lightcolour=temperature|colour,
 * lightentity=<light>, fademinutes=<n> (with action: the light form),
 * ring=ringing|snoozed|none, theme=light|dark (Home Assistant's dark mode), mode=auto|light|dark,
 * accent=theme|<hex without #>, admin=1|0, now=<ISO time>, person=<subentry id> (read by the view),
 * notriggers=1 (a home without triggers), firstrun=1 (a first-run home: no people, places or triggers;
 * the setup flow opens by itself), nolink=1 (no Home Assistant person linked to the user),
 * setup=<page 1-6> (drives the setup flow there through its own Next), setupsub=changing,
 * setupkind=clock|trigger, see=<user ids> (the hub's see_everyone list), skipsetup=1 (the user skipped it).
 * v0.5 (P5.S6): open=all|<sections> (with editor), ringasleep=0, defaultsopen=1, asleepsheet=everywhere|<place id>,
 * actplaces=<place ids>, actnewplace=<name> (with action), setupmore=1 (setup=5), setupplace=<name> (setup=6),
 * whereis=<place id> (Alex's place; default p_b).
 * v0.5 (P5.S7): fit=1 (Fajr, a2, with two devices and two actions: the big-screen editor's check).
 * v0.6 (P6.S4): v06=1 (countdowns c1 Nap running and c2 Long nap off, a6 Pasta on a timer, timer
 * triggers), ring=timer, whenkind=countdown (with editor=new), trigwhen=timer (with trigger).
 * v0.6 (P6.S6): el=next|alarms|ringing|cards|editor, cardtype=full, cardperson=<id>, skip=<alarm id> (mountCards).
 */
import "../src/index";
import type { WakeupApp, Tab } from "../src/app";
import type {
  AlarmConditionsForm,
  AsleepConfig,
  AsleepView,
  ActionConfig,
  ActionView,
  AlarmConfig,
  AlarmView,
  ConditionSet,
  ConditionSetEntry,
  ConditionSetView,
  ConditionsForm,
  Device,
  DeviceConfig,
  Person,
  PlaceView,
  ServiceDescription,
  ServiceField,
  Snapshot,
  SoundFile,
  SoundsList,
  Targets,
  TriggerConfig,
  TriggerView,
  Weekday,
} from "../src/types";
import { loadConditionStates, openCondition, ownSet } from "../src/screens/conditions";
import { openPlace, openTrigger } from "../src/screens/triggers";
import { openAction } from "../src/screens/actions";
import { openEntry } from "../src/screens/entries";
import { openSet } from "../src/screens/sets";
import { addAnother, openSetup, setupNext } from "../src/screens/setup";
import { openAsleep } from "../src/screens/asleep";
import { pickWhen, SECTIONS } from "../src/screens/editor";

const params = new URLSearchParams(window.location.search);

// v0.6 (P6.S4): `v06=1` adds a running countdown (Nap), an off one (Long nap), an alarm on a timer
// (Pasta) and two timer triggers; `ring=timer` rings Pasta. Made-up names (RULES.md 1).
const v06 = !!params.get("v06") || params.get("ring") === "timer";

// A fixed clock, so screenshots show the same times (Tuesday 22:14, UTC+3; v0.6 screens Wednesday 14:14).
const realDateNow = Date.now.bind(Date);
const startReal = realDateNow();
const startFake = Date.parse(
  params.get("now") ??
    (params.get("ring") === "timer"
      ? "2026-12-02T18:41:00+03:00"
      : params.get("ring") && params.get("ring") !== "none"
        ? "2026-12-02T06:02:00+03:00"
        : v06
          ? "2026-12-02T14:14:18+03:00"
          : "2026-12-01T22:14:00+03:00"),
);
Date.now = () => startFake + (realDateNow() - startReal);

const admin = params.get("admin") !== "0";
const firstRun = !!params.get("firstrun");

// ----- the home's entities (made up) -----

type State = { entity_id: string; state: string; attributes: Record<string, unknown> };
const states: Record<string, State> = {};
const areas: Record<string, { area_id: string; name: string }> = {};
const entities: Record<string, { entity_id: string; area_id: string | null }> = {};

function add(entity: string, state: string, name: string, attributes: Record<string, unknown> = {}, area: string | null = null): void {
  states[entity] = { entity_id: entity, state, attributes: { friendly_name: name, ...attributes } };
  entities[entity] = { entity_id: entity, area_id: area };
}

for (const [id, name] of [
  ["bedroom", "Bedroom"],
  ["kitchen", "Kitchen"],
  ["living", "Living room"],
  ["hall", "Hall"],
  ["office", "Office"],
]) {
  areas[id] = { area_id: id, name };
}

add("person.alex", "home", "Alex");
add("person.sam", "home", "Sam");
add("zone.home", "2", "Home");
add("zone.work", "0", "Work");
add("binary_sensor.bed_alex", "off", "Bed (Alex)", { device_class: "occupancy" }, "bedroom");
add("binary_sensor.bed_sam", "off", "Bed (Sam)", { device_class: "occupancy" }, "bedroom");
add("binary_sensor.alex_focus", "off", "Alex focus (sleep)");
add("sensor.alex_sleep_stage", "light_sleep", "Sleep stage (Alex)", { device_class: "enum", options: ["awake", "light_sleep", "deep_sleep", "rem"] }, "bedroom");
add("binary_sensor.bedroom_door", "off", "Bedroom door", { device_class: "door" }, "bedroom");
add("climate.bedroom", "cool", "Bedroom AC", { hvac_modes: ["off", "cool", "heat", "fan_only", "auto"] }, "bedroom");
add("climate.bathroom_heater", "off", "Bathroom heater", { hvac_modes: ["off", "heat"] });
add("cover.bedroom_shades", "closed", "Bedroom shades", { current_position: 0 }, "bedroom");
add("light.bedside_lamp", "off", "Bedside lamp", { supported_color_modes: ["color_temp", "hs"], min_color_temp_kelvin: 2000, max_color_temp_kelvin: 6500 }, "bedroom");
add("light.hall_light", "off", "Hall light", { supported_color_modes: ["color_temp"], min_color_temp_kelvin: 2700, max_color_temp_kelvin: 6500 });
add("light.bedroom_ceiling", "off", "Bedroom ceiling", {}, "bedroom");
add("switch.coffee_maker", "off", "Coffee maker", {}, "kitchen");
add("button.coffee_start", "unknown", "Coffee maker start", {}, "kitchen");
add("script.wake_desktop", "off", "Wake desktop", {});
add("media_player.bedroom_speaker", "idle", "Bedroom speaker", {}, "bedroom");
add("media_player.kitchen_speaker", "idle", "Kitchen speaker", {}, "kitchen");
add("tts.home_cloud", "unknown", "Home Cloud", {});
add("vacuum.robot", "docked", "Robot vacuum", {}, "living");
add("sensor.outdoor_lux", "640", "Outdoor light", { unit_of_measurement: "lx", device_class: "illuminance" });
add("sensor.bedroom_temperature", "22.5", "Bedroom temperature", { unit_of_measurement: "°C" }, "bedroom");
if (v06) {
  add("timer.kitchen", "idle", "Kitchen timer", { duration: "0:10:00", editable: true }, "kitchen");
  add("timer.tea", "idle", "Tea timer", { duration: "0:04:00", editable: true }, "kitchen");
  add("timer_list.living_room_satellite", "2", "Living room satellite", {}, "living");
}
add("sun.sun", "below_horizon", "Sun", { next_rising: "2026-12-02T06:01:00+03:00", next_setting: "2026-12-02T16:58:00+03:00" });
const prayerTimes: Record<string, [string, string]> = {
  fajr: ["2026-12-02T04:32:00+03:00", "2026-12-02T04:41:00+03:00"],
  dhuhr: ["2026-12-02T11:55:00+03:00", "2026-12-02T12:03:00+03:00"],
  midnight: ["2026-12-01T23:52:00+03:00", "2026-12-02T00:01:00+03:00"],
};
for (const [prayer, [a, b]] of Object.entries(prayerTimes)) {
  const label = prayer[0].toUpperCase() + prayer.slice(1);
  add(`sensor.city_a_${prayer}_prayer`, a, `City A ${label}`, { device_class: "timestamp" });
  add(`sensor.city_b_${prayer}_prayer`, b, `City B ${label}`, { device_class: "timestamp" });
}
// Filler so the picker searches a home of about 400 entities.
const rooms = Object.keys(areas);
for (let i = 0; states && Object.keys(states).length < 412; i++) {
  const room = rooms[i % rooms.length];
  const roomName = areas[room].name;
  const kinds: [string, string, string, Record<string, unknown>][] = [
    ["light", `${roomName} light ${i}`, i % 3 ? "off" : "on", {}],
    ["switch", `${roomName} plug ${i}`, "off", {}],
    ["sensor", `${roomName} humidity ${i}`, String(40 + (i % 20)), { unit_of_measurement: "%" }],
    ["binary_sensor", `${roomName} motion ${i}`, i % 4 ? "off" : "on", { device_class: "motion" }],
  ];
  const [domain, name, state, attrs] = kinds[i % kinds.length];
  add(`${domain}.${name.toLowerCase().replace(/[^a-z0-9]+/g, "_")}`, state, name, attrs, room);
}

// ----- places and triggers -----

const hubPlaces: PlaceView[] = params.get("notriggers") || firstRun
  ? []
  : [
      { id: "p_a", name: "City A", triggers: 0, people: [], missing: [] },
      { id: "p_b", name: "City B", triggers: 0, people: [], missing: [] },
    ];
const placeName = (id: string | null): string | null => hubPlaces.find((p) => p.id === id)?.name ?? null;

function trig(config: TriggerConfig, next: string | null, extra: Partial<TriggerView> = {}): TriggerView {
  return {
    config,
    name: config.place ? `${config.label} - ${placeName(config.place) ?? "?"}` : config.label,
    next,
    estimated: false,
    value: next,
    error: null,
    used_by: [],
    ...extra,
  };
}

const hubTriggers: TriggerView[] = params.get("notriggers") || firstRun
  ? []
  : [
      trig({ id: "t_fajra", label: "Fajr", place: "p_a", kind: "entity_time", entity: "sensor.city_a_fajr_prayer", attribute: null }, "2026-12-02T04:32:00+03:00"),
      trig({ id: "t_dhuhra", label: "Dhuhr", place: "p_a", kind: "entity_time", entity: "sensor.city_a_dhuhr_prayer", attribute: null }, "2026-12-02T11:55:00+03:00"),
      trig({ id: "t_midna", label: "Midnight", place: "p_a", kind: "entity_time", entity: "sensor.city_a_midnight_prayer", attribute: null }, "2026-12-01T23:52:00+03:00"),
      trig({ id: "t_fajrb", label: "Fajr", place: "p_b", kind: "entity_time", entity: "sensor.city_b_fajr_prayer", attribute: null }, "2026-12-02T04:41:00+03:00"),
      trig({ id: "t_dhuhrb", label: "Dhuhr", place: "p_b", kind: "entity_time", entity: "sensor.city_b_dhuhr_prayer", attribute: null }, "2026-12-02T12:03:00+03:00"),
      trig({ id: "t_sunrise", label: "Sunrise", place: null, kind: "entity_time", entity: "sun.sun", attribute: "next_rising" }, "2026-12-02T06:01:00+03:00"),
      trig(
        { id: "t_light", label: "Sunlight", place: null, kind: "event", trigger: { platform: "numeric_state", entity_id: "sensor.outdoor_lux", above: 2000 } },
        null,
      ),
      ...(v06
        ? [
            trig(
              { id: "t_kitchen", label: "Kitchen timer finishes", place: null, kind: "event", trigger: { platform: "timer.finished", target: { entity_id: ["timer.kitchen"] }, options: {} } },
              null,
              { value: "idle" },
            ),
            trig(
              {
                id: "t_voice",
                label: "Living room voice timers",
                place: null,
                kind: "event",
                trigger: { platform: "timer_list.timer_finished", target: { entity_id: ["timer_list.living_room_satellite"] }, options: {} },
              },
              null,
              { value: "2 running" },
            ),
          ]
        : []),
    ];

// ----- devices -----

function device(id: string, config: DeviceConfig, label: string, extra: Partial<Device>): Device {
  const key = (config.device_id ?? config.entity ?? id).replace(/^[a-z_]+\./, "");
  return { id, config: { id, ...config }, key, label, target: config.device_id ? "phone" : "media_player", os: null, on: true, sound: "random", volume: null, result: "ok", ...extra };
}

const alexDevices: Device[] = [
  device("d1", { device_id: "dev_alex_iphone", way: "phone", name: "Alex's iPhone" }, "Alex's iPhone", { target: "phone", os: "ios", sound: "Morning birds.wav", volume: 0.8 }),
  device("d2", { device_id: "dev_bedside_tablet", way: "phone", open_view: "sound_view", alarm_stream_max: true }, "Bedside screen", { target: "phone", os: "android" }),
  device("d3", { entity: "media_player.echo_show", way: "alexa", alexa_type: "sound", sounds: ["amzn_sfx_church_bell_1x_02"] }, "Echo Show", { volume: 0.6 }),
  device("d4", { entity: "siren.hall_siren", way: "siren", tone: "chime" }, "Hall siren", { target: "siren", on: false }),
  device("d5", { entity: "person.alex", way: "phone", notify: { critical: false, buttons: ["stop"] } }, "All of Alex's devices", { target: "person", on: false }),
  device("d6", { entity: "script.hall_chime", way: "script" }, "Hall chime script", { target: "script", on: false }),
];

// ----- actions -----

function act(config: ActionConfig, summary: string, on = true): ActionView {
  return { config, on, summary, used_by: [], last: null };
}

const zoneHome: ConditionSet = { condition: "and", conditions: [{ condition: "zone", entity_id: "person.alex", zone: "zone.home" }] };
const alexActions: ActionView[] = [
  act(
    { id: "x_lamp", name: "Lights on", kind: "light", entities: ["light.bedside_lamp"], areas: [], places: ["p_a"],
      fade: { minutes: null, start_pct: 1, end_pct: 100, start_kelvin: 2200, end_kelvin: 5000 } },
    "Light on, fade 1 % to 100 % over 15 min",
  ),
  act({ id: "x_ac", name: "Turn AC off", kind: "climate", entities: ["climate.bedroom"], areas: [], hvac_mode: "off", temperature: null }, "Bedroom AC: off"),
  act({ id: "x_shades", name: "Open shades", kind: "cover", entities: ["cover.bedroom_shades"], areas: [], places: ["p_b"], position: 100, ramp_minutes: 5 }, "Bedroom shades open over 5 min"),
  act({ id: "x_heater", name: "Heater on", kind: "on", entities: ["climate.bathroom_heater"], areas: [] }, "Bathroom heater on"),
  act({ id: "x_coffee", name: "Start coffee", kind: "press", entities: ["button.coffee_start"], areas: [] }, "Press Coffee maker start"),
  act({ id: "x_pc", name: "Wake PC", kind: "script", entities: ["script.wake_desktop"], areas: [] }, "Run script Wake desktop", false),
  act(
    { id: "x_speak", name: "Announce wake-up", kind: "service", entities: [], areas: [],
      call: { action: "tts.speak", target: { entity_id: ["tts.home_cloud"] }, data: { media_player_entity_id: "media_player.bedroom_speaker", message: "Good morning, Alex. It is time to get up.", cache: true } } },
    "Speak on Home Cloud",
  ),
];

// ----- alarms -----

const NAMES: Weekday[] = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];

function alarmConfig(c: Partial<AlarmConfig> & Pick<AlarmConfig, "id" | "name" | "when">): AlarmConfig {
  return { repeat: "every_day", days: [], window: null, ring_asleep: true, conditions: null, devices: null, ring_minutes: null, snooze: null, actions: [], ...c };
}

// Alex is in City B (as in the v0.4 mockups): Night (Midnight) is held there; `whereis=p_a` moves Alex.
const alexPlace = params.get("whereis") ?? "p_b";
const alexDefaults = { place: alexPlace as string | null, ring_duration: "30", snooze_on: true, snooze_minutes: 5, snooze_limit: 3, ring_when_unknown: true, alarms_on: true };

function devicesText(person: Person, config: AlarmConfig): string {
  const chosen = config.devices ? config.devices.map((d) => d.device) : person.devices.filter((d) => d.on).map((d) => d.id);
  const words = chosen.map((id) => person.devices.find((d) => d.id === id)?.label).filter((n): n is string => !!n);
  if (!person.devices.length) return `Rings on all of ${person.name}'s devices`;
  if (!words.length) return "Rings on no device";
  return words.length <= 2 ? `Rings on ${words.join(" and ")}` : `Rings on ${words.length} devices: ${words.join(", ")}`;
}

/** The AlarmView the integration would send for a config (simplified). */
function view(
  person: Person,
  config: AlarmConfig,
  values: { enabled?: boolean; sound?: string; ends?: string | null; skipped?: string | null } = {},
  old?: AlarmView,
): AlarmView {
  const when = config.when;
  const chosen = when.kind === "trigger" ? hubTriggers.find((t) => t.config.id === when.trigger) : undefined;
  // The place rule: a placed trigger follows the person's place to the same label there, else the alarm is held.
  let trigger = chosen;
  let held: string | null = null;
  if (chosen?.config.place && person.place && chosen.config.place !== person.place) {
    trigger = hubTriggers.find((t) => t.config.label === chosen.config.label && t.config.place === person.place);
    if (!trigger) held = `No ${chosen.config.label} trigger in ${placeName(person.place) ?? "this place"}`;
  }
  let next: string | null = null;
  if (when.kind === "trigger" && trigger?.next) {
    let ms = Date.parse(trigger.next) + when.offset * 60_000;
    while (ms < Date.now()) ms += 86_400_000;
    next = new Date(ms).toISOString();
  } else if (when.kind === "clock") {
    const [h, m] = when.time.split(":").map(Number);
    const d = new Date(Date.now());
    const today = Date.parse(`2026-12-01T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00+03:00`);
    let ms = today;
    while (ms < d.getTime()) ms += 86_400_000;
    next = new Date(ms).toISOString();
  }
  const enabled = values.enabled ?? old?.enabled ?? true;
  // A countdown runs while on: switching on starts it from now, off clears it (ARCHITECTURE.md "Countdown alarms").
  let ends: string | null = null;
  if (when.kind === "countdown" && enabled) {
    ends = values.ends !== undefined ? values.ends : (old?.ends ?? null);
    if (!ends || Date.parse(ends) <= Date.now()) ends = new Date(Date.now() + when.minutes * 60_000).toISOString();
    next = ends;
  }
  // Skip next (v0.6, P6.S6): a skipped ring moves the next one a day on.
  const skipped = when.kind === "countdown" || !enabled ? null : values.skipped !== undefined ? values.skipped : (old?.skipped ?? null);
  if (skipped && next && Date.parse(next) <= Date.parse(skipped)) next = new Date(Date.parse(next) + 86_400_000).toISOString();
  const d = person.defaults;
  return {
    config,
    enabled,
    time: when.kind === "clock" ? when.time : "",
    repeat: config.repeat,
    days: config.days.map((n) => NAMES[n]),
    sound: values.sound ?? old?.sound ?? "random",
    trigger: when.kind === "trigger" ? when.trigger : null,
    offset: when.kind === "trigger" ? when.offset : 0,
    minutes: when.kind === "countdown" ? when.minutes : null,
    ends,
    effective: {
      trigger: trigger?.config.id ?? null,
      trigger_name: trigger?.name ?? null,
      ring_minutes: config.ring_minutes ?? (d.ring_duration === "indefinite" ? "indefinite" : (Number(d.ring_duration) as 30)),
      snooze: config.snooze ?? { enabled: d.snooze_on, minutes: d.snooze_minutes, count: d.snooze_limit },
      devices_text: devicesText(person, config),
      ring_asleep: config.ring_asleep,
      conditions_text: extrasText(person, config.conditions),
      defaults: [],
      actions: config.actions.map((e) => {
        const a = person.actions.find((x) => x.config.id === e.action);
        return {
          action: e.action,
          name: a?.config.name ?? e.action,
          offset: e.offset,
          when: e.when ?? (e.offset > 0 ? "always" : "asleep"),
          conditions_text: e.conditions ? setText(formSet(person, e.conditions)) : "No extra conditions",
          summary: a?.summary ?? "",
          places: a?.config.places ?? null,
        };
      }),
    },
    next: enabled && !held && trigger?.config.kind !== "event" ? next : null,
    skipped,
    estimated: false,
    asleep: alarmCheck(person, config),
    held,
    error: when.kind === "trigger" && !chosen ? "The trigger of this alarm was deleted" : null,
  };
}

function setText(set: ConditionSet): string {
  return set.conditions.map((c) => condText(c)).join(set.condition === "and" ? " and " : " or ") || "No conditions: always true";
}

function setViews(sets: ConditionSetEntry[], defaults: string[]): ConditionSetView[] {
  return sets.map((config) => ({ config, text: setText(config), error: null, default: defaults.includes(config.id), used_by: [] }));
}

/** A library reference or an own set as items (a gone reference: none, as the integration). */
function formSet(person: Person, form: ConditionsForm): ConditionSet {
  if (!form) return { condition: "and", conditions: [] };
  if ("set" in form) return person.condition_sets.find((v) => v.config.id === form.set)?.config ?? { condition: "and", conditions: [] };
  return form;
}

/** The extra conditions' sets (v0.5): null the default conditions, {none} none, a set, its own. */
function extraSets(person: Person, form: AlarmConditionsForm): ConditionSet[] {
  if (form === null) return person.condition_sets.filter((v) => person.default_conditions.includes(v.config.id)).map((v) => v.config);
  if ("none" in form) return [];
  return [formSet(person, form)];
}

/** As AlarmEffective.conditions_text: "No extra conditions", one set's words, or several in brackets. */
function extrasText(person: Person, form: AlarmConditionsForm): string {
  const sets = extraSets(person, form).filter((c) => c.conditions.length);
  if (!sets.length) return "No extra conditions";
  return sets.length === 1 ? setText(sets[0]) : sets.map((c) => `(${setText(c)})`).join(" and ");
}

function holds(set: ConditionSet): boolean {
  if (!set.conditions.length) return true;
  const results = set.conditions.map((c) => condResult(c));
  return set.condition === "and" ? results.every(Boolean) : results.some(Boolean);
}

/** The asleep entry of the person's place now (a listed place its own, else Everywhere). */
function asleepNow(person: Person): ConditionSet {
  const config = person.asleep_config.config;
  return (person.place ? config.places[person.place] : undefined) ?? config;
}

/** The alarm's whole check: asleep where it asks for it, and each extra set. */
function alarmCheck(person: Person, config: AlarmConfig): boolean {
  return (!config.ring_asleep || holds(asleepNow(person))) && extraSets(person, config.conditions).every(holds);
}

function asleepView(config: AsleepConfig, place: string | null): AsleepView {
  const words = (e: { conditions: ConditionSet["conditions"] }): string[] => e.conditions.map((c) => condText(c));
  return {
    config,
    place: place && config.places[place] ? place : null,
    text: words(config),
    error: null,
    places: Object.fromEntries(Object.entries(config.places).map(([id, e]) => [id, { text: words(e), error: null }])),
  };
}

/** The person's asleep view and state, as the integration sends them after a change. */
function refreshAsleep(person: Person): void {
  person.asleep_config = asleepView(person.asleep_config.config, person.place);
  person.asleep = holds(asleepNow(person));
}

const alex: Person = {
  id: "sub_alex",
  name: "Alex",
  person: "person.alex",
  picture: null,
  state: "idle",
  asleep: false,
  asleep_assumed: false,
  ring: null,
  next: null,
  place: alexPlace,
  defaults: alexDefaults,
  // As the migration 4 to 5 leaves a split v0.4 default set: its entity states became Asleep
  // Everywhere, the time window stayed a saved condition that is a default condition (#68).
  condition_sets: setViews(
    [
      { id: "cs_night", name: "Night hours", condition: "and", conditions: [{ condition: "time", after: "21:00", before: "12:00" }] },
      { id: "cs_home", name: "At home", ...zoneHome },
      { id: "cs_focus", name: "Focus on", condition: "and", conditions: [{ condition: "state", entity_id: "binary_sensor.alex_focus", state: "on" }] },
    ],
    ["cs_night"],
  ),
  asleep_config: asleepView(
    {
      condition: "and",
      conditions: [
        { condition: "state", entity_id: "binary_sensor.bed_alex", state: "on" },
        { condition: "not", conditions: [{ condition: "state", entity_id: "climate.bedroom", state: "off" }] },
      ],
      places: { p_b: { condition: "or", conditions: [{ condition: "state", entity_id: "binary_sensor.alex_focus", state: "on" }] } },
    },
    alexPlace,
  ),
  default_conditions: ["cs_night"],
  alarms: [],
  trash: [],
  devices: alexDevices,
  actions: alexActions,
  sound_on: {},
};

const alexConfigs: [AlarmConfig, { enabled?: boolean; sound?: string; ends?: string | null }][] = [
  ...(v06
    ? ([
        [
          alarmConfig({ id: "c1", name: "Nap", when: { kind: "countdown", minutes: 20 }, repeat: "once", ring_asleep: false, conditions: { none: true },
            devices: [{ device: "d1", sound: null, volume: null }] }),
          { ends: "2026-12-02T14:32:00+03:00" },
        ],
      ] as [AlarmConfig, { enabled?: boolean; ends?: string | null }][])
    : []),
  [
    alarmConfig({
      id: "a1",
      name: "Night",
      when: { kind: "trigger", trigger: "t_midna", offset: 15 },
      conditions: {
        condition: "and",
        conditions: [
          { condition: "time", after: "22:00", before: "06:00" },
          { condition: "state", entity_id: "binary_sensor.bedroom_door", state: "off" },
        ],
      },
      devices: [{ device: "d3", sound: "amzn_sfx_church_bell_1x_02", volume: null }],
      ring_minutes: 45,
      snooze: { enabled: true, minutes: 7, count: 6 },
      actions: [
        { action: "x_lamp", offset: 0, when: null, conditions: zoneHome },
        { action: "x_ac", offset: 0, when: null, conditions: null },
      ],
    }),
    {},
  ],
  [
    alarmConfig({
      id: "a2",
      name: "Fajr",
      when: { kind: "trigger", trigger: "t_fajra", offset: -20 },
      devices: [
        { device: "d1", sound: null, volume: 1 },
        { device: "d2", sound: null, volume: null },
      ],
      actions: [
        { action: "x_lamp", offset: -15, when: null, conditions: { set: "cs_home" } },
        ...(params.get("fit") ? [] : [{ action: "x_shades", offset: 0, when: "always" as const, conditions: null }]),
        { action: "x_ac", offset: 0, when: null, conditions: null },
      ],
    }),
    {},
  ],
  [
    alarmConfig({
      id: "a3",
      name: "Work",
      when: { kind: "clock", time: "06:00" },
      repeat: "sun_thu",
      conditions: { none: true },
      devices: [{ device: "d1", sound: "Soft bells.mp3", volume: null }],
      actions: [
        { action: "x_shades", offset: -20, when: null, conditions: null },
        { action: "x_heater", offset: -30, when: "always", conditions: null },
        { action: "x_coffee", offset: 10, when: null, conditions: null },
      ],
    }),
    { sound: "Soft bells.mp3" },
  ],
  [
    alarmConfig({
      id: "a4",
      name: "Dhuhr",
      when: { kind: "trigger", trigger: "t_dhuhra", offset: -10 },
      repeat: "custom",
      days: [0, 1, 2, 3, 5, 6],
      // As migrated from v0.4's own set: no asleep check, the set as an extra condition.
      ring_asleep: false,
      conditions: { set: "cs_focus" },
      devices: [{ device: "d1", sound: null, volume: null }],
      actions: [{ action: "x_pc", offset: 0, when: null, conditions: null }],
    }),
    { enabled: false },
  ],
  [
    alarmConfig({
      id: "a5",
      name: "Sunlight",
      when: { kind: "trigger", trigger: "t_light", offset: 5 },
      window: { after: "05:00", before: "10:00" },
      devices: [{ device: "d2", sound: null, volume: null }],
    }),
    { enabled: false },
  ],
  ...(v06
    ? ([
        [
          alarmConfig({ id: "a6", name: "Pasta", when: { kind: "trigger", trigger: "t_kitchen", offset: 0 }, ring_asleep: false, conditions: { none: true },
            devices: [{ device: "d3", sound: null, volume: null }] }),
          {},
        ],
        [
          alarmConfig({ id: "c2", name: "Long nap", when: { kind: "countdown", minutes: 45 }, repeat: "once", ring_asleep: false, conditions: { none: true },
            devices: [{ device: "d1", sound: null, volume: null }] }),
          { enabled: false },
        ],
      ] as [AlarmConfig, { enabled?: boolean }][])
    : []),
];
alex.alarms = alexConfigs.map(([c, v]) => view(alex, c, v));
alex.trash = [{ config: alarmConfig({ id: "a9", name: "Nap", when: { kind: "clock", time: "15:30" }, repeat: "once" }), time: "15:30", repeat: "once" }];

const sam: Person = {
  ...structuredClone(alex),
  id: "sub_sam",
  name: "Sam",
  person: "person.sam",
  place: null,
  defaults: { ...alexDefaults, place: null },
  condition_sets: [],
  asleep_config: asleepView({ condition: "and", conditions: [], places: {} }, null),
  default_conditions: [],
  devices: [],
  actions: [],
  trash: [],
};
sam.alarms = [view(sam, alarmConfig({ id: "s1", name: "School", when: { kind: "clock", time: "06:30" }, repeat: "sun_thu" }))];

function refreshNext(person: Person): void {
  const next = person.alarms
    .filter((a) => a.enabled && a.next && person.defaults.alarms_on)
    .sort((a, b) => Date.parse(a.next!) - Date.parse(b.next!))[0];
  person.next = next
    ? {
        time: next.next!,
        name: next.config.name,
        kind: next.config.when.kind === "trigger" ? "trigger" : "clock",
        alarm_id: next.config.id,
        trigger: next.trigger,
        estimated: false,
        devices: next.effective.devices_text.replace(/^Rings on /, "").split(/, | and /),
      }
    : null;
  for (const t of hubTriggers) {
    t.used_by = [alex, sam].flatMap((p) =>
      p.alarms.filter((a) => a.config.when.kind === "trigger" && a.config.when.trigger === t.config.id).map((a) => ({ person: p.id, alarm: a.config.id, name: a.config.name })),
    );
  }
  for (const a of person.actions) {
    a.used_by = person.alarms.flatMap((x) =>
      x.config.actions.filter((y) => y.action === a.config.id).map((y) => ({ alarm: x.config.id, name: x.config.name, offset: y.offset })),
    );
  }
  const uses = (form: AlarmConditionsForm, id: string): boolean =>
    form === null ? person.default_conditions.includes(id) : "set" in form && form.set === id;
  for (const v of person.condition_sets) {
    v.used_by = person.alarms.flatMap((x) => [
      ...(uses(x.config.conditions, v.config.id) ? [{ alarm: x.config.id, name: x.config.name }] : []),
      ...x.config.actions
        .filter((e) => e.conditions && uses(e.conditions, v.config.id))
        .map((e) => ({ alarm: x.config.id, name: x.config.name, action: e.action })),
    ]);
  }
}

const ringState = params.get("ring") ?? "none";
if (ringState === "timer") {
  alex.state = "ringing";
  alex.ring = {
    ring_id: "r2",
    name: "Pasta",
    alarm: "a6",
    kind: "trigger",
    started: "2026-12-02T18:40:00+03:00",
    deadline: "2026-12-02T19:10:00+03:00",
    snooze_on: true,
    snoozes: 0,
    snooze_limit: 3,
    snoozes_left: 3,
    snoozed_until: null,
    snooze_minutes: 5,
    detail: "Kitchen timer finished",
    devices: ["Echo Show"],
  };
} else if (ringState !== "none") {
  alex.state = ringState === "snoozed" ? "snoozed" : "ringing";
  alex.ring = {
    ring_id: "r1",
    name: "Work",
    alarm: "a3",
    kind: "clock",
    started: "2026-12-02T06:00:00+03:00",
    deadline: "2026-12-02T06:30:00+03:00",
    snooze_on: true,
    snoozes: ringState === "snoozed" ? 1 : 0,
    snooze_limit: 3,
    snoozes_left: ringState === "snoozed" ? 2 : 3,
    snoozed_until: ringState === "snoozed" ? "2026-12-02T06:07:00+03:00" : null,
    snooze_minutes: 5,
    detail: null,
    devices: ["Alex's iPhone", "Bedside screen"],
  };
}

const snapshot: Snapshot = {
  loaded: true,
  failed: null,
  version: "0.4.0",
  admin,
  me: firstRun ? { person: null, setup: params.get("skipsetup") ? "skipped" : null, see_everyone: admin } : { person: "sub_alex", setup: "done", see_everyone: admin },
  hub: {
    sounds: ["Morning birds.wav", "Soft bells.mp3", "Soft bells iPhone.wav", "default"],
    typed: ["default"],
    panel: true,
    tts_engine: null,
    media_ok: true,
    home_zone: "zone.home",
    time_zone: "Europe/Istanbul",
    triggers: hubTriggers,
    places: hubPlaces,
    see_everyone: (params.get("see") ?? "").split(",").filter(Boolean),
  },
  appearance: {
    home: { accent: "theme", mode: "auto" },
    me: params.get("accent") || params.get("mode")
      ? { accent: params.get("accent") && params.get("accent") !== "theme" ? `#${params.get("accent")}` : "theme", mode: (params.get("mode") as "auto" | "light" | "dark") ?? "auto" }
      : null,
  },
  people: firstRun ? [] : [alex, sam],
};
snapshot.people.forEach(refreshNext);
refreshPlaces();

/** The places' counts and hints, as the integration sends them. */
function refreshPlaces(): void {
  for (const p of hubPlaces) {
    // A counterpart has the same label and kind (resolve_trigger).
    const key = (t: TriggerView): string => `${t.config.label.trim().toLowerCase()}|${t.config.kind}`;
    const here = hubTriggers.filter((t) => t.config.place === p.id).map(key);
    const placed = hubTriggers.filter((t) => t.config.place && t.config.place !== p.id && !here.includes(key(t)));
    p.triggers = here.length;
    p.people = snapshot.people.filter((x) => x.place === p.id).map((x) => x.name);
    p.missing = [...new Map(placed.map((t) => [t.config.label.trim().toLowerCase(), t.config.label.trim()])).values()];
  }
}

// ----- sounds -----

const help = {
  iphone: {
    formats: ["wav", "caf", "aiff"],
    steps: [
      "Download the sound on the iPhone with its download link and save it to Files.",
      "Open the Home Assistant Companion app: Settings, Companion App, Notifications, Sounds.",
      "Tap Import custom sound and choose the downloaded file.",
      "Restart the iPhone once, so iOS finds the new sound.",
    ],
    note: "iPhones play a custom .wav, .caf or .aiff sound, imported in the Companion app; another format plays the default sound instead.",
    rename_note: "The iPhone knows a sound by its file name: after a rename, import it again.",
  },
  android:
    "Android phones ring on the alarm stream with the sound chosen on the phone: Settings, Companion App, Notification channels, alarm_stream, Sound. The files of this folder play on media players, not on Android phones.",
  not_converted:
    "Uploads are stored as they are: Wake-up does not convert them, except the iPhone copy (a mono .wav of the whole sound, made with Home Assistant's ffmpeg).",
};

function soundFile(name: string, size: number, seconds: number): SoundFile {
  const lower = name.toLowerCase();
  const iphone = /\.(wav|caf|aiff?)$/.test(lower);
  return {
    name,
    size,
    seconds,
    type: lower.endsWith(".mp3") ? "audio/mpeg" : lower.endsWith(".wav") ? "audio/wav" : "audio/x-caf",
    playable: !lower.endsWith(".caf"),
    iphone_ok: iphone,
    media_id: `media-source://media_source/local/wakeup/${name}`,
    url: `/api/wakeup/sound/${encodeURIComponent(name)}?authSig=mock`,
  };
}

const files: SoundFile[] = [soundFile("Morning birds.wav", 1_200_000, 28), soundFile("Soft bells.mp3", 600_000, 41), soundFile("Soft bells iPhone.wav", 3_900_000, 41), soundFile("Rooster.ogg", 300_000, 9)];

function soundsList(): SoundsList {
  return {
    media_ok: true,
    reason: null,
    reason_text: null,
    folder_id: "media-source://media_source/local/wakeup",
    files: files.map((f) => ({ ...f })),
    typed: snapshot.hub.typed,
    sounds: snapshot.hub.sounds,
    types: { ".mp3": "audio/mpeg", ".wav": "audio/wav", ".caf": "audio/x-caf", ".aiff": "audio/aiff", ".ogg": "audio/ogg", ".flac": "audio/flac", ".m4a": "audio/mp4" },
    ffmpeg_ok: true,
    help: help as unknown as SoundsList["help"],
  };
}

const targets: Targets = {
  people: [
    { entity: "person.alex", name: "Alex", picture: null, added: !firstRun, user_id: params.get("nolink") ? null : "u1", phones: ["dev_alex_iphone"] },
    { entity: "person.sam", name: "Sam", picture: null, added: !firstRun, user_id: "u2", phones: [] },
    { entity: "person.riley", name: "Riley", picture: null, added: false, user_id: null, phones: [] },
  ],
  phones: [
    { device_id: "dev_alex_iphone", name: "Alex's phone", os: "ios" },
    { device_id: "dev_bedside_tablet", name: "Bedside screen", os: "android" },
    { device_id: "dev_guest_phone", name: "Guest phone", os: "android" },
  ],
  media_players: [
    { entity: "media_player.bedroom_speaker", name: "Bedroom speaker", alexa: false, announce: true, volume: true },
    { entity: "media_player.kitchen_speaker", name: "Kitchen speaker", alexa: false, announce: false, volume: true },
    { entity: "media_player.echo_show", name: "Echo Show", alexa: true, announce: true, volume: true },
    { entity: "media_player.echo_dot", name: "Echo Dot", alexa: true, announce: true, volume: true },
  ],
  sirens: [{ entity: "siren.hall_siren", name: "Hall siren", tones: ["chime", "alarm", "doorbell"] }],
  scripts: [{ entity: "script.wake_desktop", name: "Wake desktop" }],
  tts: [{ entity: "tts.home_voice", name: "Home voice" }],
  lights: [{ entity: "light.bedside_lamp", name: "Bedside lamp" }],
  areas: Object.values(areas).map((a) => ({ id: a.area_id, name: a.name })),
};

// ----- the fake connection -----

type Listener = (s: Snapshot) => void;
const listeners = new Set<Listener>();

function push(): void {
  for (const p of snapshot.people) {
    refreshAsleep(p);
    p.alarms = p.alarms.map((a) => view(p, a.config, {}, a));
  }
  snapshot.people.forEach(refreshNext);
  refreshPlaces();
  const copy = JSON.parse(JSON.stringify(snapshot)) as Snapshot;
  window.setTimeout(() => listeners.forEach((l) => l(copy)), 30);
}

function find(id: unknown): Person {
  const person = snapshot.people.find((p) => p.id === id);
  if (!person) throw { code: "not_found", message: "Person not found" };
  return person;
}

let counter = 100;
const newId = (): string => `n${(counter++).toString(16).padStart(7, "0")}`;

function labelFor(config: DeviceConfig): string {
  if (config.name) return config.name; // Wake-up's own name (RULES.md 19)
  if (config.entity?.startsWith("person.")) return `All of ${states[config.entity]?.attributes.friendly_name ?? "the person"}'s devices`;
  const phone = targets.phones.find((p) => p.device_id === config.device_id);
  if (phone) return phone.name;
  const all = [...targets.media_players, ...targets.sirens, ...targets.scripts];
  return all.find((t) => t.entity === config.entity)?.name ?? config.entity ?? "Device";
}

function condText(item: Record<string, unknown>): string {
  const name = (id: unknown): string => String(states[String(id)]?.attributes.friendly_name ?? id);
  if (item.condition === "state") return `${name(item.entity_id)} is ${String(item.state)}`;
  if (item.condition === "not") return `not (${condText((item.conditions as Record<string, unknown>[])[0])})`;
  if (item.condition === "numeric_state") return `${name(item.entity_id)} is ${item.above !== undefined ? `above ${item.above}` : `below ${item.below}`}`;
  if (item.condition === "zone") return `${name(item.entity_id)} is at ${name(item.zone)}`;
  if (item.condition === "time") return `between ${item.after} and ${item.before}`;
  return String(item.condition);
}

function condResult(item: Record<string, unknown>): boolean {
  const s = states[String(item.entity_id)]?.state;
  if (item.condition === "state") return s === item.state;
  if (item.condition === "not") return !condResult((item.conditions as Record<string, unknown>[])[0]);
  if (item.condition === "numeric_state") {
    const n = Number(s);
    return (item.above === undefined || n > Number(item.above)) && (item.below === undefined || n < Number(item.below));
  }
  if (item.condition === "zone") return s === "home" && item.zone === "zone.home";
  return true;
}

type Message = { type: string } & Record<string, unknown>;

function answer(msg: Message): unknown {
  switch (msg.type) {
    case "wakeup/alarm/add": {
      const person = find(msg.person);
      const fields = { ...(msg.alarm as Record<string, unknown>) };
      const { enabled, sound, ...rest } = fields as { enabled?: boolean; sound?: string } & Record<string, unknown>;
      const config = alarmConfig({ ...(rest as Partial<AlarmConfig>), id: newId() } as AlarmConfig);
      if (!config.name) config.name = `Alarm ${person.alarms.length + 1}`;
      person.alarms.push(view(person, config, { enabled: enabled ?? true, sound: sound ?? "random" }));
      return { alarm: config.id };
    }
    case "wakeup/alarm/update": {
      const person = find(msg.person);
      const index = person.alarms.findIndex((a) => a.config.id === msg.alarm);
      if (index < 0) throw { code: "not_found", message: "Alarm not found" };
      const old = person.alarms[index];
      const { enabled, sound, ...rest } = msg.changes as { enabled?: boolean; sound?: string } & Partial<AlarmConfig>;
      // Off clears a countdown's end; on starts it anew when it is not running (view()).
      // Any change drops a skipped ring (the back end's rule).
      person.alarms[index] = view(person, { ...old.config, ...rest }, { enabled, sound, skipped: null, ...(enabled === false ? { ends: null } : {}) }, old);
      return {};
    }
    case "wakeup/alarm/skip": {
      const person = find(msg.person);
      const alarm = person.alarms.find((a) => a.config.id === msg.alarm);
      if (!alarm) throw { code: "not_found", message: "Alarm not found" };
      const replace = (values: Parameters<typeof view>[2]): void => {
        person.alarms = person.alarms.map((a) => (a === alarm ? view(person, a.config, values, a) : a));
      };
      if (msg.skip === false) {
        if (!alarm.skipped) throw { code: "not_allowed", message: `${alarm.config.name} has no skipped ring` };
        replace({ skipped: null });
        return { skipped: null, off: false, undo: false };
      }
      const at = alarm.next;
      if (!at) throw { code: "not_allowed", message: `${alarm.config.name} has no ring planned` };
      if (alarm.config.repeat === "once" || alarm.config.when.kind === "countdown") {
        replace({ enabled: false, ends: null, skipped: null });
        return { skipped: at, off: true, undo: true };
      }
      replace({ skipped: at });
      return { skipped: at, off: false, undo: true };
    }
    case "wakeup/countdown/extend": {
      const person = find(msg.person);
      const alarm = person.alarms.find((a) => a.config.id === msg.alarm);
      if (!alarm) throw { code: "not_found", message: "Alarm not found" };
      if (!alarm.enabled || !alarm.ends || Date.parse(alarm.ends) <= Date.now()) {
        throw { code: "not_allowed", message: `${alarm.config.name} is not counting down` };
      }
      const ends = new Date(Date.parse(alarm.ends) + Number(msg.minutes) * 60_000).toISOString();
      person.alarms = person.alarms.map((a) => (a === alarm ? view(person, a.config, { ends }, a) : a));
      return { ends };
    }
    case "wakeup/alarm/delete": {
      const person = find(msg.person);
      const alarm = person.alarms.find((a) => a.config.id === msg.alarm);
      if (!alarm) throw { code: "not_found", message: "Alarm not found" };
      person.alarms = person.alarms.filter((a) => a !== alarm);
      person.trash.push({ config: alarm.config, time: alarm.time || "07:00", repeat: alarm.repeat });
      return { alarm: alarm.config.id };
    }
    case "wakeup/alarm/restore": {
      const person = find(msg.person);
      const item = msg.alarm ? person.trash.find((t) => t.config.id === msg.alarm) : person.trash[person.trash.length - 1];
      if (!item) throw { code: "not_found", message: "Nothing to restore" };
      person.trash = person.trash.filter((t) => t !== item);
      person.alarms.push(view(person, item.config));
      return { alarm: item.config.id };
    }
    case "wakeup/person/update": {
      const person = find(msg.person);
      const changes = msg.changes as Record<string, unknown>;
      for (const [key, value] of Object.entries(changes)) {
        if (key === "ring_on") for (const d of person.devices) d.on = (value as Record<string, boolean>)[d.key] ?? d.on;
        else if (key === "volume") for (const d of person.devices) d.volume = (value as Record<string, number>)[d.key] ?? d.volume;
        else if (key === "ring_sound") for (const d of person.devices) d.sound = (value as Record<string, string>)[d.key] ?? d.sound;
        else if (key === "action_on") for (const a of person.actions) a.on = (value as Record<string, boolean>)[a.config.id] ?? a.on;
        else if (key === "sound_on") Object.assign(person.sound_on, value);
        else (person.defaults as unknown as Record<string, unknown>)[key] = value;
        if (key === "place") person.place = value as string | null;
      }
      return {};
    }
    case "wakeup/condition_sets/set": {
      const person = find(msg.person);
      const sets = (msg.sets as (Omit<ConditionSetEntry, "id"> & { id?: string })[]).map((c) => ({ ...c, id: c.id ?? newId() }));
      const defaults = (msg.default_conditions as string[]).filter((i) => sets.some((c) => c.id === i) || !person.condition_sets.some((v) => v.config.id === i));
      if (!defaults.every((i) => sets.some((c) => c.id === i))) throw { code: "invalid_format", message: "A default condition is missing" };
      const names = sets.map((c) => c.name.trim().toLowerCase());
      if (new Set(names).size !== names.length) throw { code: "invalid_format", message: "Condition set names must be unique" };
      // As model.replace_condition_sets: a removed set an alarm or entry used becomes its own copy.
      const copied: string[] = [];
      const keep = <T extends AlarmConditionsForm>(form: T, where: string): T | ConditionSet => {
        if (!form || !("set" in form) || sets.some((c) => c.id === form.set)) return form;
        const old = person.condition_sets.find((v) => v.config.id === form.set)?.config;
        copied.push(where);
        return { condition: old?.condition ?? "and", conditions: structuredClone(old?.conditions ?? []) };
      };
      for (const a of person.alarms) {
        a.config.conditions = keep(a.config.conditions, a.config.name);
        for (const e of a.config.actions) {
          const name = person.actions.find((x) => x.config.id === e.action)?.config.name ?? e.action;
          e.conditions = keep(e.conditions, `${a.config.name}: ${name}`) as ConditionsForm;
        }
      }
      person.condition_sets = setViews(sets, defaults);
      person.default_conditions = defaults;
      return { copied };
    }
    case "wakeup/conditions/check": {
      const person = find(msg.person);
      const alarm = msg.alarm ? person.alarms.find((a) => a.config.id === msg.alarm) : undefined;
      const entry = alarm && msg.action ? alarm.config.actions.find((e) => e.action === msg.action) : undefined;
      if (alarm && !entry && !msg.set && !msg.conditions) {
        // The alarm's whole check: asleep's items first when it asks for asleep (#68).
        const parts = [...(alarm.config.ring_asleep ? [asleepNow(person)] : []), ...extraSets(person, alarm.config.conditions)];
        const items = parts.flatMap((c) => c.conditions).map((c) => ({ text: condText(c), result: condResult(c), frozen: false }));
        return { result: alarmCheck(person, alarm.config), assumed: false, items };
      }
      const set =
        (msg.conditions as ConditionSet | undefined) ??
        (msg.set ? formSet(person, { set: String(msg.set) }) : entry ? formSet(person, entry.conditions) : { condition: "and" as const, conditions: [] });
      const items = set.conditions.map((c) => ({ text: condText(c), result: condResult(c), frozen: false }));
      return { result: holds(set), assumed: false, items };
    }
    case "wakeup/asleep/set": {
      // As websocket asleep/set: entity states only, known places only.
      const person = find(msg.person);
      const asleep = msg.asleep as AsleepConfig;
      const entries = [asleep, ...Object.values(asleep.places)];
      const isState = (c: Record<string, unknown>): boolean =>
        c.condition === "state" || c.condition === "numeric_state" || (c.condition === "not" && (c.conditions as Record<string, unknown>[])?.length === 1 && (c.conditions as Record<string, unknown>[])[0].condition === "state");
      if (entries.some((e) => e.conditions.some((c) => !isState(c)))) throw { code: "invalid_format", message: "Asleep takes entity states only" };
      const unknown = Object.keys(asleep.places).find((id) => !hubPlaces.some((p) => p.id === id));
      if (unknown) throw { code: "invalid_format", message: `Unknown place ${unknown}` };
      person.asleep_config = asleepView(structuredClone(asleep), person.place);
      return {};
    }
    case "wakeup/triggers/set": {
      if (!admin) throw { code: "unauthorized", message: "Unauthorized" };
      const list = msg.triggers as TriggerConfig[];
      const unknown = list.find((c) => c.place && !hubPlaces.some((p) => p.id === c.place));
      if (unknown) throw { code: "invalid_format", message: `${unknown.label}: unknown place ${unknown.place}` };
      const kept = list.map((c) => {
        const config = { ...c, id: c.id ?? newId() } as TriggerConfig;
        const old = hubTriggers.find((t) => t.config.id === config.id);
        const entity = config.kind === "entity_time" ? config.entity : "";
        const value = config.kind === "entity_time" ? (config.attribute ? states[entity]?.attributes[config.attribute] : states[entity]?.state) : null;
        return trig(config, typeof value === "string" && !Number.isNaN(Date.parse(value)) ? value : null, { used_by: old?.used_by ?? [] });
      });
      const gone = hubTriggers.filter((t) => !kept.some((k) => k.config.id === t.config.id) && t.used_by.length);
      if (gone.length) throw { code: "not_allowed", message: `Still used by ${gone[0].used_by.map((u) => u.name).join(", ")}` };
      hubTriggers.splice(0, hubTriggers.length, ...kept);
      return {};
    }
    case "wakeup/triggers/add": {
      const c = { ...(msg.trigger as TriggerConfig), id: newId() } as TriggerConfig;
      if (c.place && !hubPlaces.some((p) => p.id === c.place)) throw { code: "invalid_format", message: `Unknown place ${c.place}` };
      if (hubTriggers.some((t) => t.config.place === c.place && t.config.label.toLowerCase() === c.label.toLowerCase())) {
        throw { code: "not_allowed", message: `${c.label} is already in that place` };
      }
      const value = c.kind === "entity_time" ? (c.attribute ? states[c.entity]?.attributes[c.attribute] : states[c.entity]?.state) : null;
      hubTriggers.push(trig(c, typeof value === "string" && !Number.isNaN(Date.parse(value)) ? value : null));
      return { trigger: c.id };
    }
    case "wakeup/entity/states": {
      const s = states[String(msg.entity_id)];
      if (!s) throw { code: "not_found", message: "Entity not found" };
      const domain = String(msg.entity_id).split(".")[0];
      const lists: string[] = [s.state];
      if (Array.isArray(s.attributes.options)) lists.push(...(s.attributes.options as string[]));
      if (Array.isArray(s.attributes.hvac_modes)) lists.push(...(s.attributes.hvac_modes as string[]));
      if (["binary_sensor", "switch", "light", "input_boolean", "script"].includes(domain)) lists.push("on", "off");
      if (domain === "cover") lists.push("open", "opening", "closed", "closing");
      if (domain === "person") lists.push("home", "not_home", "Work");
      const bad = new Set(["unknown", "unavailable"]);
      return { states: [...new Set(lists)].filter((x) => !bad.has(x)).slice(0, 50), recorded: true };
    }
    case "wakeup/setup/set":
      snapshot.me.setup = (msg.state as "done" | "skipped" | null) ?? null;
      return {};
    case "wakeup/places/add": {
      const name = String(msg.name).trim();
      if (!name || name.length > 40) throw { code: "invalid_format", message: "A place name has 1 to 40 characters" };
      if (hubPlaces.some((p) => p.name.toLowerCase() === name.toLowerCase())) throw { code: "not_allowed", message: `${name} exists` };
      const place = newId();
      hubPlaces.push({ id: place, name, triggers: 0, people: [], missing: [] });
      return { place };
    }
    case "wakeup/places/set": {
      if (!admin) throw { code: "unauthorized", message: "Unauthorized" };
      const list = (msg.places as { id?: string; name: string }[]).map((p) => ({ id: p.id ?? newId(), name: p.name }));
      const gone = hubTriggers.filter((t) => t.config.place && !list.some((p) => p.id === t.config.place));
      if (gone.length) throw { code: "not_allowed", message: `Still used by ${gone.map((t) => t.name).join(", ")}` };
      const acts = snapshot.people.flatMap((p) => p.actions.filter((a) => a.config.places?.some((id) => !list.some((x) => x.id === id))).map((a) => `${a.config.name} (${p.name})`));
      if (acts.length) throw { code: "not_allowed", message: `Still used by ${acts.join(", ")}` };
      for (const p of snapshot.people) {
        for (const id of Object.keys(p.asleep_config.config.places)) if (!list.some((x) => x.id === id)) delete p.asleep_config.config.places[id];
      }
      hubPlaces.splice(0, hubPlaces.length, ...list.map((p) => ({ ...p, triggers: 0, people: [], missing: [] })));
      return {};
    }
    case "wakeup/trigger/preview": {
      const c = msg.trigger as TriggerConfig;
      if (c.kind !== "entity_time") return { ok: true, value: null, next: null, error: null };
      const value = c.attribute ? states[c.entity]?.attributes[c.attribute] : states[c.entity]?.state;
      const ok = typeof value === "string" && !Number.isNaN(Date.parse(value));
      return { ok, value: value ?? null, next: ok ? value : null, error: ok ? null : "no time (unknown)" };
    }
    case "wakeup/actions/set": {
      const person = find(msg.person);
      const list = msg.actions as ActionConfig[];
      const timed = list.find((c) => ["offset", "when", "conditions"].some((k) => k in c));
      if (timed) throw { code: "invalid_format", message: `${timed.name}: offset, when and conditions belong to each alarm's entry` };
      const placed = list.find((c) => c.places !== undefined && c.places !== null && (!c.places.length || c.places.some((id) => !hubPlaces.some((p) => p.id === id))));
      if (placed) throw { code: "invalid_format", message: `${placed.name}: places must be known places, or null for every place` };
      person.actions = list.map((c) => {
        const config = { ...c, id: c.id ?? newId() };
        const old = person.actions.find((a) => a.config.id === config.id);
        const summary = config.kind === "service" ? (config.call?.action ?? "") : `${states[config.entities[0]]?.attributes.friendly_name ?? config.entities[0]}: ${config.kind}`;
        return act(config, old?.summary ?? summary, old?.on ?? true);
      });
      return {};
    }
    case "wakeup/action/test":
      return { result: "ok" };
    case "wakeup/devices/set": {
      const person = find(msg.person);
      person.devices = (msg.devices as DeviceConfig[]).map((c) => {
        const old = person.devices.find((d) => d.id === c.id);
        const id = c.id ?? `d${counter++}`;
        return old ? { ...old, config: { ...c, id }, label: labelFor(c) } : device(id, c, labelFor(c), { target: c.device_id ? "phone" : "media_player", os: c.device_id ? "android" : null, result: null });
      });
      return {};
    }
    case "wakeup/ring/stop": {
      const person = find(msg.person);
      person.state = "idle";
      person.ring = null;
      return { done: true };
    }
    case "wakeup/ring/snooze": {
      const person = find(msg.person);
      if (!person.ring || person.ring.snoozes_left < 1) return { done: false };
      person.state = "snoozed";
      person.ring.snoozes += 1;
      person.ring.snoozes_left -= 1;
      person.ring.snoozed_until = new Date(Date.now() + person.ring.snooze_minutes * 60_000).toISOString();
      return { done: true };
    }
    case "wakeup/ring/test":
      return {};
    case "wakeup/targets":
      return targets;
    case "config/auth/list":
      if (!admin) throw { code: "unauthorized", message: "Unauthorized" };
      return [
        { id: "u1", name: "Alex", system_generated: false, is_active: true },
        { id: "u2", name: "Sam", system_generated: false, is_active: true },
        { id: "u3", name: "Bedside tablet", system_generated: false, is_active: true },
        { id: "u_sys", name: "Supervisor", system_generated: true, is_active: true },
      ];
    case "wakeup/sounds/list":
      return soundsList();
    case "wakeup/sounds/rename": {
      const file = files.find((f) => f.name === msg.name);
      if (!file) throw { code: "not_found", message: "Sound not found" };
      const ext = file.name.slice(file.name.lastIndexOf("."));
      const name = String(msg.new_name).endsWith(ext) ? String(msg.new_name) : `${msg.new_name}${ext}`;
      Object.assign(file, soundFile(name, file.size, file.seconds ?? 0));
      snapshot.hub.sounds = snapshot.hub.sounds.map((s) => (s === msg.name ? name : s));
      return { name };
    }
    case "wakeup/sounds/iphone_copy": {
      const file = files.find((f) => f.name === msg.name);
      if (!file) throw { code: "not_found", message: "Sound not found" };
      const name = `${file.name.replace(/\.[^.]+$/, "")} iPhone.wav`;
      if (files.some((f) => f.name === name)) throw { code: "not_allowed", message: `${name} exists` };
      files.push(soundFile(name, file.size * 4, Math.min(29, file.seconds ?? 29)));
      snapshot.hub.sounds = [...files.map((f) => f.name), ...snapshot.hub.typed];
      return { name };
    }
    case "media_source/local_source/remove": {
      const index = files.findIndex((f) => f.media_id === msg.media_content_id);
      if (index >= 0) {
        snapshot.hub.sounds = snapshot.hub.sounds.filter((s) => s !== files[index].name);
        files.splice(index, 1);
      }
      return null;
    }
    case "wakeup/appearance/set": {
      if (msg.clear) {
        snapshot.appearance.me = null;
        return {};
      }
      const look = { accent: String(msg.accent), mode: msg.mode as "auto" | "light" | "dark" };
      if (msg.scope === "home") snapshot.appearance.home = look;
      else snapshot.appearance.me = look;
      return {};
    }
    case "wakeup/hub/update":
      Object.assign(snapshot.hub, msg.changes);
      if (Array.isArray((msg.changes as { typed?: string[] }).typed)) {
        snapshot.hub.sounds = [...files.map((f) => f.name), ...snapshot.hub.typed];
      }
      return {};
    case "wakeup/person/add": {
      // As websocket.py: an admin adds anyone (entity required), a user only the person linked to them.
      const linked = targets.people.find((p) => p.user_id === hass.user.id)?.entity;
      if (!admin && msg.entity && msg.entity !== linked) throw { code: "unauthorized", message: "You can add only the person linked to your user" };
      if (!admin && !linked) throw { code: "not_found", message: "No Home Assistant person is linked to your user: an admin has to create a Home Assistant person for you first" };
      const entity = admin ? msg.entity : linked;
      if (!entity) throw { code: "invalid_format", message: "Choose the person to add" };
      const target = targets.people.find((p) => p.entity === entity);
      if (!target) throw { code: "not_found", message: `Unknown person ${String(entity)}` };
      if (target.added) throw { code: "invalid_format", message: `${target.entity} is already added` };
      target.added = true;
      const id = `sub_${target.name.toLowerCase()}`;
      // As config_flow.new_person: no devices, alarms or actions, one empty default set.
      snapshot.people.push({
        ...structuredClone(sam),
        id,
        name: target.name,
        person: target.entity,
        place: null,
        defaults: { ...alexDefaults, place: null },
        condition_sets: [],
        asleep_config: asleepView({ condition: "and", conditions: [], places: {} }, null),
        default_conditions: [],
        alarms: [],
        devices: [],
        actions: [],
        trash: [],
        sound_on: {},
        next: null,
      });
      if (target.user_id === hass.user.id) snapshot.me.person = id;
      return { person: id };
    }
    case "wakeup/person/remove":
      snapshot.people = snapshot.people.filter((p) => p.id !== msg.person);
      return {};
    default:
      throw { code: "unknown_command", message: `Unknown command ${msg.type}` };
  }
}

const quiet = new Set(["config/auth/list", "wakeup/targets", "wakeup/sounds/list", "wakeup/conditions/check", "wakeup/trigger/preview", "wakeup/action/test"]);

// ----- Home Assistant's actions with their descriptions ("Any action", made up as HA describes them) -----

const sel = (kind: string, options: Record<string, unknown> = {}): Record<string, Record<string, unknown>> => ({ [kind]: options });
const services: Record<string, Record<string, ServiceDescription>> = {
  tts: {
    speak: {
      name: "Speak",
      description: "Speaks something using text-to-speech on a media player.",
      target: { entity: [{ domain: ["tts"] }] },
      fields: {
        media_player_entity_id: { name: "Media player", description: "Media players to play the message.", required: true, selector: sel("entity", { domain: "media_player", multiple: true }) },
        message: { name: "Message", description: "The text you want to convert into speech so that you can listen to it on your device.", required: true, example: "My name is hanna", selector: sel("text") },
        cache: { name: "Cache", description: "Stores this message locally so that when the text is requested again, the output can be produced more quickly.", default: true, selector: sel("boolean") },
        language: { name: "Language", description: "Language to use for speech generation.", selector: sel("language") },
        options: { name: "Options", description: "A dictionary containing integration-specific options.", advanced: true, selector: sel("object") },
      },
    },
  },
  media_player: {
    volume_set: {
      name: "Set volume",
      description: "Sets the volume level.",
      target: { entity: [{ domain: ["media_player"] }] },
      fields: { volume_level: { name: "Level", description: "The volume. 0 is inaudible, 1 is the maximum volume.", required: true, selector: sel("number", { min: 0, max: 1, step: 0.01 }) } },
    },
    play_media: {
      name: "Play media",
      description: "Starts playing specified media.",
      target: { entity: [{ domain: ["media_player"] }] },
      fields: {
        media: { name: "Media", description: "The media selected to play.", required: true, selector: sel("media") },
        enqueue: { name: "Enqueue", selector: sel("select", { options: ["play", "next", "add", "replace"] }) },
      },
    },
  },
  vacuum: { start: { name: "Start", description: "Starts or resumes the cleaning task.", target: { entity: [{ domain: ["vacuum"] }] }, fields: {} } },
  climate: {
    set_hvac_mode: {
      name: "Set HVAC mode",
      description: "Sets HVAC operation mode.",
      target: { entity: [{ domain: ["climate"] }] },
      fields: { hvac_mode: { name: "HVAC mode", description: "HVAC operation mode.", selector: sel("select", { options: ["off", "auto", "cool", "dry", "fan_only", "heat_cool", "heat"] }) } },
    },
  },
  light: {
    turn_on: {
      name: "Turn on",
      description: "Turns on one or more lights and adjusts their properties, even when they are turned on already.",
      target: { entity: [{ domain: ["light"] }] },
      fields: {
        transition: { name: "Transition", description: "Duration it takes to get to the next state.", selector: sel("number", { min: 0, max: 300, unit_of_measurement: "seconds" }) },
        brightness_pct: { name: "Brightness", description: "Number indicating the percentage of full brightness.", selector: sel("number", { min: 0, max: 100, unit_of_measurement: "%" }) },
        advanced_fields: {
          collapsed: true,
          fields: { color_temp_kelvin: { name: "Color temperature", description: "Color temperature in Kelvin.", selector: sel("color_temp", { unit: "kelvin", min: 2000, max: 6500 }) } },
        },
      },
    },
  },
  timer: {
    start: {
      name: "Start",
      description: "Starts a timer or restarts it with a provided duration.",
      target: { entity: [{ domain: ["timer"] }] },
      fields: { duration: { name: "Duration", description: "Custom duration to restart the timer with.", selector: sel("duration") } },
    },
  },
  input_datetime: {
    set_datetime: {
      name: "Set",
      description: "Sets the date and/or time.",
      target: { entity: [{ domain: ["input_datetime"] }] },
      fields: { time: { name: "Time", description: "The time to set.", selector: sel("time") } },
    },
  },
  notify: {
    mobile_app_alex_phone: {
      name: "Send a notification via mobile_app_alex_phone",
      description: "Sends a notification message using the mobile_app_alex_phone integration.",
      fields: {
        message: { name: "Message", required: true, selector: sel("text") },
        title: { name: "Title", selector: sel("text") },
        data: { name: "Data", selector: sel("object") },
      },
    },
  },
  remote: {
    send_command: {
      name: "Send command",
      description: "Sends a command or a list of commands to a device.",
      target: { entity: [{ domain: ["remote"] }] },
      fields: { command: { name: "Command", required: true, selector: sel("object") } },
    },
  },
  weather: { get_forecasts: { name: "Get forecasts", description: "Get weather forecasts.", target: { entity: [{ domain: ["weather"] }] }, fields: {}, response: { optional: false } } },
};
// Filler so the list searches a home of about 310 actions.
for (let i = 0; Object.values(services).reduce((n, d) => n + Object.keys(d).length, 0) < 310; i++) {
  const domain = ["switch", "fan", "input_boolean", "scene", "script", "automation", "homeassistant", "counter", "select", "number"][i % 10];
  services[domain] ??= {};
  services[domain][`action_${i}`] = { name: `${domain.replace("_", " ")} action ${i}`, description: "Made-up action of the harness.", fields: {} };
}

// As Home Assistant 2026.10: the descriptions carry no names; those are in the "services"
// translations, which the frontend loads on demand (loadBackendTranslation) and reads with localize.
const translations: Record<string, string> = {};
let servicesLoaded = false;
for (const [domain, list] of Object.entries(services)) {
  for (const [service, desc] of Object.entries(list)) {
    const base = `component.${domain}.services.${service}`;
    if (desc.name) translations[`${base}.name`] = desc.name;
    if (desc.description) translations[`${base}.description`] = desc.description;
    delete desc.name;
    delete desc.description;
    const strip = (fields: Record<string, ServiceField> | undefined): void => {
      for (const [key, field] of Object.entries(fields ?? {})) {
        if (field.name) translations[`${base}.fields.${key}.name`] = field.name;
        if (field.description) translations[`${base}.fields.${key}.description`] = field.description;
        delete field.name;
        delete field.description;
        strip(field.fields);
      }
    };
    strip(desc.fields);
  }
}

const hass = {
  services,
  localize(key: string): string {
    return key.includes(".services.") && !servicesLoaded ? "" : (translations[key] ?? "");
  },
  async loadBackendTranslation(category: string): Promise<void> {
    if (category === "services") servicesLoaded = true;
  },
  connection: {
    subscribeMessage<T>(callback: (m: T) => void, message: { type: string }): Promise<() => Promise<void>> {
      if (message.type !== "wakeup/subscribe") return Promise.reject({ code: "unknown_command", message: "Unknown command" });
      const listener = callback as unknown as Listener;
      listeners.add(listener);
      listener(JSON.parse(JSON.stringify(snapshot)) as Snapshot);
      return Promise.resolve(async () => {
        listeners.delete(listener);
      });
    },
    addEventListener(): void {},
    removeEventListener(): void {},
  },
  async callWS<T>(msg: Message): Promise<T> {
    const result = answer(msg);
    if (!quiet.has(msg.type)) push();
    return JSON.parse(JSON.stringify(result ?? null)) as T;
  },
  async fetchWithAuth(_path: string, init?: RequestInit): Promise<Response> {
    const body = init?.body;
    if (body instanceof FormData) {
      const file = body.get("file");
      if (file instanceof File) {
        files.push(soundFile(file.name, file.size, 10));
        snapshot.hub.sounds = [...files.map((f) => f.name), ...snapshot.hub.typed];
        push();
      }
    }
    return new Response("{}", { status: 200 });
  },
  states,
  entities,
  areas,
  devices: {},
  /** As Home Assistant's frontend: a translated state; here the value in words ("light_sleep" -> "Light sleep"). */
  formatEntityState(stateObj: State, state?: string): string {
    const value = state ?? stateObj.state;
    const words = value.replace(/_/g, " ");
    return value === "rem" ? "REM" : words.charAt(0).toUpperCase() + words.slice(1);
  },
  themes: { darkMode: params.get("theme") === "dark" },
  user: { id: "u1", name: "Alex", is_admin: admin },
};

// ----- mount and open the asked screen -----

async function typeQuery(el: WakeupApp): Promise<void> {
  const query = params.get("query");
  if (!query) return;
  await el.updateComplete;
  const picker = el.renderRoot.querySelector(".sheet wk-entity-picker, wk-entity-picker") as (HTMLElement & { query: string; open: boolean; updateComplete: Promise<unknown> }) | null;
  if (picker) {
    picker.query = query;
    picker.open = true;
    await picker.updateComplete;
  }
}

/** setup=<page>: open the flow (first run: it is open already) and press its Next with made-up answers. */
async function driveSetup(el: WakeupApp): Promise<void> {
  const page = Number(params.get("setup") ?? 0);
  if (!page) return;
  if (!el.flow) openSetup(el);
  await new Promise((r) => window.setTimeout(r, 300));
  const set = (c: Partial<NonNullable<WakeupApp["flow"]>>): void => {
    if (el.flow) el.flow = { ...el.flow, ...c };
  };
  const kind = params.get("setupkind");
  if (!firstRun) {
    // A run from Settings in the full home: show the asked page directly.
    set({ page, sub: (params.get("setupsub") as "changing" | null) ?? "choose", kind: kind === "clock" ? "clock" : "trigger" });
    return;
  }
  for (let at = 1; at < page; at++) {
    if (at === 3) {
      set({ kind: "trigger", sub: "changing", source: "sensor.city_a_fajr_prayer", name: "Fajr", differs: true, newPlace: "City A", offset: 20, before: true });
    }
    if (at === 5 && el.actDraft) {
      el.actDraft = {
        index: null,
        config: { name: "Lights on", kind: "light", entities: ["light.bedside_lamp"], areas: [], brightness_pct: 100, fade: { minutes: null, start_pct: 1, end_pct: 100, start_kelvin: 2200, end_kelvin: 5000 } },
      };
    }
    await setupNext(el);
    await new Promise((r) => window.setTimeout(r, 120));
  }
  if (page === 3) {
    if (kind === "clock") set({ kind: "clock" });
    else if (params.get("setupsub") === "changing") {
      set({ kind: "trigger", sub: "changing", source: "sensor.city_a_fajr_prayer", name: "Fajr", differs: true, newPlace: "City A", offset: 20, before: true });
    } else set({ kind: "trigger" });
  }
  if (page === 5 && el.actDraft) {
    el.actDraft = {
      index: null,
      config: { name: "Lights on", kind: "light", entities: ["light.bedside_lamp"], areas: [], brightness_pct: 100, fade: { minutes: null, start_pct: 1, end_pct: 100, start_kelvin: 2200, end_kelvin: 5000 } },
    };
    // setupmore=1: "+ Add another" twice (v0.5), so two made actions are listed above an empty form.
    if (params.get("setupmore")) {
      await addAnother(el);
      el.actDraft = { index: null, config: { name: "Turn AC off", kind: "climate", entities: ["climate.bedroom"], areas: [], hvac_mode: "off", temperature: null } };
      set({ actWhen: "at" });
      await addAnother(el);
    }
  }
  // setupplace=<name>: page 6's "+ New place" open with that name typed.
  const typed = params.get("setupplace");
  if (page === 6 && typed !== null) set({ placeName: typed });
  // asleepsheet=everywhere on setup=6: the person exists only now.
  if (page === 6 && params.get("asleepsheet") && el.person) openAsleep(el, el.person, null);
}

/**
 * The small cards (P6.S6): el=next|alarms|ringing (one card), el=cards (all three in a dashboard
 * column), el=editor (the card editor above a Next alarm card; cardtype=full: the full card's editor).
 * skip=<alarm id> skips that alarm's next ring first; person=<subentry id> is the card's person.
 */
const CARD_TAGS: Record<string, string> = { next: "wakeup-next-card", alarms: "wakeup-alarms-card", ringing: "wakeup-ringing-card" };

async function mountCards(kind: string): Promise<void> {
  const skip = params.get("skip");
  if (skip) await hass.callWS({ type: "wakeup/alarm/skip", person: alex.id, alarm: skip });
  const column = document.createElement("div");
  column.className = "dash";
  document.getElementById("panel-custom")?.append(column);
  document.body.classList.toggle("dark", params.get("theme") === "dark");
  const person = params.get("cardperson");
  const make = (tag: string): WakeupApp => {
    const el = document.createElement(tag) as unknown as WakeupApp;
    el.setConfig({ type: `custom:${tag}`, ...(person ? { person } : {}) });
    (el as unknown as { hass: unknown }).hass = hass;
    column.append(el as unknown as Node);
    return el;
  };
  const els: WakeupApp[] = [];
  if (kind === "editor") {
    const editor = document.createElement("wakeup-card-editor") as HTMLElement & { setConfig(c: unknown): void; hass: unknown };
    const full = params.get("cardtype") === "full";
    editor.setConfig({ type: full ? "custom:wakeup-card" : "custom:wakeup-next-card", ...(person ? { person } : {}), ...(full ? { mode: "ringing" } : {}) });
    editor.hass = hass;
    column.append(editor);
    els.push(make(CARD_TAGS.next));
  } else if (kind === "cards") {
    for (const tag of Object.values(CARD_TAGS)) els.push(make(tag));
  } else {
    els.push(make(CARD_TAGS[kind]));
  }
  await new Promise((r) => window.setTimeout(r, 400));
  await document.fonts.ready;
  for (const el of els) await el.updateComplete;
  document.body.dataset.ready = "1";
}

async function main(): Promise<void> {
  const cardKind = params.get("el") ?? "";
  if (cardKind in CARD_TAGS || cardKind === "cards" || cardKind === "editor") {
    await mountCards(cardKind);
    return;
  }
  // skip=<alarm id> (P6.S6): that alarm's next ring skipped first (the view's Skipped line and row note).
  const skip = params.get("skip");
  if (skip) await hass.callWS({ type: "wakeup/alarm/skip", person: alex.id, alarm: skip });
  const tag = params.get("el") === "card" ? "wakeup-card" : "wakeup-panel";
  const el = document.createElement(tag) as unknown as WakeupApp;
  if (tag === "wakeup-card") el.setConfig({ type: "custom:wakeup-card" });
  (el as unknown as { hass: unknown }).hass = hass;
  document.getElementById("panel-custom")?.append(el as unknown as Node);
  document.body.classList.toggle("dark", params.get("theme") === "dark");
  await el.updateComplete;
  const tab = params.get("tab") as Tab | null;
  if (tab) el.openTab(tab);
  await el.updateComplete;
  const editor = params.get("editor");
  if (editor) el.openEditor(editor === "new" ? null : editor);
  // whenkind=countdown (v0.6, with editor=new): the Countdown segment chosen, as a tap does.
  if (params.get("whenkind") === "countdown" && el.draft) pickWhen(el, el.draft, "countdown");
  // open=all|<sections>: the editor's sections unfolded (Q17; a saved alarm opens folded).
  const open = params.get("open");
  if (open && el.draft) el.draft = { ...el.draft, open: open === "all" ? [...SECTIONS] : open.split(",") };
  // ringasleep=0: the editor's "Ring only while asleep" off.
  if (params.get("ringasleep") === "0" && el.draft) el.draft = { ...el.draft, ring_asleep: false };
  // defaultsopen=1: Settings' Default conditions unfolded; asleepsheet=everywhere|<place id>: the asleep sheet.
  if (params.get("defaultsopen")) el.setUi("defaultsOpen", true);
  const asleepSheet = params.get("asleepsheet");
  if (asleepSheet && el.person) openAsleep(el, el.person, asleepSheet === "everywhere" ? null : asleepSheet);
  if (params.get("picker")) el.openPicker();
  if (params.get("addperson")) el.setUi("addPerson", true);
  if (params.get("removeperson")) el.setUi("removePerson", true);
  if (params.get("failed")) {
    // A reload that fails (v0.5): the view drops the last screen and says so.
    for (const l of listeners) l({ ...(JSON.parse(JSON.stringify(snapshot)) as Snapshot), loaded: false, people: [], failed: "Config entry not ready" });
  }
  if (params.get("restore")) el.sheet = "restore";
  if (params.get("look")) el.sheet = "look";
  if (params.get("pickaction")) el.sheet = "pick-action";
  if (params.get("adddevice")) {
    await el.loadTargets();
    el.setUi("addKind", params.get("addkind") ?? "speaker");
    el.sheet = "add-device";
  }
  const expand = params.get("expand");
  if (expand) {
    await el.loadTargets();
    el.setUi("device", expand);
  }
  // notify=<device id>: that phone's Notification sheet (P5.S3).
  const notifyFor = params.get("notify");
  const notifyDevice = alexDevices.find((d) => d.id === notifyFor);
  if (notifyDevice) {
    await el.loadSounds();
    el.notifyDraft = { device: notifyDevice.id, notify: { ...(notifyDevice.config.notify ?? {}) }, repeat: notifyDevice.config.repeat_seconds || null };
    el.sheet = "notify";
  }
  const helpFor = params.get("help");
  if (helpFor) el.setUi("help", helpFor);
  if (params.get("soundshelp")) {
    await el.loadSounds();
    el.sheet = "sounds-help";
  }
  const setSheet = params.get("set");
  if (setSheet) openSet(el, setSheet === "new" ? null : setSheet);
  const entry = params.get("entry");
  if (entry && el.draft) {
    const found = el.draft.actions.find((e) => e.action === entry);
    openEntry(el, found ?? { action: entry, offset: 0, when: null, conditions: null }, !found);
    const custom = params.get("entrycustom");
    if (custom && el.entDraft) el.entDraft = { ...el.entDraft, entry: { ...el.entDraft.entry, conditions: zoneHome } };
  }
  if (params.get("copyactions")) el.sheet = "copy-actions";
  const naming = params.get("setname");
  if (naming) el.setUi(el.entDraft ? "entrySetName" : "alarmSetName", naming);
  const condition = params.get("condition");
  if (condition) {
    const [where, which] = condition.split(":") as ["set" | "alarm" | "entry" | "asleep", string];
    const person = el.person;
    const set =
      where === "set" && el.setDraft
        ? { condition: el.setDraft.condition, conditions: el.setDraft.conditions }
        : where === "asleep" && el.asleepDraft
          ? { condition: el.asleepDraft.condition, conditions: el.asleepDraft.conditions }
          : person
          ? ownSet(el.draft?.conditions ?? null)
          : undefined;
    const index = which === "new" ? null : Number(which);
    openCondition(el, where, index === null ? null : (set?.conditions[index] ?? null), index);
    const kind = params.get("condkind");
    if (kind && el.condDraft) el.condDraft = { ...el.condDraft, kind: kind as "state" };
    const entity = params.get("condentity");
    if (entity && el.condDraft) {
      el.condDraft = { ...el.condDraft, entity, states: (params.get("condstates") ?? "").split(",").filter(Boolean), other: params.get("condother") };
      await loadConditionStates(el, entity);
    }
  }
  const placeSheet = params.get("placesheet");
  if (placeSheet) openPlace(el, placeSheet === "new" ? null : placeSheet);
  const trigger = params.get("trigger");
  if (trigger) {
    const preset = { place: params.get("trigplace") ?? undefined, label: params.get("triglabel") ?? undefined };
    openTrigger(el, trigger === "new" ? null : Number(trigger), preset);
    if (params.get("trignewplace") && el.trigDraft) el.trigDraft = { ...el.trigDraft, newPlace: params.get("trignewplace") };
    const kind = params.get("trigkind");
    if (kind && el.trigDraft) el.trigDraft = { ...el.trigDraft, kind: kind as "event", label: "Sunlight", entity: "sensor.outdoor_lux", when: "number", op: "above", value: "2000", forMinutes: 2 };
    // trigwhen=timer (v0.6): "A timer finishes" with the satellite's timer list chosen.
    if (params.get("trigwhen") === "timer" && el.trigDraft) {
      el.trigDraft = { ...el.trigDraft, kind: "event", label: "Living room voice timers", entity: "timer_list.living_room_satellite", when: "timer", op: "to", value: "" };
    }
  }
  const action = params.get("action");
  if (action) openAction(el, action === "new" ? null : Number(action));
  // actplaces=<place ids>: the action form's places; actnewplace=<name>: "+ New place" open.
  const actPlaces = params.get("actplaces");
  if (actPlaces !== null && el.actDraft) el.actDraft = { ...el.actDraft, config: { ...el.actDraft.config, places: actPlaces ? actPlaces.split(",") : null } };
  const actNew = params.get("actnewplace");
  if (actNew !== null && el.actDraft) el.actDraft = { ...el.actDraft, newPlace: actNew };
  // Light actions (P5.S4): lightdo=on, lightcolour=temperature|colour, lightentity=<light>, fademinutes=<n>.
  if (el.actDraft && (params.get("lightdo") || params.get("lightentity") || params.get("fademinutes"))) {
    const c = { ...el.actDraft.config };
    const entity = params.get("lightentity");
    if (entity) Object.assign(c, { entities: [entity], name: "Hall lights on" });
    if (params.get("lightdo") === "on") Object.assign(c, { fade: null, brightness_pct: 80 });
    const colour = params.get("lightcolour");
    if (colour === "temperature") Object.assign(c, { color_temp_kelvin: 3000, rgb_color: null });
    if (colour === "colour") Object.assign(c, { color_temp_kelvin: null, rgb_color: [255, 149, 0] });
    const minutes = params.get("fademinutes");
    if (minutes && c.kind === "light" && c.fade) c.fade = { ...c.fade, minutes: Number(minutes) };
    el.actDraft = { ...el.actDraft, config: c };
  }
  // "Any action": any=1 opens that part, service=<domain.service> chooses an action.
  if (params.get("any") && el.actDraft) {
    const service = params.get("service") ?? "";
    const data: Record<string, unknown> = service === "light.turn_on" ? { brightness_pct: 60, color_temp_kelvin: 3000 } : {};
    const target = service === "light.turn_on" ? { entity_id: ["light.bedside_lamp", "light.bedroom_ceiling"] } : {};
    el.actDraft = {
      ...el.actDraft,
      config: { ...el.actDraft.config, kind: "service", entities: [], areas: [], name: service ? (translations[`component.${service.replace(".", ".services.")}.name`] ?? "") : "", call: { action: service, target, data } },
    };
  }
  await driveSetup(el);
  // Wait for answers, previews and fonts, then tell the screenshot script.
  await new Promise((r) => window.setTimeout(r, 700));
  await typeQuery(el);
  await document.fonts.ready;
  await el.updateComplete;
  // sheetscroll=1: the open sheet scrolled to its end (the lower fields of a long form); 0.5: half way.
  if (params.get("sheetscroll")) {
    const sheet = el.renderRoot.querySelector(".sheet");
    // A number (0 to 1) scrolls that part of the way (the middle of a long form).
    const part = Number(params.get("sheetscroll"));
    if (sheet) sheet.scrollTop = part > 0 && part < 1 ? (sheet.scrollHeight - sheet.clientHeight) * part : sheet.scrollHeight;
  }
  document.body.dataset.ready = "1";
}

void main();
