/**
 * Development and screenshot harness: a fake `hass` with made-up people, alarms, devices and
 * sounds, answering the view's commands from memory. Bundled by `npm run dev:build` into dev/out.
 *
 * URL parameters: el=panel|card, tab=alarms|devices|sounds|wake|person, editor=<alarm id>|new,
 * picker=1, restore=1, adddevice=1, expand=<device id>, help=<sound name>, group=<group id>,
 * ring=ringing|snoozed|none, theme=light|dark (Home Assistant's dark mode), mode=auto|light|dark,
 * accent=theme|<hex without #>, admin=1|0, prayer=none (no Islamic Prayer Times entry), now=<ISO time>, person=<subentry id> (read by the view).
 */
import "../src/index";
import type { WakeupApp, Tab } from "../src/app";
import type {
  Alarm,
  Device,
  DeviceConfig,
  Group,
  GroupConfig,
  Person,
  Settings,
  Snapshot,
  SoundFile,
  SoundsList,
  Targets,
  TrashedAlarm,
} from "../src/types";

const params = new URLSearchParams(window.location.search);
const ZONE = "Europe/Istanbul"; // UTC+3 all year: the ISO times below use +03:00.

// A fixed clock, so screenshots show the same times.
const realDateNow = Date.now.bind(Date);
const startReal = realDateNow();
const startFake = Date.parse(
  params.get("now") ?? (params.get("ring") && params.get("ring") !== "none" ? "2026-12-02T06:02:00+03:00" : "2026-12-01T22:14:00+03:00"),
);
Date.now = () => startFake + (realDateNow() - startReal);

const admin = params.get("admin") !== "0";

function settings(extra: Partial<Settings> = {}): Settings {
  return {
    city: null,
    offset_fajr: 20,
    offset_dhuhr: 10,
    offset_jummah: 30,
    lights_lead: 10,
    prayer_fajr: true,
    prayer_dhuhr: false,
    prayer_jummah: true,
    ring_duration: "15",
    snooze_minutes: 5,
    snooze_limit: 3,
    ring_when_unknown: true,
    clock_alarms_on: true,
    prayer_alarms_on: true,
    use_sensor: {},
    ring_on: {},
    ring_sound: {},
    volume: {},
    sound_on: {},
    wake_on: {},
    ...extra,
  };
}

function device(
  id: string,
  config: DeviceConfig,
  label: string,
  extra: Partial<Device>,
): Device {
  const key = (config.device_id ?? config.entity ?? id).replace(/^[a-z_]+\./, "");
  return {
    id,
    config: { id, ...config },
    key,
    label,
    target: config.device_id ? "phone" : "media_player",
    os: null,
    on: true,
    sound: "random",
    volume: null,
    result: "ok",
    ...extra,
  };
}

function prayerRows(): Person["prayer"]["rows"] {
  return [
    { prayer: "fajr", enabled: true, offset: 20, prayer_time: "2026-12-02T04:52:00+03:00", alarm_time: "2026-12-02T04:32:00+03:00", estimated: false },
    { prayer: "dhuhr", enabled: false, offset: 10, prayer_time: "2026-12-02T11:55:00+03:00", alarm_time: null, estimated: false },
    { prayer: "jummah", enabled: true, offset: 30, prayer_time: "2026-12-04T11:50:00+03:00", alarm_time: "2026-12-04T11:20:00+03:00", estimated: false },
  ];
}

const alexDevices: Device[] = [
  device("d1", { device_id: "dev_alex_iphone", way: "phone" }, "Alex's phone", {
    target: "phone",
    os: "ios",
    sound: "Morning birds.wav",
    volume: 0.8,
  }),
  device("d2", { device_id: "dev_bedside_tablet", way: "phone", open_view: "sound_view", alarm_stream_max: true }, "Bedside screen", {
    target: "phone",
    os: "android",
  }),
  device("d3", { entity: "media_player.bedroom_speaker", way: "media" }, "Bedroom speaker", {
    volume: 0.4,
    result: "The speaker was unavailable",
  }),
  device("d4", { entity: "siren.hall_siren", way: "siren", tone: "chime" }, "Hall siren", { target: "siren", on: false }),
];

