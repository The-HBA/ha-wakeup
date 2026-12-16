/**
 * The setup flow (RULES.md 17, DESIGN.md "v0.4 screens" 18 to 23, ARCHITECTURE.md "The setup flow"):
 * six pages over the normal commands. Each page saves what it made when Next is pressed, so
 * "Skip setup" keeps it; Back only moves back and never deletes. It opens by itself when
 * `me.setup` is null and the user has no own person (an admin: when the home has none), and
 * from Settings, "Run the setup again".
 */
import { html, nothing, type TemplateResult } from "lit";
import type { WakeupApp } from "../app";
import type { ActionConfig, AlarmActionEntry, Person, Repeat, Targets, TriggerConfig, Weekday, WithoutId } from "../types";
import { entityItems, entityName, type PickItem } from "../entity-picker";
import { clock, dayNumbers, minutesText, possessive, two } from "../format";
import { icon, type IconName } from "../icons";
import { avatar, section, segments, select, stepper } from "../ui";
import { placeName, triggerById, triggers } from "../words";
import { renderAlarms } from "./alarms";
import { clockBoxes, repeat } from "./editor";
import { ACTIONABLE, doChips, kindFields } from "./actions";
import { TIME_ENTITY } from "./triggers";
import { DURATIONS, stepRow } from "./settings";
import { actionTime, kindForEntity } from "../words";
import { asleepNowText, openAsleep } from "./asleep";

export const PAGES = 6;
const OFFSET_MAX = 720;
const WAIT_MS = 20_000;
const POLL_MS = 150;

/** Where the user is in the setup flow and what its pages made so far. */
export interface SetupFlow {
  page: number;
  /** Page 3: choosing the kind of time, or the changing time's own page. */
  sub: "choose" | "changing";
  /** Page 1: the Home Assistant person chosen. */
  entity: string | null;
  /** The Wake-up person (subentry id) once added or chosen. */
  person: string | null;
  busy: boolean;
  /** Page 3. */
  kind: "clock" | "trigger";
  hour: number;
  minute: number;
  repeat: Repeat;
  days: Weekday[];
  /** The changing time's source: "trigger:<id>" (an existing trigger) or an entity id; "" not yet. */
  source: string;
  name: string;
  /** "Is this time different in another city?" */
  differs: boolean;
  /** A place id ("" none) and a new place's name while "+ New place" is open. */
  place: string;
  newPlace: string | null;
  offset: number;
  before: boolean;
  /** What the pages made (kept on Back, updated on the next Next). */
  trigger: string | null;
  /** The answers the trigger was made from ("entity|name|place|"), so Next after Back reuses it. */
  made: string;
  alarm: string | null;
  /** Page 5: the action in the form once saved (Back and Next change it), and the ones made before it. */
  action: string | null;
  madeActions: string[];
  /** Page 6: a new place's name while "+ New place" is open (null: closed). */
  placeName: string | null;
  /** Page 5: when the action runs. */
  actWhen: "before" | "at" | "after";
  actMinutes: number;
}

/** True when the flow should open by itself (RULES.md 17, #54). */
export function wantsSetup(app: WakeupApp): boolean {
  const snap = app.snapshot;
  if (!snap?.loaded || snap.me.setup !== null) return false;
  return snap.admin ? snap.people.length === 0 : !snap.me.person;
}

/** The person linked to the signed-in user (Home Assistant's people, from `wakeup/targets`). */
function ownEntity(app: WakeupApp, targets: Targets | null): string | null {
  const user = app.hass?.user?.id;
  return targets?.people.find((p) => p.user_id && p.user_id === user)?.entity ?? null;
}

/** Start the flow (open by itself, or "Run the setup again"). */
export function openSetup(app: WakeupApp): void {
  const shown = app.snapshot?.me.person ? app.people.find((p) => p.id === app.snapshot?.me.person) : undefined;
  app.flow = {
    page: 1,
    sub: "choose",
    entity: shown?.person ?? null,
    person: shown?.id ?? null,
    busy: false,
    kind: "clock",
    hour: 6,
    minute: 0,
    repeat: "every_day",
    days: [],
    source: "",
    name: "",
    differs: false,
    place: "",
    newPlace: null,
    offset: 0,
    before: true,
    trigger: null,
    made: "",
    alarm: null,
    action: null,
    madeActions: [],
    placeName: null,
    actWhen: "at",
    actMinutes: 15,
  };
  app.closeSheet();
  app.draft = null;
  void app.loadTargets(true).then((targets) => {
    const flow = app.flow;
    if (!flow || flow.entity) return;
    const own = ownEntity(app, targets);
    const first = app.admin ? targets?.people.find((p) => !p.added)?.entity : null;
    set(app, { entity: own ?? first ?? null });
  });
}

function set(app: WakeupApp, changes: Partial<SetupFlow>): void {
  if (app.flow) app.flow = { ...app.flow, ...changes };
}

/** The flow's person in the snapshot, once it is there. */
function flowPerson(app: WakeupApp): Person | undefined {
  const id = app.flow?.person;
  return id ? app.people.find((p) => p.id === id) : undefined;
}

