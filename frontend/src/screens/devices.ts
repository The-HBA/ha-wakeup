/** Devices tab: ring devices, their way options, volume and sound, test, remove, and "Add a device". */
import { html, nothing, type TemplateResult } from "lit";
import type { WakeupApp } from "../app";
import type { Device, DeviceConfig, Person, Way } from "../types";
import type { PickItem } from "../entity-picker";
import { possessive, soundLabel } from "../format";
import { icon, type IconName } from "../icons";
import { section, segments, select, toggle } from "../ui";
import { renderSounds } from "./sounds";

const WAY_ICON: Record<Way, IconName> = {
  phone: "phone",
  media: "speaker",
  tts: "voice",
  siren: "siren",
  alexa: "speaker",
  script: "script",
};

const DEFAULT_MESSAGE = "Good morning {name}. It is {time}.";

/** Some of Amazon's built-in Alexa sounds (an Echo plays these, not uploads); any other ID can be typed. */
export const ALEXA_SOUNDS: { id: string; label: string }[] = [
  { id: "amzn_sfx_church_bell_1x_02", label: "Church bell" },
  { id: "amzn_sfx_doorbell_chime_01", label: "Doorbell chime" },
  { id: "amzn_sfx_bell_short_chime_02", label: "Short chime" },
  { id: "amzn_sfx_trumpet_bugle_04", label: "Bugle" },
  { id: "amzn_sfx_rooster_crow_01", label: "Rooster" },
  { id: "amzn_sfx_birds_chirping_01", label: "Birds" },
  { id: "amzn_sfx_buzzer_small_01", label: "Buzzer" },
  { id: "amzn_sfx_clock_ticking_01", label: "Clock ticking" },
];

/** An Echo set to play an Alexa sound (`alexa_type: sound`, #46). */
export function isAlexaSound(d: Device): boolean {
  return d.config.way === "alexa" && d.config.alexa_type === "sound";
}

export function alexaLabel(id: string): string {
  return ALEXA_SOUNDS.find((s) => s.id === id)?.label ?? id;
}

function isAndroid(d: Device): boolean {
  return d.config.way === "phone" && d.os === "android";
}

/** Ways that play one of the hub's sounds (an iPhone plays the sound's file name). */
function hasSound(d: Device): boolean {
  const way = d.config.way;
  return way === "media" || way === "script" || (way === "phone" && d.os !== "android");
}

function hasVolume(d: Device): boolean {
  const way = d.config.way;
  return way === "media" || way === "tts" || way === "siren" || (way === "phone" && d.os === "ios");
}

export function wayText(d: Device): string {
  switch (d.config.way) {
    case "phone":
      if (d.os === "ios") return "iPhone critical alert";
      if (d.os === "android") {
        return d.config.open_view === "sound" ? "Android alarm" : "Android alarm, opens this view";
      }
      return d.target === "person" ? "Every device of the person with the Companion app" : "Phone notification";
    case "media":
      return "Media player plays a sound";
    case "tts":
      return "Speaks a message";
    case "siren":
      return "Siren";
    case "alexa":
      if (d.config.alexa_type === "sound") return "Alexa sound";
      return d.config.alexa_type === "tts" ? "Alexa speaks" : "Alexa announcement";
    case "script":
      return "Runs a script";
  }
}

function detailText(app: WakeupApp, d: Device): string {
  const parts: string[] = [];
  if (isAndroid(d)) parts.push("Sound set on the device");
  const sound = app.val(`ring_sound:${d.key}`, d.sound);
  if (hasSound(d)) parts.push(sound === "random" ? "Random sound" : soundLabel(sound));
  const volume = app.val(`volume:${d.key}`, d.volume);
  if (hasVolume(d) && volume !== null) parts.push(`volume ${Math.round(volume * 100)}\u00a0%`);
  if (d.config.way === "siren" && d.config.tone) parts.push(`Tone: ${d.config.tone}`);
  if (isAlexaSound(d)) parts.push(alexaLabel(d.config.sounds?.[0] ?? ALEXA_SOUNDS[0].id));
  else if (d.config.way === "tts" || d.config.way === "alexa") parts.push(`"${d.config.message ?? DEFAULT_MESSAGE}"`);
  return parts.join(" · ");
}

