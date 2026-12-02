/**
 * Triggers tab (per home; admins edit, others see) and the trigger sheet (DESIGN.md v0.3 3, 10).
 * A trigger is a time read from an entity, or "when something happens" (state or numeric_state).
 */
import { html, nothing, type TemplateResult } from "lit";
import type { TrigDraft, WakeupApp } from "../app";
import type { EventTriggerConfig, Person, TriggerConfig, TriggerView, WithoutId } from "../types";
import { entityName, type EntityFilter } from "../entity-picker";
import { plural, whenText } from "../format";
import { icon } from "../icons";
import { section, segments, stepper } from "../ui";
import { placeByName, placeName, triggerIcon, triggerReads, triggers } from "../words";

const PREVIEW_PAUSE_MS = 500;
const ISO_TIME = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}|^\d{2}:\d{2}(:\d{2})?$/;

/** Entities that hold a time: timestamp sensors, sun, input_datetime, time (DESIGN.md v0.3 10). */
const TIME_ENTITY: EntityFilter = (id, attrs) => {
  const domain = id.split(".")[0];
  if (domain === "sun" || domain === "input_datetime" || domain === "time") return true;
  return domain === "sensor" && attrs.device_class === "timestamp";
};

function timeAttributes(app: WakeupApp, entity: string): string[] {
  const attrs = app.hass?.states?.[entity]?.attributes ?? {};
  return Object.entries(attrs)
    .filter(([, v]) => typeof v === "string" && ISO_TIME.test(v))
    .map(([k]) => k);
}

function nextLine(app: WakeupApp, t: TriggerView): TemplateResult {
  const used = t.used_by.length ? `Used by ${plural(t.used_by.length, "alarm")}` : "Not used";
  if (t.config.kind === "event") return html`<span class="acc">When it happens</span> · ${used}`;
  if (t.error) return html`<span class="warn">${t.error}</span> · ${used}`;
  if (!t.next) return html`No time yet · ${used}`;
  return html`<span class="acc">${t.estimated ? "About " : ""}${whenText(t.next, app.now, app.zone)}</span> · ${used}`;
}

export function renderTriggers(app: WakeupApp, _person: Person): TemplateResult {
  const list = triggers(app);
  const admin = app.admin;
  return html`
    ${section(
      "Triggers for the home",
      admin ? html`<button class="lnk" data-action="add-trigger" @click=${() => openTrigger(app, null)}>+ Add trigger</button>` : nothing,
    )}
    <div class="card">
      ${list.map(
        (t, index) =>
          html`<button class="row rowbtn trow" data-trigger=${t.config.id} ?disabled=${!admin} @click=${() => openTrigger(app, index)}>
            <span class="dk">${icon(triggerIcon(t.config))}</span>
            <span class="rl">
              <span class="pn">${t.name}</span>
              <span class="s">${triggerReads(app, t.config)}</span>
              <span class="s2">${nextLine(app, t)}</span>
            </span>
            ${admin ? icon("chev") : nothing}
          </button>`,
      )}
      ${list.length
        ? nothing
        : html`<div class="row s">No triggers yet. A trigger is a time from an entity, such as a prayer time or sunrise, or something that happens.</div>`}
    </div>
    <div class="hint">
      A trigger with a place follows each person's place: an alarm on "Fajr - City A" rings at City B's Fajr while that
      person's place is City B.${admin ? "" : " An admin adds and changes triggers."}
    </div>
  `;
}

// ----- the sheet -----

export function openTrigger(app: WakeupApp, index: number | null): void {
  if (!app.admin) return;
  const view = index === null ? undefined : triggers(app)[index];
  const draft: TrigDraft = {
    index,
    label: "",
    place: "",
    kind: "entity_time",
    entity: "",
    attribute: "",
    op: "to",
    value: "on",
    forMinutes: 0,
    preview: null,
  };
  const c = view?.config;
  if (c) {
    draft.id = c.id;
    draft.label = c.label;
    draft.place = placeName(app, c.place) ?? "";
    draft.kind = c.kind;
    if (c.kind === "entity_time") {
      draft.entity = c.entity;
      draft.attribute = c.attribute ?? "";
    } else {
      const t = c.trigger;
      draft.orig = t;
      draft.entity = (Array.isArray(t.entity_id) ? t.entity_id[0] : t.entity_id) ?? "";
      draft.forMinutes = (t.for?.hours ?? 0) * 60 + (t.for?.minutes ?? 0);
      if (t.platform === "numeric_state") {
        draft.op = t.above !== undefined ? "above" : "below";
        draft.value = String(t.above ?? t.below ?? "");
      } else {
        draft.op = "to";
        draft.value = String((Array.isArray(t.to) ? t.to[0] : t.to) ?? "");
      }
    }
  }
  app.trigDraft = draft;
  app.sheet = "trigger";
  void refreshPreview(app);
}