/** Wait until a snapshot shows what a command made (the entry reloads after a person or device change). */
async function waitFor(app: WakeupApp, ready: () => boolean): Promise<boolean> {
  const end = Date.now() + WAIT_MS;
  while (!ready()) {
    if (Date.now() > end || !app.isConnected) return false;
    await new Promise((r) => window.setTimeout(r, POLL_MS));
  }
  return true;
}

/** End the flow: Finish ("done") or Skip setup ("skipped"); what the pages saved stays. */
async function close(app: WakeupApp, state: "done" | "skipped"): Promise<void> {
  const flow = app.flow;
  if (!flow) return;
  set(app, { busy: true });
  await app.call("wakeup/setup/set", { state });
  app.flowClosed = true;
  app.flow = null;
  app.actDraft = null;
  if (flow.person) app.chosen = flow.person;
  app.openTab("alarms");
  app.toast(state === "done" ? "Wake-up is set up" : "Setup skipped: Settings can run it again");
}

// ----- saving each page (Next) -----

/** Page 1: add the chosen person (their found phones become ring devices), or pick one already in. */
async function savePerson(app: WakeupApp): Promise<boolean> {
  const flow = app.flow;
  if (!flow?.entity) {
    app.toast("Choose who the alarms are for");
    return false;
  }
  const existing = app.people.find((p) => p.person === flow.entity);
  if (existing) {
    set(app, { person: existing.id });
    app.chosen = existing.id;
    return true;
  }
  const answer = await app.call("wakeup/person/add", app.admin ? { entity: flow.entity } : {});
  const id = answer && typeof answer.person === "string" ? answer.person : null;
  if (!id) return false;
  set(app, { person: id });
  app.chosen = id;
  app.targets = null;
  if (!(await waitFor(app, () => !!flowPerson(app)))) {
    app.toast("Wake-up did not show the new person yet: try Next again");
    return false;
  }
  const found = (await app.loadTargets(true))?.people.find((p) => p.entity === flow.entity)?.phones ?? [];
  const person = flowPerson(app);
  if (person && found.length && !person.devices.length) {
    const devices = found.map((device_id) => ({ device_id, way: "phone" as const }));
    if (await app.call("wakeup/devices/set", { person: person.id, devices })) await waitFor(app, () => !!flowPerson(app)?.devices.length);
  }
  return true;
}

/** The trigger the changing time uses: the chosen one, one with the same entity and place, or a new one. */
async function triggerFor(app: WakeupApp, person: Person): Promise<string | null> {
  const flow = app.flow;
  if (!flow) return null;
  if (flow.source.startsWith("trigger:")) return flow.source.slice("trigger:".length);
  const entity = flow.source;
  const made = flow.trigger ? triggerById(app, flow.trigger) : undefined;
  if (flow.trigger && flow.made === `${entity}|${flow.name.trim()}|${flow.differs ? flow.place : ""}|${flow.newPlace ?? ""}`) {
    // Next again after Back with the same answers: the trigger this run made (it may not be in the snapshot yet).
    if (made || !app.isConnected) return flow.trigger;
    await waitFor(app, () => !!triggerById(app, flow.trigger));
    return flow.trigger;
  }
  const label = flow.name.trim() || entityName(app.hass, entity);
  let place: string | null = flow.differs ? flow.place || null : null;
  if (flow.differs && flow.newPlace !== null) {
    const name = flow.newPlace.trim();
    if (!name) {
      app.toast("Give the new place a name first");
      return null;
    }
    const answer = await app.call("wakeup/places/add", { name });
    if (!answer || typeof answer.place !== "string") return null;
    place = answer.place;
    set(app, { place, newPlace: null });
  }
  if (flow.differs && !place) {
    app.toast("Choose the place this time belongs to");
    return null;
  }
  const attribute = entity.startsWith("sun.") ? "next_rising" : null;
  const same = triggers(app).find(
    (t) =>
      t.config.kind === "entity_time" &&
      t.config.entity === entity &&
      (t.config.attribute ?? null) === attribute &&
      (t.config.place ?? null) === place &&
      t.config.label.trim().toLowerCase() === label.toLowerCase(),
  );
  if (same) return same.config.id;
  const key = `${entity}|${flow.name.trim()}|${flow.differs ? place ?? "" : ""}|`;
  const trigger: WithoutId<TriggerConfig> = { label, place, kind: "entity_time", entity, attribute };
  const answer = await app.call("wakeup/triggers/add", { trigger });
  const id = answer && typeof answer.trigger === "string" ? answer.trigger : null;
  if (id) set(app, { trigger: id, made: key });
  if (id && place && !person.place) await app.call("wakeup/person/update", { person: person.id, changes: { place } });
  return id;
}

