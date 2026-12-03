/**
 * The person's condition library (ARCHITECTURE.md "A named condition library per person"): the
 * Settings rows, the set sheet (DESIGN.md v0.4 10, 11), and saving the whole library with
 * `wakeup/condition_sets/set`. A set is live: a change to it changes every alarm and entry using it.
 */
import { html, nothing, type TemplateResult } from "lit";
import type { SetDraft, WakeupApp } from "../app";
import type { AlarmConditionsForm, ConditionCheck, ConditionSet, ConditionSetEntry, ConditionSetView, Person, WithoutId } from "../types";
import { icon } from "../icons";
import { listWords, plural, possessive } from "../format";
import { toggle } from "../ui";
import { conditionRows, itemText } from "./conditions";

const NAME_MAX = 40;
const SETS_MAX = 30;
const CHECK_PAUSE_MS = 400;

/** A new set's id, made by the view so an alarm can point at it in the same save (model `_ITEM_ID`). */
export function newSetId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(4));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

/** "Used by 4 alarms", "Used by 3 alarm actions", "Used by 2 alarms and 1 alarm action", "Not used". */
export function usedByText(view: ConditionSetView): string {
  const alarms = view.used_by.filter((u) => !u.action).length;
  const entries = view.used_by.filter((u) => u.action).length;
  const parts = [alarms ? plural(alarms, "alarm") : "", entries ? plural(entries, "alarm action") : ""].filter(Boolean);
  return parts.length ? `Used by ${parts.join(" and ")}` : "Not used";
}

/** The alarm names using a set, each once: "Fajr, Work and Night". */
function userNames(view: ConditionSetView): string[] {
  return [...new Set(view.used_by.map((u) => u.name || "Alarm"))];
}

/** The library unchanged, as configs (for a full `condition_sets/set`). */
function configs(person: Person): WithoutId<ConditionSetEntry>[] {
  return person.condition_sets.map((v) => structuredClone(v.config));
}

/** Send the whole library; a set left out that alarms used becomes their own copy (said in a toast). */
export async function saveSets(
  app: WakeupApp,
  person: Person,
  sets: WithoutId<ConditionSetEntry>[],
  defaults: string[],
  done: string,
): Promise<boolean> {
  const answer = await app.call("wakeup/condition_sets/set", { person: person.id, sets, default_conditions: defaults });
  if (!answer) return false;
  keepDrafts(app, person, sets);
  const copied = Array.isArray(answer.copied) ? (answer.copied as string[]) : [];
  app.toast(copied.length ? `${done}. ${listWords(copied)} keep${copied.length === 1 ? "s" : ""} a copy of it.` : done);
  return true;
}

/**
 * A set just deleted may still be named by the open editor's draft or entry sheet: give them their
 * own copy of its items, as the integration does for saved alarms (so Save is not refused).
 */
function keepDrafts(app: WakeupApp, person: Person, sets: WithoutId<ConditionSetEntry>[]): void {
  const gone = new Map(
    person.condition_sets.filter((v) => !sets.some((c) => c.id === v.config.id)).map((v) => [v.config.id, v.config] as const),
  );
  if (!gone.size) return;
  const copy = <T extends AlarmConditionsForm>(form: T): T => {
    const old = form && "set" in form ? gone.get(form.set) : undefined;
    return (old ? { condition: old.condition, conditions: structuredClone(old.conditions) } : form) as T;
  };
  if (app.draft) {
    app.draft = {
      ...app.draft,
      conditions: copy(app.draft.conditions),
      actions: app.draft.actions.map((e) => ({ ...e, conditions: copy(e.conditions) })),
    };
  }
  if (app.entDraft) app.entDraft = { ...app.entDraft, entry: { ...app.entDraft.entry, conditions: copy(app.entDraft.entry.conditions) } };
}

/** "Save as a named set" from an alarm or entry: adds the set and gives its id (null: refused). */
export async function addNamedSet(app: WakeupApp, person: Person, name: string, set: ConditionSet): Promise<string | null> {
  const clean = name.trim();
  if (!clean) {
    app.toast("Give the set a name first");
    return null;
  }
  if (person.condition_sets.some((v) => v.config.name.toLowerCase() === clean.toLowerCase())) {
    app.toast(`There is a set called ${clean} already`);
    return null;
  }
  const id = newSetId();
  const sets = [...configs(person), { id, name: clean, condition: set.condition, conditions: structuredClone(set.conditions) }];
  return (await saveSets(app, person, sets, person.default_conditions, `Saved ${clean}`)) ? id : null;
}

// ----- Settings: the default conditions and the library (v0.5) -----

