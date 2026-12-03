/**
 * Condition rows in words (Settings, the alarm editor, the entry and asleep sheets) and the
 * condition sheet (DESIGN.md v0.3 9). The sheet writes only state, not, numeric_state, zone and
 * time items, a time window always with both ends (#46); for an asleep entry only entity states (#68).
 */
import { html, nothing, type TemplateResult } from "lit";
import type { CondDraft, WakeupApp } from "../app";
import type { AlarmConditionsForm, ConditionItem, ConditionSet, ConditionSetView, EntityStates, Person } from "../types";
import { entityName, type EntityFilter } from "../entity-picker";
import { icon, type IconName } from "../icons";
import { segments, stepper, timeRow } from "../ui";
import { minutesText, possessive } from "../format";

const NO_STATES = new Set(["unavailable", "unknown"]);
const CHECK_PAUSE_MS = 400;

function str(value: unknown): string {
  return typeof value === "string" ? value : typeof value === "number" ? String(value) : "";
}

function firstEntity(item: ConditionItem): string {
  const id = item.entity_id;
  return Array.isArray(id) ? str(id[0]) : str(id);
}

function forMinutes(item: ConditionItem): number {
  const f = item.for as { hours?: number; minutes?: number } | undefined;
  return f ? (f.hours ?? 0) * 60 + (f.minutes ?? 0) : 0;
}

/** A state item's values (one or several: "any of these"). */
function statesOf(item: ConditionItem): string[] {
  return (Array.isArray(item.state) ? item.state : [item.state]).map(str).filter(Boolean);
}

/** A state value as Home Assistant shows it ("Light sleep"), from the frontend's own formatter (#53). */
export function stateLabel(app: WakeupApp, entity: string, value: string): string {
  const stateObj = app.hass?.states?.[entity];
  if (!stateObj || !app.hass?.formatEntityState) return value;
  try {
    return app.hass.formatEntityState(stateObj, value) || value;
  } catch {
    return value;
  }
}

/** The person's default conditions (v0.5: the library sets toggled as default, joined with and). */
export function defaultSets(person: Person): ConditionSetView[] {
  return person.condition_sets.filter((s) => s.default);
}

/** A library set's items only (no id or name). */
export function plain(view: ConditionSetView | undefined): ConditionSet {
  return view ? { condition: view.config.condition, conditions: view.config.conditions } : { condition: "and", conditions: [] };
}

/** An alarm's own set, or an empty one (the condition sheet adds to it). */
export function ownSet(form: AlarmConditionsForm): ConditionSet {
  return form && "conditions" in form ? form : { condition: "and", conditions: [] };
}

/** One item in words: "Bed (Alex) is on", "Bedroom AC is not off", "Between 21:00 and 12:00". */
export function itemText(app: WakeupApp, item: ConditionItem): string {
  const name = (id: string): string => entityName(app.hass, id);
  const lasting = (i: ConditionItem): string => (forMinutes(i) ? ` for ${minutesText(forMinutes(i))}` : "");
  switch (item.condition) {
    case "state": {
      const entity = firstEntity(item);
      return `${name(entity)} is ${statesOf(item).map((v) => stateLabel(app, entity, v)).join(" or ")}${lasting(item)}`;
    }
    case "not": {
      const inner = (item.conditions as ConditionItem[] | undefined)?.[0];
      if (inner?.condition === "state") {
        const entity = firstEntity(inner);
        return `${name(entity)} is not ${statesOf(inner).map((v) => stateLabel(app, entity, v)).join(" or ")}${lasting(inner)}`;
      }
      return "Not: a condition";
    }
    case "numeric_state": {
      const parts = [];
      if (item.above !== undefined) parts.push(`above ${str(item.above)}`);
      if (item.below !== undefined) parts.push(`below ${str(item.below)}`);
      return `${name(firstEntity(item))} is ${parts.join(" and ")}`;
    }
    case "zone":
      return `${name(firstEntity(item))} is at ${name(str(item.zone))}`;
    case "time": {
      const time = (t: unknown, fallback: string): string => {
        const v = str(t);
        return !v ? fallback : /^\d\d:\d\d/.test(v) ? v.slice(0, 5) : `the time of ${name(v)}`;
      };
      const days = Array.isArray(item.weekday) ? item.weekday.map(str) : item.weekday ? [str(item.weekday)] : [];
      const on = days.length ? ` on ${days.map((d) => d.charAt(0).toUpperCase() + d.slice(1, 3)).join(", ")}` : "";
      return `Between ${time(item.after, "00:00")} and ${time(item.before, "24:00")}${on}`;
    }
    default:
      return `A ${item.condition} condition`;
  }
}