/** Page 3: the first alarm (added once; Next again after Back changes the same alarm). */
async function saveAlarm(app: WakeupApp): Promise<boolean> {
  const flow = app.flow;
  const person = flowPerson(app);
  if (!flow || !person) return false;
  let changes: { name: string; when: { kind: "clock"; time: string } | { kind: "trigger"; trigger: string; offset: number }; repeat: Repeat; days: number[] };
  if (flow.kind === "clock") {
    changes = {
      name: flow.name.trim(),
      when: { kind: "clock", time: `${two(flow.hour)}:${two(flow.minute)}` },
      repeat: flow.repeat,
      days: flow.repeat === "custom" ? dayNumbers(flow.days) : [],
    };
  } else {
    if (!flow.source) {
      app.toast("Choose where the time comes from");
      return false;
    }
    const trigger = await triggerFor(app, person);
    if (!trigger) return false;
    set(app, { trigger });
    const label = triggerById(app, trigger)?.config.label ?? (flow.name.trim() || "Alarm");
    changes = {
      name: flow.name.trim() || label,
      when: { kind: "trigger", trigger, offset: flow.before ? -flow.offset : flow.offset },
      repeat: "every_day",
      days: [],
    };
  }
  if (flow.alarm) {
    // Made by this run: wait until the snapshot has it (alarm/add reloads the entry), then change it.
    const alarm = flow.alarm;
    if (!(await waitFor(app, () => !!flowPerson(app)?.alarms.some((a) => a.config.id === alarm)))) {
      app.toast("Wake-up did not show the first alarm yet: try Next again");
      return false;
    }
    return !!(await app.call("wakeup/alarm/update", { person: person.id, alarm, changes }));
  }
  const answer = await app.call("wakeup/alarm/add", { person: person.id, alarm: { ...changes, enabled: true } });
  const id = answer && typeof answer.alarm === "string" ? answer.alarm : null;
  if (!id) return false;
  set(app, { alarm: id });
  return true;
}

/** Page 5: the optional action, added to the library and to the first alarm with its time. */
/** A name that says what the action does (owner, 2026-12-03): "Bedside lamp on", "Open Bedroom shades". */
function actionName(c: WithoutId<ActionConfig>, thing: string): string {
  const off = c.kind === "off" || (c.kind === "climate" && c.hvac_mode === "off") || (c.kind === "cover" && c.position === 0);
  const words =
    c.kind === "cover" ? `${off ? "Close" : "Open"} ${thing}` : c.kind === "press" ? `Press ${thing}` : c.kind === "script" ? `Run ${thing}`
      : c.kind === "scene" ? `Scene ${thing}` : `${thing} ${off ? "off" : "on"}`;
  return words.slice(0, 40);
}

async function saveAction(app: WakeupApp): Promise<boolean> {
  const flow = app.flow;
  const person = flowPerson(app);
  const draft = app.actDraft;
  if (!flow || !person) return false;
  const entity = draft?.config.entities[0];
  if (!draft || !entity) return true;
  const config = { ...draft.config, name: draft.config.name.trim() || actionName(draft.config, entityName(app.hass, entity)) } as WithoutId<ActionConfig>;
  const list: WithoutId<ActionConfig>[] = person.actions.map((a) => a.config);
  const before = new Set(person.actions.map((a) => a.config.id));
  const index = flow.action ? list.findIndex((a) => a.id === flow.action) : -1;
  if (index >= 0) list[index] = { ...config, id: flow.action! };
  else list.push(JSON.parse(JSON.stringify(config)) as WithoutId<ActionConfig>);
  if (!(await app.call("wakeup/actions/set", { person: person.id, actions: list }))) return false;
  let id = index >= 0 ? flow.action : null;
  if (!id) {
    const made = () => flowPerson(app)?.actions.find((a) => !before.has(a.config.id));
    await waitFor(app, () => !!made());
    id = made()?.config.id ?? null;
    if (!id) {
      app.toast("Wake-up did not show the new action yet: try Next again");
      return false;
    }
    set(app, { action: id });
  }
  // The alarm page 3 made, as the newest snapshot has it (its entries may have changed meanwhile).
  if (flow.alarm) await waitFor(app, () => !!flowPerson(app)?.alarms.some((a) => a.config.id === flow.alarm));
  const alarm = flowPerson(app)?.alarms.find((a) => a.config.id === flow.alarm);
  if (!alarm) return true;
  const minutes = Math.min(OFFSET_MAX, Math.max(0, flow.actMinutes));
  const offset = flow.actWhen === "before" ? -minutes : flow.actWhen === "after" ? minutes : 0;
  const entry: AlarmActionEntry = { action: id, offset, when: null, conditions: null };
  const actions = [...alarm.config.actions.filter((e) => e.action !== id), entry];
  if (!(await app.call("wakeup/alarm/update", { person: person.id, alarm: alarm.config.id, changes: { actions } }))) return false;
  // The next action's save starts from the snapshot's entries: wait until it holds this one (review 55b, 1).
  const saved = (): boolean =>
    !!flowPerson(app)?.alarms.find((a) => a.config.id === alarm.config.id)?.config.actions.some((e) => e.action === id && e.offset === offset);
  if (!(await waitFor(app, saved))) {
    app.toast("Wake-up did not show the action in the alarm yet: try again");
    return false;
  }
  return true;
}

