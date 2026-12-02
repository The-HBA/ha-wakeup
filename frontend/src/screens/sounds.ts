/** Sounds tab: upload, the folder's files (play, rename, delete, iPhone help), typed names. */
import { html, nothing, type TemplateResult } from "lit";
import { errorText, type WakeupApp } from "../app";
import type { Person, SoundFile, SoundsList } from "../types";
import { bytes, length } from "../format";
import { icon } from "../icons";
import { section } from "../ui";

const UPLOAD_PATH = "/api/media_source/local_source/upload";
const MAX_BYTES = 20 * 1024 * 1024;

/** Help as sent by `wakeup/sounds/list`: text, a list of steps, or an object of both. */
function helpBlock(value: unknown): TemplateResult | typeof nothing {
  if (typeof value === "string") return html`<p>${value}</p>`;
  if (Array.isArray(value)) {
    return html`<ol>
      ${value.filter((v): v is string => typeof v === "string").map((v) => html`<li>${v}</li>`)}
    </ol>`;
  }
  if (value && typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>);
    const steps = entries.filter(([k, v]) => k === "steps" && Array.isArray(v));
    const texts = entries.filter(([, v]) => typeof v === "string");
    return html`${steps.map(([, v]) => helpBlock(v))}${texts.map(([, v]) => helpBlock(v))}`;
  }
  return nothing;
}

async function post(app: WakeupApp, body: FormData): Promise<Response> {
  const hass = app.hass;
  if (!hass) throw new Error("Not connected");
  if (hass.fetchWithAuth) return hass.fetchWithAuth(UPLOAD_PATH, { method: "POST", body });
  const url = hass.hassUrl ? hass.hassUrl(UPLOAD_PATH) : UPLOAD_PATH;
  const token = hass.auth?.data?.access_token ?? "";
  return fetch(url, { method: "POST", body, headers: { Authorization: `Bearer ${token}` } });
}

/** Upload files to the sounds folder; the content type comes from the list's `types`. */
async function upload(app: WakeupApp, list: SoundsList, files: File[]): Promise<void> {
  if (!list.folder_id) return;
  for (const file of files) {
    const dot = file.name.lastIndexOf(".");
    const type = dot >= 0 ? list.types[file.name.slice(dot).toLowerCase()] : undefined;
    if (!type) {
      app.toast(`${file.name} is not a sound file Wake-up knows`);
      continue;
    }
    if (file.size > MAX_BYTES) {
      app.toast(`${file.name} is larger than 20 MB`);
      continue;
    }
    app.setUi("uploading", file.name);
    const body = new FormData();
    body.append("media_content_id", list.folder_id);
    body.append("file", new File([file], file.name, { type }));
    try {
      const response = await post(app, body);
      if (!response.ok) app.toast(`Upload of ${file.name} failed (${response.status})`);
      else app.toast(`Uploaded ${file.name}`);
    } catch (err) {
      app.toast(`Upload of ${file.name} failed: ${errorText(err)}`);
    }
  }
  app.setUi("uploading", null);
  await app.loadSounds();
  // A file an iPhone cannot play gets an iPhone copy (Q6), when Home Assistant has ffmpeg.
  const after = app.sounds;
  if (!after?.ffmpeg_ok) return;
  for (const file of files) {
    const found = after.files.find((f) => f.name === file.name);
    if (found && (!found.iphone_ok || found.too_long)) await iphoneCopy(app, found, true);
  }
}

/** `wakeup/sounds/iphone_copy`: "<name> iPhone.wav", at most 29 s, in the same folder. */
async function iphoneCopy(app: WakeupApp, file: SoundFile, quiet = false): Promise<void> {
  app.setUi("copying", file.name);
  const answer = await app.call("wakeup/sounds/iphone_copy", { name: file.name });
  app.setUi("copying", null);
  if (answer) app.toast(`${quiet ? "Uploaded; made" : "Made"} ${typeof answer.name === "string" ? answer.name : "an iPhone copy"}`);
  await app.loadSounds();
}