function itemIcon(item: ConditionItem): IconName {
  if (item.condition === "time") return "clock";
  if (item.condition === "zone") return "pin";
  const inner = item.condition === "not" ? (item.conditions as ConditionItem[] | undefined)?.[0] : item;
  const entity = inner ? firstEntity(inner) : "";
  if (entity.startsWith("climate.")) return "snow";
  if (item.condition === "numeric_state") return "gauge";
  return entity.includes("bed") ? "bed" : "moon";
}

/** The entities an item reads (top level only), for the "checked once" mark. */
function itemEntities(item: ConditionItem): string[] {
  if (item.condition === "not") return (item.conditions as ConditionItem[] | undefined)?.flatMap(itemEntities) ?? [];
  const id = item.entity_id;
  return (Array.isArray(id) ? id : [id]).map(str).filter(Boolean);
}

/** A row's frozen reason: this alarm's own action changes the entity (#46). */
function frozenBy(app: WakeupApp, person: Person, item: ConditionItem, actionIds: string[]): string | null {
  const entities = itemEntities(item);
  if (!entities.length) return null;
  for (const id of actionIds) {
    const action = person.actions.find((a) => a.config.id === id)?.config;
    if (action && entities.every((e) => action.entities.includes(e))) {
      const thing = entityName(app.hass, entities[0]);
      return `${action.name} changes ${thing}, so ${thing} is checked once, just before ${action.name} runs.`;
    }
  }
  return null;
}

/**
 * The rows of a set with All or Any, "+ Add a condition" and the reasons for frozen rows.
 * `greyed`: a library set shown in an alarm or entry that uses it (read only; "Edit set" changes it).
 */
export function conditionRows(
  app: WakeupApp,
  person: Person,
  set: ConditionSet,
  where: CondDraft["where"],
  change: ((set: ConditionSet) => void) | null,
  actionIds: string[] = [],
  empty = "No conditions: always counts as asleep.",
): TemplateResult {
  const greyed = !change;
  const reasons: string[] = [];
  return html`<div class="conds ${greyed ? "greyed" : ""}">
    ${greyed
      ? set.conditions.length > 1
        ? html`<div class="s">${set.condition === "and" ? "All of these:" : "Any of these:"}</div>`
        : nothing
      : segments(
          [
            { value: "and", label: "All of these" },
            { value: "or", label: "Any of these" },
          ],
          set.condition,
          (v) => change?.({ ...set, condition: v }),
          "All or any",
        )}
    ${set.conditions.map((item, index) => {
      const frozen = frozenBy(app, person, item, actionIds);
      if (frozen) reasons.push(frozen);
      return html`<div class="crow">
        <button
          class="rowbtn crow-b"
          ?disabled=${greyed}
          aria-label="Change: ${itemText(app, item)}"
          @click=${() => openCondition(app, where, item, index)}
        >
          ${icon(itemIcon(item), "acc")}
          <span class="pn">${itemText(app, item)}</span>
          ${frozen ? html`<span class="tag">checked once</span>` : nothing}
        </button>
        ${greyed
          ? nothing
          : html`<button
              class="ib"
              aria-label="Remove: ${itemText(app, item)}"
              @click=${() => change?.({ ...set, conditions: set.conditions.filter((_, i) => i !== index) })}
            >
              ${icon("close")}
            </button>`}
      </div>`;
    })}
    ${set.conditions.length
      ? nothing
      : html`<div class="s pad-v">${empty}</div>`}
    ${greyed
      ? nothing
      : html`<button class="lnk" data-action="add-condition" @click=${() => openCondition(app, where, null, null)}>
          ${icon("plus")} Add a condition
        </button>`}
    ${reasons.map((r) => html`<div class="s">${r}</div>`)}
  </div>`;
}

