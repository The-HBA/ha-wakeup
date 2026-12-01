/**
 * The Wake-up view: state, the snapshot subscription, commands and the screen routing.
 * `wakeup-card` and `wakeup-panel` (index.ts) are this element with a card config or a panel.
 */
import { LitElement, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { styles } from "./styles";
import { tokens } from "./theme";
import { accentStyle } from "./theme";
import { icon } from "./icons";
import { avatar } from "./ui";
import type {
  Appearance,
  CardConfig,
  Commands,
  Person,
  Repeat,
  SoundsList,
  Targets,
  Weekday,
  GroupConfig,
  Prayer,
} from "./types";
import type { Snapshot } from "./types";
import { renderAlarms, renderBedside } from "./screens/alarms";
import { renderEditor } from "./screens/editor";
import { renderRinging } from "./screens/ringing";
import { renderDevices, renderAddDevice } from "./screens/devices";
import { renderSounds } from "./screens/sounds";
import { renderWake } from "./screens/wake";
import { renderPerson } from "./screens/person";
import { renderPicker, renderRestore } from "./screens/picker";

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

export interface Hass {
  connection: HassConnection;
  callWS<T>(message: { type: string } & Record<string, unknown>): Promise<T>;
  themes?: { darkMode?: boolean };
  user?: { id: string; name: string; is_admin: boolean };
  auth?: { data?: { access_token?: string } };
  fetchWithAuth?(path: string, init?: RequestInit): Promise<Response>;
  hassUrl?(path?: string): string;
}

export type Tab = "alarms" | "devices" | "sounds" | "wake" | "person";
export type Layout = "phone" | "wide" | "bedside";

export const TABS: { tab: Tab; label: string }[] = [
  { tab: "alarms", label: "Alarms" },
  { tab: "devices", label: "Devices" },
  { tab: "sounds", label: "Sounds" },
  { tab: "wake", label: "Wake" },
  { tab: "person", label: "Person" },
];

/** The alarm being edited (id null: a new alarm). */
export interface Draft {
  id: string | null;
  name: string;
  hour: number;
  minute: number;
  repeat: Repeat;
  days: Weekday[];
  sound: string;
  enabled: boolean;
  devicesOpen: boolean;
}

export interface Snack {
  text: string;
  action?: { label: string; run: () => void };
}

/** A wake group being edited (index null: a new group). */
export interface GroupDraft {
  index: number | null;
  config: GroupConfig;
}

const UNDO_MS = 8000;
const SNACK_MS = 5000;
const TICK_MS = 30_000;
const WIDE_MIN = 600;
const BEDSIDE_MAX_HEIGHT = 560;

export class WakeupApp extends LitElement {
  static override styles = [tokens, styles];

  static override properties = {
    // hass changes with every state in the home; the view needs only its connection and dark mode.
    hass: {
      attribute: false,
      hasChanged: (next?: Hass, old?: Hass): boolean =>
        !old ||
        next?.connection !== old.connection ||
        next?.themes?.darkMode !== old.themes?.darkMode ||
        next?.user?.id !== old.user?.id,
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
    now: { state: true },
    pending: { state: true },
    targets: { state: true },
    sounds: { state: true },
    ui: { state: true },
    groupDraft: { state: true },
    config: { state: true },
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
  sheet: "picker" | "restore" | "add-device" | null = null;
  draft: Draft | null = null;
  snack: Snack | null = null;
  layout: Layout = "phone";
  now = Date.now();
  /** Values set by the user and not yet in a snapshot (toggles flip at once). */
  pending: Record<string, unknown> = {};
  targets: Targets | null = null;
  sounds: SoundsList | null = null;
  /** Small view state: open rows, inline forms, confirmations ("key" -> value). */
  ui: Record<string, string | boolean | null> = {};
  groupDraft: GroupDraft | null = null;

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
  }

  /** Tick at each minute change (at most every 30 s) while the page is visible. */
  private schedule(): void {
    window.clearTimeout(this.timer);
    if (!this.isConnected || document.visibilityState === "hidden") return;
    this.now = Date.now();
    const toMinute = 60_000 - (this.now % 60_000) + 50;
    this.timer = window.setTimeout(() => this.schedule(), Math.min(TICK_MS, toMinute));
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
    this.error = null;
    // While the entry reloads, keep the last full snapshot.
    if (!snapshot.loaded && this.snapshot) return;
    this.snapshot = snapshot;
    this.pending = {};
  }

  // ----- commands -----

  /** Send a command; errors show in the snackbar and give null. */
  async call<K extends keyof Commands>(type: K, fields: Commands[K]): Promise<Record<string, unknown> | null> {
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
  async setSettings(changes: Commands["wakeup/person/update"]["changes"], pendingKey?: string, value?: unknown): Promise<void> {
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

  async loadTargets(force = false): Promise<Targets | null> {
    if (!this.snapshot?.admin) return null;
    if (this.targets && !force) return this.targets;
    const answer = await this.call("wakeup/targets", {});
    if (answer) this.targets = answer as unknown as Targets;
    return this.targets;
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
    for (const id of [this.chosen, url, this.config?.person ?? null, this.snapshot?.me ?? null]) {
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
    this.sheet = null;
    this.draft = null;
    this.groupDraft = null;
    this.ui = {};
  }

  openTab(tab: Tab): void {
    this.tab = tab;
    this.ui = {};
    this.groupDraft = null;
    if (tab === "sounds") void this.loadSounds();
    if ((tab === "devices" || tab === "wake") && this.admin) void this.loadTargets();
  }

  openEditor(alarmId: string | null): void {
    const person = this.person;
    if (!person) return;
    const alarm = alarmId ? person.alarms.find((a) => a.id === alarmId) : undefined;
    const [hour, minute] = (alarm?.time ?? "07:00").split(":").map((n) => parseInt(n, 10));
    this.draft = {
      id: alarm?.id ?? null,
      name: alarm?.name ?? "",
      hour: hour || 0,
      minute: minute || 0,
      repeat: alarm?.repeat ?? "once",
      days: alarm?.days ?? [],
      sound: alarm?.sound ?? "random",
      enabled: alarm?.enabled ?? true,
      devicesOpen: false,
    };
  }

  async testRing(device?: string): Promise<void> {
    const person = this.person;
    if (!person) return;
    const fields: Commands["wakeup/ring/test"] = { person: person.id };
    if (device) fields.device = device;
    if (await this.call("wakeup/ring/test", fields)) this.toast("Test ring sent");
  }

  async setPrayerOffset(prayer: Prayer, minutes: number): Promise<void> {
    const key = `offset_${prayer}` as const;
    await this.setSettings({ [key]: minutes }, key, minutes);
  }

  // ----- rendering -----

  override render(): TemplateResult | typeof nothing {
    const snapshot = this.snapshot;
    const onlyRinging = this.config?.mode === "ringing";
    if (!snapshot) {
      if (onlyRinging && !this.error) return nothing;
      return html`<div class="app"><div class="empty">${this.error ?? "Loading Wake-up…"}</div></div>`;
    }
    const ringing = this.ringing;
    if (ringing) return html`${renderRinging(this, ringing)}${this.renderSnack()}`;
    if (onlyRinging) return nothing;
    const person = this.person;
    if (!person) {
      return html`<div class="app">
          ${this.renderAppBar()}
          <div class="empty">
            No person has alarms yet.
            ${this.admin
              ? html`<button class="btn" @click=${() => this.openPicker()}>${icon("plus")} Add a person</button>`
              : html`<span>An admin can add people.</span>`}
          </div>
        </div>
        ${this.renderSheet()} ${this.renderSnack()}`;
    }
    if (this.draft) return html`${renderEditor(this, person, this.draft)}${this.renderSnack()}`;
    if (this.layout === "bedside" && this.tab === "alarms") {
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

  private renderTab(person: Person): TemplateResult {
    switch (this.tab) {
      case "devices":
        return renderDevices(this, person);
      case "sounds":
        return renderSounds(this, person);
      case "wake":
        return renderWake(this, person);
      case "person":
        return renderPerson(this, person);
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

  private renderTabs(): TemplateResult {
    const keys = (e: KeyboardEvent): void => {
      const i = TABS.findIndex((t) => t.tab === this.tab);
      const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!step) return;
      e.preventDefault();
      this.openTab(TABS[(i + step + TABS.length) % TABS.length].tab);
      void this.updateComplete.then(() =>
        this.renderRoot.querySelector<HTMLElement>(".tab[aria-selected='true']")?.focus(),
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
    if (!this.sheet) return nothing;
    const close = (): void => {
      this.sheet = null;
      this.ui = { ...this.ui, addKind: null };
    };
    let body: TemplateResult;
    let title: string;
    if (this.sheet === "picker") {
      title = "Whose alarms?";
      body = renderPicker(this);
    } else if (this.sheet === "restore") {
      title = "Restore an alarm";
      body = renderRestore(this);
    } else {
      title = "Add a device";
      body = renderAddDevice(this);
    }
    return html`<div class="scrim" @click=${close}></div>
      <div
        class="sheet"
        tabindex="-1"
        role="dialog"
        aria-modal="true"
        aria-label=${title}
        @keydown=${(e: KeyboardEvent) => e.key === "Escape" && close()}
      >
        <div class="grab"></div>
        <div class="sh-head">
          <h2 class="sh-t">${title}</h2>
          <button class="ib" aria-label="Close" @click=${close}>${icon("close")}</button>
        </div>
        ${body}
      </div>`;
  }

  private renderSnack(): TemplateResult | typeof nothing {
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
      this.renderRoot.querySelector<HTMLElement>(".sheet")?.focus();
    }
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
