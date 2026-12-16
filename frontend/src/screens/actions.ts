/**
 * Actions tab (the person's library), the action sheet, and the sheet that adds a library action
 * to the alarm being edited (DESIGN.md v0.3 4, 11). The kind follows the entity's domain.
 */
import { html, nothing, type TemplateResult } from "lit";
import type { ActDraft, WakeupApp } from "../app";
import type { ActionConfig, ActionKind, ActionView, LightFade, Person, WithoutId } from "../types";
import { entityName } from "../entity-picker";
import { icon } from "../icons";
import { section, segments, stepper, toggle } from "../ui";
import { actionIcon, kindForEntity, whatOnly } from "../words";
import { sectionsByPlace } from "../asleep";
import { listWords, possessive } from "../format";
import { openEntry } from "./entries";
import { EMPTY_CALL, callProblem, renderAnyAction } from "./any-action";
import { COLOURS, KELVIN_DEFAULT, KELVIN_MAX, KELVIN_MIN, WHITES, colourMode, hexToRgb, kelvinCss, lightNote, lightTakes, rgbToHex, type ColourMode } from "../light";

/** Domains an action can change (ARCHITECTURE.md "Actions"): the kinds' own and those with turn_on/turn_off. */
const ACTION_DOMAINS = new Set(["light", "cover", "climate", "button", "input_button", "script", "scene", "switch", "fan", "input_boolean", "media_player", "humidifier", "siren", "valve", "water_heater", "vacuum"]);
export const ACTIONABLE = (id: string): boolean => ACTION_DOMAINS.has(id.split(".")[0]);
const PLACE_WAIT_MS = 20_000;
const FADE = { minutes: null, start_pct: 1, end_pct: 100, start_kelvin: 2200, end_kelvin: 5000 };

function actionRow(app: WakeupApp, person: Person, a: ActionView, admin: boolean, section: string): TemplateResult {
  const key = `action_on:${a.config.id}`;
  const on = app.val(key, a.on);
  const index = person.actions.indexOf(a);
  const failed = a.last && a.last.result !== "ok" && !a.last.result.startsWith("skipped") ? a.last.result : null;
  return html`<div class="row dev ${on ? "" : "off"}" data-in=${section}>
    <button class="rowbtn devbtn" data-actionrow=${a.config.id} ?disabled=${!admin} @click=${() => openAction(app, index)}>
      <span class="dk">${icon(actionIcon(a.config))}</span>
      <span class="rl">
        <span class="pn">${a.config.name}</span>
        <span class="s">${whatOnly(a)}</span>
        <span class="s2">${usedBy(a.used_by)}</span>
        <span class="s2 ${on ? "" : "warn"}" data-switchword>${on ? "On for every alarm" : "Paused for every alarm"}</span>
        ${failed ? html`<span class="s2 warn">Last run: ${failed}</span>` : nothing}
      </span>
    </button>
    ${toggle(on, `${a.config.name}: on for every alarm`, (v) => void app.setSettings({ action_on: { [a.config.id]: v } }, key, v))}
  </div>`;
}

