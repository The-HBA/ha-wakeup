/**
 * Asleep (v0.5, path B; ARCHITECTURE.md "Asleep per place", DESIGN.md "v0.5 screens", Settings):
 * the rows in Settings, "Defaults for alarms" (Everywhere, then one per place), and the asleep
 * sheet that changes one entry with `wakeup/asleep/set`. Entries hold entity states only; an empty
 * entry counts as asleep (the side that rings).
 */
import { html, nothing, type TemplateResult } from "lit";
import type { AsleepDraft, WakeupApp } from "../app";
import type { AsleepConfig, AsleepEntry, ConditionCheck, ConditionSet, Person } from "../types";
import { icon } from "../icons";
import { listWords, possessive } from "../format";
import { segments } from "../ui";
import { conditionRows } from "./conditions";

const CHECK_PAUSE_MS = 400;

/** An entry's items in words ("Focus (Alex) is Sleep and Bed (Alex) is on"), or "" when empty. */
function joined(text: string[], entry: AsleepEntry): string {
  return text.join(entry.condition === "or" ? " or " : " and ");
}

/** The entry that holds for a place (null: Everywhere): its own, else Everywhere's. */
export function asleepEntry(person: Person, place: string | null): { entry: AsleepEntry; text: string; own: boolean } {
  const view = person.asleep_config;
  const own = place ? view.config.places[place] : undefined;
  if (place && own) return { entry: own, text: joined(view.places[place]?.text ?? [], own), own: true };
  return { entry: view.config, text: joined(view.text, view.config), own: !place };
}

/** "In City A: Bed (Alex) is on." for the person's place now (the editor and the setup flow). */
export function asleepNowText(app: WakeupApp, person: Person): string {
  const place = app.val("place", person.defaults.place) ?? null;
  const placeName = place ? app.snapshot?.hub.places.find((p) => p.id === place)?.name : undefined;
  const { text, own } = asleepEntry(person, placeName ? place : null);
  const what = text || `no sensors, so ${person.name} counts as asleep`;
  if (!placeName) return `${what}.`;
  return own ? `In ${placeName}: ${what}.` : `In ${placeName}, the same as Everywhere: ${what}.`;
}

/** Settings rows: Everywhere, then each place (the person's first), each opening the sheet. */
export function renderAsleepRows(app: WakeupApp, person: Person): TemplateResult {
  const may = app.mayChange(person);
  const view = person.asleep_config;
  const places = app.snapshot?.hub.places ?? [];
  const here = app.val("place", person.defaults.place) ?? null;
  const ordered = [...places].sort((a, b) => Number(b.id === here) - Number(a.id === here));
  const row = (place: string | null, name: string, text: string, error: string | null, tag: string): TemplateResult =>
    html`<button class="row rowbtn" data-asleep=${place ?? "everywhere"} ?disabled=${!may} @click=${() => openAsleep(app, person, place)}>
      <span class="dk">${icon(place ? "pin" : "bed", "acc")}</span>
      <span class="rl">
        <span class="pn">${name} ${tag ? html`<span class="tag on">${tag}</span>` : nothing}</span>
        <span class="s">${text}</span>
        ${error ? html`<span class="s2 warn">${error}</span>` : nothing}
      </span>
      ${may ? icon("chev") : nothing}
    </button>`;
  const everywhere = joined(view.text, view.config) || `No sensors: ${person.name} counts as asleep`;
  return html`${row(null, "Everywhere", everywhere, view.error, here && view.config.places[here] ? "" : "In use")}
    ${ordered.map((p) => {
      const own = view.config.places[p.id];
      const text = own ? joined(view.places[p.id]?.text ?? [], own) || `No sensors: ${person.name} counts as asleep here` : "Same as Everywhere";
      return row(p.id, p.name, text, own ? (view.places[p.id]?.error ?? null) : null, p.id === here ? `${person.name} is here` : "");
    })}`;
}

// ----- the sheet -----

export function openAsleep(app: WakeupApp, person: Person, place: string | null): void {
  if (!app.mayChange(person)) return;
  const config = person.asleep_config.config;
  const own = place ? config.places[place] : undefined;
  const entry = own ?? config;
  app.asleepDraft = {
    person: person.id,
    place,
    own: !place || !!own,
    condition: entry.condition,
    conditions: structuredClone(entry.conditions),
    check: null,
  };
  app.sheet = "asleep";
  void refreshAsleepCheck(app);
}

function draftPerson(app: WakeupApp): Person | undefined {
  const id = app.asleepDraft?.person;
  return id ? app.people.find((p) => p.id === id) : undefined;
}

function setDraft(app: WakeupApp, changes: Partial<AsleepDraft>): void {
  if (!app.asleepDraft) return;
  app.asleepDraft = { ...app.asleepDraft, ...changes };
  void refreshAsleepCheck(app);
}