async function saveDevices(app: WakeupApp, person: Person, devices: DeviceConfig[]): Promise<boolean> {
  return !!(await app.call("wakeup/devices/set", { person: person.id, devices }));
}

/** Change one device's stored config and send the whole list. */
function change(app: WakeupApp, person: Person, device: Device, changes: Partial<DeviceConfig>): void {
  const devices = person.devices.map((d) => (d.id === device.id ? { ...d.config, ...changes } : d.config));
  void saveDevices(app, person, devices);
}

async function remove(app: WakeupApp, person: Person, device: Device): Promise<void> {
  const before = person.devices.map((d) => d.config);
  const after = person.devices.filter((d) => d.id !== device.id).map((d) => d.config);
  if (!(await saveDevices(app, person, after))) return;
  app.setUi("device", null);
  app.undo(`Removed ${device.label}`, () => void saveDevices(app, person, before));
}

function expanded(app: WakeupApp, person: Person, d: Device): TemplateResult {
  const admin = app.admin;
  const volume = app.val(`volume:${d.key}`, d.volume);
  const pct = volume === null ? 100 : Math.round(volume * 100);
  const hub = app.snapshot?.hub;
  const sounds = [{ value: "random", label: "Random" }, ...(hub?.sounds ?? []).map((s) => ({ value: s, label: soundLabel(s) }))];
  const sound = app.val(`ring_sound:${d.key}`, d.sound);
  const tones = app.targets?.sirens.find((s) => s.entity === d.config.entity)?.tones ?? [];
  return html`<div class="exp" id="dev-${d.id}">
    ${isAndroid(d) && admin
      ? html`<span class="lbl">When it rings</span>
          ${segments(
            [
              { value: "sound", label: "Sound only" },
              { value: "sound_view", label: "Sound and open the view" },
            ],
            d.config.open_view ?? "sound_view",
            (v) => change(app, person, d, { open_view: v }),
            "When it rings",
          )}
          <div class="f row0 tight">
            <span class="s">Alarm volume to full before it rings</span>
            ${toggle(d.config.alarm_stream_max ?? true, "Alarm volume to full", (v) =>
              change(app, person, d, { alarm_stream_max: v }),
            )}
          </div>`
      : nothing}
    ${hasVolume(d)
      ? html`<label class="lbl" for="vol-${d.id}">Volume <span class="num">${pct} %</span></label>
          <input
            id="vol-${d.id}"
            class="slider"
            type="range"
            min="0"
            max="100"
            step="5"
            .value=${String(pct)}
            style="--val: ${pct}%"
            @input=${(e: Event) => {
              const input = e.target as HTMLInputElement;
              input.style.setProperty("--val", `${input.value}%`);
            }}
            @change=${(e: Event) => {
              const v = parseInt((e.target as HTMLInputElement).value, 10) / 100;
              void app.setSettings({ volume: { [d.key]: v } }, `volume:${d.key}`, v);
            }}
          />`
      : nothing}
    ${hasSound(d)
      ? html`<span class="lbl">Sound</span>
          ${select(sound, sounds, (v) => void app.setSettings({ ring_sound: { [d.key]: v } }, `ring_sound:${d.key}`, v), "Sound")}`
      : nothing}
    ${admin && (d.config.way === "tts" || (d.config.way === "alexa" && !isAlexaSound(d)))
      ? html`<label class="lbl" for="msg-${d.id}">Message</label>
          <input
            id="msg-${d.id}"
            class="in"
            .value=${d.config.message ?? DEFAULT_MESSAGE}
            @change=${(e: Event) => change(app, person, d, { message: (e.target as HTMLInputElement).value })}
          />
          <div class="s">{name}, {alarm} and {time} are filled in.</div>`
      : nothing}
    ${admin && d.config.way === "alexa"
      ? html`<span class="lbl">Alexa</span>
          ${segments(
            [
              { value: "announce", label: "Announce" },
              { value: "tts", label: "Speak" },
              { value: "sound", label: "Alexa sound" },
            ],
            d.config.alexa_type ?? "announce",
            (v) => change(app, person, d, { alexa_type: v }),
            "Alexa",
          )}
          ${isAlexaSound(d)
            ? html`<span class="lbl">Sound</span>
                ${select(
                  d.config.sounds?.[0] ?? ALEXA_SOUNDS[0].id,
                  [
                    ...ALEXA_SOUNDS.map((x) => ({ value: x.id, label: x.label })),
                    ...(d.config.sounds?.[0] && !ALEXA_SOUNDS.some((x) => x.id === d.config.sounds?.[0])
                      ? [{ value: d.config.sounds[0], label: d.config.sounds[0] }]
                      : []),
                  ],
                  (v) => change(app, person, d, { sounds: [v] }),
                  "Alexa sound",
                )}
                <div class="s">An Echo plays Alexa's own sounds (Amazon's built-in ones), not the sounds you upload. Each alarm can pick another.</div>`
            : html`<div class="s">An Echo cannot play uploaded sounds; choose Alexa sound for one of Amazon's built-in sounds.</div>`}`
      : nothing}
    ${admin && d.config.way === "siren" && tones.length
      ? html`<span class="lbl">Tone</span>
          ${select(
            d.config.tone ?? "",
            [{ value: "", label: "The siren's default" }, ...tones.map((t) => ({ value: t, label: t }))],
            (v) => change(app, person, d, { tone: v || undefined }),
            "Tone",
          )}`
      : nothing}
    <div class="exp-btns">
      <button class="btn" data-action="test-device" @click=${() => void app.testRing(d.id)}>Test this device</button>
      ${app.mayChange(person) ? html`<button class="btn ghost" @click=${() => void remove(app, person, d)}>Remove</button>` : nothing}
    </div>
  </div>`;
}