/** The Actions tab (v0.5, #64): one section per place, the person's first, then "Every place". */
export function renderActions(app: WakeupApp, person: Person): TemplateResult {
  const admin = app.mayChange(person);
  const places = app.snapshot?.hub.places ?? [];
  const here = app.val("place", person.defaults.place) ?? null;
  const add = (place: string | null, label: string): TemplateResult | typeof nothing =>
    admin
      ? html`<button class="lnk" data-action="add-action" aria-label=${label} @click=${() => openAction(app, null, place ? [place] : null)}>+ Add action</button>`
      : nothing;
  const empty = html`<div class="row s">No actions yet. An action turns on a light (with a sunrise fade), opens covers slowly, starts the heating, runs a script or any Home Assistant action.</div>`;
  const hint = html`<div class="hint">
    An action says what to do. Each alarm sets when it runs, whether only while asleep, and its conditions. The switch pauses an action
    for every alarm; it is an entity too, so an automation can pause it.
  </div>`;
  if (!places.length) {
    return html`
      ${section(`${possessive(person.name)} actions`, add(null, "Add action"), "actions")}
      <div class="card list2">${person.actions.map((a) => actionRow(app, person, a, admin, "every"))} ${person.actions.length ? nothing : empty}</div>
      ${hint}
    `;
  }
  return html`
    ${sectionsByPlace(person.actions, (a) => a.config.places, places, here).map(
      (g) => html`<section class="place" data-place-section=${g.place ?? "every"}>
        ${section(
          g.place === here && g.place ? `${g.title} (${person.name} is here)` : g.title,
          add(g.place, g.place ? `Add action in ${g.title}` : "Add action for every place"),
          `actions:${g.place ?? "every"}`,
        )}
        <div class="card list2">
          ${g.items.map((a) => actionRow(app, person, a, admin, g.place ?? "every"))}
          ${g.items.length ? nothing : html`<div class="row s">${g.place ? "None here yet." : "None yet."}</div>`}
        </div>
      </section>`,
    )}
    <div class="hint" data-hint="action-places">An action in a place runs only while ${person.name} is there; in another place the alarm rings without it.</div>
    ${hint}
  `;
}

/** "Used by Fajr and Night" or "Not in an alarm yet" (each alarm sets the time, DESIGN.md v0.4 7). */
function usedBy(list: ActionView["used_by"]): string {
  if (!list.length) return "Not in an alarm yet";
  return `Used by ${listWords([...new Set(list.map((u) => u.name || "Alarm"))])}`;
}

// ----- the action sheet -----

export function openAction(app: WakeupApp, index: number | null, places: string[] | null = null): void {
  if (!app.mayChange()) return;
  const person = app.person;
  const view = index === null ? undefined : person?.actions[index];
  const config: WithoutId<ActionConfig> = view
    ? structuredClone(view.config)
    : { name: "", kind: "on", entities: [], areas: [], places };
  app.actDraft = { index, config, newPlace: null };
  app.sheet = "action";
}

function set(app: WakeupApp, changes: Partial<WithoutId<ActionConfig>>): void {
  const d = app.actDraft;
  if (d) app.actDraft = { ...d, config: { ...d.config, ...changes } as WithoutId<ActionConfig> };
}

/** The kind fields for a kind and a choice of "Do" (cleared fields of other kinds). */
export function kindFields(kind: ActionKind, entity: string, app: WakeupApp): Partial<ActionConfig> {
  const clear = {
    brightness_pct: undefined,
    color_temp_kelvin: undefined,
    rgb_color: undefined,
    transition: undefined,
    fade: undefined,
    hvac_mode: undefined,
    temperature: undefined,
    position: undefined,
    ramp_minutes: undefined,
  };
  if (kind === "light") return { ...clear, kind, brightness_pct: 100 };
  if (kind === "cover") return { ...clear, kind, position: 100, ramp_minutes: 0 };
  if (kind === "climate") {
    const modes = app.hass?.states?.[entity]?.attributes.hvac_modes;
    const first = Array.isArray(modes) ? String(modes.find((m) => m !== "off") ?? modes[0] ?? "heat") : "heat";
    return { ...clear, kind, hvac_mode: first, temperature: null };
  }
  return { ...clear, kind };
}