/** Toggle a saved condition as a default condition (`condition_sets/set` with the library unchanged). */
async function toggleDefault(app: WakeupApp, person: Person, id: string, on: boolean): Promise<void> {
  const others = person.default_conditions.filter((i) => i !== id);
  const name = person.condition_sets.find((v) => v.config.id === id)?.config.name ?? "It";
  await saveSets(app, person, configs(person), on ? [...others, id] : others, on ? `${name} is a default condition` : `${name} is no longer a default condition`);
}

/**
 * "Default conditions" inside "Defaults for alarms": folded, the defaults' names; open, every saved
 * condition with a toggle (on: a default condition), each opening its sheet, and "+ New condition".
 */
export function renderDefaultConditions(app: WakeupApp, person: Person): TemplateResult {
  const may = app.mayChange(person);
  const full = person.condition_sets.length >= SETS_MAX;
  const open = app.ui.defaultsOpen === true;
  const defaults = person.condition_sets.filter((v) => v.default);
  const summary = defaults.length ? defaults.map((v) => v.config.name).join(", ") : "None";
  return html`<button class="row rowbtn" data-action="default-conditions" aria-expanded=${open ? "true" : "false"}
      @click=${() => app.setUi("defaultsOpen", !open)}>
      <span class="dk">${icon("check", "acc")}</span>
      <span class="rl"><span class="pn">Default conditions</span><span class="s">${summary}</span></span>
      ${icon(open ? "up" : "down")}
    </button>
    ${open
      ? html`<div class="row s">Alarms that keep the default also need these to hold. Each alarm can choose others, or none.</div>
          ${person.condition_sets.map(
            (v) =>
              html`<div class="row dev" data-set=${v.config.id}>
                <button class="rowbtn devbtn" ?disabled=${!may} @click=${() => openSet(app, v.config.id)}>
                  <span class="rl">
                    <span class="pn">${v.config.name}</span>
                    <span class="s">${v.config.conditions.length ? v.text : "No conditions: always true"}</span>
                    ${v.error ? html`<span class="s2 warn">${v.error}</span>` : html`<span class="s2">${usedByText(v)}</span>`}
                  </span>
                </button>
                ${toggle(v.default, `${v.config.name}: a default condition`, (on) => void toggleDefault(app, person, v.config.id, on), !may)}
              </div>`,
          )}
          ${person.condition_sets.length ? nothing : html`<div class="row s">No saved conditions yet: at home, a time window, a helper that is off.</div>`}
          ${may && !full
            ? html`<div class="row"><button class="lnk" data-action="new-set" @click=${() => openSet(app, null)}>${icon("plus")} New condition</button></div>`
            : nothing}`
      : nothing}`;
}

// ----- the set sheet -----

export function openSet(app: WakeupApp, id: string | null): void {
  const person = app.person;
  if (!person || !app.mayChange(person)) return;
  const view = id ? person.condition_sets.find((v) => v.config.id === id) : undefined;
  if (id && !view) return;
  app.setDraft = view
    ? {
        id: view.config.id,
        name: view.config.name,
        condition: view.config.condition,
        conditions: structuredClone(view.config.conditions),
        makeDefault: view.default,
        check: null,
      }
    : { id: null, name: "", condition: "and", conditions: [], makeDefault: false, check: null };
  app.sheet = "set";
  void refreshSetCheck(app);
}

function setDraft(app: WakeupApp, changes: Partial<SetDraft>): void {
  if (!app.setDraft) return;
  app.setDraft = { ...app.setDraft, ...changes };
  if ("condition" in changes || "conditions" in changes) void refreshSetCheck(app);
}

let checkTimer: number | undefined;

/** "Right now: not asleep (Bed (Alex) is on: false)." for the unsaved set. */
export function refreshSetCheck(app: WakeupApp): Promise<void> {
  window.clearTimeout(checkTimer);
  return new Promise((resolve) => {
    checkTimer = window.setTimeout(async () => {
      const d = app.setDraft;
      const person = app.person;
      if (!d || !person) return resolve();
      if (!d.conditions.length) {
        app.setDraft = { ...d, check: "Right now: true (no conditions)." };
        return resolve();
      }
      try {
        const answer = await app.hass?.callWS<ConditionCheck>({
          type: "wakeup/conditions/check",
          person: person.id,
          conditions: { condition: d.condition, conditions: d.conditions },
        });
        if (answer && app.setDraft?.conditions === d.conditions && app.setDraft.condition === d.condition) {
          const failing = answer.items.filter((i) => i.result === false).map((i) => i.text);
          const unknown = answer.items.filter((i) => i.result === null).map((i) => i.text);
          const why = answer.result
            ? unknown.length
              ? `. Unknown, left out: ${listWords(unknown)}`
              : ""
            : failing.length
              ? `. False now: ${listWords(failing)}`
              : "";
          app.setDraft = { ...app.setDraft, check: `Right now: ${answer.result ? "true" : "false"}${answer.assumed ? " (assumed)" : ""}${why}.` };
        }
      } catch (err) {
        const text = err && typeof err === "object" && "message" in err ? String((err as { message: unknown }).message) : "";
        if (app.setDraft) app.setDraft = { ...app.setDraft, check: `Home Assistant refuses it: ${text}` };
      }
      resolve();
    }, CHECK_PAUSE_MS);
  });
}