/** Next: save the page, then move on (page 3's first part only chooses). */
export async function setupNext(app: WakeupApp): Promise<void> {
  const flow = app.flow;
  if (!flow || flow.busy) return;
  if (flow.page === 3 && flow.sub === "choose" && flow.kind === "trigger") {
    set(app, { sub: "changing" });
    return;
  }
  set(app, { busy: true });
  let ok = true;
  try {
    if (flow.page === 1) ok = await savePerson(app);
    else if (flow.page === 3) ok = await saveAlarm(app);
    else if (flow.page === 5) ok = await saveAction(app);
  } finally {
    set(app, { busy: false });
  }
  if (!ok || !app.flow) return;
  if (flow.page >= PAGES) {
    await close(app, "done");
    return;
  }
  const page = flow.page + 1;
  set(app, { page, sub: "choose" });
  if (page === 4) void app.loadTargets(true);
  if (page === 5) startAction(app);
  app.renderRoot.querySelector(".setup")?.scrollTo?.({ top: 0 });
}

function back(app: WakeupApp): void {
  const flow = app.flow;
  if (!flow || flow.busy) return;
  if (flow.page === 3 && flow.sub === "changing") set(app, { sub: "choose" });
  else if (flow.page > 1) set(app, { page: flow.page - 1, sub: flow.page - 1 === 3 && flow.kind === "trigger" ? "changing" : "choose" });
}

const EMPTY_ACTION = (): WithoutId<ActionConfig> => ({ name: "", kind: "on", entities: [], areas: [] });

/** "+ Add another" (page 5): save the action in the form, list it, and start an empty one. */
export async function addAnother(app: WakeupApp): Promise<void> {
  if (!app.flow || app.flow.busy) return;
  if (!app.actDraft?.config.entities[0]) {
    app.toast("Choose what the first action changes, or press Next");
    return;
  }
  set(app, { busy: true });
  const ok = await saveAction(app).finally(() => set(app, { busy: false }));
  const flow = app.flow;
  if (!ok || !flow?.action) return;
  set(app, { madeActions: [...flow.madeActions.filter((id) => id !== flow.action), flow.action], action: null, actWhen: "at", actMinutes: 15 });
  app.actDraft = { index: null, config: EMPTY_ACTION() };
}

/** Page 5's action draft: the one the flow made (Back and Next again), else a new one. */
function startAction(app: WakeupApp): void {
  const made = flowPerson(app)?.actions.find((a) => a.config.id === app.flow?.action);
  if (made) app.actDraft = { index: null, config: structuredClone(made.config) };
  else if (!app.actDraft) app.actDraft = { index: null, config: EMPTY_ACTION() };
}

// ----- the frame: top line, progress bars, title, Back and Next -----

function frame(app: WakeupApp, title: string, sub: TemplateResult | string, body: TemplateResult, nextLabel = "Next", nextOk = true): TemplateResult {
  const flow = app.flow!;
  return html`<div class="app setup" role="dialog" aria-label="Set up Wake-up">
    <div class="su-top">
      <span class="s">Set up Wake-up · step ${flow.page} of ${PAGES}</span>
      <button class="lnk strong" data-action="skip-setup" ?disabled=${flow.busy} @click=${() => void close(app, "skipped")}>Skip setup</button>
    </div>
    <div class="su-bars" aria-hidden="true">
      ${Array.from({ length: PAGES }, (_, i) => html`<i class=${i < flow.page ? "on" : ""}></i>`)}
    </div>
    <h2 class="su-t">${title}</h2>
    <div class="s su-sub">${sub}</div>
    <div class="su-body">${body}</div>
    <div class="su-foot">
      <button class="lnk strong" data-action="setup-back" ?disabled=${flow.busy || (flow.page === 1 && flow.sub === "choose")} @click=${() => back(app)}>
        Back
      </button>
      <button class="btn" data-action="setup-next" ?disabled=${flow.busy || !nextOk} @click=${() => void setupNext(app)}>
        ${flow.busy ? "Saving…" : nextLabel}
      </button>
    </div>
  </div>`;
}

/** An option card: icon or avatar, name, line, and a check when chosen. */
function option(lead: TemplateResult, name: string, line: string, on: boolean, pick: () => void, data = ""): TemplateResult {
  return html`<button class="su-opt ${on ? "on" : ""}" role="radio" aria-checked=${on ? "true" : "false"} data-option=${data} @click=${pick}>
    ${lead}
    <span class="rl"><span class="pn">${name}</span><span class="s">${line}</span></span>
    ${on ? icon("check", "acc") : nothing}
  </button>`;
}

function iconBox(name: IconName): TemplateResult {
  return html`<span class="dk">${icon(name)}</span>`;
}

// ----- page 1: who is it for -----