/** "Do" chips by kind (DESIGN.md v0.3 11). */
export function doChips(app: WakeupApp, d: ActDraft): TemplateResult {
  const c = d.config;
  const entity = c.entities[0] ?? "";
  const chip = (label: string, on: boolean, pick: () => void): TemplateResult =>
    html`<button class="rep ${on ? "on" : ""}" role="radio" aria-checked=${on ? "true" : "false"} @click=${pick}>${label}</button>`;
  switch (kindForEntity(entity || "switch.x")) {
    case "light":
      return html`<div class="chips" role="radiogroup" aria-label="Do">
          ${chip("On", !c.fade, () => set(app, { fade: null, brightness_pct: c.brightness_pct ?? 100 }))}
          ${chip("Fade like a sunrise", !!c.fade, () => set(app, { fade: { ...FADE } }))}
        </div>
        ${c.fade ? fadePart(app, c.fade) : lightOnPart(app, d)}`;
    case "cover": {
      const position = c.position ?? 100;
      const which = position === 100 ? "open" : position === 0 ? "close" : "set";
      return html`<div class="chips" role="radiogroup" aria-label="Do">
          ${chip("Open", which === "open", () => set(app, { position: 100 }))}
          ${chip("Close", which === "close", () => set(app, { position: 0 }))}
          ${chip("Set position", which === "set", () => set(app, { position: 50 }))}
        </div>
        ${which === "set"
          ? html`<div class="f row0 tight"><span class="pn">Position</span>
              ${stepper(position, "Position", 5, 95, 5, (v) => set(app, { position: v }), "%")}</div>`
          : nothing}
        <div class="f row0 tight"><span class="pn">Slowly over</span>
          ${stepper(c.ramp_minutes ?? 0, "Slowly over, minutes", 0, 120, 1, (v) => set(app, { ramp_minutes: v }), "min")}</div>
        <div class="s">0 min: at once.</div>`;
    }
    case "climate": {
      const modes = app.hass?.states?.[entity]?.attributes.hvac_modes;
      const list = Array.isArray(modes) ? modes.map(String) : ["heat", "cool", "auto", "off"];
      return html`<div class="chips" role="radiogroup" aria-label="Do">
          ${list.map((m) => chip(m, c.hvac_mode === m, () => set(app, { hvac_mode: m })))}
        </div>
        <label class="f row0 tight"><span class="pn">Temperature (optional)</span>
          <input class="in short num" inputmode="decimal" .value=${c.temperature === null || c.temperature === undefined ? "" : String(c.temperature)}
            @change=${(e: Event) => {
              const v = (e.target as HTMLInputElement).value.trim();
              set(app, { temperature: v === "" || Number.isNaN(Number(v)) ? null : Number(v) });
            }} /></label>`;
    }
    case "press":
      return html`<div class="chips">${chip("Press", true, () => undefined)}</div>`;
    case "script":
    case "scene":
      return html`<div class="chips">${chip("Run", true, () => undefined)}</div>`;
    default:
      return html`<div class="chips" role="radiogroup" aria-label="Do">
        ${chip("Turn on", c.kind === "on", () => set(app, { kind: "on" }))}
        ${chip("Turn off", c.kind === "off", () => set(app, { kind: "off" }))}
      </div>`;
  }
}

const dot = (css: string, big = false): TemplateResult => html`<i class="dot ${big ? "big" : ""}" style="background:${css}"></i>`;
const pctSnap = (v: number): number => Math.max(1, Math.min(100, Math.round(v / 5) * 5));

