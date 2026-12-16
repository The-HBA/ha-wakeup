/**
 * The alarm's own action entries (ARCHITECTURE.md "Actions only say what; each alarm says when"):
 * the editor's rows (DESIGN.md v0.4 14; v0.5 grouped by place), the entry sheet with When, Only when
 * (its first row the alarm's asleep check, v0.5) and Remove
 * (v0.4 15), and "Copy actions from another alarm". Nothing here saves: the editor's Save does.
 */
import { html, nothing, type TemplateResult } from "lit";
import type { Draft, WakeupApp } from "../app";
import type { ActionView, AlarmActionEntry, ConditionSet, ConditionsForm, Person } from "../types";
import { icon } from "../icons";
import { clock, dayWord, listWords, minutesText, plural } from "../format";
import { segments, select, stepper } from "../ui";
import { actionIcon, actionTime, triggerById, whatOnly } from "../words";
import { entityName } from "../entity-picker";
import { conditionRows, itemText } from "./conditions";
import { addNamedSet } from "./sets";
import { entryGate, groupsByPlaces, hasExtras, runsHere } from "../asleep";
import { asleepEntry } from "./asleep";
import { actionEntities } from "./any-action";
import { ringMs } from "../words";

const OFFSET_MAX = 720;
const CUSTOM = "__custom";

/** `when: null` keeps v0.3's default: asleep for offsets of 0 or less, always after. */
export function entryWhen(entry: AlarmActionEntry): "asleep" | "always" {
  return entry.when ?? (entry.offset > 0 ? "always" : "asleep");
}

function isEventAlarm(app: WakeupApp, draft: Draft): boolean {
  return draft.whenKind === "trigger" && triggerById(app, draft.trigger)?.config.kind === "event";
}

/** The entry's conditions in a few words: a set's name, "Alex is at Home", "2 conditions", or "". */
function onlyWhenWords(app: WakeupApp, person: Person, form: ConditionsForm): string {
  if (!form) return "";
  if ("set" in form) return person.condition_sets.find((v) => v.config.id === form.set)?.config.name ?? "a deleted set";
  if (form.conditions.length > 1) return plural(form.conditions.length, "condition");
  return form.conditions[0] ? itemText(app, form.conditions[0]) : "";
}

/** "15 min before · only while asleep · At home". */
export function entryLine(app: WakeupApp, person: Person, entry: AlarmActionEntry, event = false): string {
  const when = entryWhen(entry) === "asleep" ? "only while asleep" : "always";
  const extra = onlyWhenWords(app, person, entry.conditions);
  // An event alarm runs a negative offset at the alarm (its time is not known ahead).
  return [actionTime(event && entry.offset < 0 ? 0 : entry.offset), when, extra].filter(Boolean).join(" · ");
}

// ----- the editor's rows -----

function entryRows(person: Person, draft: Draft): { entry: AlarmActionEntry; view: ActionView }[] {
  return draft.actions
    .map((entry) => ({ entry, view: person.actions.find((x) => x.config.id === entry.action) }))
    .filter((r): r is { entry: AlarmActionEntry; view: ActionView } => !!r.view);
}

/** "Lights on, Turn AC off" or "No actions" (the folded Actions, Q17). */
export function entriesSummary(person: Person, draft: Draft): string {
  const names = entryRows(person, draft).map((r) => r.view.config.name);
  return names.length ? names.join(", ") : "No actions";
}

/** The Actions section's "+ Add action" link. */
export function entriesRight(app: WakeupApp, person: Person, draft: Draft): TemplateResult | typeof nothing {
  const free = person.actions.filter((a) => !draft.actions.some((e) => e.action === a.config.id));
  const add = free.length
    ? html`<button class="lnk" data-action="add-alarm-action" @click=${() => (app.sheet = "pick-action")}>+ Add action</button>`
    : nothing;
  // Big screens (P5.S7): "Copy" moves up beside "+ Add action", so the section stays short.
  if (!app.cols || !copySources(person, draft).length) return add;
  return html`<span class="links">
    <button class="lnk" data-action="copy-actions" aria-label="Copy actions from another alarm" @click=${() => (app.sheet = "copy-actions")}>
      Copy
    </button>
    ${free.length ? html`<span class="dot-sep" aria-hidden="true">·</span>${add}` : nothing}
  </span>`;
}

/** The other alarms with actions to copy from. */
function copySources(person: Person, draft: Draft): Person["alarms"] {
  return person.alarms.filter((a) => a.config.id !== draft.id && a.config.actions.length);
}