const alexGroups: Group[] = [
  {
    id: "g1",
    config: {
      id: "g1",
      name: "Bedroom lights",
      way: "lights",
      lights: ["light.bedroom_ceiling", "light.bedside_lamp"],
      light_areas: ["bedroom"],
      turn_off: [],
      only_when: [],
      brightness_pct: 100,
      color_temp_kelvin: 4000,
      transition: 30,
      fade: true,
      fade_start_pct: 1,
      fade_end_pct: 100,
      fade_start_kelvin: 2200,
      fade_end_kelvin: 4000,
      fade_minutes: 30,
    },
    on: true,
    fading: false,
  },
  { id: "g2", config: { id: "g2", name: "Coffee", way: "script", script: "script.coffee_machine" }, on: false, fading: false },
];

const ringState = params.get("ring") ?? "none";

const snapshot: Snapshot = {
  loaded: true,
  version: "0.2.0",
  admin,
  me: "sub_alex",
  hub: {
    sounds: ["Morning birds.wav", "Soft bells.mp3", "Rooster.caf", "Adhan short.mp3", "default", "Chime"],
    typed: ["default", "Chime"],
    panel: true,
    tts_engine: "tts.home_voice",
    media_ok: true,
    prayer_entry: "pt1",
    home_zone: "zone.home",
    cities: [
      { id: "pt1", title: "Hillview" },
      { id: "pt2", title: "Lakeside" },
    ],
    time_zone: ZONE,
  },
  appearance: {
    home: {
      accent: params.get("accent") && params.get("accent") !== "theme" ? `#${params.get("accent")}` : "theme",
      mode: (params.get("mode") as "auto" | "light" | "dark" | null) ?? "auto",
    },
    me: null,
  },
  people: [
    {
      id: "sub_alex",
      name: "Alex",
      person: "person.alex",
      picture: null,
      state: ringState === "ringing" ? "ringing" : ringState === "snoozed" ? "snoozed" : "idle",
      asleep: true,
      asleep_assumed: false,
      ring:
        ringState === "none"
          ? null
          : {
              ring_id: "r1",
              alarm: "Work",
              kind: "clock",
              prayer: null,
              started: "2026-12-02T06:00:00+03:00",
              deadline: "2026-12-02T06:15:00+03:00",
              snoozes: ringState === "snoozed" ? 1 : 0,
              snooze_limit: 3,
              snoozes_left: ringState === "snoozed" ? 2 : 3,
              snoozed_until: ringState === "snoozed" ? "2026-12-02T06:07:00+03:00" : null,
              snooze_minutes: 5,
              devices: ["phone", "bedside screen", "speaker"],
            },
      next: {
        time: "2026-12-02T04:32:00+03:00",
        name: "Fajr",
        kind: "prayer",
        prayer: "fajr",
        alarm_id: null,
        estimated: false,
        devices: ["phone", "bedside screen", "speaker"],
      },
      prayer: { city: null, city_name: null, home_city: true, rows: prayerRows() },
      settings: settings(),
      alarms: [
        { id: "a1", name: "Work", time: "06:00", repeat: "sun_thu", days: [], sound: "Morning birds.wav", enabled: true, next: "2026-12-02T06:00:00+03:00" },
        { id: "a2", name: "Weekend", time: "08:30", repeat: "fri_sat", days: [], sound: "Soft bells.mp3", enabled: false, next: null },
        { id: "a3", name: "Gym", time: "05:15", repeat: "once", days: [], sound: "random", enabled: false, next: null },
      ],
      trash: [{ id: "a0", name: "Nap", time: "14:00", repeat: "once", days: [] }],
      devices: alexDevices,
      groups: alexGroups,
      sensors: {
        asleep_mode: "any",
        sensors: [
          { entity: "binary_sensor.alex_bed", name: "Alex in bed", state: "on", use: true },
          { entity: "binary_sensor.alex_phone_charging", name: "Alex's phone charging", state: "off", use: false },
        ],
      },
    },
    {
      id: "sub_sam",
      name: "Sam",
      person: "person.sam",
      picture: null,
      state: "idle",
      asleep: null,
      asleep_assumed: true,
      ring: null,
      next: { time: "2026-12-02T06:45:00+03:00", name: "Work", kind: "clock", prayer: null, alarm_id: "s1", estimated: false, devices: ["Sam's phone"] },
      prayer: { city: null, city_name: null, home_city: true, rows: prayerRows() },
      settings: settings({ prayer_fajr: false, prayer_jummah: false }),
      alarms: [{ id: "s1", name: "Work", time: "06:45", repeat: "mon_fri", days: [], sound: "random", enabled: true, next: "2026-12-02T06:45:00+03:00" }],
      trash: [],
      devices: [device("d9", { device_id: "dev_sam_phone", way: "phone" }, "Sam's phone", { target: "phone", os: "android" })],
      groups: [],
      sensors: { asleep_mode: "any", sensors: [] },
    },
    {
      id: "sub_jordan",
      name: "Jordan",
      person: "person.jordan",
      picture: null,
      state: "idle",
      asleep: null,
      asleep_assumed: true,
      ring: null,
      next: null,
      prayer: { city: null, city_name: null, home_city: true, rows: prayerRows() },
      settings: settings({ prayer_fajr: false, prayer_jummah: false }),
      alarms: [],
      trash: [],
      devices: [],
      groups: [],
      sensors: { asleep_mode: "any", sensors: [] },
    },
  ],
};