// ----- the sheet -----

/** Open the sheet for a new item (index null) or to change one. */
export function openCondition(app: WakeupApp, where: CondDraft["where"], item: ConditionItem | null, index: number | null): void {
  const person = app.person;
  const draft: CondDraft = {
    where,
    index,
    kind: "state",
    entity: "",
    negate: false,
    states: [],
    other: null,
    known: null,
    forMinutes: 0,
    above: "",
    below: "",
    person: person?.person ?? "",
    zone: app.snapshot?.hub.home_zone ?? "zone.home",
    after: "21:00",
    before: "12:00",
    check: null,
    foreign: null,
  };
  if (item) {
    const inner = item.condition === "not" ? ((item.conditions as ConditionItem[] | undefined)?.[0] ?? item) : item;
    if (inner.condition === "state") {
      Object.assign(draft, {
        kind: "state",
        entity: firstEntity(inner),
        negate: item.condition === "not",
        states: statesOf(inner),
        forMinutes: forMinutes(inner),
      });
    } else if (item.condition === "numeric_state") {
      Object.assign(draft, { kind: "numeric", entity: firstEntity(item), above: str(item.above), below: str(item.below) });
    } else if (item.condition === "zone") {
      Object.assign(draft, { kind: "zone", person: firstEntity(item), zone: str(item.zone) });
    } else if (item.condition === "time" && (item.weekday !== undefined || ![item.after, item.before].every((t) => t === undefined || /^\d\d:\d\d/.test(str(t))))) {
      // Weekdays or an entity's time: the sheet's two boxes cannot show them, so saving would drop them.
      draft.kind = "time";
      draft.foreign = itemText(app, item);
    } else if (item.condition === "time") {
      Object.assign(draft, { kind: "time", after: str(item.after).slice(0, 5) || "00:00", before: str(item.before).slice(0, 5) || "23:59" });
    } else {
      draft.foreign = itemText(app, item);
    }
  }
  app.condDraft = draft;
  app.sheet = "condition";
  void refreshCheck(app);
  if (draft.entity && draft.kind === "state") void loadConditionStates(app, draft.entity);
}

const known = new Map<string, string[]>();

/** The entity's real states (`wakeup/entity/states`: its lists, fixed states, the last 10 days). */
export async function loadConditionStates(app: WakeupApp, entity: string): Promise<void> {
  let list = known.get(entity);
  if (!list) {
    try {
      const answer = await app.hass?.callWS<EntityStates>({ type: "wakeup/entity/states", entity_id: entity });
      list = answer?.states ?? stateChoices(app, entity);
      if (answer) known.set(entity, list);
    } catch {
      list = stateChoices(app, entity);
    }
  }
  const draft = app.condDraft;
  if (draft && draft.entity === entity) app.condDraft = { ...draft, known: list };
}

/** Every chosen value: the chips and a typed "Other value". */
function chosenStates(d: CondDraft): string[] {
  const other = d.other?.trim();
  return [...new Set([...d.states, ...(other ? [other] : [])])];
}

/** The item the draft describes, or null while it is incomplete. */
export function draftItem(d: CondDraft): ConditionItem | null {
  switch (d.kind) {
    case "state": {
      const states = chosenStates(d);
      if (!d.entity || !states.length) return null;
      const item: ConditionItem = { condition: "state", entity_id: d.entity, state: states.length === 1 ? states[0] : states };
      if (d.forMinutes > 0) item.for = { minutes: d.forMinutes };
      return d.negate ? { condition: "not", conditions: [item] } : item;
    }
    case "numeric": {
      if (!d.entity || (d.above === "" && d.below === "")) return null;
      const item: ConditionItem = { condition: "numeric_state", entity_id: d.entity };
      if (d.above !== "" && !Number.isNaN(Number(d.above))) item.above = Number(d.above);
      if (d.below !== "" && !Number.isNaN(Number(d.below))) item.below = Number(d.below);
      return "above" in item || "below" in item ? item : null;
    }
    case "zone":
      return d.person && d.zone ? { condition: "zone", entity_id: d.person, zone: d.zone } : null;
    case "time":
      return d.after && d.before && d.after !== d.before ? { condition: "time", after: d.after, before: d.before } : null;
  }
}