/** The entries grouped by their action's places (#64): "In City A", "Every place". */
export function renderEntries(app: WakeupApp, person: Person, draft: Draft): TemplateResult {
  const rows = entryRows(person, draft);
  const others = app.cols ? [] : copySources(person, draft);
  const places = app.snapshot?.hub.places ?? [];
  const here = app.val("place", person.defaults.place) ?? null;
  const groups = groupsByPlaces(rows, (r) => r.view.config.places, places, here);
  const titled = groups.length > 1 || groups.some((g) => g.place !== null);
  const row = ({ entry, view }: (typeof rows)[number]): TemplateResult =>
    html`<button class="row rowbtn" data-entry=${entry.action} @click=${() => openEntry(app, entry, false)}>
      <span class="dk">${icon(actionIcon(view.config), "acc")}</span>
      <span class="rl">
        <span class="pn">${view.config.name}</span>
        <span class="s">${entryLine(app, person, entry, isEventAlarm(app, draft))}</span>
        ${view.on ? nothing : html`<span class="s2 warn">Paused for every alarm (Actions)</span>`}
      </span>
      ${icon("chev")}
    </button>`;
  const placeName = here ? places.find((p) => p.id === here)?.name : undefined;
  return html`<div class="card" data-section="actions">
      ${groups.map((g) => {
        const skipped = here && placeName && !runsHere(g.items[0]?.view.config.places, here);
        return html`${titled
            ? html`<div class="row grp ${skipped ? "off" : ""}" data-group=${g.place ?? "every"}>
                <span class="s">${g.title}${here && placeName && !skipped && g.place ? ` · ${person.name} is here` : ""}${skipped
                  ? ` · skipped while ${person.name} is in ${placeName}`
                  : ""}</span>
              </div>`
            : nothing}
          ${g.items.map(row)}`;
      })}
      ${rows.length
        ? nothing
        : html`<div class="row s">
            ${person.actions.length ? "No actions for this alarm." : "No actions yet: make them in Actions (lights, covers, heating)."}
          </div>`}
    </div>
    ${others.length
      ? html`<button class="lnk below" data-action="copy-actions" @click=${() => (app.sheet = "copy-actions")}>
          ${icon("copy")} Copy actions from another alarm
        </button>`
      : nothing}`;
}

// ----- the entry sheet -----

export function openEntry(app: WakeupApp, entry: AlarmActionEntry, added: boolean): void {
  app.entDraft = { entry: structuredClone(entry), added };
  app.sheet = "alarm-action";
}

function setEntry(app: WakeupApp, changes: Partial<AlarmActionEntry>): void {
  const d = app.entDraft;
  if (d) app.entDraft = { ...d, entry: { ...d.entry, ...changes } };
}

/** Put the entry into the editor's draft (replacing the same action's entry) and close. */
function doneEntry(app: WakeupApp, remove = false): void {
  const d = app.entDraft;
  const draft = app.draft;
  if (!d || !draft) return;
  const id = d.entry.action;
  let actions: AlarmActionEntry[];
  if (remove) actions = draft.actions.filter((e) => e.action !== id);
  else if (draft.actions.some((e) => e.action === id)) actions = draft.actions.map((e) => (e.action === id ? d.entry : e));
  else actions = [...draft.actions, d.entry];
  app.draft = { ...draft, actions };
  app.closeSheet();
}