const help = {
  iphone: {
    formats: ["wav", "caf", "aiff"],
    max_seconds: 30,
    steps: [
      "Download the sound on the iPhone with its download link and save it to Files.",
      "Open the Home Assistant Companion app: Settings, Companion App, Notifications, Sounds.",
      "Tap Import custom sound and choose the downloaded file.",
      "Restart the iPhone once, so iOS finds the new sound.",
    ],
    note:
      "Critical alerts play at most 30 seconds of a .wav, .caf or .aiff sound: a longer sound is cut at 30 seconds, and other formats play the default sound.",
    rename_note: "The iPhone knows a sound by its file name: after a rename, import it again.",
  },
  android:
    "Android phones ring on the alarm stream with the sound chosen on the phone: Settings, Companion App, Notification channels, alarm_stream, Sound. The files of this folder play on media players, not on Android phones.",
};

const files: SoundFile[] = [
  soundFile("Morning birds.wav", 1_200_000, 28),
  soundFile("Soft bells.mp3", 600_000, 41),
  soundFile("Rooster.caf", 300_000, 9),
  soundFile("Adhan short.mp3", 1_100_000, 24),
];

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
    too_long: seconds > 30,
    media_id: `media-source://media_source/local/wakeup/${name}`,
    url: `/api/wakeup/sound/${encodeURIComponent(name)}?authSig=mock`,
  };
}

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
    iphone_max_seconds: 30,
    help: help as unknown as SoundsList["help"],
  };
}

const targets: Targets = {
  people: [
    { entity: "person.alex", name: "Alex", picture: null, added: true },
    { entity: "person.sam", name: "Sam", picture: null, added: true },
    { entity: "person.jordan", name: "Jordan", picture: null, added: true },
    { entity: "person.riley", name: "Riley", picture: null, added: false },
  ],
  phones: [
    { device_id: "dev_alex_iphone", name: "Alex's phone", os: "ios" },
    { device_id: "dev_bedside_tablet", name: "Bedside screen", os: "android" },
    { device_id: "dev_guest_phone", name: "Guest phone", os: "android" },
  ],
  media_players: [
    { entity: "media_player.bedroom_speaker", name: "Bedroom speaker", alexa: false, announce: true, volume: true },
    { entity: "media_player.kitchen_speaker", name: "Kitchen speaker", alexa: false, announce: false, volume: true },
    { entity: "media_player.echo_dot", name: "Echo Dot", alexa: true, announce: true, volume: true },
  ],
  sirens: [{ entity: "siren.hall_siren", name: "Hall siren", tones: ["chime", "alarm", "doorbell"] }],
  scripts: [
    { entity: "script.coffee_machine", name: "Coffee machine" },
    { entity: "script.open_blinds", name: "Open the blinds" },
  ],
  tts: [{ entity: "tts.home_voice", name: "Home voice" }],
  lights: [
    { entity: "light.bedroom_ceiling", name: "Bedroom ceiling" },
    { entity: "light.bedside_lamp", name: "Bedside lamp" },
    { entity: "light.hall", name: "Hall" },
  ],
  areas: [
    { id: "bedroom", name: "Bedroom" },
    { id: "kitchen", name: "Kitchen" },
  ],
  binary_sensors: [
    { entity: "binary_sensor.alex_bed", name: "Alex in bed" },
    { entity: "binary_sensor.alex_phone_charging", name: "Alex's phone charging" },
    { entity: "binary_sensor.bedroom_motion", name: "Bedroom motion" },
  ],
  entities: [
    { entity: "switch.night_light", name: "Night light" },
    { entity: "input_boolean.workday", name: "Workday" },
  ],
};