/** The items the draft stands for: its own, or Everywhere's for a place that uses it. */
function shown(app: WakeupApp, d: AsleepDraft): ConditionSet {
  const person = draftPerson(app);
  if (d.own || !person) return { condition: d.condition, conditions: d.conditions };
  const all = person.asleep_config.config;
  return { condition: all.condition, conditions: all.conditions };
}

let checkTimer: number | undefined;

/** "Right now: true." for the unsaved entry (an empty entry counts as asleep). */
export function refreshAsleepCheck(app: WakeupApp): Promise<void> {
  window.clearTimeout(checkTimer);
  return new Promise((resolve) => {
    checkTimer = window.setTimeout(async () => {
      const d = app.asleepDraft;
      if (!d) return resolve();
      const set = shown(app, d);
      if (!set.conditions.length) {
        app.asleepDraft = { ...d, check: "Right now: asleep (no sensors)." };
        return resolve();
      }
      try {
        const answer = await app.hass?.callWS<ConditionCheck>({ type: "wakeup/conditions/check", person: d.person, conditions: set });
        const now = app.asleepDraft;
        if (answer && now && now.conditions === d.conditions && now.condition === d.condition && now.own === d.own) {
          const unknown = answer.items.filter((i) => i.result === null).map((i) => i.text);
          const word = answer.result ? "asleep" : "not asleep";
          const why = unknown.length ? `. Unknown, left out: ${listWords(unknown)}` : "";
          app.asleepDraft = { ...now, check: `Right now: ${word}${answer.assumed ? " (assumed)" : ""}${why}.` };
        }
      } catch (err) {
        const text = err && typeof err === "object" && "message" in err ? String((err as { message: unknown }).message) : "";
        if (app.asleepDraft) app.asleepDraft = { ...app.asleepDraft, check: `Home Assistant refuses it: ${text}` };
      }
      resolve();
    }, CHECK_PAUSE_MS);
  });
}

/** The whole asleep with the draft's entry put in (a place on Everywhere's is left out). */
export function withEntry(config: AsleepConfig, d: Pick<AsleepDraft, "place" | "own" | "condition" | "conditions">): AsleepConfig {
  const entry: AsleepEntry = { condition: d.condition, conditions: structuredClone(d.conditions) };
  const places = structuredClone(config.places);
  if (!d.place) return { ...entry, places };
  if (d.own) places[d.place] = entry;
  else delete places[d.place];
  return { condition: config.condition, conditions: structuredClone(config.conditions), places };
}

async function save(app: WakeupApp): Promise<void> {
  const d = app.asleepDraft;
  const person = draftPerson(app);
  if (!d || !person) return;
  const asleep = withEntry(person.asleep_config.config, d);
  if (await app.call("wakeup/asleep/set", { person: person.id, asleep })) {
    app.closeSheet();
    app.toast("Asleep saved");
  }
}

export function renderAsleepForm(app: WakeupApp): TemplateResult {
  const d = app.asleepDraft;
  const person = draftPerson(app);
  if (!d || !person) return html``;
  const place = d.place ? app.snapshot?.hub.places.find((p) => p.id === d.place) : undefined;
  const where = place ? ` in ${place.name}` : "";
  const set = shown(app, d);
  return html`<div class="ebar sh">
      <button class="lnk" @click=${() => app.closeSheet()}>Cancel</button>
      <h2 class="clip">${place ? `Asleep in ${place.name}` : "Asleep everywhere"}</h2>
      <button class="lnk strong" data-action="save-asleep" @click=${() => void save(app)}>Save</button>
    </div>
    <div class="form-sheet">
      <div class="s">
        ${place
          ? `While ${person.name} is in ${place.name}, these say ${person.name} is asleep.`
          : `These say ${person.name} is asleep wherever no place has its own.`}
        Alarms ring only while asleep, unless an alarm says otherwise.
      </div>
      ${place
        ? segments(
            [
              { value: "same" as const, label: "Same as Everywhere" },
              { value: "own" as const, label: "Its own sensors" },
            ],
            d.own ? "own" : "same",
            (v) => {
              const all = person.asleep_config.config;
              // "Its own" starts from Everywhere's sensors, so a small change is a small step.
              if (v === "own" && !d.own) setDraft(app, { own: true, condition: all.condition, conditions: structuredClone(all.conditions) });
              else if (v === "same") setDraft(app, { own: false });
            },
            "Which sensors",
          )
        : nothing}
      ${d.own
        ? conditionRows(
            app,
            person,
            set,
            "asleep",
            (next) => setDraft(app, { condition: next.condition, conditions: next.conditions }),
            [],
            `No sensors: ${person.name} counts as asleep${where}, so alarms ring.`,
          )
        : conditionRows(app, person, set, "asleep", null, [], `No sensors: ${person.name} counts as asleep, so alarms ring.`)}
      <div class="s">Entity states only: a focus, a bed sensor, a helper. A zone or a time belongs in conditions.</div>
      ${d.check ? html`<div class="s now" data-check>${d.check}</div>` : nothing}
      <div class="s">When no sensor can be read, ${possessive(person.name)} "Ring when asleep is unknown" decides.</div>
    </div>`;
}