async function removeFile(app: WakeupApp, file: SoundFile): Promise<void> {
  app.setUi("confirm", null);
  try {
    await app.hass?.callWS({ type: "media_source/local_source/remove", media_content_id: file.media_id });
    app.toast(`Deleted ${file.name}`);
  } catch (err) {
    app.toast(errorText(err));
  }
  await app.loadSounds();
}

async function rename(app: WakeupApp, file: SoundFile, value: string): Promise<void> {
  const newName = value.trim();
  if (!newName || newName === file.name) {
    app.setUi("rename", null);
    return;
  }
  const answer = await app.call("wakeup/sounds/rename", { name: file.name, new_name: newName });
  if (!answer) return;
  app.setUi("rename", null);
  app.toast(`Renamed to ${typeof answer.name === "string" ? answer.name : newName}`);
  await app.loadSounds();
}

function notes(file: SoundFile, list: SoundsList): TemplateResult {
  const parts: TemplateResult[] = [html`${length(file.seconds)}`, html`${bytes(file.size)}`];
  if (file.too_long) parts.push(html`<span class="warn">Too long for iPhone (${list.iphone_max_seconds} s)</span>`);
  else if (file.iphone_ok) parts.push(html`iPhone ready`);
  if (!file.playable) parts.push(html`Phones only`);
  else if (!file.iphone_ok) parts.push(html`Speakers only`);
  return html`${parts.map((p, i) => html`${i ? " · " : ""}${p}`)}`;
}

/** The folder already has "<stem> iPhone.wav" for this file. */
function hasCopy(list: SoundsList, file: SoundFile): boolean {
  const stem = file.name.replace(/\.[^.]+$/, "");
  return list.files.some((f) => f.name === `${stem} iPhone.wav`);
}

function fileRow(app: WakeupApp, list: SoundsList, file: SoundFile): TemplateResult {
  const admin = app.admin;
  const playing = app.ui.playing === file.name;
  const helpOpen = app.ui.help === file.name;
  const renaming = app.ui.rename === file.name;
  const confirming = app.ui.confirm === file.name;
  const iphone = list.help.iphone;
  return html`<div class="item"><div class="row snd">
      <button
        class="pl"
        aria-label="${playing ? "Stop" : "Play"} ${file.name}"
        ?disabled=${!file.url}
        @click=${() => app.play(file.name, file.url)}
      >
        ${icon(playing ? "pause" : "play")}
      </button>
      <div class="rl">
        ${renaming
          ? html`<input
              class="in"
              aria-label="New name for ${file.name}"
              .value=${file.name}
              @keydown=${(e: KeyboardEvent) => {
                if (e.key === "Enter") void rename(app, file, (e.target as HTMLInputElement).value);
                if (e.key === "Escape") app.setUi("rename", null);
              }}
            />
            <div class="exp-btns">
              <button
                class="btn"
                @click=${(e: Event) => {
                  const input = (e.target as HTMLElement).closest(".rl")?.querySelector("input");
                  void rename(app, file, input?.value ?? "");
                }}
              >
                Rename
              </button>
              <button class="btn ghost" @click=${() => app.setUi("rename", null)}>Cancel</button>
            </div>
            ${iphone ? html`<div class="s">${helpBlock((iphone as unknown as Record<string, unknown>).rename_note)}</div>` : nothing}`
          : html`<span class="pn">${file.name}</span>
              <span class="s">${notes(file, list)}</span>
              ${admin && (!file.iphone_ok || file.too_long) && !hasCopy(list, file)
                ? list.ffmpeg_ok
                  ? html`<button
                      class="lnk small-lnk"
                      data-action="iphone-copy"
                      ?disabled=${app.ui.copying === file.name}
                      @click=${() => void iphoneCopy(app, file)}
                    >
                      ${icon("copy")} ${app.ui.copying === file.name ? "Making an iPhone copy…" : "Make an iPhone copy"}
                    </button>`
                  : html`<span class="s">No ffmpeg in Home Assistant: convert it on a computer for an iPhone.</span>`
                : nothing}`}
        ${confirming
          ? html`<div class="exp-btns">
              <button class="btn danger-btn" @click=${() => void removeFile(app, file)}>Delete the file</button>
              <button class="btn ghost" @click=${() => app.setUi("confirm", null)}>Keep</button>
            </div>`
          : nothing}
        ${iphone && !renaming
          ? html`<button
              class="lnk small"
              aria-expanded=${helpOpen ? "true" : "false"}
              @click=${() => app.setUi("help", helpOpen ? null : file.name)}
            >
              Put it on an iPhone ${icon(helpOpen ? "up" : "down")}
            </button>`
          : nothing}
      </div>
      ${admin && !renaming
        ? html`<button class="ib" aria-label="Rename ${file.name}" @click=${() => app.setUi("rename", file.name)}>
              ${icon("edit")}
            </button>
            <button class="ib" aria-label="Delete ${file.name}" @click=${() => app.setUi("confirm", file.name)}>
              ${icon("trash")}
            </button>`
        : nothing}
    </div>
    ${helpOpen && iphone && !renaming
      ? html`<div class="help">
          <b>Put it on an iPhone</b>
          ${file.iphone_ok ? nothing : html`<p class="warn">This format plays the default sound on an iPhone.</p>`}
          <a class="btn small" href=${file.url} download=${file.name}>${icon("download")} Download</a>
          ${helpBlock(iphone)}
        </div>`
      : nothing}</div>`;
}