if (params.get("prayer") === "none") {
  snapshot.hub.prayer_entry = null;
  snapshot.hub.cities = [];
  for (const person of snapshot.people) {
    for (const row of person.prayer.rows) {
      row.prayer_time = null;
      row.alarm_time = null;
    }
    if (person.next?.kind === "prayer") person.next = null;
  }
}

// ----- the fake connection -----

type Listener = (s: Snapshot) => void;
const listeners = new Set<Listener>();

function push(): void {
  const copy = JSON.parse(JSON.stringify(snapshot)) as Snapshot;
  window.setTimeout(() => listeners.forEach((l) => l(copy)), 30);
}

function find(id: unknown): Person {
  const person = snapshot.people.find((p) => p.id === id);
  if (!person) throw { code: "not_found", message: "Person not found" };
  return person;
}

let counter = 100;

function applySettings(person: Person, changes: Partial<Settings>): void {
  for (const [key, value] of Object.entries(changes) as [keyof Settings, unknown][]) {
    const current = person.settings[key];
    if (current && typeof current === "object" && value && typeof value === "object") {
      Object.assign(current, value);
    } else {
      (person.settings as unknown as Record<string, unknown>)[key] = value;
    }
  }
  for (const d of person.devices) {
    if (d.key in person.settings.ring_on) d.on = person.settings.ring_on[d.key];
    if (d.key in person.settings.volume) d.volume = person.settings.volume[d.key];
    if (d.key in person.settings.ring_sound) d.sound = person.settings.ring_sound[d.key];
  }
  for (const g of person.groups) if (g.id in person.settings.wake_on) g.on = person.settings.wake_on[g.id];
  for (const s of person.sensors.sensors) if (s.entity in person.settings.use_sensor) s.use = person.settings.use_sensor[s.entity];
  for (const row of person.prayer.rows) {
    row.enabled = person.settings[`prayer_${row.prayer}`];
    row.offset = person.settings[`offset_${row.prayer}`];
    row.alarm_time = row.enabled && row.prayer_time
      ? new Date(Date.parse(row.prayer_time) - row.offset * 60_000).toISOString()
      : null;
  }
}

function labelFor(config: DeviceConfig): string {
  const phone = targets.phones.find((p) => p.device_id === config.device_id);
  if (phone) return phone.name;
  const all = [...targets.media_players, ...targets.sirens, ...targets.scripts];
  return all.find((t) => t.entity === config.entity)?.name ?? config.entity ?? "Device";
}

type Message = { type: string } & Record<string, unknown>;