/** Light On: brightness, then a colour temperature or a colour (DESIGN.md v0.5, Action form). */
function lightOnPart(app: WakeupApp, d: ActDraft): TemplateResult {
  const c = d.config;
  const entity = c.entities[0] ?? "";
  // Judged only for one light: with several or an area, each light gets what it takes (actions.py).
  const takes = entity && c.entities.length === 1 && !c.areas.length ? lightTakes(app.hass?.states?.[entity]?.attributes) : null;
  const mode = colourMode(c);
  const pick = (m: ColourMode): void => {
    if (m === mode) return;
    if (m === "none") set(app, { color_temp_kelvin: null, rgb_color: null });
    else if (m === "temperature") set(app, { color_temp_kelvin: KELVIN_DEFAULT, rgb_color: null });
    else set(app, { color_temp_kelvin: null, rgb_color: [...COLOURS[1].rgb] });
  };
  const kelvin = c.color_temp_kelvin ?? KELVIN_DEFAULT;
  const rgb = c.rgb_color ?? COLOURS[1].rgb;
  const hex = rgbToHex(rgb);
  const note = lightNote(entityName(app.hass, entity), takes, mode);
  // Red only when the light cannot do what is chosen; otherwise the line only informs.
  const short = !!takes && ((mode === "colour" && !takes.colour) || (mode !== "none" && !takes.kelvin));
  const cchip = (label: string, css: string, on: boolean, choose: () => void): TemplateResult =>
    html`<button class="rep cc ${on ? "on" : ""}" role="radio" aria-checked=${on ? "true" : "false"} @click=${choose}>${dot(css)}${label}</button>`;
  return html`<div class="f row0 tight"><span class="pn">Brightness</span>
      ${stepper(c.brightness_pct ?? 100, "Brightness", 1, 100, 5, (v) => set(app, { brightness_pct: pctSnap(v) }), "%")}</div>
    <span class="lbl">Colour</span>
    ${segments(
      [
        { value: "none" as const, label: "Unchanged" },
        { value: "temperature" as const, label: "Temperature", disabled: takes?.kelvin === false && mode !== "temperature" },
        { value: "colour" as const, label: "Colour", disabled: takes?.colour === false && mode !== "colour" },
      ],
      mode,
      pick,
      "Colour",
    )}
    ${mode === "temperature"
      ? html`<div class="f row0 tight"><span class="pn sw-l">${dot(kelvinCss(kelvin))}Temperature</span>
            ${stepper(kelvin, "Temperature", KELVIN_MIN, KELVIN_MAX, 100, (v) => set(app, { color_temp_kelvin: v }), "K")}</div>
          <div class="chips" role="radiogroup" aria-label="White">
            ${WHITES.map((w) => cchip(w.name, kelvinCss(w.kelvin), kelvin === w.kelvin, () => set(app, { color_temp_kelvin: w.kelvin })))}
          </div>
          <div class="s">2000 K is candle-warm, 6500 K is daylight.</div>`
      : nothing}
    ${mode === "colour"
      ? html`<div class="chips" role="radiogroup" aria-label="Colour">
            ${COLOURS.map((x) => cchip(x.name, `rgb(${x.rgb.join(", ")})`, hex === rgbToHex(x.rgb), () => set(app, { rgb_color: [...x.rgb] })))}
          </div>
          <label class="f row0 tight hexrow"><span class="pn">Custom</span>${dot(hex, true)}
            <input class="in short num" maxlength="7" aria-label="Custom colour, #RRGGBB" .value=${hex}
              @change=${(e: Event) => {
                const input = e.target as HTMLInputElement;
                const value = hexToRgb(input.value);
                if (value) set(app, { rgb_color: value });
                else {
                  input.value = hex;
                  app.toast("Type a colour as #RRGGBB, for example #FF9500");
                }
              }} /></label>`
      : nothing}
    ${note ? html`<div class="s ${short ? "warn" : ""}">${note}</div>` : nothing}`;
}

