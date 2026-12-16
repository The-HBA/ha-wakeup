/**
 * Triggers tab (DESIGN.md v0.4 4 to 6): the Places card, one section per place (the shown person's
 * first) with "Not in <place> yet" hints, then "Every place"; the place sheet and the trigger sheet.
 * Any user adds triggers and places; admins change and delete them (RULES.md 18, #54).
 */
import { html, nothing, type TemplateResult } from "lit";
import type { TrigDraft, WakeupApp } from "../app";
import type { EventTriggerConfig, Person, PlaceView, TimerTriggerConfig, TriggerConfig, TriggerView, WithoutId } from "../types";
import { entityName, type EntityFilter } from "../entity-picker";
import { listWords, plural, whenText } from "../format";
import { heldBy, missingTwin } from "../held";
import { icon } from "../icons";
import { section, segments, stepper } from "../ui";
import { isTimerConfig, placeName, triggerIcon, triggerReads, triggers } from "../words";

const PREVIEW_PAUSE_MS = 500;
const ISO_TIME = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}|^\d{2}:\d{2}(:\d{2})?$/;

/** Timer helpers and timer lists (a satellite's voice timers), for "A timer finishes" (v0.6). */
export const TIMER_ENTITY: EntityFilter = (id) => id.startsWith("timer.") || id.startsWith("timer_list.");

/** The trigger platform of a timer entity, or null for any other entity. */
export function timerPlatform(entity: string): TimerTriggerConfig["platform"] | null {
  if (entity.startsWith("timer.")) return "timer.finished";
  if (entity.startsWith("timer_list.")) return "timer_list.timer_finished";
  return null;
}

/** Entities that hold a time: timestamp sensors, sun, input_datetime, time (DESIGN.md v0.3 10). */
export const TIME_ENTITY: EntityFilter = (id, attrs) => {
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
  if (t.config.kind === "event" && isTimerConfig(t.config.trigger)) {
    // "Not known ahead", "running, finishes 14:32" or "2 running" (DESIGN.md "v0.6 screens" 4).
    const value = t.error ?? (t.value && t.value !== "idle" && t.value !== "0 running" ? t.value : "Not known ahead");
    return html`<span class="${t.error ? "warn" : "acc"}">${value}</span> · ${used}`;
  }
  if (t.config.kind === "event") return html`<span class="acc">When it happens</span> · ${used}`;
  if (t.error) return html`<span class="warn">${t.error}</span> · ${used}`;
  if (!t.next) return html`No time yet · ${used}`;
  return html`<span class="acc">${t.estimated ? "About " : ""}${whenText(t.next, app.now, app.zone)}</span> · ${used}`;
}

function triggerRow(app: WakeupApp, t: TriggerView, placed: boolean): TemplateResult {
  const admin = app.admin;
  const index = triggers(app).indexOf(t);
  return html`<button class="row rowbtn trow" data-trigger=${t.config.id} ?disabled=${!admin} @click=${() => openTrigger(app, index)}>
    <span class="dk">${icon(triggerIcon(t.config))}</span>
    <span class="rl">
      <span class="pn">${placed ? t.config.label : t.name}</span>
      <span class="s">${triggerReads(app, t.config)}</span>
      <span class="s2">${nextLine(app, t)}</span>
    </span>
    ${admin ? icon("chev") : nothing}
  </button>`;
}

/** "Not in City B yet: Midnight" with "+ Add" (the label and kind filled in, DESIGN.md v0.4 4). */
function missingRow(app: WakeupApp, place: PlaceView, label: string): TemplateResult {
  const held = heldBy(app.people, triggers(app), place.id, label);
  const people = [...new Set(held.map((h) => h.person))];
  const line = held.length
    ? `${listWords(held.map((h) => h.alarm))} ${held.length === 1 ? "is" : "are"} off while ${listWords(people)} ${people.length === 1 ? "is" : "are"} here.`
    : `Alarms on ${label} are off while their person is here.`;
  return html`<div class="row mrow" data-missing=${label}>
    <span class="mi">${icon("info", "warn")}</span>
    <span class="rl">
      <span class="pn">Not in ${place.name} yet: ${label}</span>
      <span class="s">${line}</span>
    </span>
    <button class="lnk" aria-label="Add ${label} in ${place.name}" @click=${() => openTrigger(app, null, { place: place.id, label })}>+ Add</button>
  </div>`;
}