function answer(msg: Message): unknown {
  switch (msg.type) {
    case "wakeup/alarm/add": {
      const person = find(msg.person);
      const alarm: Alarm = {
        id: `a${counter++}`,
        name: String(msg.name ?? ""),
        time: String(msg.time),
        repeat: (msg.repeat as Alarm["repeat"]) ?? "once",
        days: (msg.days as Alarm["days"]) ?? [],
        sound: String(msg.sound ?? "random"),
        enabled: msg.enabled !== false,
        next: null,
      };
      person.alarms.push(alarm);
      return { alarm: alarm.id };
    }
    case "wakeup/alarm/update": {
      const person = find(msg.person);
      const alarm = person.alarms.find((a) => a.id === msg.alarm);
      if (!alarm) throw { code: "not_found", message: "Alarm not found" };
      Object.assign(alarm, msg.changes);
      return {};
    }
    case "wakeup/alarm/delete": {
      const person = find(msg.person);
      const alarm = person.alarms.find((a) => a.id === msg.alarm);
      if (!alarm) throw { code: "not_found", message: "Alarm not found" };
      person.alarms = person.alarms.filter((a) => a !== alarm);
      const trashed: TrashedAlarm = { id: alarm.id, name: alarm.name, time: alarm.time, repeat: alarm.repeat, days: alarm.days };
      person.trash.push(trashed);
      return { alarm: alarm.id };
    }
    case "wakeup/alarm/restore": {
      const person = find(msg.person);
      const item = msg.alarm ? person.trash.find((t) => t.id === msg.alarm) : person.trash[person.trash.length - 1];
      if (!item) throw { code: "not_found", message: "Nothing to restore" };
      person.trash = person.trash.filter((t) => t !== item);
      person.alarms.push({ ...item, sound: "random", enabled: true, next: null });
      return { alarm: item.id };
    }
    case "wakeup/person/update":
      applySettings(find(msg.person), msg.changes as Partial<Settings>);
      return {};
    case "wakeup/person/add": {
      const target = targets.people.find((p) => p.entity === msg.entity);
      if (!target) throw { code: "not_found", message: "Person not found" };
      target.added = true;
      const id = `sub_${target.name.toLowerCase()}`;
      const copy = JSON.parse(JSON.stringify(snapshot.people[2])) as Person;
      snapshot.people.push({ ...copy, id, name: target.name, person: target.entity });
      return { person: id };
    }
    case "wakeup/person/remove":
      snapshot.people = snapshot.people.filter((p) => p.id !== msg.person);
      return {};
    case "wakeup/devices/set": {
      const person = find(msg.person);
      const configs = msg.devices as DeviceConfig[];
      person.devices = configs.map((c, i) => {
        const old = person.devices.find((d) => d.id === c.id);
        const id = c.id ?? `d${counter++}`;
        return old
          ? { ...old, config: { ...c, id } }
          : device(id, c, labelFor(c), { target: c.device_id ? "phone" : "media_player", os: c.device_id ? "android" : null, result: null, on: i >= 0 });
      });
      return {};
    }
    case "wakeup/groups/set": {
      const person = find(msg.person);
      person.groups = (msg.groups as GroupConfig[]).map((c) => {
        const id = c.id ?? `g${counter++}`;
        const old = person.groups.find((g) => g.id === id);
        return { id, config: { ...c, id }, on: old?.on ?? true, fading: false };
      });
      return {};
    }
    case "wakeup/sensors/set": {
      const person = find(msg.person);
      const list = msg.asleep_sensors as string[];
      person.sensors = {
        asleep_mode: msg.asleep_mode as "any" | "all",
        sensors: list.map((entity) => {
          const old = person.sensors.sensors.find((s) => s.entity === entity);
          const name = targets.binary_sensors.find((b) => b.entity === entity)?.name ?? entity;
          return old ?? { entity, name, state: "off", use: true };
        }),
      };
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
      if (!admin) throw { code: "unauthorized", message: "Unauthorized" };
      return targets;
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
    default:
      throw { code: "unknown_command", message: `Unknown command ${msg.type}` };
  }
}

const hass = {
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
    if (msg.type !== "wakeup/targets" && msg.type !== "wakeup/sounds/list") push();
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
  themes: { darkMode: params.get("theme") === "dark" },
  user: { id: "u1", name: "Alex", is_admin: admin },
};

// ----- mount and open the asked screen -----

async function main(): Promise<void> {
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
  if (params.get("picker")) el.openPicker();
  if (params.get("restore")) el.sheet = "restore";
  if (params.get("adddevice")) {
    el.sheet = "add-device";
    await el.loadTargets();
  }
  const expand = params.get("expand");
  if (expand) {
    await el.loadTargets();
    el.setUi("device", expand);
  }
  const helpFor = params.get("help");
  if (helpFor) el.setUi("help", helpFor);
  const group = params.get("group");
  if (group) {
    await el.loadTargets();
    const person = el.person;
    const index = person?.groups.findIndex((g) => g.id === group) ?? -1;
    if (person && index >= 0) el.groupDraft = { index, config: { ...person.groups[index].config } };
  }
  // Wait for answers and fonts, then tell the screenshot script.
  await new Promise((r) => window.setTimeout(r, 150));
  await document.fonts.ready;
  await el.updateComplete;
  document.body.dataset.ready = "1";
}

void main();