/** The fade's values per action: over (until the alarm or a set time), start and end. */
function fadePart(app: WakeupApp, f: LightFade): TemplateResult {
  const put = (changes: Partial<LightFade>): void => set(app, { fade: { ...f, ...changes } });
  const row = (label: string, value: number, low: number, high: number, step: number, unit: string, change: (v: number) => void, swatch = ""): TemplateResult =>
    html`<div class="f row0 tight"><span class="pn sw-l">${swatch ? dot(swatch) : nothing}${label}</span>${stepper(value, label, low, high, step, change, unit)}</div>`;
  return html`<div class="ramp" style="background:linear-gradient(90deg, ${kelvinCss(f.start_kelvin)} 0%, ${kelvinCss(f.end_kelvin)} 100%)"
      aria-hidden="true"><i style="background:linear-gradient(90deg, rgba(0,0,0,${(1 - f.start_pct / 100).toFixed(2)}), rgba(0,0,0,${(1 - f.end_pct / 100).toFixed(2)}))"></i></div>
    <span class="lbl">Over</span>
    ${segments(
      [
        { value: "auto" as const, label: "Until the alarm" },
        { value: "set" as const, label: "Set time" },
      ],
      f.minutes === null || f.minutes === undefined ? "auto" : "set",
      (v) => put({ minutes: v === "set" ? (f.minutes ?? 15) : null }),
      "Fade over",
    )}
    ${f.minutes !== null && f.minutes !== undefined
      ? row("Minutes", f.minutes, 5, 240, 5, "min", (v) => put({ minutes: v }))
      : html`<div class="s">The time from the action to the alarm (an action 20 min before fades for 20 min); 15 min when it runs at or after the alarm.</div>`}
    <span class="lbl">Start</span>
    ${row("Brightness", f.start_pct, 1, 100, 5, "%", (v) => put({ start_pct: pctSnap(v) }))}
    ${row("Temperature", f.start_kelvin, KELVIN_MIN, KELVIN_MAX, 100, "K", (v) => put({ start_kelvin: v }), kelvinCss(f.start_kelvin))}
    <span class="lbl">End</span>
    ${row("Brightness", f.end_pct, 1, 100, 5, "%", (v) => put({ end_pct: pctSnap(v) }))}
    ${row("Temperature", f.end_kelvin, KELVIN_MIN, KELVIN_MAX, 100, "K", (v) => put({ end_kelvin: v }), kelvinCss(f.end_kelvin))}
    <div class="s">A light without colour temperature fades its brightness only. Changing the light by hand ends its fade.</div>`;
}

async function save(app: WakeupApp, remove = false): Promise<void> {
  const d = app.actDraft;
  const person = app.person;
  if (!d || !person) return;
  const c = d.config;
  if (!remove && c.kind === "service") {
    const problem = c.name.trim() ? callProblem(app, c.call) : "Give it a name first";
    if (problem) {
      app.toast(problem);
      return;
    }
  } else if (!remove && (!c.name.trim() || !c.entities.length)) {
    app.toast("Give it a name and an entity first");
    return;
  }
  const places = remove ? (c.places ?? null) : await withNewPlace(app, d);
  if (places === undefined) return;
  const list: WithoutId<ActionConfig>[] = person.actions.map((a) => a.config);
  const clean = JSON.parse(JSON.stringify({ ...c, name: c.name.trim(), places })) as WithoutId<ActionConfig>;
  if (d.index === null) list.push(clean);
  else if (remove) list.splice(d.index, 1);
  else list[d.index] = clean;
  if (await app.call("wakeup/actions/set", { person: person.id, actions: list })) {
    app.closeSheet();
    app.toast(remove ? `Deleted ${c.name}` : d.index === null ? `Added ${c.name}` : "Action saved");
  }
}

/** The draft's places with "+ New place" made first (`wakeup/places/add`); undefined: refused. */
async function withNewPlace(app: WakeupApp, d: ActDraft): Promise<string[] | null | undefined> {
  const chosen = d.config.places?.length ? d.config.places : null;
  const fresh = d.newPlace?.trim();
  if (d.newPlace === null || d.newPlace === undefined) return chosen;
  if (!fresh) {
    app.toast("Name the new place first");
    return undefined;
  }
  const answer = await app.call("wakeup/places/add", { name: fresh });
  if (!answer || typeof answer.place !== "string") return undefined;
  const id = answer.place;
  // actions/set checks places against the loaded hub: wait for the reload that has the new one (review 55b, 3).
  const end = Date.now() + PLACE_WAIT_MS;
  while (!app.snapshot?.hub.places.some((p) => p.id === id)) {
    if (Date.now() > end) {
      app.toast(`${fresh} is made; Wake-up did not show it yet: press Save again`);
      if (app.actDraft) app.actDraft = { ...app.actDraft, config: { ...app.actDraft.config, places: [...(chosen ?? []), id] } as WithoutId<ActionConfig>, newPlace: null };
      return undefined;
    }
    await new Promise((r) => window.setTimeout(r, 150));
  }
  const places = [...(chosen ?? []), id];
  if (app.actDraft) app.actDraft = { ...app.actDraft, config: { ...app.actDraft.config, places } as WithoutId<ActionConfig>, newPlace: null };
  return places;
}