let checkTimer: number | undefined;

/** Ask the integration for the "Right now" line of the item (after a short pause). */
function refreshCheck(app: WakeupApp): Promise<void> {
  window.clearTimeout(checkTimer);
  return new Promise((resolve) => {
    checkTimer = window.setTimeout(async () => {
      const draft = app.condDraft;
      const person = app.person;
      const item = draft ? draftItem(draft) : null;
      if (!draft || !person || !item) {
        if (draft) app.condDraft = { ...draft, check: null };
        resolve();
        return;
      }
      try {
        const answer = await app.hass?.callWS<{ result: boolean; assumed: boolean; items: { text: string; result: boolean | null }[] }>({
          type: "wakeup/conditions/check",
          person: person.id,
          conditions: { condition: "and", conditions: [item] },
        });
        const one = answer?.items[0];
        const result = one?.result;
        const word = result === null || result === undefined ? "unknown (left out)" : result ? "true" : "false";
        if (app.condDraft === draft) app.condDraft = { ...draft, check: `Right now: ${one?.text ?? itemText(app, item)}: ${word}.` };
      } catch (err) {
        const text = err && typeof err === "object" && "message" in err ? String((err as { message: unknown }).message) : "";
        if (app.condDraft === draft) app.condDraft = { ...draft, check: `Home Assistant refuses it: ${text}` };
      }
      resolve();
    }, CHECK_PAUSE_MS);
  });
}

function set(app: WakeupApp, changes: Partial<CondDraft>): void {
  if (!app.condDraft) return;
  app.condDraft = { ...app.condDraft, ...changes };
  void refreshCheck(app);
}

/** The states offered for an entity: never unavailable or unknown (#46). */
function stateChoices(app: WakeupApp, entity: string): string[] {
  const s = app.hass?.states?.[entity];
  if (!s) return ["on", "off"];
  const domain = entity.split(".")[0];
  const attrs = s.attributes;
  let list: string[];
  if (domain === "climate" && Array.isArray(attrs.hvac_modes)) list = attrs.hvac_modes.map(str);
  else if ((domain === "input_select" || domain === "select") && Array.isArray(attrs.options)) list = attrs.options.map(str);
  else if (domain === "person" || domain === "device_tracker") list = ["home", "not_home"];
  else if (domain === "media_player") list = ["playing", "paused", "idle", "off"];
  else if (domain === "cover") list = ["open", "closed"];
  else if (domain === "lock") list = ["locked", "unlocked"];
  else list = ["on", "off"];
  if (!NO_STATES.has(s.state) && !list.includes(s.state)) list = [...list, s.state];
  return list.filter((x) => x && !NO_STATES.has(x));
}

const NUMERIC: EntityFilter = (_id, attrs, state) =>
  !Number.isNaN(Number(state)) || typeof attrs.unit_of_measurement === "string";

