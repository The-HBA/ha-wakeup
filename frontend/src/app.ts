/**
 * The Wake-up view: state, the snapshot subscription, commands and the screen routing.
 * `wakeup-card` and `wakeup-panel` (index.ts) are this element with a card config or a panel.
 */
import { LitElement, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { styles } from "./styles";
import { tokens } from "./theme";
import { accentStyle } from "./theme";
import { icon } from "./icons";
import { avatar, setFolding } from "./ui";
import type {
  AlarmActionEntry,
  AlarmDevice,
  AllCommands,
  Appearance,
  CardConfig,
  NotifyConfig,
  AlarmConditionsForm,
  Person,
  Repeat,
  RingMinutes,
  Snapshot,
  NotifyEvery,
  SnoozeConfig,
  SoundsList,
  Targets,
  Weekday,
  ActionConfig,
  ConditionItem,
  EventTriggerConfig,
  TimerTriggerConfig,
  ServiceDescription,
  WithoutId,
} from "./types";
import type { HassStates } from "./entity-picker";
import "./entity-picker";
import { renderAlarms, renderBedside } from "./screens/alarms";
import { renderEditor, draftFor } from "./screens/editor";
import { renderRinging } from "./screens/ringing";
import { renderDevices, renderAddDevice, renderNotifyForm } from "./screens/devices";
import { renderSoundsHelp } from "./screens/sounds";
import { renderTriggers, renderTriggerForm, renderPlaceForm } from "./screens/triggers";
import { renderActions, renderActionForm, renderPickAction } from "./screens/actions";
import { renderCopyActions, renderEntryForm } from "./screens/entries";
import { refreshSetCheck, renderSetForm } from "./screens/sets";
import { renderConditionForm } from "./screens/conditions";
import { refreshAsleepCheck, renderAsleepForm } from "./screens/asleep";
import { renderSettings, renderLook } from "./screens/settings";
import { renderPicker, renderRestore } from "./screens/people";
import { openSetup, renderSetup, wantsSetup, type SetupFlow } from "./screens/setup";
import { anyCounting } from "./countdown";

/** The parts of Home Assistant's `hass` object the view uses. */
export interface HassConnection {
  subscribeMessage<T>(
    callback: (message: T) => void,
    message: { type: string },
    options?: { resubscribe?: boolean },
  ): Promise<() => Promise<void>>;
  addEventListener(event: "ready" | "disconnected", listener: () => void): void;
  removeEventListener(event: "ready" | "disconnected", listener: () => void): void;
}

export interface Hass extends HassStates {
  connection: HassConnection;
  callWS<T>(message: { type: string } & Record<string, unknown>): Promise<T>;
  themes?: { darkMode?: boolean };
  user?: { id: string; name: string; is_admin: boolean };
  auth?: { data?: { access_token?: string } };
  fetchWithAuth?(path: string, init?: RequestInit): Promise<Response>;
  hassUrl?(path?: string): string;
  /** Home Assistant's actions with their descriptions ("Any action", P4.S8). */
  services?: Record<string, Record<string, ServiceDescription>>;
  /** Home Assistant's translations: action and field names live there ("component.<domain>.services..."). */
  localize?(key: string, ...args: unknown[]): string;
  loadBackendTranslation?(category: string, integrations?: string | string[]): Promise<unknown>;
  /** Home Assistant's own words for a state ("Light sleep"); older frontends lack it. */
  formatEntityState?(stateObj: unknown, state?: string): string;
}

export type Tab = "alarms" | "devices" | "triggers" | "actions" | "settings";
export type Layout = "phone" | "wide" | "bedside";

/** RULES.md 15: Sounds is a section of Devices (`?tab=sounds` opens Devices there). */
export const TABS: { tab: Tab; label: string }[] = [
  { tab: "alarms", label: "Alarms" },
  { tab: "devices", label: "Devices" },
  { tab: "triggers", label: "Triggers" },
  { tab: "actions", label: "Actions" },
  { tab: "settings", label: "Settings" },
];

/** The alarm being edited (id null: a new alarm). `null` fields use the person's default (Q3). */
export interface Draft {
  id: string | null;
  name: string;
  whenKind: "clock" | "trigger" | "countdown";
  hour: number;
  minute: number;
  trigger: string | null;
  /** Whole minutes, 0 or more; `before` makes it negative. */
  offset: number;
  /** A countdown's length, 1..720 minutes (v0.6). */
  minutes: number;
  before: boolean;
  repeat: Repeat;
  days: Weekday[];
  window: { after: string; before: string } | null;
  /** v0.5: ring only while asleep, beside the extra conditions (review 54a, 4). */
  ring_asleep: boolean;
  /** v0.5: null the default conditions, `{none: true}`, a library set, or its own. */
  conditions: AlarmConditionsForm;
  devices: AlarmDevice[] | null;
  ring_minutes: RingMinutes | null;
  snooze: SnoozeConfig | null;
  /** v0.6.1: null: the person's Notify again. */
  notify_every: NotifyEvery | null;
  actions: AlarmActionEntry[];
  sound: string;
  enabled: boolean;
  /** The editor's open sections (Q17): a new alarm opens them all; not saved. */
  open: string[];
}

/** The condition being written in the condition sheet, and where it goes. */
export interface CondDraft {
  /** The alarm's own set (editor), an action entry's own set (entry sheet), a library set (set
   * sheet), or an asleep entry (asleep sheet: entity states only). */
  where: "alarm" | "entry" | "set" | "asleep";
  /** The item's index in its set, null for a new one. */
  index: number | null;
  kind: "state" | "numeric" | "zone" | "time";
  entity: string;
  negate: boolean;
  /** The chosen states (several: "any of these"). */
  states: string[];
  /** "Other value" typed by hand; null while its field is closed. */
  other: string | null;
  /** The entity's real states from `wakeup/entity/states` (null while loading). */
  known: string[] | null;
  forMinutes: number;
  above: string;
  below: string;
  person: string;
  zone: string;
  after: string;
  before: string;
  /** The "Right now" line, from `wakeup/conditions/check`. */
  check: string | null;
  /** An item the sheet cannot show (made elsewhere): its words; saving replaces it. */
  foreign: string | null;
}

/** The trigger being written in the trigger sheet (index null: a new trigger). */
export interface TrigDraft {
  index: number | null;
  id?: string;
  label: string;
  /** A place id, "" for no place. */
  place: string;
  /** A new place's name while "+ New place" is open (null: closed). */
  newPlace: string | null;
  kind: "entity_time" | "event";
  entity: string;
  attribute: string;
  op: "to" | "above" | "below";
  value: string;
  forMinutes: number;
  preview: string | null;
  /** The event trigger as it was: fields the form does not show (from, more entities, seconds) are kept. */
  orig?: EventTriggerConfig;
  /** "When" of an event trigger (v0.6): a state changes, a number, or a timer finishes. */
  when: "state" | "number" | "timer";
  /** A timer trigger as it was: its other entities are kept while the first is unchanged. */
  timer?: TimerTriggerConfig;
}

/** The action being written in the action sheet (index null: a new action). */
export interface ActDraft {
  index: number | null;
  config: WithoutId<ActionConfig>;
  /** A new place's name while "+ New place" is open (null or missing: closed). */
  newPlace?: string | null;
}

/** One asleep entry in the asleep sheet (v0.5): Everywhere (place null) or a place's. */
export interface AsleepDraft {
  /** The person (subentry id): the setup flow opens it for its own person. */
  person: string;
  place: string | null;
  /** A place's choice: its own sensors (false: the same as Everywhere). */
  own: boolean;
  condition: "and" | "or";
  conditions: ConditionItem[];
  /** The "Right now" line, from `wakeup/conditions/check`. */
  check: string | null;
}

/** An action entry of the alarm being edited, in its sheet (DESIGN.md v0.4 15); Done writes it back. */
export interface EntryDraft {
  entry: AlarmActionEntry;
  /** Added by "+ Add action" just now: Cancel removes it again. */
  added: boolean;
}

/** A library set in the set sheet (DESIGN.md v0.4 11); id null: a new set. */
export interface SetDraft {
  id: string | null;
  name: string;
  condition: "and" | "or";
  conditions: ConditionItem[];
  /** The "<person>'s default" switch. */
  makeDefault: boolean;
  /** The "Right now" line, from `wakeup/conditions/check`. */
  check: string | null;
}

/** A phone device's notification options in their sheet (P5.S3); Done writes them with the device list. */
export interface NotifyDraft {
  device: string;
  notify: NotifyConfig;
  /** Seconds between notifications; null: the sound's length (Q18). */
  repeat: number | null;
}

/** The place being renamed in the place sheet. */
export interface PlaceDraft {
  id: string | null;
  name: string;
}

export interface Snack {
  text: string;
  action?: { label: string; run: () => void };
}

export type Sheet =
  | "picker"
  | "restore"
  | "add-device"
  | "condition"
  | "trigger"
  | "action"
  | "pick-action"
  | "alarm-action"
  | "copy-actions"
  | "set"
  | "sounds-help"
  | "place"
  | "notify"
  | "asleep"
  | "look";

const UNDO_MS = 8000;
const SNACK_MS = 5000;
const TICK_MS = 30_000;
const WIDE_MIN = 600;
const BEDSIDE_MAX_HEIGHT = 560;
const TIGHT_WIDTH = 380;
/** Big screens (RULES.md 20, P5.S7): the alarm editor in two columns from 720 px, three from 1024 px. */
const COLS_MIN = 720;
const DESK_MIN = 1024;

export class WakeupApp extends LitElement {
  static override styles = [tokens, styles];

  static override properties = {
    // hass changes with every state in the home; the view needs only its connection, dark mode and
    // translations (a new localize once "Any action" loaded the action names, P4.S8).
    hass: {
      attribute: false,
      hasChanged: (next?: Hass, old?: Hass): boolean =>
        !old ||
        next?.connection !== old.connection ||
        next?.themes?.darkMode !== old.themes?.darkMode ||
        next?.user?.id !== old.user?.id ||
        next?.localize !== old.localize,
    },
    narrow: { type: Boolean },
    panel: { attribute: false },
    snapshot: { state: true },
    error: { state: true },
    tab: { state: true },
    chosen: { state: true },
    sheet: { state: true },
    draft: { state: true },
    snack: { state: true },
    layout: { state: true },
    cols: { state: true },
    desk: { state: true },
    now: { state: true },
    pending: { state: true },
    targets: { state: true },
    sounds: { state: true },
    ui: { state: true },
    condDraft: { state: true },
    trigDraft: { state: true },
    actDraft: { state: true },
    placeDraft: { state: true },
    notifyDraft: { state: true },
    entDraft: { state: true },
    setDraft: { state: true },
    asleepDraft: { state: true },
    config: { state: true },
    flow: { state: true },
    users: { state: true },
  };

  hass?: Hass;
  narrow = false;
  panel?: unknown;
  /** True for wakeup-panel (full page, no card config). */
  isPanel = false;
  config: CardConfig | null = null;

  snapshot: Snapshot | null = null;
  error: string | null = null;
  tab: Tab = "alarms";
  /** The person picked in the picker (for this session). */
  chosen: string | null = null;
  /** The open bottom sheet. */
  sheet: Sheet | null = null;
  draft: Draft | null = null;
  snack: Snack | null = null;
  layout: Layout = "phone";
  /** The element is 720 px or wider: the editor's columns, its sections always open (P5.S7). */
  cols = false;
  /** The element is 1024 px or wider: the editor's right column splits in two (P5.S7). */
  desk = false;
  now = Date.now();
  /** Values set by the user and not yet in a snapshot (toggles flip at once). */
  pending: Record<string, unknown> = {};
  targets: Targets | null = null;
  sounds: SoundsList | null = null;
  /** Small view state: open rows, inline forms, confirmations ("key" -> value). */
  ui: Record<string, string | boolean | null> = {};
  condDraft: CondDraft | null = null;
  trigDraft: TrigDraft | null = null;
  actDraft: ActDraft | null = null;
  placeDraft: PlaceDraft | null = null;
  notifyDraft: NotifyDraft | null = null;
  entDraft: EntryDraft | null = null;
  setDraft: SetDraft | null = null;
  asleepDraft: AsleepDraft | null = null;
  /** The setup flow while it is open (RULES.md 17). */
  flow: SetupFlow | null = null;
  /** Finished or skipped in this session: it does not open by itself again before the snapshot says so. */
  flowClosed = false;
  /** Home Assistant's users (admins only, `config/auth/list`), for "These users see everyone". */
  users: { id: string; name: string }[] | null = null;

  private unsubscribe?: Promise<() => Promise<void>>;
  private connection?: HassConnection;
  private resize?: ResizeObserver;
  private timer?: number;
  private snackTimer?: number;
  private readonly onReady = (): void => {
    if (!this.unsubscribe) this.subscribe();
  };
  private readonly onWindowResize = (): void => this.measure();
  private readonly onVisibility = (): void => this.schedule();
  private readonly onLocation = (): void => this.requestUpdate();

  // ----- life cycle -----

  override connectedCallback(): void {
    super.connectedCallback();
    this.resize = new ResizeObserver(() => this.measure());
    this.resize.observe(this);
    window.addEventListener("resize", this.onWindowResize);
    window.addEventListener("location-changed", this.onLocation);
    window.addEventListener("popstate", this.onLocation);
    document.addEventListener("visibilitychange", this.onVisibility);
    this.subscribe();
    this.schedule();
  }

  /** `?tab=` opens a tab; `?tab=sounds` opens Devices at its Sounds section (RULES.md 15). */
  private tabFromUrl(): void {
    const wanted = new URLSearchParams(window.location.search).get("tab");
    if (wanted && (wanted === "sounds" || TABS.some((t) => t.tab === wanted))) this.openTab(wanted as Tab | "sounds");
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.resize?.disconnect();
    window.removeEventListener("resize", this.onWindowResize);
    window.removeEventListener("location-changed", this.onLocation);
    window.removeEventListener("popstate", this.onLocation);
    document.removeEventListener("visibilitychange", this.onVisibility);
    window.clearTimeout(this.timer);
    window.clearTimeout(this.snackTimer);
    this.unsubscribeAll();
    this.stopAudio();
  }

  override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("hass") && this.hass && this.hass.connection !== this.connection) {
      this.subscribe();
    }
    this.applyLook();
  }

  /** Measure the width (the element) and the height (the screen): phone, wide or bedside. */
  private measure(): void {
    const width = this.getBoundingClientRect().width || window.innerWidth;
    const height = window.innerHeight;
    const layout: Layout = width < WIDE_MIN ? "phone" : height < BEDSIDE_MAX_HEIGHT ? "bedside" : "wide";
    if (layout !== this.layout) this.layout = layout;
    this.setAttribute("layout", layout);
    const cols = width >= COLS_MIN;
    const desk = width >= DESK_MIN;
    if (cols !== this.cols) this.cols = cols;
    if (desk !== this.desk) this.desk = desk;
    this.toggleAttribute("cols", cols);
    this.placeSheet();
    // Five tabs share the width: under 380 px their labels step down to 12 px (DESIGN.md v0.4 1).
    this.toggleAttribute("tight", width < TIGHT_WIDTH);
  }

  /**
   * Tick at each minute change (at most every 30 s) while the page is visible; each second while a
   * countdown runs (its live "18:42 left", DESIGN.md "v0.6 screens" 1).
   */
  private schedule(): void {
    window.clearTimeout(this.timer);
    if (!this.isConnected || document.visibilityState === "hidden") return;
    this.now = Date.now();
    const counting = this.people.some((p) => anyCounting(p.alarms, this.now));
    const toNext = counting ? 1_000 - (this.now % 1_000) + 20 : 60_000 - (this.now % 60_000) + 50;
    this.timer = window.setTimeout(() => this.schedule(), Math.min(TICK_MS, toNext));
  }

  // ----- the subscription -----

  private subscribe(): void {
    if (!this.hass || !this.isConnected) return;
    const connection = this.hass.connection;
    if (connection === this.connection && this.unsubscribe) return;
    this.unsubscribeAll();
    this.connection = connection;
    connection.addEventListener("ready", this.onReady);
    // resubscribe: the websocket library subscribes again after a reconnect.
    const pending = connection.subscribeMessage<Snapshot>(
      (snapshot) => this.onSnapshot(snapshot),
      { type: "wakeup/subscribe" },
      { resubscribe: true },
    );
    this.unsubscribe = pending;
    pending.catch((err: unknown) => {
      if (this.unsubscribe === pending) this.unsubscribe = undefined;
      this.error = `Wake-up is not available: ${errorText(err)}`;
    });
  }

  private unsubscribeAll(): void {
    const pending = this.unsubscribe;
    this.unsubscribe = undefined;
    this.connection?.removeEventListener("ready", this.onReady);
    this.connection = undefined;
    pending?.then((unsub) => unsub()).catch(() => undefined);
  }

  private onSnapshot(snapshot: Snapshot): void {
    // A failed load drops the last screen: its buttons would only give errors (a v0.4 note).
    if (snapshot.failed) {
      this.snapshot = null;
      this.sheet = null;
      this.flow = null;
      this.error = `Wake-up failed to load: ${snapshot.failed}. Settings, Devices & services, Wake-up shows more.`;
      return;
    }
    this.error = null;
    // While the entry reloads, keep the last full snapshot.
    if (!snapshot.loaded && this.snapshot) return;
    const first = !this.snapshot;
    const counting = this.people.some((p) => anyCounting(p.alarms, this.now));
    this.snapshot = snapshot;
    this.pending = {};
    // A countdown started or stopped: tick each second, or back to each minute.
    if (counting !== this.people.some((p) => anyCounting(p.alarms, this.now))) this.schedule();
    if (first) this.tabFromUrl();
    if (!this.flow && !this.flowClosed && wantsSetup(this)) openSetup(this);
  }

  // ----- commands -----

  /** Send a command; errors show in the snackbar and give null. */
  async call<K extends keyof AllCommands>(type: K, fields: AllCommands[K]): Promise<Record<string, unknown> | null> {
    if (!this.hass) return null;
    try {
      const answer = await this.hass.callWS<Record<string, unknown> | null>({ type, ...fields });
      return answer ?? {};
    } catch (err) {
      this.pending = {};
      this.toast(errorText(err));
      return null;
    }
  }

  /** Change the shown person's settings (maps merge item by item). */
  async setSettings(changes: AllCommands["wakeup/person/update"]["changes"], pendingKey?: string, value?: unknown): Promise<void> {
    const person = this.person;
    if (!person) return;
    if (pendingKey) this.pending = { ...this.pending, [pendingKey]: value };
    await this.call("wakeup/person/update", { person: person.id, changes });
  }

  /** A value the user just set, else the snapshot's. */
  val<T>(key: string, actual: T): T {
    return key in this.pending ? (this.pending[key] as T) : actual;
  }

  setUi(key: string, value: string | boolean | null): void {
    this.ui = { ...this.ui, [key]: value };
  }

  /** `wakeup/targets` (any user since v0.4: the setup flow and own devices need it). */
  async loadTargets(force = false): Promise<Targets | null> {
    if (!this.snapshot) return null;
    if (this.targets && !force) return this.targets;
    const answer = await this.call("wakeup/targets", {});
    if (answer) this.targets = answer as unknown as Targets;
    return this.targets;
  }

  /** The home's people users (not system users), for admins. */
  async loadUsers(): Promise<void> {
    if (!this.admin || !this.hass) return;
    try {
      const list = await this.hass.callWS<{ id: string; name: string; system_generated: boolean; is_active: boolean }[]>({ type: "config/auth/list" });
      this.users = list.filter((u) => !u.system_generated && u.is_active).map((u) => ({ id: u.id, name: u.name || u.id }));
    } catch (err) {
      this.toast(`Cannot read the users: ${errorText(err)}`);
    }
  }

  async loadSounds(): Promise<void> {
    const answer = await this.call("wakeup/sounds/list", {});
    if (answer) this.sounds = answer as unknown as SoundsList;
  }

  toast(text: string, action?: Snack["action"], ms = SNACK_MS): void {
    window.clearTimeout(this.snackTimer);
    this.snack = { text, action };
    this.snackTimer = window.setTimeout(() => (this.snack = null), ms);
  }

  /** Show "Deleted ..." with Undo for about 8 seconds. */
  undo(text: string, run: () => void): void {
    this.toast(text, { label: "Undo", run }, UNDO_MS);
  }

  // ----- audio (sound previews) -----

  audio: HTMLAudioElement | null = null;

  play(name: string, url: string): void {
    if (this.ui.playing === name) {
      this.stopAudio();
      return;
    }
    this.stopAudio();
    const audio = new Audio(url);
    audio.addEventListener("ended", () => this.stopAudio());
    audio.play().catch((err: unknown) => {
      this.stopAudio();
      this.toast(`Cannot play ${name}: ${errorText(err)}`);
    });
    this.audio = audio;
    this.setUi("playing", name);
  }

  stopAudio(): void {
    if (this.audio) {
      this.audio.pause();
      this.audio = null;
    }
    if (this.ui.playing) this.setUi("playing", null);
  }

  // ----- who is shown -----

  get people(): Person[] {
    return this.snapshot?.people ?? [];
  }

  /** The picker's choice, the URL's ?person=, the card's person, the user's person, the first. */
  get person(): Person | undefined {
    const people = this.people;
    if (!people.length) return undefined;
    const url = new URLSearchParams(window.location.search).get("person");
    for (const id of [this.chosen, url, this.config?.person ?? null, this.snapshot?.me.person ?? null]) {
      const found = id ? people.find((p) => p.id === id) : undefined;
      if (found) return found;
    }
    return people[0];
  }

  /** The person whose ring fills the screen: the shown one (a card without a person: anyone). */
  get ringing(): Person | undefined {
    const rings = (p: Person | undefined): boolean => !!p && p.state !== "idle" && !!p.ring;
    const anyone = !this.isPanel && !this.config?.person;
    if (anyone) {
      return (
        this.people.find((p) => rings(p) && p.state === "ringing") ?? this.people.find((p) => rings(p))
      );
    }
    const shown = this.person;
    return rings(shown) ? shown : undefined;
  }

  get zone(): string {
    return this.snapshot?.hub.time_zone ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
  }

  get admin(): boolean {
    return !!this.snapshot?.admin;
  }

  /** The user may change this person (RULES.md 18): an admin, or the person linked to their user. */
  mayChange(person: Person | undefined = this.person): boolean {
    return !!person && (this.admin || this.snapshot?.me.person === person.id);
  }

  get appearance(): Appearance {
    const look = this.snapshot?.appearance;
    return look?.me ?? look?.home ?? { accent: "theme", mode: "auto" };
  }

  /** Scheme, fixed mode and accent on the host (the token block reads them). */
  private applyLook(): void {
    const look = (this.pending.appearance as Appearance | undefined) ?? this.appearance;
    const dark = look.mode === "auto" ? !!this.hass?.themes?.darkMode : look.mode === "dark";
    this.setAttribute("scheme", dark ? "dark" : "light");
    this.toggleAttribute("fixed", look.mode !== "auto");
    const style = accentStyle(look);
    for (const name of ["--wk-chosen-accent", "--wk-chosen-accent-text", "--wk-chosen-snooze-text"]) {
      this.style.removeProperty(name);
    }
    for (const part of style.split(";")) {
      const [name, ...rest] = part.split(":");
      if (name.trim() && rest.length) this.style.setProperty(name.trim(), rest.join(":").trim());
    }
  }

  // ----- navigation -----

  pick(id: string): void {
    this.chosen = id;
    this.closeSheet();
    this.draft = null;
    this.ui = {};
  }

  openTab(tab: Tab | "sounds"): void {
    const sounds = tab === "sounds";
    this.tab = sounds ? "devices" : tab;
    this.ui = {};
    if (this.tab === "settings") void this.loadUsers();
    if (this.tab === "devices") {
      void this.loadSounds();
      if (this.admin) void this.loadTargets();
    }
    if (sounds) void this.updateComplete.then(() => this.renderRoot.querySelector("#wk-sounds")?.scrollIntoView({ block: "start" }));
  }

  openEditor(alarmId: string | null): void {
    const person = this.person;
    if (!person) return;
    const draft = draftFor(this, person, alarmId);
    if (draft) this.draft = draft;
    if (this.admin) void this.loadTargets();
  }

  closeSheet(): void {
    // A condition opened from the entry or set sheet goes back to that sheet, its draft kept.
    const back = this.sheet === "condition" ? this.condDraft?.where : undefined;
    if (back === "entry" && this.entDraft) {
      this.condDraft = null;
      this.sheet = "alarm-action";
      return;
    }
    if (back === "set" && this.setDraft) {
      this.condDraft = null;
      this.sheet = "set";
      void refreshSetCheck(this);
      return;
    }
    if (back === "asleep" && this.asleepDraft) {
      this.condDraft = null;
      this.sheet = "asleep";
      void refreshAsleepCheck(this);
      return;
    }
    this.sheet = null;
    this.entDraft = null;
    this.setDraft = null;
    this.asleepDraft = null;
    this.condDraft = null;
    this.trigDraft = null;
    this.actDraft = null;
    this.placeDraft = null;
    this.notifyDraft = null;
    this.ui = { ...this.ui, addKind: null };
  }

  /** The newest hass (the view itself re-renders only on its own changes). */
  readonly states = (): Hass | undefined => this.hass;

  async testRing(device?: string): Promise<void> {
    const person = this.person;
    if (!person) return;
    const fields: AllCommands["wakeup/ring/test"] = { person: person.id };
    if (device) fields.device = device;
    if (await this.call("wakeup/ring/test", fields)) this.toast("Test ring sent");
  }

  // ----- rendering -----

  override render(): TemplateResult | typeof nothing {
    setFolding(!this.cols); // sections fold only on a phone (v0.6.2)
    const snapshot = this.snapshot;
    const onlyRinging = this.config?.mode === "ringing";
    if (!snapshot) {
      if (onlyRinging && !this.error) return nothing;
      return html`<div class="app"><div class="empty">${this.error ?? "Loading Wake-up…"}</div></div>`;
    }
    const ringing = this.ringing;
    if (ringing) return html`${renderRinging(this, ringing)}${this.renderSnack()}`;
    if (onlyRinging) return nothing;
    if (this.flow) {
      // Big screens: the setup flow is a card centred on the view, with its sheets (P5.S7).
      const card = this.layout !== "phone" && this.flow.page !== 2;
      const setup = card ? html`<div class="su-wrap">${renderSetup(this)}</div>` : renderSetup(this);
      return html`${setup}${this.renderSheet()}${this.renderSnack()}`;
    }
    const person = this.person;
    if (!person) {
      return html`<div class="app">
          ${this.renderAppBar()}
          <div class="empty">
            ${this.admin ? "No person has alarms yet." : "You have no alarms yet."}
            <button class="btn" data-action="run-setup" @click=${() => openSetup(this)}>
              ${icon("alarm")} ${this.admin ? "Set up Wake-up" : "Set up my alarms"}
            </button>
            ${this.admin
              ? html`<button class="btn ghost" @click=${() => this.openPicker()}>${icon("plus")} Add a person</button>`
              : nothing}
          </div>
        </div>
        ${this.renderSheet()} ${this.renderSnack()}`;
    }
    if (this.draft) {
      return html`${renderEditor(this, person, this.draft)}${this.renderSheet()}${this.renderSnack()}`;
    }
    if (this.layout === "bedside") {
      return html`${renderBedside(this, person)}${this.renderSheet()}${this.renderSnack()}`;
    }
    return html`<div class="app">
        ${this.renderAppBar()} ${this.renderTabs()}
        <main class="content" role="tabpanel" aria-label=${TABS.find((t) => t.tab === this.tab)?.label ?? ""}>
          ${this.renderTab(person)}
        </main>
      </div>
      ${this.renderSheet()} ${this.renderSnack()}`;
  }

  renderTab(person: Person): TemplateResult {
    switch (this.tab) {
      case "triggers":
        return renderTriggers(this, person);
      case "actions":
        return renderActions(this, person);
      case "devices":
        return renderDevices(this, person);
      case "settings":
        return renderSettings(this, person);
      default:
        return renderAlarms(this, person);
    }
  }

  openPicker(): void {
    this.sheet = "picker";
    if (this.admin) void this.loadTargets(true);
  }

  renderAppBar(): TemplateResult {
    const person = this.person;
    return html`<header class="appbar">
      ${this.isPanel && this.narrow
        ? html`<ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>`
        : nothing}
      <h1 class="appttl">Wake-up</h1>
      ${person || this.admin
        ? html`<button
            class="chip-sel"
            data-action="picker"
            aria-haspopup="dialog"
            aria-label="Whose alarms: ${person?.name ?? "nobody"}"
            @click=${() => this.openPicker()}
          >
            ${person ? avatar(person.name, person.picture) : nothing}
            <span>${person?.name ?? "People"}</span>${icon("down")}
          </button>`
        : nothing}
    </header>`;
  }

  renderTabs(): TemplateResult {
    const keys = (e: KeyboardEvent): void => {
      const i = TABS.findIndex((t) => t.tab === this.tab);
      const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      this.openTab(TABS[(i + step + TABS.length) % TABS.length].tab);
      void this.updateComplete.then(() =>
        this.renderRoot.querySelector<HTMLElement>(".tab[aria-selected='true']")?.focus({ preventScroll: true }),
      );
    };
    return html`<nav class="tabs" role="tablist" aria-label="Wake-up" @keydown=${keys}>
      ${TABS.map(
        (t) =>
          html`<button
            role="tab"
            class="tab ${t.tab === this.tab ? "act" : ""}"
            data-tab=${t.tab}
            aria-selected=${t.tab === this.tab ? "true" : "false"}
            tabindex=${t.tab === this.tab ? 0 : -1}
            @click=${() => this.openTab(t.tab)}
          >
            ${t.label}
          </button>`,
      )}
    </nav>`;
  }

  renderSheet(): TemplateResult | typeof nothing {
    const sheet = this.sheet;
    if (!sheet) return nothing;
    const close = (): void => this.closeSheet();
    const forms: Record<Sheet, () => { title: string; body: TemplateResult; form?: boolean }> = {
      picker: () => ({ title: "Whose alarms?", body: renderPicker(this) }),
      restore: () => ({ title: "Restore an alarm", body: renderRestore(this) }),
      "add-device": () => ({ title: "Add a device", body: renderAddDevice(this) }),
      condition: () => ({ title: this.condDraft?.index === null ? "Add condition" : "Change condition", body: renderConditionForm(this), form: true }),
      trigger: () => ({ title: this.trigDraft?.index === null ? "Add trigger" : "Change trigger", body: renderTriggerForm(this), form: true }),
      action: () => ({ title: this.actDraft?.index === null ? "Add action" : "Change action", body: renderActionForm(this), form: true }),
      "pick-action": () => ({ title: "Add an action to this alarm", body: renderPickAction(this) }),
      "alarm-action": () => ({ title: "An action in this alarm", body: renderEntryForm(this), form: true }),
      "copy-actions": () => ({ title: "Copy actions from another alarm", body: renderCopyActions(this) }),
      set: () => ({ title: "Condition set", body: renderSetForm(this), form: true }),
      "sounds-help": () => ({ title: "About sounds", body: renderSoundsHelp(this) }),
      place: () => ({ title: "Place", body: renderPlaceForm(this), form: true }),
      look: () => ({ title: "Look of the view", body: renderLook(this) }),
      notify: () => ({ title: "Notification", body: renderNotifyForm(this), form: true }),
      asleep: () => ({ title: "Asleep", body: renderAsleepForm(this), form: true }),
    };
    const { title, body, form } = forms[sheet]();
    return html`<div class="scrim" @click=${close}></div>
      <div
        class="sheet ${form ? "formsheet" : ""}"
        tabindex="-1"
        role="dialog"
        aria-modal="true"
        aria-label=${title}
        @keydown=${(e: KeyboardEvent) => e.key === "Escape" && close()}
      >
        <div class="grab"></div>
        ${form
          ? body
          : html`<div class="sh-head">
                <h2 class="sh-t">${title}</h2>
                <button class="ib" aria-label="Close" @click=${close}>${icon("close")}</button>
              </div>
              ${body}`}
      </div>`;
  }

  protected renderSnack(): TemplateResult | typeof nothing {
    const snack = this.snack;
    if (!snack) return nothing;
    return html`<div class="snack" role="status" aria-live="polite">
      <span>${snack.text}</span>
      ${snack.action
        ? html`<button
            class="lnk"
            @click=${() => {
              const action = snack.action;
              this.snack = null;
              action?.run();
            }}
          >
            ${snack.action.label}
          </button>`
        : nothing}
    </div>`;
  }

  /** Focus the first field of a sheet or editor after it opens. */
  protected override updated(changed: PropertyValues<this>): void {
    if (changed.has("sheet") && this.sheet) {
      this.placeSheet();
      this.renderRoot.querySelector<HTMLElement>(".sheet")?.focus({ preventScroll: true });
    }
  }

  /**
   * Sheets (and the snackbar) open centred on the view's own column (RULES.md 20), not on the whole window:
   * in Home Assistant the panel sits beside the sidebar. The scrim covers the fixed-position box
   * (the window, or a transformed ancestor), so the view's left edge is measured from it.
   */
  private placeSheet(): void {
    if (!this.renderRoot) return;
    const scrim = this.renderRoot.querySelector<HTMLElement>(".scrim");
    const box = this.getBoundingClientRect();
    // Without an open sheet (the snackbar), the window is the frame.
    const frame = scrim?.getBoundingClientRect() ?? { left: 0, width: window.innerWidth };
    if (!box.width || !frame.width) return;
    const left = Math.max(0, box.left - frame.left);
    const width = Math.min(box.width, frame.width - left);
    this.style.setProperty("--wk-view-l", `${Math.round(left)}px`);
    this.style.setProperty("--wk-view-w", `${Math.round(width)}px`);
  }

  // ----- Lovelace card API -----

  setConfig(config: CardConfig): void {
    if (!config || typeof config !== "object") throw new Error("Invalid configuration");
    if (config.mode && config.mode !== "full" && config.mode !== "ringing") {
      throw new Error('mode must be "full" or "ringing"');
    }
    this.config = { ...config };
  }

  getCardSize(): number {
    return this.config?.mode === "ringing" ? 1 : 10;
  }

  getGridOptions(): { columns: number | "full"; rows: string; min_columns: number } {
    return { columns: "full", rows: "auto", min_columns: 6 };
  }

  static getStubConfig(): CardConfig {
    return { type: "custom:wakeup-card" };
  }
}

/** A readable text for a websocket error, an Error or anything else. */
export function errorText(err: unknown): string {
  if (err && typeof err === "object") {
    const e = err as { message?: unknown; code?: unknown };
    if (typeof e.message === "string" && e.message) return e.message;
    if (typeof e.code === "string") return e.code;
  }
  return String(err);
}