function uploadArea(app: WakeupApp, list: SoundsList): TemplateResult {
  const kinds = Object.keys(list.types).map((k) => k.replace(".", ""));
  const accept = [...Object.keys(list.types), "audio/*"].join(",");
  const busy = typeof app.ui.uploading === "string";
  const files = (items: FileList | null | undefined): void => {
    if (items?.length) void upload(app, list, [...items]);
  };
  return html`<label
    class="up ${app.ui.drag ? "drag" : ""}"
    @dragover=${(e: DragEvent) => {
      e.preventDefault();
      if (!app.ui.drag) app.setUi("drag", true);
    }}
    @dragleave=${() => app.setUi("drag", false)}
    @drop=${(e: DragEvent) => {
      e.preventDefault();
      app.setUi("drag", false);
      files(e.dataTransfer?.files);
    }}
  >
    ${icon("upload")}
    <span class="rl">
      <b>${busy ? `Uploading ${app.ui.uploading}…` : "Upload a sound"}</b>
      <span class="s">${kinds.join(", ")} · up to 20 MB</span>
    </span>
    <input
      type="file"
      class="vh"
      accept=${accept}
      multiple
      ?disabled=${busy}
      @change=${(e: Event) => {
        const input = e.target as HTMLInputElement;
        files(input.files);
        input.value = "";
      }}
    />
  </label>`;
}

async function setTyped(app: WakeupApp, typed: string[]): Promise<void> {
  await app.call("wakeup/hub/update", { changes: { typed } });
}

function typedNames(app: WakeupApp, list: SoundsList): TemplateResult {
  const typed = app.snapshot?.hub.typed ?? list.typed;
  const adding = app.ui.addTyped === true;
  const add = (input: HTMLInputElement | null | undefined): void => {
    const name = input?.value.trim();
    if (name && !typed.includes(name)) void setTyped(app, [...typed, name]);
    app.setUi("addTyped", false);
  };
  const others = Object.entries(list.help).filter(([k]) => k === "android");
  return html`${section(
      "Sounds already on the phones",
      app.admin
        ? html`<button class="lnk" @click=${() => app.setUi("addTyped", !adding)}>${icon("plus")} Add name</button>`
        : nothing,
    )}
    <div class="card pad">
      <div class="chips">
        ${typed.map(
          (t) =>
            html`<span class="rep">
              ${t}
              ${app.admin
                ? html`<button
                    class="x"
                    aria-label="Remove ${t}"
                    @click=${() => void setTyped(app, typed.filter((x) => x !== t))}
                  >
                    ${icon("close")}
                  </button>`
                : nothing}
            </span>`,
        )}
        ${typed.length ? nothing : html`<span class="s">None yet.</span>`}
      </div>
      ${adding
        ? html`<div class="addline">
            <input
              class="in"
              aria-label="Name of a sound on the phones"
              placeholder="Name as on the phone"
              @keydown=${(e: KeyboardEvent) => {
                if (e.key === "Enter") add(e.target as HTMLInputElement);
                if (e.key === "Escape") app.setUi("addTyped", false);
              }}
            />
            <button
              class="btn"
              @click=${(e: Event) => add((e.target as HTMLElement).parentElement?.querySelector("input"))}
            >
              Add
            </button>
          </div>`
        : nothing}
      <div class="s helptext">${others.map(([, v]) => helpBlock(v))}</div>
    </div>`;
}