function placesCard(app: WakeupApp, person: Person, places: PlaceView[]): TemplateResult {
  return html`${section("Places")}
    <div class="card pad">
      <div class="chips" role="list" aria-label="Places">
        ${places.map((p) => {
          const mine = p.id === person.place;
          return html`<button role="listitem" class="rep ${mine ? "on" : ""}" data-place=${p.id}
            aria-label="${p.name}${app.admin ? ": rename or delete" : ""}" @click=${() => openPlace(app, p.id)}>
            ${p.name} · ${p.triggers}${mine ? ` · ${person.name}` : ""}${app.admin ? icon("edit", "pe") : nothing}
          </button>`;
        })}
        <button class="rep dash" data-action="add-place" @click=${() => openPlace(app, null)}>${icon("plus")} Add place</button>
      </div>
      <div class="s">
        ${app.admin ? "Tap a place to rename or delete it. " : ""}A person's place swaps each alarm to the trigger with the same name there.
      </div>
    </div>`;
}

export function renderTriggers(app: WakeupApp, person: Person): TemplateResult {
  const list = triggers(app);
  const places = app.snapshot?.hub.places ?? [];
  const addIn = (place: string | null, label: string): TemplateResult =>
    html`<button class="lnk" data-action="add-trigger" aria-label=${label} @click=${() => openTrigger(app, null, { place: place ?? "" })}>+ Add trigger</button>`;
  if (!places.length) {
    return html`
      ${placesCard(app, person, places)}
      ${section("Triggers", addIn(null, "Add trigger"))}
      <div class="card list2">
        ${list.map((t) => triggerRow(app, t, false))}
        ${list.length
          ? nothing
          : html`<div class="row s">No triggers yet. A trigger is a time from an entity, such as a prayer time or sunrise, or something that happens.</div>`}
      </div>
      <div class="hint">Make a place for each city whose times differ; its triggers then follow each person's place.</div>
    `;
  }
  // The shown person's place first, then the others, then the triggers without a place.
  const ordered = [...places].sort((a, b) => Number(b.id === person.place) - Number(a.id === person.place));
  const free = list.filter((t) => !t.config.place || !places.some((p) => p.id === t.config.place));
  return html`
    ${placesCard(app, person, places)}
    ${ordered.map((p) => {
      const here = list.filter((t) => t.config.place === p.id);
      const who = p.people.length ? ` (${listWords(p.people)} ${p.people.length === 1 ? "is" : "are"} here)` : "";
      return html`<section class="place" data-place-section=${p.id}>
        ${section(`${p.name}${who}`, addIn(p.id, `Add trigger in ${p.name}`), `triggers:${p.id}`)}
        <div class="card list2">
          ${here.map((t) => triggerRow(app, t, true))} ${p.missing.map((label) => missingRow(app, p, label))}
          ${here.length || p.missing.length ? nothing : html`<div class="row s">No triggers here yet.</div>`}
        </div>
      </section>`;
    })}
    ${section("Every place", addIn(null, "Add trigger for every place"), "triggers:every")}
    <div class="card list2">
      ${free.map((t) => triggerRow(app, t, false))}
      ${free.length ? nothing : html`<div class="row s">None yet.</div>`}
    </div>
    <div class="hint" data-hint="every-place">
      A trigger without a place is used wherever the person is, such as a time helper or a phone's next-alarm sensor. Sunrise follows Home
      Assistant's home location, not the person.
    </div>
    ${app.admin ? nothing : html`<div class="hint">An admin changes and deletes triggers and places; anyone can add them.</div>`}
  `;
}

// ----- the place sheet (DESIGN.md v0.4 6) -----

export function openPlace(app: WakeupApp, id: string | null): void {
  const place = id ? app.snapshot?.hub.places.find((p) => p.id === id) : undefined;
  app.placeDraft = { id: place?.id ?? null, name: place?.name ?? "" };
  app.sheet = "place";
}