/** The trigger the draft describes, or null while it is incomplete. */
function draftTrigger(d: TrigDraft, place: string | null): WithoutId<TriggerConfig> | null {
  const label = d.label.trim();
  if (!label || !d.entity) return null;
  const base = { ...(d.id ? { id: d.id } : {}), label, place };
  if (d.kind === "entity_time") return { ...base, kind: "entity_time", entity: d.entity, attribute: d.attribute || null };
  let trigger: EventTriggerConfig;
  // Keep what the form does not show (from, more entities, the other bound, seconds) when unchanged.
  // Only when it still reads the same first entity (a `from` state belongs to that entity).
  const first = d.orig ? (Array.isArray(d.orig.entity_id) ? d.orig.entity_id[0] : d.orig.entity_id) : undefined;
  const o = first === d.entity ? d.orig : undefined;
  const oldFor = o?.for ? (o.for.hours ?? 0) * 60 + (o.for.minutes ?? 0) : 0;
  const lasting = d.forMinutes === oldFor && o?.for ? { for: o.for } : d.forMinutes > 0 ? { for: { minutes: d.forMinutes } } : {};
  const entities = o && Array.isArray(o.entity_id) && o.entity_id[0] === d.entity ? o.entity_id : d.entity;
  if (d.op === "to") {
    if (!d.value) return null;
    const keep = o?.platform === "state" ? o : undefined;
    const to = keep && Array.isArray(keep.to) && keep.to[0] === d.value ? keep.to : d.value;
    trigger = { ...(keep ?? {}), platform: "state", entity_id: entities, to, ...lasting };
    if (!("for" in lasting)) delete trigger.for;
  } else {
    const n = Number(d.value);
    if (d.value === "" || Number.isNaN(n)) return null;
    const keep = o?.platform === "numeric_state" ? o : undefined;
    const other = d.op === "above" ? "below" : "above";
    trigger = { platform: "numeric_state", entity_id: entities, [d.op]: n, ...(keep && keep[d.op] !== undefined && keep[other] !== undefined ? { [other]: keep[other] } : {}), ...lasting };
  }
  return { ...base, kind: "event", trigger };
}

let previewTimer: number | undefined;

function refreshPreview(app: WakeupApp): void {
  window.clearTimeout(previewTimer);
  previewTimer = window.setTimeout(async () => {
    const draft = app.trigDraft;
    if (!draft) return;
    const trigger = draftTrigger({ ...draft, label: draft.label || "Preview" }, null);
    if (!trigger || trigger.kind === "event") {
      app.trigDraft = { ...draft, preview: null };
      return;
    }
    try {
      const answer = await app.hass?.callWS<{ ok: boolean; value: string | null; next: string | null; error: string | null }>({
        type: "wakeup/trigger/preview",
        trigger,
      });
      let text: string;
      if (!answer?.ok || !answer.next) text = `No time: ${answer?.error ?? "unknown"}`;
      else text = `Reads ${whenText(answer.next, app.now, app.zone).replace(/^(Tonight|Today|Tomorrow)/, (m) => m.toLowerCase())}. Alarms add their own offset.`;
      if (app.trigDraft === draft) app.trigDraft = { ...draft, preview: text };
    } catch (err) {
      const text = err && typeof err === "object" && "message" in err ? String((err as { message: unknown }).message) : String(err);
      if (app.trigDraft === draft) app.trigDraft = { ...draft, preview: `No time: ${text}` };
    }
  }, PREVIEW_PAUSE_MS);
}

function set(app: WakeupApp, changes: Partial<TrigDraft>): void {
  if (!app.trigDraft) return;
  app.trigDraft = { ...app.trigDraft, ...changes };
  refreshPreview(app);
}

async function save(app: WakeupApp, remove = false): Promise<void> {
  const draft = app.trigDraft;
  if (!draft) return;
  const all = triggers(app).map((t) => t.config as WithoutId<TriggerConfig>);
  let trigger = remove ? null : draftTrigger(draft, null);
  if (!remove && !trigger) {
    app.toast("Give it a name, an entity and a value first");
    return;
  }
  if (trigger && draft.place.trim()) {
    // Places are objects with ids: a new name is made first (`wakeup/places/add`).
    const name = draft.place.trim();
    let place = placeByName(app, name)?.id;
    if (!place) {
      const answer = await app.call("wakeup/places/add", { name });
      if (!answer || typeof answer.place !== "string") return;
      place = answer.place;
    }
    trigger = { ...trigger, place };
  }
  const list = [...all];
  if (draft.index === null) {
    if (trigger) list.push(trigger);
  } else if (trigger) list[draft.index] = trigger;
  else list.splice(draft.index, 1);
  if (await app.call("wakeup/triggers/set", { triggers: list })) {
    app.closeSheet();
    app.toast(remove ? `Deleted ${draft.label}` : draft.index === null ? `Added ${draft.label}` : "Trigger saved");
  }
}