/** Put the item into its set (the editor's draft, the entry sheet's or the set sheet's); nothing is saved here. */
function done(app: WakeupApp, remove = false): void {
  const draft = app.condDraft;
  const person = app.person;
  if (!draft || !person) return;
  const item = remove ? null : draftItem(draft);
  if (!remove && !item) {
    app.toast("Fill in the condition first");
    return;
  }
  const put = (current: ConditionSet): ConditionSet => {
    const list = [...current.conditions];
    if (draft.index === null) {
      if (item) list.push(item);
    } else if (item) list[draft.index] = item;
    else list.splice(draft.index, 1);
    return { ...current, conditions: list };
  };
  if (draft.where === "alarm" && app.draft) {
    app.draft = { ...app.draft, conditions: put(ownSet(app.draft.conditions)) };
  } else if (draft.where === "entry" && app.entDraft) {
    const entry = app.entDraft.entry;
    const own = entry.conditions && !("set" in entry.conditions) ? entry.conditions : { condition: "and" as const, conditions: [] };
    app.entDraft = { ...app.entDraft, entry: { ...entry, conditions: put(own) } };
  } else if (draft.where === "set" && app.setDraft) {
    const next = put(app.setDraft);
    app.setDraft = { ...app.setDraft, conditions: next.conditions };
  } else if (draft.where === "asleep" && app.asleepDraft) {
    const next = put(app.asleepDraft);
    app.asleepDraft = { ...app.asleepDraft, conditions: next.conditions };
  }
  // Back to the editor, the entry sheet, the set sheet or the asleep sheet (app.closeSheet).
  app.closeSheet();
}

function back(app: WakeupApp): void {
  app.closeSheet();
}