async function savePlace(app: WakeupApp, remove = false): Promise<void> {
  const draft = app.placeDraft;
  const places = app.snapshot?.hub.places ?? [];
  if (!draft) return;
  const name = draft.name.trim();
  if (!remove && !name) {
    app.toast("Give the place a name first");
    return;
  }
  if (draft.id === null) {
    if (await app.call("wakeup/places/add", { name })) {
      app.closeSheet();
      app.toast(`Added ${name}`);
    }
    return;
  }
  const old = places.find((p) => p.id === draft.id);
  const list = remove
    ? places.filter((p) => p.id !== draft.id).map((p) => ({ id: p.id, name: p.name }))
    : places.map((p) => ({ id: p.id, name: p.id === draft.id ? name : p.name }));
  if (await app.call("wakeup/places/set", { places: list })) {
    app.closeSheet();
    app.toast(remove ? `Deleted ${old?.name ?? "the place"}` : "Place saved");
  }
}

export function renderPlaceForm(app: WakeupApp): TemplateResult {
  const d = app.placeDraft;
  if (!d) return html``;
  const places = app.snapshot?.hub.places ?? [];
  const place = d.id ? places.find((p) => p.id === d.id) : undefined;
  const fresh = d.id === null;
  const canEdit = fresh || app.admin;
  const here = place ? triggers(app).filter((t) => t.config.place === place.id) : [];
  const missing = place?.missing ?? [];
  const others = places.filter(
    (p) => p.id !== d.id && triggers(app).some((t) => t.config.place === p.id && missing.includes(t.config.label)),
  );
  return html`<div class="ebar sh">
      <button class="lnk" @click=${() => app.closeSheet()}>${canEdit ? "Cancel" : "Close"}</button>
      <h2>${fresh ? "Add place" : "Place"}</h2>
      ${canEdit
        ? html`<button class="lnk strong" data-action="save-place" @click=${() => void savePlace(app)}>${fresh ? "Add" : "Save"}</button>`
        : html`<span></span>`}
    </div>
    <div class="form-sheet">
      <label class="lbl" for="wk-pname">Name</label>
      <input id="wk-pname" class="in" maxlength="40" placeholder="City A" .value=${d.name} ?disabled=${!canEdit}
        @input=${(e: Event) => (app.placeDraft = { ...d, name: (e.target as HTMLInputElement).value })} />
      ${fresh
        ? html`<div class="s">Then add its triggers with the same names as in the other places, such as Fajr, so alarms find them.</div>`
        : html`<span class="lbl">Triggers here</span>
            <div class="pn plain">${here.length ? here.map((t) => t.config.label).join(" · ") : "None yet"}</div>
            ${missing.length
              ? html`<div class="s">
                  Missing compared with ${others.length ? listWords(others.map((p) => p.name)) : "the other places"}:
                  <b>${listWords(missing)}</b>. Alarms on a missing one are off while a person is here.
                </div>`
              : nothing}
            <span class="lbl">People here</span>
            <div class="pn plain">${place?.people.length ? listWords(place.people) : "Nobody"}</div>
            ${app.admin
              ? html`<button class="danger" data-action="delete-place" ?disabled=${here.length > 0} @click=${() => void savePlace(app, true)}>
                    ${icon("trash")} Delete place
                  </button>
                  ${here.length ? html`<div class="hint c">Move or delete its ${plural(here.length, "trigger")} first.</div>` : nothing}`
              : html`<div class="hint c">An admin renames and deletes places.</div>`}`}
    </div>`;
}

// ----- the sheet -----

/**
 * Open the trigger sheet: a new trigger (index null; any user, `preset` fills the place and label,
 * and the kind of that label elsewhere) or a change (admins).
 */