function pageWho(app: WakeupApp): TemplateResult {
  const flow = app.flow!;
  const targets = app.targets;
  const me = app.hass?.user?.id;
  const people = (targets?.people ?? []).filter((p) => app.admin || (p.user_id && p.user_id === me));
  const phoneName = (id: string): string => targets?.phones.find((p) => p.device_id === id)?.name ?? "a phone";
  const line = (p: Targets["people"][number]): string => {
    if (p.added) return `${p.entity} · in Wake-up already`;
    const phones = p.phones.map(phoneName);
    if (!phones.length) return `${p.entity} · no phone found yet: add a device in step 4`;
    return `${p.entity} · ${phones.join(", ")} found, ${phones.length === 1 ? "it" : "they"} will ring`;
  };
  const sorted = [...people].sort((a, b) => Number(a.added) - Number(b.added) || Number(b.user_id === me) - Number(a.user_id === me));
  let body: TemplateResult;
  if (!targets) body = html`<div class="hint">Loading the people of Home Assistant…</div>`;
  else if (!sorted.length) {
    body = html`<div class="card pad s" data-empty="person">
      ${app.admin
        ? "Home Assistant has no person yet. Add one in Settings, People, then run this setup again."
        : "No Home Assistant person is linked to your user: an admin has to create a Home Assistant person for you first. Skip setup for now, and press Set up my alarms once that is done."}
    </div>`;
  } else {
    body = html`<div class="su-opts" role="radiogroup" aria-label="Who is it for?">
        ${sorted.map((p) =>
          option(
            p.picture ? avatar(p.name, p.picture, true) : iconBox("alarm"),
            `${p.name}${p.user_id && p.user_id === me ? " (you)" : ""}`,
            line(p),
            flow.entity === p.entity,
            () => set(app, { entity: p.entity }),
            p.entity,
          ),
        )}
      </div>
      <div class="s su-note">
        ${app.admin
          ? "Only admins see other people. Everyone else can set up their own alarms when they open Wake-up."
          : "You see and change only your own alarms; an admin sees everyone's."}
      </div>`;
  }
  return frame(app, "Who is it for?", "Who are these alarms for? Each person has their own alarms, devices and actions.", body, "Next", !!flow.entity);
}

// ----- page 2: the Alarms tab explained, a card over the real tab -----

function pageAlarms(app: WakeupApp): TemplateResult {
  const flow = app.flow!;
  const person = flowPerson(app);
  return html`<div class="app su-over">
    <div class="su-dim" aria-hidden="true" inert>
      ${app.renderAppBar()} ${app.renderTabs()}
      <main class="content">${person ? renderAlarms(app, person) : nothing}</main>
    </div>
    <div class="su-card" role="dialog" aria-label="Your alarms">
      <div class="su-top">
        <h2 class="pn">Your alarms</h2>
        <button class="lnk strong" data-action="skip-setup" ?disabled=${flow.busy} @click=${() => void close(app, "skipped")}>Skip setup</button>
      </div>
      <p class="s">
        The next alarm is at the top. Each alarm has its own switch, devices and actions. Tap an alarm to change it; Restore brings
        back one you deleted.
      </p>
      <div class="su-cfoot">
        <span class="s">step ${flow.page} of ${PAGES}</span>
        <span class="grow"></span>
        <button class="lnk strong" data-action="setup-back" ?disabled=${flow.busy} @click=${() => back(app)}>Back</button>
        <button class="btn" data-action="setup-next" ?disabled=${flow.busy} @click=${() => void setupNext(app)}>Next</button>
      </div>
    </div>
  </div>`;
}

// ----- page 3: the first alarm -----

function pageFirst(app: WakeupApp): TemplateResult {
  const flow = app.flow!;
  const change = (c: Partial<SetupFlow>): void => set(app, c);
  const body = html`<div class="su-opts" role="radiogroup" aria-label="Your first alarm">
      ${option(iconBox("clock"), "At a set time", "For example 06:00 on work days", flow.kind === "clock", () => change({ kind: "clock" }), "clock")}
      ${option(
        iconBox("bolt"),
        "At a changing time",
        "A time from an entity, plus or minus minutes: a prayer time, sunrise, a phone's next alarm",
        flow.kind === "trigger",
        () => change({ kind: "trigger" }),
        "trigger",
      )}
    </div>
    ${flow.kind === "clock"
      ? html`<div class="card form su-clock">
          <div class="f">${clockBoxes(app, flow, change)}</div>
          <div class="f"><span class="lbl">Repeat</span>${repeat(app, flow, change)}</div>
        </div>`
      : nothing}`;
  return frame(app, "Your first alarm", "When should your first alarm ring?", body);
}