export function renderConditionForm(app: WakeupApp): TemplateResult {
  const d = app.condDraft;
  if (!d) return html``;
  const person = app.person;
  // An asleep entry takes entity states only (`wakeup/asleep/set` refuses zone and time).
  const kinds: { value: CondDraft["kind"]; label: string }[] = [
    { value: "state" as const, label: "Entity state" },
    { value: "numeric" as const, label: "Number" },
    { value: "zone" as const, label: "At a place (zone)" },
    { value: "time" as const, label: "Time window" },
  ].filter((k) => d.where !== "asleep" || k.value === "state" || k.value === "numeric");
  let body: TemplateResult;
  if (d.kind === "state") {
    const offered = d.entity ? (d.known ?? stateChoices(app, d.entity)) : [];
    const chips = [...new Set([...offered, ...d.states])];
    const toggleState = (st: string): void =>
      set(app, { states: d.states.includes(st) ? d.states.filter((x) => x !== st) : [...d.states, st] });
    const stateObj = app.hass?.states?.[d.entity];
    const numeric = !!stateObj && typeof stateObj.attributes.unit_of_measurement === "string" && !Number.isNaN(Number(stateObj.state));
    body = html`<span class="lbl">Entity</span>
      <wk-entity-picker
        label="Entity"
        .source=${app.states}
        .filter=${null}
        .value=${d.entity}
        @picked=${(e: CustomEvent<{ value: string }>) => {
          const entity = e.detail.value;
          set(app, { entity, states: [], other: null, known: known.get(entity) ?? null });
          void loadConditionStates(app, entity);
        }}
      ></wk-entity-picker>
      ${numeric
        ? html`<div class="s">${entityName(app.hass, d.entity)} is a number:
            <button class="lnk inl" @click=${() => set(app, { kind: "numeric" })}>compare it as a Number</button>.</div>`
        : nothing}
      <span class="lbl">Is</span>
      ${segments(
        [
          { value: "is", label: "is" },
          { value: "not", label: "is not" },
        ],
        d.negate ? "not" : "is",
        (v) => set(app, { negate: v === "not" }),
        "Is or is not",
      )}
      ${d.entity
        ? html`<div class="chips" role="group" aria-label="States">
              ${chips.map((st) => {
                const on = d.states.includes(st);
                return html`<button class="rep ${on ? "on" : ""}" aria-pressed=${on ? "true" : "false"} data-state=${st} @click=${() => toggleState(st)}>
                  ${stateLabel(app, d.entity, st)}
                </button>`;
              })}
              <button
                class="rep dash ${d.other !== null ? "on" : ""}"
                aria-pressed=${d.other !== null ? "true" : "false"}
                data-action="other-value"
                @click=${() => set(app, { other: d.other === null ? "" : null })}
              >
                Other value
              </button>
            </div>
            ${d.other !== null
              ? html`<input class="in" aria-label="Other value" placeholder="The state as Home Assistant stores it" .value=${d.other}
                  @input=${(e: Event) => set(app, { other: (e.target as HTMLInputElement).value })} />`
              : nothing}
            <div class="s">
              ${d.known === null ? "Reading the entity's states… " : ""}States from the entity's own list and the last 10 days. Pick more than
              one for "any of these".
            </div>`
        : html`<div class="s">Choose an entity: its states show here.</div>`}
      <span class="lbl">For at least</span>
      ${stepper(d.forMinutes, "For at least, minutes", 0, 240, 1, (v) => set(app, { forMinutes: v }), "min")}`;
  } else if (d.kind === "numeric") {
    body = html`<span class="lbl">Entity</span>
      <wk-entity-picker
        label="Entity with a number"
        .source=${app.states}
        .filter=${NUMERIC}
        .value=${d.entity}
        @picked=${(e: CustomEvent<{ value: string }>) => set(app, { entity: e.detail.value })}
      ></wk-entity-picker>
      <div class="grid2">
        <label class="f"
          ><span class="lbl">Above</span
          ><input class="in" inputmode="decimal" .value=${d.above} @input=${(e: Event) => set(app, { above: (e.target as HTMLInputElement).value.trim() })}
        /></label>
        <label class="f"
          ><span class="lbl">Below</span
          ><input class="in" inputmode="decimal" .value=${d.below} @input=${(e: Event) => set(app, { below: (e.target as HTMLInputElement).value.trim() })}
        /></label>
      </div>
      <div class="s">Fill in one or both.</div>`;
  } else if (d.kind === "zone") {
    body = html`<span class="lbl">Person</span>
      <wk-entity-picker
        label="Person"
        .source=${app.states}
        .filter=${(id: string) => id.startsWith("person.") || id.startsWith("device_tracker.")}
        .value=${d.person}
        @picked=${(e: CustomEvent<{ value: string }>) => set(app, { person: e.detail.value })}
      ></wk-entity-picker>
      <span class="lbl">Zone</span>
      <wk-entity-picker
        label="Zone"
        .source=${app.states}
        .filter=${(id: string) => id.startsWith("zone.")}
        .value=${d.zone}
        @picked=${(e: CustomEvent<{ value: string }>) => set(app, { zone: e.detail.value })}
      ></wk-entity-picker>
      <div class="s">For example ${person ? possessive(person.name) : "the person's"} phone at Home: away means no ring.</div>`;
  } else {
    const crosses = d.before < d.after;
    body = html`${timeRow("From", d.after, (v) => set(app, { after: v }))} ${timeRow("Until", d.before, (v) => set(app, { before: v }))}
      <div class="s">
        ${d.after === d.before
          ? "From and Until must differ."
          : crosses
            ? `Crosses midnight: from ${d.after} in the evening until ${d.before} the next day.`
            : `From ${d.after} until ${d.before} the same day.`}
      </div>`;
  }
  return html`<div class="ebar sh">
      <button class="lnk" @click=${() => back(app)}>Cancel</button>
      <h2>${d.index === null ? "Add condition" : "Change condition"}</h2>
      <button class="lnk strong" data-action="save-condition" @click=${() => done(app)}>${d.index === null ? "Add" : "Done"}</button>
    </div>
    <div class="form-sheet">
      <span class="lbl">Kind</span>
      <div class="chips" role="radiogroup" aria-label="Kind">
        ${kinds.map(
          (k) =>
            html`<button
              class="rep ${d.kind === k.value ? "on" : ""}"
              role="radio"
              aria-checked=${d.kind === k.value ? "true" : "false"}
              @click=${() => set(app, { kind: k.value })}
            >
              ${k.label}
            </button>`,
        )}
      </div>
      ${d.foreign
        ? html`<div class="hint warnbox">"${d.foreign}" was made outside this view and cannot be shown here. Saving replaces it with the condition below; Cancel keeps it.</div>`
        : nothing}
      ${body}
      ${d.check ? html`<div class="s now">${d.check}</div>` : nothing}
      ${d.index !== null
        ? html`<button class="danger" @click=${() => done(app, true)}>${icon("trash")} Remove condition</button>`
        : nothing}
    </div>`;
}