async function saveSet(app: WakeupApp, remove = false): Promise<void> {
  const d = app.setDraft;
  const person = app.person;
  if (!d || !person) return;
  const name = d.name.trim();
  if (!remove) {
    if (!name) return app.toast("Give the set a name first");
    if (person.condition_sets.some((v) => v.config.id !== d.id && v.config.name.toLowerCase() === name.toLowerCase())) {
      return app.toast(`There is a set called ${name} already`);
    }
  }
  const id = d.id ?? newSetId();
  const entry: WithoutId<ConditionSetEntry> = { id, name, condition: d.condition, conditions: structuredClone(d.conditions) };
  const list = configs(person);
  let sets: WithoutId<ConditionSetEntry>[];
  if (remove) sets = list.filter((c) => c.id !== d.id);
  else if (d.id) sets = list.map((c) => (c.id === d.id ? entry : c));
  else sets = [...list, entry];
  const others = person.default_conditions.filter((i) => i !== id);
  const defaults = !remove && d.makeDefault ? (person.default_conditions.includes(id) ? person.default_conditions : [...others, id]) : others;
  const done = remove ? `Deleted ${name || "the set"}` : d.id ? `Saved ${name}` : `Added ${name}`;
  if (await saveSets(app, person, sets, defaults, done)) app.closeSheet();
}

export function renderSetForm(app: WakeupApp): TemplateResult {
  const d = app.setDraft;
  const person = app.person;
  if (!d || !person) return html``;
  const view = d.id ? person.condition_sets.find((v) => v.config.id === d.id) : undefined;
  const isDefault = !!view?.default;
  const names = view ? userNames(view) : [];
  const set: ConditionSet = { condition: d.condition, conditions: d.conditions };
  // The default's alarms (those saying null) are in used_by, so its rows' frozen marks are not per alarm here.
  return html`<div class="ebar sh">
      <button class="lnk" @click=${() => app.closeSheet()}>Cancel</button>
      <h2>${d.id ? "Saved condition" : "New condition"}</h2>
      <button class="lnk strong" data-action="save-set" @click=${() => void saveSet(app)}>Save</button>
    </div>
    <div class="form-sheet">
      <label class="lbl" for="wk-setname">Name</label>
      <input id="wk-setname" class="in" maxlength=${NAME_MAX} placeholder="At home, Weekdays, Lie-in off" .value=${d.name}
        @input=${(e: Event) => setDraft(app, { name: (e.target as HTMLInputElement).value })} />
      <div class="f row0 tight">
        <span class="rl"><span class="pn">A default condition</span>
          <span class="s">Alarms that keep ${possessive(person.name)} default conditions also need this to hold.</span></span>
        ${toggle(d.makeDefault, "A default condition", (v) => setDraft(app, { makeDefault: v }))}
      </div>
      ${conditionRows(app, person, set, "set", (next) => setDraft(app, { condition: next.condition, conditions: next.conditions }), [], "No conditions: always true.")}
      ${view?.error ? html`<div class="s warn">${view.error}</div>` : nothing}
      ${d.check ? html`<div class="s now" data-check>${d.check}</div>` : nothing}
      ${view
        ? html`<div class="s">
            ${names.length
              ? `Used by ${listWords(names)}. A change here changes ${names.length === 1 ? "it" : names.length === 2 ? "both" : `all ${names.length}`}.`
              : "Not used by any alarm yet."}
          </div>`
        : nothing}
      ${d.id
        ? html`<button class="danger" data-action="delete-set" @click=${() => void saveSet(app, true)}>
              ${icon("trash")} Delete
            </button>
            ${isDefault
              ? html`<div class="hint c">Deleting it takes it out of the default conditions; an alarm that chose it by name keeps its own copy.</div>`
              : names.length
                ? html`<div class="hint c">Deleting it gives ${listWords(names)} ${names.length === 1 ? "its own copy" : "their own copies"}, so nothing rings differently.</div>`
                : nothing}`
        : nothing}
    </div>`;
}

/** A set's items in words, one line ("Bed (Alex) is on, Bedroom AC is not off"). */
export function setWords(app: WakeupApp, set: ConditionSet): string {
  if (!set.conditions.length) return "no conditions";
  return set.conditions.map((c) => itemText(app, c)).join(set.condition === "and" ? ", " : " or ");
}