/** The Sounds section under the ring devices (RULES.md 15; `?tab=sounds` scrolls here). */
export function renderSounds(app: WakeupApp, _person: Person): TemplateResult {
  const list = app.sounds;
  const head = html`<div id="wk-sounds">
    ${section(
      "Sounds",
      html`<span class="links"
        >${list?.media_ok ? html`<span class="lnk plain">${list.files.length} ${list.files.length === 1 ? "file" : "files"}</span>` : nothing}
        <button
          class="ib acc"
          data-action="sounds-help"
          aria-label="About sounds"
          ?disabled=${!list}
          @click=${() => (app.sheet = "sounds-help")}
        >
          ${icon("help")}
        </button></span
      >`,
    )}
  </div>`;
  if (!list) return html`${head}<div class="card pad s">Loading sounds…</div>`;
  return html`
    ${head}
    ${list.reason_text ? html`<div class="hint warnbox">${list.reason_text}</div>` : nothing}
    ${app.admin && list.media_ok && list.folder_id ? uploadArea(app, list) : nothing}
    ${list.media_ok
      ? html`<div class="card">
          ${list.files.map((f) => fileRow(app, list, f))}
          ${list.files.length ? nothing : html`<div class="row s">No sounds in the Wake-up folder yet.</div>`}
        </div>`
      : nothing}
    ${typedNames(app, list)}
  `;
}

/** "About sounds" (the "?" sheet, #42): what is stored, what each device plays, the iPhone rule. */
export function renderSoundsHelp(app: WakeupApp): TemplateResult {
  const list = app.sounds;
  const help = (list?.help ?? {}) as Record<string, unknown>;
  const iphone = (help.iphone ?? {}) as Record<string, unknown>;
  const formats = Array.isArray(iphone.formats) ? (iphone.formats as unknown[]).map(String).join(", ") : ".wav, .caf or .aiff";
  const seconds = typeof iphone.max_seconds === "number" ? iphone.max_seconds : (list?.iphone_max_seconds ?? 30);
  const converted =
    typeof help.not_converted === "string"
      ? help.not_converted
      : "Uploads are stored as they are: Wake-up does not convert them, except the iPhone copy.";
  return html`<div class="helpsheet">
    <p><b>${converted}</b>${list?.ffmpeg_ok
        ? " Home Assistant has ffmpeg, so a sound an iPhone cannot play gets an iPhone copy."
        : " Home Assistant has no ffmpeg now, so convert sounds for an iPhone on a computer."}</p>
    <p><b>iPhone</b> plays ${formats}, up to ${seconds} s, for critical alerts. Import the file in the Companion app, under Notifications, Sounds.</p>
    <p>${typeof help.android === "string" ? help.android : "Android phones play the sound chosen for the alarm channel on the phone."}</p>
    <p><b>Speakers</b> play the uploaded file as it is (mp3, wav, ogg, flac, m4a).</p>
    <p><b>Echo</b> plays Alexa's own sounds, not uploads (Devices, Alexa sound).</p>
    <button class="btn wide" @click=${() => app.closeSheet()}>Got it</button>
  </div>`;
}