/** "Runs at 04:06 tomorrow if Alex is asleep and the set At home holds. The fade takes the 15 min." */
function runsLine(app: WakeupApp, person: Person, draft: Draft, entry: AlarmActionEntry, view: ActionView | undefined): string {
  const asleep = entryWhen(entry) === "asleep";
  const form = entry.conditions;
  const extra = !form
    ? ""
    : "set" in form
      ? `the set ${person.condition_sets.find((v) => v.config.id === form.set)?.config.name ?? "(deleted)"} holds`
      : form.conditions.length
        ? form.conditions.length === 1
          ? itemText(app, form.conditions[0])
          : form.condition === "and"
            ? "its conditions hold"
            : "one of its conditions holds"
        : "";
  const whole = alarmGate(person, draft, entry);
  const alarmWords = whole.always ? "" : whole.label.replace(/^This alarm's/, "this alarm's").replace(/^The alarm/, "the alarm");
  const gate = [asleep ? alarmWords : "", extra].filter(Boolean);
  const when = gate.length ? ` if ${gate.join(" and ")}` : "";
  const event = isEventAlarm(app, draft);
  const offset = event && entry.offset < 0 ? 0 : entry.offset;
  const ms = event ? null : ringMs(app, person, draft);
  let at: string;
  if (ms === null) at = offset ? `Runs ${actionTime(offset)}` : "Runs when the alarm rings";
  else {
    const t = ms + offset * 60_000;
    at = `Runs at ${clock(t, app.zone)} ${dayWord(new Date(t).toISOString(), app.now, app.zone)}`;
  }
  const c = view?.config;
  const fade =
    c?.kind === "light" && c.fade
      ? c.fade.minutes
        ? ` The fade takes ${minutesText(c.fade.minutes)}.`
        : offset < 0
          ? ` The fade takes the ${minutesText(-offset)}.`
          : " The fade takes 15 min."
      : "";
  // Unticked it runs even without a ring; ticked with an always-true check before or at the alarm too.
  return `${at}${when}.${fade}${asleep && !whole.always ? "" : " It runs even when the alarm does not ring."}`;
}

/** The entry's asleep row for this alarm (#68: `when: asleep` is the alarm's whole check; after
 * the alarm it must also have rung). */
function alarmGate(person: Person, draft: Draft, entry: AlarmActionEntry): ReturnType<typeof entryGate> {
  const extras = hasExtras(draft.conditions, person.default_conditions, person.condition_sets);
  return entryGate(person.name, draft.ring_asleep, extras, entry.offset > 0);
}

/** The asleep rows this action makes "checked once" (they read what it changes). */
function freezes(app: WakeupApp, person: Person, draft: Draft, view: ActionView | undefined): string[] {
  if (!view) return [];
  const form = draft.conditions;
  // What the alarm's check reads: asleep where it asks for it, and its extra conditions.
  const extras =
    form === null
      ? person.condition_sets.filter((v) => v.default).flatMap((v) => v.config.conditions)
      : "none" in form
        ? []
        : "set" in form
          ? (person.condition_sets.find((v) => v.config.id === form.set)?.config.conditions ?? [])
          : form.conditions;
  const items = [...(draft.ring_asleep ? asleepEntry(person, app.val("place", person.defaults.place) ?? null).entry.conditions : []), ...extras];
  const reads = (item: ConditionSet["conditions"][number]): string[] => {
    if (item.condition === "not") return ((item.conditions as typeof items | undefined) ?? []).flatMap(reads);
    const id = item.entity_id;
    return (Array.isArray(id) ? id : [id]).filter((x): x is string => typeof x === "string" && !!x);
  };
  const named = actionEntities(view.config);
  const changed = items.flatMap(reads).filter((e) => named.includes(e));
  return [...new Set(changed)].map((e) => entityName(app.hass, e));
}

export function renderEntryForm(app: WakeupApp): TemplateResult {
  const d = app.entDraft;
  const person = app.person;
  const draft = app.draft;
  if (!d || !person || !draft) return html``;
  const entry = d.entry;
  const view = person.actions.find((a) => a.config.id === entry.action);
  const name = view?.config.name ?? "Action";
  const alarm = draft.name.trim() || (draft.whenKind === "trigger" ? (triggerById(app, draft.trigger)?.config.label ?? "this alarm") : "this alarm");
  const event = isEventAlarm(app, draft);
  const side = entry.offset < 0 ? "before" : entry.offset > 0 ? "after" : "at";
  const minutes = Math.abs(entry.offset) || 15;
  const form = entry.conditions;
  const choice = !form ? "" : "set" in form ? form.set : CUSTOM;
  const own: ConditionSet | null = form && !("set" in form) ? form : null;
  const library = form && "set" in form ? person.condition_sets.find((v) => v.config.id === form.set) : undefined;
  const actionIds = draft.actions.map((a) => a.action);
  const frozen = freezes(app, person, draft, view);
  const naming = app.ui.entrySetName as string | null | undefined;
  return html`<div class="ebar sh">
      <button class="lnk" @click=${() => app.closeSheet()}>Cancel</button>
      <h2 class="clip">${name} in ${alarm}</h2>
      <button class="lnk strong" data-action="done-entry" @click=${() => doneEntry(app)}>${d.added ? "Add" : "Done"}</button>
    </div>
    <div class="form-sheet">
      <div class="s">${view ? whatOnly(view) : "This action was deleted."} (set in Actions).</div>
      <span class="lbl">When</span>
      ${segments(
        [
          { value: "before", label: "Before", disabled: event },
          { value: "at", label: "With the alarm" },
          { value: "after", label: "After" },
        ],
        event && side === "before" ? "at" : side,
        (v) => setEntry(app, { offset: v === "at" ? 0 : v === "before" ? -minutes : minutes }),
        "When it runs",
      )}
      ${side !== "at" && !(event && side === "before")
        ? stepper(Math.abs(entry.offset), `${name}: minutes ${side} the alarm`, 1, OFFSET_MAX, 5, (v) => setEntry(app, { offset: side === "before" ? -v : v }), "min")
        : nothing}
      ${event ? html`<div class="s">The alarm waits for an event, so nothing can run before it.</div>` : nothing}
      <span class="lbl">Only when</span>
      ${(() => {
        const gate = alarmGate(person, draft, entry);
        const on = entryWhen(entry) === "asleep";
        return html`<button class="chk gate" role="checkbox" aria-checked=${on ? "true" : "false"} data-action="entry-asleep"
          @click=${() => setEntry(app, { when: on ? "always" : "asleep" })}>
          ${icon(on ? "check" : "box", on ? "acc" : "")}
          <span class="rl"><span class="pn">${gate.label}</span>${gate.detail ? html`<span class="s">${gate.detail}</span>` : nothing}</span>
        </button>`;
      })()}
      ${frozen.length
        ? html`<div class="s">${icon("info")} ${name} changes ${listWords(frozen)}, so the alarm checks ${frozen.length === 1 ? "it" : "them"} once, just
            before ${name} runs.</div>`
        : nothing}
      ${select(
        choice,
        [
          { value: "", label: "No extra conditions" },
          ...person.condition_sets.map((v) => ({ value: v.config.id, label: v.config.name })),
          { value: CUSTOM, label: "Custom for this action" },
          ...(form && "set" in form && !library ? [{ value: form.set, label: "A deleted set" }] : []),
        ],
        (v) =>
          setEntry(app, {
            conditions: v === "" ? null : v === CUSTOM ? structuredClone(own ?? { condition: "and", conditions: library?.config.conditions ?? [] }) : { set: v },
          }),
        "Extra conditions",
      )}
      ${form && "set" in form && !library ? html`<div class="s warn">${icon("info")} This set was deleted: choose another one.</div>` : nothing}
      ${library ? conditionRows(app, person, library.config, "entry", null, actionIds, "No conditions: always true.") : nothing}
      ${own
        ? html`${conditionRows(app, person, own, "entry", (next) => setEntry(app, { conditions: next }), actionIds, "No extra conditions yet.")}
            ${own.conditions.length
              ? naming === null || naming === undefined
                ? html`<button class="lnk" data-action="entry-save-set" @click=${() => app.setUi("entrySetName", "")}>Save as a named set</button>`
                : html`<div class="namerow">
                    <input class="in" maxlength="40" aria-label="Name of the new set" placeholder="Name of the set" .value=${naming}
                      @input=${(e: Event) => app.setUi("entrySetName", (e.target as HTMLInputElement).value)} />
                    <button class="btn" @click=${async () => {
                      const id = await addNamedSet(app, person, naming, own);
                      if (id) {
                        setEntry(app, { conditions: { set: id } });
                        app.setUi("entrySetName", null);
                      }
                    }}>Save</button>
                  </div>`
              : nothing}`
        : nothing}
      <div class="s now">${runsLine(app, person, draft, entry, view)}</div>
      ${d.added
        ? nothing
        : html`<button class="danger" data-action="remove-entry" @click=${() => doneEntry(app, true)}>${icon("trash")} Remove from this alarm</button>`}
    </div>`;
}

// ----- copy actions from another alarm -----

export function renderCopyActions(app: WakeupApp): TemplateResult {
  const person = app.person;
  const draft = app.draft;
  if (!person || !draft) return html``;
  const others = copySources(person, draft);
  const copy = (from: (typeof others)[number]): void => {
    const known = from.config.actions.filter((e) => person.actions.some((a) => a.config.id === e.action));
    const ids = new Set(known.map((e) => e.action));
    const d = app.draft;
    if (!d) return;
    // Entries of the same action are replaced by the copy; the others stay.
    app.draft = { ...d, actions: [...d.actions.filter((e) => !ids.has(e.action)), ...structuredClone(known)] };
    app.closeSheet();
    app.toast(`Copied ${plural(known.length, "action")} from ${from.config.name || "the alarm"}`);
  };
  return html`<div class="card flat picklist">
      ${others.map((a) => {
        const names = a.config.actions
          .map((e) => {
            const v = person.actions.find((x) => x.config.id === e.action);
            return v ? `${v.config.name} (${actionTime(e.offset)})` : null;
          })
          .filter((n): n is string => !!n);
        return html`<button class="row rowbtn" data-copy=${a.config.id} @click=${() => copy(a)}>
          <span class="dk">${icon("alarm")}</span>
          <span class="rl"><span class="pn">${a.config.name || "Alarm"}</span><span class="s">${names.join(", ")}</span></span>
          ${icon("copy")}
        </button>`;
      })}
    </div>
    <div class="hint">Each action comes with its time, whether it runs only while asleep, and its conditions. An action this alarm has
      already is replaced by the copy.</div>`;
}
