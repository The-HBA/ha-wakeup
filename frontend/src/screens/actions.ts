/**
 * Actions tab (the person's library), the action sheet, and the sheet that adds a library action
 * to the alarm being edited (DESIGN.md v0.3 4, 11). The kind follows the entity's domain.
 */
import { html, nothing, type TemplateResult } from "lit";
import type { ActDraft, WakeupApp } from "../app";
import type { ActionConfig, ActionKind, PersonV3, WithoutId } from "../types";
import { entityName } from "../entity-picker";
import { icon } from "../icons";
import { section, segments, stepper, toggle } from "../ui";
import { actionGate, actionIcon, actionTime, kindForEntity } from "../words";
import { conditionRows } from "./conditions";
import { possessive } from "../format";

const OFFSET_MAX = 720;
/** Domains an action can change (ARCHITECTURE.md "Actions"): the kinds' own and those with turn_on/turn_off. */
const ACTION_DOMAINS = new Set(["light", "cover", "climate", "button", "input_button", "script", "scene", "switch", "fan", "input_boolean", "media_player", "humidifier", "siren", "valve", "water_heater", "vacuum"]);
const ACTIONABLE = (id: string): boolean => ACTION_DOMAINS.has(id.split(".")[0]);
const FADE = { minutes: null, start_pct: 1, end_pct: 100, start_kelvin: 2200, end_kelvin: 5000 };

export function renderActions(app: WakeupApp, person: PersonV3): TemplateResult {
  const admin = app.admin;
  return html`
    ${section(
      `${possessive(person.name)} actions`,
      admin ? html`<button class="lnk" data-action="add-action" @click=${() => openAction(app, null)}>+ Add action</button>` : nothing,
    )}
    <div class="card">
      ${person.actions.map((a, index) => {
        const key = `action_on:${a.config.id}`;
        const on = app.val(key, a.on);
        const failed = a.last && a.last.result !== "ok" && !a.last.result.startsWith("skipped") ? a.last.result : null;
        return html`<div class="row dev ${on ? "" : "off"}">
          <button class="rowbtn devbtn" data-actionrow=${a.config.id} ?disabled=${!admin} @click=${() => openAction(app, index)}>
            <span class="dk">${icon(actionIcon(a.config))}</span>
            <span class="rl">
              <span class="pn">${a.config.name}</span>
              <span class="s">${a.summary}</span>
              <span class="s2">${actionTime(a.config.offset).replace(/^at/, "At")} · ${actionGate(a.config)}</span>
              ${failed ? html`<span class="s2 warn">Last run: ${failed}</span>` : nothing}
            </span>
          </button>
          ${toggle(on, `${a.config.name} on for every alarm`, (v) =>
            void app.setSettings({ action_on: { [a.config.id]: v } }, key, v),
          )}
        </div>`;
      })}
      ${person.actions.length
        ? nothing
        : html`<div class="row s">No actions yet. An action turns on a light (with a sunrise fade), opens covers slowly, starts the heating or runs a script, before or after an alarm.</div>`}
    </div>
    <div class="hint">Each alarm picks its own actions and can change an action's time. The switch turns an action off for every alarm.</div>
  `;
}

// ----- the action sheet -----

export function openAction(app: WakeupApp, index: number | null): void {
  if (!app.admin) return;
  const person = app.person;
  const view = index === null ? undefined : person?.actions[index];
  const config: WithoutId<ActionConfig> = view
    ? structuredClone(view.config)
    : { name: "", kind: "on", entities: [], areas: [], offset: -15, when: null, conditions: null };
  app.actDraft = { index, config };
  app.sheet = "action";
}

function set(app: WakeupApp, changes: Partial<WithoutId<ActionConfig>>): void {
  const d = app.actDraft;
  if (d) app.actDraft = { ...d, config: { ...d.config, ...changes } as WithoutId<ActionConfig> };
}