/** "Fajr - City A · 04:32" rows for the existing triggers with a time, then the home's time entities. */
function sourceItems(app: WakeupApp): PickItem[] {
  const own: PickItem[] = triggers(app)
    .filter((t) => t.config.kind === "entity_time")
    .map((t) => ({
      value: `trigger:${t.config.id}`,
      name: t.name,
      detail: `Trigger · ${t.config.kind === "entity_time" ? t.config.entity : ""}`,
      words: t.config.kind === "entity_time" ? t.config.entity : "",
      aside: t.next ? clock(t.next, app.zone) : undefined,
    }));
  const entities = entityItems(app.hass, TIME_ENTITY).map((i) => {
    const s = app.hass?.states?.[i.value];
    const value = i.value.startsWith("sun.") ? s?.attributes.next_rising : s?.state;
    const time = typeof value === "string" && !Number.isNaN(Date.parse(value)) ? clock(value, app.zone) : null;
    return { ...i, detail: time ? `${i.value} · ${time}` : i.detail };
  });
  return [...own, ...entities];
}

function pageChanging(app: WakeupApp): TemplateResult {
  const flow = app.flow!;
  const places = app.snapshot?.hub.places ?? [];
  const chosen = flow.source.startsWith("trigger:") ? triggerById(app, flow.source.slice(8)) : undefined;
  const label = flow.name.trim() || "this time";
  const other = places.find((p) => p.id !== flow.place)?.name;
  const here = flow.newPlace !== null ? flow.newPlace.trim() || "the new place" : placeName(app, flow.place);
  const pickPlace = (place: string): void => set(app, { place, newPlace: null });
  const body = html`<div class="form-sheet su-form">
    <span class="lbl">The time comes from</span>
    <wk-entity-picker
      label="The time comes from"
      placeholder="Search triggers and time entities"
      .items=${sourceItems(app)}
      .value=${flow.source}
      @picked=${(e: CustomEvent<{ value: string }>) => {
        const value = e.detail.value;
        const trigger = value.startsWith("trigger:") ? triggerById(app, value.slice(8)) : undefined;
        set(app, { source: value, name: trigger ? trigger.config.label : flow.name.trim() || entityName(app.hass, value) });
      }}
    ></wk-entity-picker>
    <label class="lbl" for="wk-su-name">Name</label>
    <input id="wk-su-name" class="in" maxlength="40" placeholder="Fajr, Sunrise" .value=${flow.name}
      @input=${(e: Event) => set(app, { name: (e.target as HTMLInputElement).value })} />
    ${chosen
      ? html`<div class="s">${chosen.config.place
          ? `${chosen.name} belongs to a place: the alarm moves to the trigger with the same name in another place when your place changes.`
          : `${chosen.name} is the same wherever you are.`}</div>`
      : html`<span class="lbl">Is this time different in another city?</span>
          ${segments(
            [
              { value: "no", label: "No" },
              { value: "yes", label: "Yes" },
            ],
            flow.differs ? "yes" : "no",
            (v) => set(app, { differs: v === "yes", newPlace: v === "yes" && !places.length ? (flow.newPlace ?? "") : flow.newPlace }),
            "Is this time different in another city?",
          )}
          ${flow.differs
            ? html`<span class="lbl">Then it belongs to a place</span>
                <div class="chips" role="radiogroup" aria-label="Place">
                  ${places.map((p) => {
                    const on = flow.newPlace === null && flow.place === p.id;
                    return html`<button class="rep ${on ? "on" : ""}" role="radio" aria-checked=${on ? "true" : "false"} @click=${() => pickPlace(p.id)}>${p.name}</button>`;
                  })}
                  <button class="rep dash ${flow.newPlace !== null ? "on" : ""}" role="radio" aria-checked=${flow.newPlace !== null ? "true" : "false"}
                    data-action="new-place" @click=${() => set(app, { newPlace: flow.newPlace ?? "" })}>${icon("plus")} New place</button>
                </div>
                ${flow.newPlace !== null
                  ? html`<input class="in" aria-label="New place name" maxlength="40" placeholder="City A" .value=${flow.newPlace}
                      @input=${(e: Event) => set(app, { newPlace: (e.target as HTMLInputElement).value })} />`
                  : nothing}
                <div class="s">
                  ${here
                    ? `Add ${other ? `${possessive(other)}` : "another city's"} ${label} later; your alarm moves to it when your place is ${other ?? "that city"}.`
                    : "Choose the place this time is for."}
                </div>`
            : html`<div class="s">The same wherever you are: no place needed.</div>`}`}
    <span class="lbl">Ring</span>
    ${stepper(flow.offset, "Ring, minutes from the time", 0, OFFSET_MAX, 5, (v) => set(app, { offset: v }), "min")}
    ${segments(
      [
        { value: "before", label: "Before" },
        { value: "after", label: "After" },
      ],
      flow.before ? "before" : "after",
      (v) => set(app, { before: v === "before" }),
      "Before or after",
    )}
    <div class="s">${flow.offset ? `${minutesText(flow.offset)} ${flow.before ? "before" : "after"} ${label}.` : `At ${label}.`}</div>
  </div>`;
  return frame(app, "A changing time", "", body, "Next", !!flow.source);
}

// ----- page 4: where it rings -----