function deviceRow(app: WakeupApp, person: Person, d: Device): TemplateResult {
  const key = `ring_on:${d.key}`;
  const on = app.val(key, d.on);
  const open = app.ui.device === d.id;
  const failed = d.result && d.result !== "ok" ? d.result : null;
  return html`<div class="row dev ${on ? "" : "off"} ${open ? "open" : ""}">
      <button
        class="rowbtn devbtn"
        data-device=${d.id}
        aria-expanded=${open ? "true" : "false"}
        aria-controls="dev-${d.id}"
        @click=${() => {
          app.setUi("device", open ? null : d.id);
          if (!open && app.mayChange(person)) void app.loadTargets();
        }}
      >
        <span class="dk">${icon(WAY_ICON[d.config.way])}</span>
        <span class="rl">
          <span class="pn">${d.label}</span>
          <span class="s">${wayText(d)}</span>
          <span class="s2">${detailText(app, d)}</span>
          ${failed ? html`<span class="s2 warn">Last ring: ${failed}</span>` : nothing}
        </span>
      </button>
      ${toggle(on, `${d.label} rings`, (v) => void app.setSettings({ ring_on: { [d.key]: v } }, key, v))}
    </div>
    ${open ? expanded(app, person, d) : nothing}`;
}

export function renderDevices(app: WakeupApp, person: Person): TemplateResult {
  const add = (): void => {
    app.sheet = "add-device";
    void app.loadTargets(true);
  };
  return html`
    ${section(
      `Ring devices for ${person.name}`,
      app.mayChange(person) ? html`<button class="lnk" data-action="add-device" @click=${add}>+ Add a device</button>` : nothing,
    )}
    ${person.devices.length
      ? html`<div class="card">${person.devices.map((d) => deviceRow(app, person, d))}</div>`
      : html`<div class="card pad s">
          No ring device chosen: Wake-up rings all of ${possessive(person.name)} devices with the Companion app.
          ${app.mayChange(person) ? html`<button class="lnk inl" @click=${add}>Add a phone, speaker, TTS, siren, Alexa or script.</button>` : nothing}
        </div>`}
    <div class="hint">These are the devices an alarm can ring. Each alarm picks which ones, and a sound for each.
      If nothing can ring, Wake-up shows a notification in Home Assistant.</div>
    ${renderSounds(app, person)}
  `;
}

type Kind = "phone" | "speaker" | "tts" | "siren" | "alexa" | "script";

const KINDS: { value: Kind; label: string }[] = [
  { value: "phone", label: "Phone" },
  { value: "speaker", label: "Speaker" },
  { value: "tts", label: "TTS" },
  { value: "siren", label: "Siren" },
  { value: "alexa", label: "Alexa" },
  { value: "script", label: "Script" },
];