/** Place chips (v0.5, #64): "Every place", each place (several may be on), "+ New place". */
export function placeChips(app: WakeupApp, d: ActDraft, person: Person): TemplateResult {
  const places = app.snapshot?.hub.places ?? [];
  const chosen = d.config.places ?? [];
  const every = !chosen.length && (d.newPlace === null || d.newPlace === undefined);
  const put = (next: string[]): void => set(app, { places: next.length ? next : null });
  const names = [...chosen.map((id) => places.find((p) => p.id === id)?.name ?? id), ...(d.newPlace != null ? [d.newPlace.trim() || "the new place"] : [])];
  return html`<span class="lbl">Places</span>
    <div class="chips" role="group" aria-label="Places">
      <button class="rep ${every ? "on" : ""}" aria-pressed=${every ? "true" : "false"} data-place-chip="every"
        @click=${() => {
          if (app.actDraft) app.actDraft = { ...app.actDraft, config: { ...app.actDraft.config, places: null } as WithoutId<ActionConfig>, newPlace: null };
        }}>Every place</button>
      ${places.map((p) => {
        const on = chosen.includes(p.id);
        return html`<button class="rep ${on ? "on" : ""}" aria-pressed=${on ? "true" : "false"} data-place-chip=${p.id}
          @click=${() => put(on ? chosen.filter((x) => x !== p.id) : [...chosen, p.id])}>${p.name}</button>`;
      })}
      <button class="rep dash ${d.newPlace != null ? "on" : ""}" aria-pressed=${d.newPlace != null ? "true" : "false"} data-action="new-place"
        @click=${() => app.actDraft && (app.actDraft = { ...app.actDraft, newPlace: d.newPlace != null ? null : "" })}>${icon("plus")} New place</button>
    </div>
    ${d.newPlace != null
      ? html`<input class="in" aria-label="New place name" maxlength="40" placeholder="City C" .value=${d.newPlace}
          @input=${(e: Event) => app.actDraft && (app.actDraft = { ...app.actDraft, newPlace: (e.target as HTMLInputElement).value })} />`
      : nothing}
    <div class="s" data-places-line>
      ${every
        ? `Runs wherever ${person.name} is.`
        : `Runs only while ${person.name} is in ${listWords(names)}; elsewhere the alarm rings without it.`}
    </div>`;
}

async function test(app: WakeupApp): Promise<void> {
  const d = app.actDraft;
  const person = app.person;
  if (!d?.config.id || !person) return;
  const answer = await app.call("wakeup/action/test", { person: person.id, action: d.config.id });
  if (answer) app.toast(`Test: ${typeof answer.result === "string" ? answer.result : "sent"}`);
}

/** The "An entity" part: the entity and its Do chips. */
function entityPart(app: WakeupApp, d: ActDraft): TemplateResult {
  const c = d.config;
  const entity = c.entities[0] ?? "";
  return html`<span class="lbl">Entity</span>
    <wk-entity-picker
      label="Entity"
      .source=${app.states}
      .filter=${ACTIONABLE}
      .value=${entity}
      @picked=${(e: CustomEvent<{ value: string }>) => {
        const id = e.detail.value;
        const kind = kindForEntity(id);
        const same = kindForEntity(entity || "x.x") === kind && entity;
        set(app, {
          entities: [id],
          areas: kind === "light" ? c.areas : [],
          ...(same ? {} : kindFields(kind, id, app)),
          ...(c.name.trim() ? {} : { name: entityName(app.hass, id) }),
        });
      }}
    ></wk-entity-picker>
    ${c.entities.length > 1 || c.areas.length
      ? html`<div class="s">Also: ${[...c.entities.slice(1).map((x) => entityName(app.hass, x)), ...c.areas.map((a) => app.hass?.areas?.[a]?.name ?? a)].join(", ")}</div>`
      : nothing}
    ${entity ? html`<span class="lbl">Do</span>${doChips(app, d)}` : nothing}`;
}