export function openTrigger(app: WakeupApp, index: number | null, preset: { place?: string; label?: string } = {}): void {
  if (index !== null && !app.admin) return;
  const view = index === null ? undefined : triggers(app)[index];
  const twin = preset.label ? missingTwin(triggers(app), preset.place ?? "", preset.label) : undefined;
  const draft: TrigDraft = {
    index,
    label: preset.label ?? "",
    place: preset.place ?? "",
    newPlace: null,
    kind: twin?.config.kind ?? "entity_time",
    entity: "",
    attribute: "",
    op: "to",
    value: "on",
    forMinutes: 0,
    preview: null,
    when: "state",
  };
  const c = view?.config;
  if (c) {
    draft.id = c.id;
    draft.label = c.label;
    draft.place = c.place && placeName(app, c.place) ? c.place : "";
    draft.kind = c.kind;
    if (c.kind === "entity_time") {
      draft.entity = c.entity;
      draft.attribute = c.attribute ?? "";
    } else if (isTimerConfig(c.trigger)) {
      draft.when = "timer";
      draft.entity = c.trigger.target.entity_id[0] ?? "";
      draft.timer = c.trigger;
    } else {
      const t = c.trigger;
      draft.orig = t;
      draft.entity = (Array.isArray(t.entity_id) ? t.entity_id[0] : t.entity_id) ?? "";
      draft.forMinutes = (t.for?.hours ?? 0) * 60 + (t.for?.minutes ?? 0);
      if (t.platform === "numeric_state") {
        draft.when = "number";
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
  if (d.when === "timer") {
    // A timer helper or a timer list (#62); the other timers of a saved one stay while its first is unchanged.
    const platform = timerPlatform(d.entity);
    if (!platform) return null;
    if (d.timer && d.timer.platform === platform && d.timer.target.entity_id[0] === d.entity) return { ...base, kind: "event", trigger: d.timer };
    return { ...base, kind: "event", trigger: { platform, target: { entity_id: [d.entity] }, options: {} } };
  }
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
      else text = `Reads ${whenText(answer.next, app.now, app.zone).replace(/^(Tonight|Today|Tomorrow)/, (m) => m.toLowerCase())}.`;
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
  let trigger = remove ? null : draftTrigger(draft, draft.place || null);
  if (!remove && !trigger) {
    app.toast("Give it a name, an entity and a value first");
    return;
  }
  const fresh = draft.newPlace?.trim();
  if (trigger && draft.newPlace !== null) {
    if (!fresh) {
      app.toast("Give the new place a name first");
      return;
    }
    // Places are objects with ids: a new one is made first (`wakeup/places/add`).
    const answer = await app.call("wakeup/places/add", { name: fresh });
    if (!answer || typeof answer.place !== "string") return;
    trigger = { ...trigger, place: answer.place };
    app.trigDraft = { ...draft, place: answer.place, newPlace: null };
  }
  let ok: unknown;
  if (draft.index === null && trigger) {
    ok = await app.call("wakeup/triggers/add", { trigger });
  } else {
    const list = triggers(app).map((t) => t.config as WithoutId<TriggerConfig>);
    if (trigger && draft.index !== null) list[draft.index] = trigger;
    else if (draft.index !== null) list.splice(draft.index, 1);
    ok = await app.call("wakeup/triggers/set", { triggers: list });
  }
  if (ok) {
    app.closeSheet();
    app.toast(remove ? `Deleted ${draft.label}` : draft.index === null ? `Added ${draft.label}` : "Trigger saved");
  }
}

/** Place chips: "No place", each place, "+ New place" (DESIGN.md v0.4 5). */
function placeChips(app: WakeupApp, d: TrigDraft): TemplateResult {
  const places = app.snapshot?.hub.places ?? [];
  const pick = (place: string): void => set(app, { place, newPlace: null });
  return html`<div class="chips" role="radiogroup" aria-label="Place">
      ${[{ id: "", name: "No place" }, ...places].map((p) => {
        const on = d.newPlace === null && d.place === p.id;
        return html`<button class="rep ${on ? "on" : ""}" role="radio" aria-checked=${on ? "true" : "false"} @click=${() => pick(p.id)}>
          ${p.name}
        </button>`;
      })}
      <button
        class="rep dash ${d.newPlace !== null ? "on" : ""}"
        role="radio"
        aria-checked=${d.newPlace !== null ? "true" : "false"}
        data-action="new-place"
        @click=${() => set(app, { newPlace: d.newPlace ?? "" })}
      >
        ${icon("plus")} New place
      </button>
    </div>
    ${d.newPlace !== null
      ? html`<input class="in" aria-label="New place name" maxlength="40" placeholder="City C" .value=${d.newPlace}
          @input=${(e: Event) => set(app, { newPlace: (e.target as HTMLInputElement).value })} />`
      : nothing}`;
}

/** "Alarms on Midnight use this one while their person is in City B." and who uses it now. */
function placeLine(app: WakeupApp, d: TrigDraft): string {
  const label = d.label.trim() || "this name";
  const where = d.newPlace !== null ? d.newPlace.trim() || "the new place" : placeName(app, d.place);
  const view = d.index === null ? undefined : triggers(app)[d.index];
  const used = view?.used_by.length ? ` Chosen by ${listWords([...new Set(view.used_by.map((u) => u.name))])}.` : "";
  if (!where) return `The same wherever a person is.${used}`;
  return `Alarms on ${label} use this one while their person is in ${where}.${used}`;
}

/** "When" of an event trigger: a state changes, a number, a timer finishes (DESIGN.md "v0.6 screens" 5). */
function eventWhen(app: WakeupApp, d: TrigDraft): TemplateResult {
  const choices: { value: TrigDraft["when"]; label: string }[] = [
    { value: "state", label: "A state changes" },
    { value: "number", label: "A number" },
    { value: "timer", label: "A timer finishes" },
  ];
  const pick = (when: TrigDraft["when"]): void => {
    if (when === d.when) return;
    // The entity box keeps a fitting entity only: a timer for a timer, anything else for the others.
    const fits = when === "timer" ? !!timerPlatform(d.entity) : !timerPlatform(d.entity);
    set(app, { when, op: when === "number" ? "above" : "to", value: when === "state" ? "on" : "", entity: fits ? d.entity : "" });
  };
  return html`<span class="lbl">When</span>
    <div class="chips" role="radiogroup" aria-label="When">
      ${choices.map(
        (c) => html`<button class="rep ${d.when === c.value ? "on" : ""}" role="radio" aria-checked=${d.when === c.value ? "true" : "false"}
          data-when=${c.value} @click=${() => pick(c.value)}>${c.label}</button>`,
      )}
    </div>`;
}

/** The timer note; the voice timers of a satellite only when the home has timer lists. */
function timerNote(app: WakeupApp): string {
  const lists = Object.keys(app.hass?.states ?? {}).some((id) => id.startsWith("timer_list."));
  const which = lists ? "Timer helpers, and the voice timers of a satellite (Home Assistant 2026.12 or newer)." : "Timer helpers.";
  return `${which} An alarm on it rings each time a timer finishes; a cancelled timer never rings.`;
}

export function renderTriggerForm(app: WakeupApp): TemplateResult {
  const d = app.trigDraft;
  if (!d) return html``;
  const attrs = d.kind === "entity_time" && d.entity ? timeAttributes(app, d.entity) : [];
  const unit = app.hass?.states?.[d.entity]?.attributes.unit_of_measurement;
  const used = d.index === null ? 0 : (triggers(app)[d.index]?.used_by.length ?? 0);
  const timer = d.kind === "event" && d.when === "timer";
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
        (v) => set(app, { kind: v, entity: "", attribute: "", preview: null, when: "state", op: "to", value: "on" }),
        "Kind",
      )}
      ${d.kind === "event" ? eventWhen(app, d) : nothing}
      <span class="lbl">${timer ? "Timer" : "Entity"}</span>
      <wk-entity-picker
        label=${timer ? "Timer" : "Entity"}
        .source=${app.states}
        .filter=${d.kind === "entity_time" ? TIME_ENTITY : timer ? TIMER_ENTITY : null}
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
        : timer
          ? html`<div class="s" data-note="timer">${timerNote(app)}</div>`
          : html`${d.when === "number"
                ? segments(
                    [
                      { value: "above", label: "goes above" },
                      { value: "below", label: "goes below" },
                    ],
                    d.op === "below" ? "below" : "above",
                    (v) => set(app, { op: v }),
                    "When it",
                  )
                : html`<span class="lbl">Changes to</span>`}
              <input class="in" aria-label="Value" inputmode=${d.op === "to" ? "text" : "decimal"}
                placeholder=${d.op === "to" ? "on" : typeof unit === "string" ? `a number in ${unit}` : "a number"}
                .value=${d.value} @input=${(e: Event) => set(app, { value: (e.target as HTMLInputElement).value.trim() })} />
              <span class="lbl">For at least</span>
              ${stepper(d.forMinutes, "For at least, minutes", 0, 240, 1, (v) => set(app, { forMinutes: v }), "min")}
              <div class="s">Its time is not known ahead: alarms on it ring after it happens, inside their own time window.</div>`}
      <span class="lbl">Place</span>
      ${placeChips(app, d)}
      <div class="s now">${d.preview ? `${d.preview} ` : ""}${placeLine(app, d)}</div>
      ${d.index !== null
        ? html`<button class="danger" ?disabled=${used > 0} @click=${() => void save(app, true)}>${icon("trash")} Delete trigger</button>
            ${used ? html`<div class="hint c">Used by ${plural(used, "alarm")}: change those alarms first.</div>` : nothing}`
        : nothing}
    </div>`;
}