/** "Add a device": a kind, then one of the home's matching targets with its default way. */
export function renderAddDevice(app: WakeupApp): TemplateResult {
  const person = app.person;
  const targets = app.targets;
  if (!person) return html``;
  if (!targets) return html`<div class="hint">Loading the home's devices…</div>`;
  const kind = (app.ui.addKind as Kind | null) ?? "phone";
  const used = person.devices.map((d) => d.config);
  const taken = (c: DeviceConfig): boolean =>
    used.some((u) => u.way === c.way && (c.device_id ? u.device_id === c.device_id : u.entity === c.entity));
  const hubEngine = app.snapshot?.hub.tts_engine ?? null;
  let options: { label: string; config: DeviceConfig }[];
  if (kind === "phone") {
    options = [
      { label: `All of ${possessive(person.name)} devices`, config: { entity: person.person, way: "phone" } },
      ...targets.phones.map((p) => ({
        label: `${p.name}${p.os === "ios" ? " (iPhone)" : p.os === "android" ? " (Android)" : ""}`,
        config: { device_id: p.device_id, way: "phone" as Way },
      })),
    ];
  } else if (kind === "speaker") {
    options = targets.media_players
      .filter((m) => !m.alexa)
      .map((m) => ({ label: m.name, config: { entity: m.entity, way: "media" as Way } }));
  } else if (kind === "tts") {
    const engine = hubEngine ?? targets.tts[0]?.entity;
    options = targets.media_players
      .filter((m) => !m.alexa)
      .map((m) => ({
        label: m.name,
        config: { entity: m.entity, way: "tts" as Way, ...(engine && !hubEngine ? { tts_engine: engine } : {}) },
      }));
  } else if (kind === "alexa") {
    options = targets.media_players
      .filter((m) => m.alexa)
      .map((m) => ({ label: m.name, config: { entity: m.entity, way: "alexa" as Way } }));
  } else if (kind === "siren") {
    options = targets.sirens.map((s) => ({ label: s.name, config: { entity: s.entity, way: "siren" as Way } }));
  } else {
    options = targets.scripts.map((s) => ({
      label: s.name,
      config: { entity: s.entity, way: "script" as Way, script: s.entity },
    }));
  }
  const free = options.filter((o) => !taken(o.config));
  const add = async (o: { label: string; config: DeviceConfig }): Promise<void> => {
    if (await saveDevices(app, person, [...used, o.config])) {
      app.sheet = null;
      app.toast(`Added ${o.label}`);
    }
  };
  const items: PickItem[] = free.map((o, i) => ({
    value: String(i),
    name: o.label,
    detail: o.config.entity ?? (o.config.device_id ? "Phone with the Companion app" : ""),
    words: o.config.entity ?? "",
  }));
  return html`
    <div class="chips kinds" role="radiogroup" aria-label="Kind of device">
      ${KINDS.map(
        (k) =>
          html`<button class="rep ${k.value === kind ? "on" : ""}" role="radio" aria-checked=${k.value === kind ? "true" : "false"}
            @click=${() => app.setUi("addKind", k.value)}>${k.label}</button>`,
      )}
    </div>
    ${kind === "tts" && !hubEngine && !targets.tts.length
      ? html`<div class="hint warnbox">Home Assistant has no text-to-speech engine yet.</div>`
      : nothing}
    ${kind === "alexa" ? html`<div class="hint">An Echo announces, speaks a message, or plays one of Alexa's own sounds (not uploads).</div>` : nothing}
    ${free.length
      ? html`<wk-entity-picker
          label="Device to add"
          placeholder="Search ${KINDS.find((k) => k.value === kind)?.label.toLowerCase() ?? "devices"}"
          .items=${items}
          .value=${""}
          always
          @picked=${(e: CustomEvent<{ value: string }>) => {
            const o = free[parseInt(e.detail.value, 10)];
            if (o) void add(o);
          }}
        ></wk-entity-picker>
        <div class="s pad-v">${free.length} to choose from: type to search, then tap one to add it.</div>`
      : html`<div class="card flat pad s">Nothing of this kind to add.</div>`}
  `;
}