export function renderActionForm(app: WakeupApp): TemplateResult {
  const d = app.actDraft;
  const person = app.person;
  if (!d || !person) return html``;
  const c = d.config;
  const used = d.index === null ? 0 : (person.actions[d.index]?.used_by.length ?? 0);
  const any = c.kind === "service";
  // "An entity" or "Any action" (DESIGN.md v0.4 8, 9): switching starts that part empty.
  const pickPart = (part: "entity" | "any"): void => {
    if ((part === "any") === any) return;
    app.actDraft = {
      ...d,
      config: {
        ...c,
        ...kindFields("on", "", app),
        kind: part === "any" ? "service" : "on",
        entities: [],
        areas: [],
        call: part === "any" ? structuredClone(EMPTY_CALL) : undefined,
      } as WithoutId<ActionConfig>,
    };
  };
  return html`<div class="ebar sh">
      <button class="lnk" @click=${() => app.closeSheet()}>Cancel</button>
      <h2>${d.index === null ? "Add action" : "Edit action"}</h2>
      <button class="lnk strong" data-action="save-action" @click=${() => void save(app)}>${d.index === null ? "Add" : "Save"}</button>
    </div>
    <div class="form-sheet">
      ${segments(
        [
          { value: "entity" as const, label: "An entity" },
          { value: "any" as const, label: "Any action", disabled: !app.admin && !any },
        ],
        any ? "any" : "entity",
        pickPart,
        "What the action uses",
      )}
      ${app.admin
        ? nothing
        : html`<div class="s">${any ? "Only an admin can change what this action calls." : "Any action is for admins: it runs without a user, so Home Assistant's admin-only actions would pass."}</div>`}
      <label class="lbl" for="wk-aname">Name</label>
      <input id="wk-aname" class="in" maxlength="40" placeholder=${any ? "Announce wake-up, Start vacuum" : "Lights on, Turn AC off"} .value=${c.name}
        @input=${(e: Event) => set(app, { name: (e.target as HTMLInputElement).value })} />
      ${(app.snapshot?.hub.places ?? []).length || d.newPlace != null || d.config.places?.length ? placeChips(app, d, person) : nothing}
      ${any ? renderAnyAction(app, d) : entityPart(app, d)}
      <div class="s">When it runs, only while asleep or always, and its conditions are set in each alarm.</div>
      ${d.index !== null
        ? html`<button class="btn wide" data-action="test-action" @click=${() => void test(app)}>${icon("play")} Test now</button>
            <button class="danger" @click=${() => void save(app, true)}>${icon("trash")} Delete action</button>
            ${used ? html`<div class="hint c">Deleting it removes it from ${used} alarm${used === 1 ? "" : "s"}.</div>` : nothing}`
        : nothing}
    </div>`;
}

// ----- add a library action to the alarm being edited -----

export function renderPickAction(app: WakeupApp): TemplateResult {
  const person = app.person;
  const draft = app.draft;
  if (!person || !draft) return html``;
  const chosen = new Set(draft.actions.map((a) => a.action));
  const free = person.actions.filter((a) => !chosen.has(a.config.id));
  return html`<div class="card flat picklist">
      ${free.map(
        (a) =>
          html`<button
            class="row rowbtn"
            @click=${() => openEntry(app, { action: a.config.id, offset: 0, when: null, conditions: null }, true)}
          >
            <span class="dk">${icon(actionIcon(a.config))}</span>
            <span class="rl"><span class="pn">${a.config.name}</span><span class="s">${whatOnly(a)}</span></span>
            ${icon("plus")}
          </button>`,
      )}
      ${free.length ? nothing : html`<div class="row s">Every action is in this alarm already.</div>`}
    </div>
    <div class="hint">New actions are made in the Actions tab. Each one comes in with the alarm; set its time next.</div>`;
}