/** The kind fields for a kind and a choice of "Do" (cleared fields of other kinds). */
function kindFields(kind: ActionKind, entity: string, app: WakeupApp): Partial<ActionConfig> {
  const clear = {
    brightness_pct: undefined,
    color_temp_kelvin: undefined,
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
function doChips(app: WakeupApp, d: ActDraft): TemplateResult {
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
        ${c.fade
          ? html`<div class="s">From ${c.fade.start_pct} % to ${c.fade.end_pct} %, warm to cool white, over the minutes before the alarm (15 min when it runs at or after the alarm).</div>`
          : html`<div class="f row0 tight"><span class="pn">Brightness</span>
              ${stepper(c.brightness_pct ?? 100, "Brightness", 1, 100, 5, (v) => set(app, { brightness_pct: v }), "%")}</div>`}`;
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

async function save(app: WakeupApp, remove = false): Promise<void> {
  const d = app.actDraft;
  const person = app.person;
  if (!d || !person) return;
  const c = d.config;
  if (!remove && (!c.name.trim() || !c.entities.length)) {
    app.toast("Give it a name and an entity first");
    return;
  }
  const list: WithoutId<ActionConfig>[] = person.actions.map((a) => a.config);
  const conditions = c.conditions?.conditions.length ? c.conditions : null;
  const clean = JSON.parse(JSON.stringify({ ...c, name: c.name.trim(), conditions })) as WithoutId<ActionConfig>;
  if (d.index === null) list.push(clean);
  else if (remove) list.splice(d.index, 1);
  else list[d.index] = clean;
  if (await app.call("wakeup/actions/set", { person: person.id, actions: list })) {
    app.closeSheet();
    app.toast(remove ? `Deleted ${c.name}` : d.index === null ? `Added ${c.name}` : "Action saved");
  }
}

async function test(app: WakeupApp): Promise<void> {
  const d = app.actDraft;
  const person = app.person;
  if (!d?.config.id || !person) return;
  const answer = await app.call("wakeup/action/test", { person: person.id, action: d.config.id });
  if (answer) app.toast(`Test: ${typeof answer.result === "string" ? answer.result : "sent"}`);
}

export function renderActionForm(app: WakeupApp): TemplateResult {
  const d = app.actDraft;
  const person = app.person;
  if (!d || !person) return html``;
  const c = d.config;
  const entity = c.entities[0] ?? "";
  const when = c.when ?? (c.offset > 0 ? "always" : "asleep");
  const used = d.index === null ? 0 : (person.actions[d.index]?.used_by.length ?? 0);
  return html`<div class="ebar sh">
      <button class="lnk" @click=${() => app.closeSheet()}>Cancel</button>
      <h2>${d.index === null ? "Add action" : "Change action"}</h2>
      <button class="lnk strong" data-action="save-action" @click=${() => void save(app)}>${d.index === null ? "Add" : "Save"}</button>
    </div>
    <div class="form-sheet">
      <label class="lbl" for="wk-aname">Name</label>
      <input id="wk-aname" class="in" maxlength="40" placeholder="Bedside lamp, Open shades" .value=${c.name}
        @input=${(e: Event) => set(app, { name: (e.target as HTMLInputElement).value })} />
      <span class="lbl">Entity</span>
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
      ${entity ? html`<span class="lbl">Do</span>${doChips(app, d)}` : nothing}
      <span class="lbl">Usual time</span>
      <div class="offrow">
        ${stepper(Math.abs(c.offset), "Usual time, minutes", 0, OFFSET_MAX, 5, (v) => set(app, { offset: c.offset < 0 ? -v : v }), "min")}
        ${segments(
          [
            { value: "before", label: "Before" },
            { value: "after", label: "After" },
          ],
          c.offset < 0 ? "before" : "after",
          (v) => set(app, { offset: v === "before" ? -Math.abs(c.offset) : Math.abs(c.offset) }),
          "Before or after the alarm",
        )}
      </div>
      <div class="s">${actionTime(c.offset).replace(/^at/, "At")}; each alarm can change it.</div>
      <div class="f row0 tight">
        <span class="rl"><span class="pn">Only when asleep</span><span class="s">Off: it runs even when the person is up (a coffee maker).</span></span>
        ${toggle(when === "asleep", "Only when asleep", (v) => set(app, { when: v ? "asleep" : "always" }))}
      </div>
      <span class="lbl">Only when … (its own conditions)</span>
      ${c.conditions
        ? conditionRows(app, person, c.conditions, "action", (s) => set(app, { conditions: s.conditions.length ? s : null }))
        : html`<button class="lnk" data-action="action-condition" @click=${() => {
            set(app, { conditions: { condition: "and", conditions: [] } });
          }}>${icon("plus")} Only when … (a condition, for example at home)</button>`}
      ${d.index !== null
        ? html`<div class="exp-btns">
              <button class="btn" data-action="test-action" @click=${() => void test(app)}>Test now</button>
            </div>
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
            @click=${() => {
              if (app.draft) app.draft = { ...app.draft, actions: [...app.draft.actions, { action: a.config.id, offset: null }] };
              app.closeSheet();
            }}
          >
            <span class="dk">${icon(actionIcon(a.config))}</span>
            <span class="rl"><span class="pn">${a.config.name}</span><span class="s">${a.summary} · ${actionTime(a.config.offset)}</span></span>
            ${icon("plus")}
          </button>`,
      )}
      ${free.length ? nothing : html`<div class="row s">Every action is in this alarm already.</div>`}
    </div>
    ${app.admin ? html`<div class="hint">New actions are made in the Actions tab.</div>` : nothing}`;
}