function pageDevices(app: WakeupApp): TemplateResult {
  const person = flowPerson(app);
  const targets = app.targets;
  if (!person) return frame(app, "Where it rings", "", html`<div class="hint">Loading…</div>`);
  const found = targets?.people.find((p) => p.entity === person.person)?.phones ?? [];
  const missing = found.filter((id) => !person.devices.some((d) => d.config.device_id === id));
  const addPhone = async (device_id: string): Promise<void> => {
    const devices = [...person.devices.map((d) => d.config), { device_id, way: "phone" as const }];
    await app.call("wakeup/devices/set", { person: person.id, devices });
  };
  const body = html`
    ${section(`${possessive(person.name)} devices`, nothing, "setup:devices")}
    <div class="card">
      ${person.devices.map((d) => {
        const key = `ring_on:${d.key}`;
        const on = app.val(key, d.on);
        return html`<div class="row su-dev" data-device=${d.id}>
          <span class="dk">${icon(d.target === "phone" || d.target === "person" ? "phone" : "speaker")}</span>
          <span class="rl"><span class="pn">${d.label}</span><span class="s">${on ? "Rings" : "Does not ring"}</span></span>
          <button class="su-check ${on ? "on" : ""}" role="checkbox" aria-checked=${on ? "true" : "false"} aria-label="${d.label} rings"
            @click=${() => void app.setSettings({ ring_on: { [d.key]: !on } }, key, !on)}>${on ? icon("check") : nothing}</button>
        </div>`;
      })}
      ${missing.map((id) => {
        const name = targets?.phones.find((p) => p.device_id === id)?.name ?? "Phone";
        return html`<div class="row su-dev">
          <span class="dk">${icon("phone")}</span>
          <span class="rl"><span class="pn">${name}</span><span class="s">Found, not added</span></span>
          <button class="su-check" role="checkbox" aria-checked="false" aria-label="${name} rings" @click=${() => void addPhone(id)}></button>
        </div>`;
      })}
      ${person.devices.length || missing.length
        ? nothing
        : html`<div class="row"><span class="rl"><span class="s">No device found for ${person.name}: Wake-up rings all of
            ${possessive(person.name)} devices with the Companion app. Add a phone, speaker or other device.</span></span></div>`}
      <button class="row rowbtn" data-action="add-device" @click=${() => {
        app.sheet = "add-device";
        void app.loadTargets(true);
      }}>
        <span class="dk">${icon("plus")}</span><span class="rl"><span class="pn acc">Add a device</span></span>
      </button>
    </div>
    <div class="s su-note">These ring every alarm unless an alarm picks its own: each alarm can choose its devices and a sound for each.</div>`;
  return frame(app, "Where it rings", "The devices that ring your alarms.", body);
}

// ----- page 5: actions -----

function pageActions(app: WakeupApp): TemplateResult {
  const flow = app.flow!;
  const person = flowPerson(app);
  const alarm = person?.alarms.find((a) => a.config.id === flow.alarm);
  const draft = app.actDraft;
  const entity = draft?.config.entities[0] ?? "";
  const pick = (id: string): void => {
    if (!app.actDraft) return;
    const c = app.actDraft.config;
    const kind = kindForEntity(id);
    app.actDraft = {
      ...app.actDraft,
      config: { ...c, entities: [id], areas: [], ...kindFields(kind, id, app), name: "" } as WithoutId<ActionConfig>,
    };
  };
  const made = flow.madeActions
    .filter((id) => id !== flow.action)
    .map((id) => ({ view: person?.actions.find((a) => a.config.id === id), entry: alarm?.config.actions.find((e) => e.action === id) }))
    .filter((m) => !!m.view);
  const body = html`${made.length
      ? html`<div class="s">Added to ${alarm?.config.name || "your alarm"}:</div>
          <div class="card" data-made-actions>
            ${made.map(
              (m) => html`<div class="row"><span class="dk">${icon("check", "acc")}</span>
                <span class="rl"><span class="pn">${m.view!.config.name}</span><span class="s">${m.entry ? actionTime(m.entry.offset) : ""}</span></span></div>`,
            )}
          </div>`
      : nothing}
    <div class="form-sheet su-form">
    <span class="lbl">${made.length ? "Add another (optional)" : `Add one to ${alarm?.config.name || "your alarm"} (optional)`}</span>
    <wk-entity-picker label="Entity" placeholder="Search a lamp, the AC, a switch" .source=${app.states} .filter=${ACTIONABLE} .value=${entity}
      @picked=${(e: CustomEvent<{ value: string }>) => pick(e.detail.value)}></wk-entity-picker>
    ${entity && draft
      ? html`<span class="lbl">Do</span>${doChips(app, draft)}
          <span class="lbl">When</span>
          ${segments(
            [
              { value: "before", label: "Before" },
              { value: "at", label: "With the alarm" },
              { value: "after", label: "After" },
            ],
            flow.actWhen,
            (v) => set(app, { actWhen: v }),
            "When",
          )}
          ${flow.actWhen === "at"
            ? nothing
            : html`<div class="f row0 tight"><span class="pn">${flow.actWhen === "before" ? "Before the alarm" : "After the alarm"}</span>
                ${stepper(flow.actMinutes, "Minutes", 1, OFFSET_MAX, 5, (v) => set(app, { actMinutes: v }), "min")}</div>`}
          <div class="links su-add">
            <button class="btn" data-action="add-another" ?disabled=${flow.busy} @click=${() => void addAnother(app)}>
              ${icon("plus")} Add to ${alarm?.config.name || "the alarm"}
            </button>
            <button class="lnk" data-action="clear-action" @click=${() => {
              app.actDraft = { index: null, config: EMPTY_ACTION() };
              set(app, { action: null });
            }}>Clear</button>
          </div>
          <div class="s">Add it to list it above and fill in another; Next also adds the one in the form.</div>`
      : nothing}
    <div class="s">Not now is fine: the Actions tab is always there.</div>
  </div>`;
  return frame(
    app,
    "Actions",
    "Actions run around the alarm: a lamp that fades on before it, the AC off with the alarm, the coffee maker after it. Each alarm sets when its actions run.",
    body,
  );
}