export function renderTriggerForm(app: WakeupApp): TemplateResult {
  const d = app.trigDraft;
  if (!d) return html``;
  const places = app.snapshot?.hub.places ?? [];
  const attrs = d.kind === "entity_time" && d.entity ? timeAttributes(app, d.entity) : [];
  const unit = app.hass?.states?.[d.entity]?.attributes.unit_of_measurement;
  const used = d.index === null ? 0 : (triggers(app)[d.index]?.used_by.length ?? 0);
  return html`<div class="ebar sh">
      <button class="lnk" @click=${() => app.closeSheet()}>Cancel</button>
      <h2>${d.index === null ? "Add trigger" : "Change trigger"}</h2>
      <button class="lnk strong" data-action="save-trigger" @click=${() => void save(app)}>${d.index === null ? "Add" : "Save"}</button>
    </div>
    <div class="form-sheet">
      <label class="lbl" for="wk-tname">Name</label>
      <input id="wk-tname" class="in" maxlength="40" placeholder="Fajr, Sunrise, Door opened" .value=${d.label}
        @input=${(e: Event) => set(app, { label: (e.target as HTMLInputElement).value })} />
      <span class="lbl">Kind</span>
      ${segments(
        [
          { value: "entity_time", label: "Time from an entity" },
          { value: "event", label: "When something happens" },
        ],
        d.kind,
        (v) => set(app, { kind: v, entity: "", attribute: "", preview: null }),
        "Kind",
      )}
      <span class="lbl">Entity</span>
      <wk-entity-picker
        label="Entity"
        .source=${app.states}
        .filter=${d.kind === "entity_time" ? TIME_ENTITY : null}
        .value=${d.entity}
        @picked=${(e: CustomEvent<{ value: string }>) => {
          const entity = e.detail.value;
          const changes: Partial<TrigDraft> = { entity, attribute: "" };
          if (entity.startsWith("sun.") && d.kind === "entity_time") changes.attribute = "next_rising";
          if (!d.label.trim()) changes.label = entityName(app.hass, entity);
          set(app, changes);
        }}
      ></wk-entity-picker>
      ${d.kind === "entity_time"
        ? html`<label class="lbl" for="wk-tattr">Use an attribute (optional)</label>
            <div class="selwrap">
              <select id="wk-tattr" @change=${(e: Event) => set(app, { attribute: (e.target as HTMLSelectElement).value })}>
                <option value="" ?selected=${!d.attribute}>The state</option>
                ${[...new Set([...attrs, ...(d.attribute ? [d.attribute] : [])])].map(
                  (a) => html`<option value=${a} ?selected=${a === d.attribute}>${a}</option>`,
                )}
              </select>
              ${icon("down")}
            </div>`
        : html`<span class="lbl">When it</span>
            ${segments(
              [
                { value: "to", label: "changes to" },
                { value: "above", label: "goes above" },
                { value: "below", label: "goes below" },
              ],
              d.op,
              (v) => set(app, { op: v, value: v === "to" ? "on" : "" }),
              "When it",
            )}
            <input class="in" aria-label="Value" inputmode=${d.op === "to" ? "text" : "decimal"}
              placeholder=${d.op === "to" ? "on" : typeof unit === "string" ? `a number in ${unit}` : "a number"}
              .value=${d.value} @input=${(e: Event) => set(app, { value: (e.target as HTMLInputElement).value.trim() })} />
            <span class="lbl">For at least</span>
            ${stepper(d.forMinutes, "For at least, minutes", 0, 240, 1, (v) => set(app, { forMinutes: v }), "min")}
            <div class="s">Its time is not known ahead: alarms on it ring after it happens, inside their own time window.</div>`}
      <label class="lbl" for="wk-tplace">Place (optional)</label>
      <input id="wk-tplace" class="in" list="wk-places" maxlength="40" placeholder="City A" .value=${d.place}
        @input=${(e: Event) => set(app, { place: (e.target as HTMLInputElement).value })} />
      <datalist id="wk-places">${places.map((p) => html`<option value=${p.name}></option>`)}</datalist>
      ${d.preview ? html`<div class="s now">${d.preview}</div>` : nothing}
      ${d.index !== null
        ? html`<button class="danger" ?disabled=${used > 0} @click=${() => void save(app, true)}>${icon("trash")} Delete trigger</button>
            ${used ? html`<div class="hint c">Used by ${plural(used, "alarm")}: change those alarms first.</div>` : nothing}`
        : nothing}
    </div>`;
}