// ----- page 6: settings -----

/** Page 6's "+ New place": make it (`wakeup/places/add`) and make it the person's place. */
async function addPlace(app: WakeupApp): Promise<void> {
  const name = app.flow?.placeName?.trim();
  if (!name) {
    app.toast("Name the new place first");
    return;
  }
  const answer = await app.call("wakeup/places/add", { name });
  if (!answer || typeof answer.place !== "string") return;
  set(app, { placeName: null });
  await app.setSettings({ place: answer.place }, "place", answer.place);
}

function pageSettings(app: WakeupApp): TemplateResult {
  const flow = app.flow!;
  const person = flowPerson(app);
  if (!person) return frame(app, "Settings", "", html`<div class="hint">Loading…</div>`, "Finish");
  const places = app.snapshot?.hub.places ?? [];
  const place = app.val("place", person.defaults.place) ?? "";
  const snoozeOn = app.val("snooze_on", person.defaults.snooze_on);
  const chip = (id: string, name: string): TemplateResult => {
    const on = flow.placeName === null && place === id;
    return html`<button class="rep ${on ? "on" : ""}" role="radio" aria-checked=${on ? "true" : "false"} data-place-chip=${id || "none"}
      @click=${() => {
        set(app, { placeName: null });
        void app.setSettings({ place: id || null }, "place", id || null);
      }}>${name}</button>`;
  };
  const body = html`<div class="card form">
      <div class="f">
        <span class="pn">Place</span>
        <div class="chips" role="radiogroup" aria-label="Place">
          ${chip("", "No place")} ${places.map((p) => chip(p.id, p.name))}
          <button class="rep dash ${flow.placeName !== null ? "on" : ""}" data-action="new-place"
            @click=${() => set(app, { placeName: flow.placeName === null ? "" : null })}>${icon("plus")} New place</button>
        </div>
        ${flow.placeName !== null
          ? html`<div class="namerow">
              <input class="in" aria-label="New place name" maxlength="40" placeholder="City C" .value=${flow.placeName}
                @input=${(e: Event) => set(app, { placeName: (e.target as HTMLInputElement).value })} />
              <button class="btn" data-action="add-place" @click=${() => void addPlace(app)}>Add</button>
            </div>`
          : nothing}
        <div class="s">A place for each city whose times differ; alarms on a trigger follow it.</div>
      </div>
      <div class="f">
        <div class="row0">
          <span class="pn">Asleep</span>
          <button class="lnk" data-action="setup-asleep" @click=${() => openAsleep(app, person, place && places.some((p) => p.id === place) ? place : null)}>Change</button>
        </div>
        <span class="s acc su-val" data-asleep-now>${asleepNowText(app, person)}</span>
      </div>
      <div class="f row0">
        <span class="pn">Ring for</span>
        ${select(app.val("ring_duration", person.defaults.ring_duration), DURATIONS, (v) => void app.setSettings({ ring_duration: v }, "ring_duration", v), "Ring for")}
      </div>
      ${snoozeOn
        ? html`${stepRow(app, person, "snooze_minutes", "Snooze length", 1, 30, "min")} ${stepRow(app, person, "snooze_limit", "Snooze times", 0, 10, "")}`
        : nothing}
    </div>
    <div class="s su-note">
      Asleep: the sensors that say ${person.name} is asleep (a focus, a bed sensor). Alarms ring only while asleep unless an alarm says
      otherwise; no sensors counts as asleep. Run this setup again from Settings.
    </div>`;
  return frame(app, "Settings", `Last, the settings that apply to all of ${possessive(person.name)} alarms.`, body, "Finish");
}

export function renderSetup(app: WakeupApp): TemplateResult {
  const flow = app.flow!;
  switch (flow.page) {
    case 2:
      return pageAlarms(app);
    case 3:
      return flow.sub === "changing" ? pageChanging(app) : pageFirst(app);
    case 4:
      return pageDevices(app);
    case 5:
      return pageActions(app);
    case 6:
      return pageSettings(app);
    default:
      return pageWho(app);
  }
}
