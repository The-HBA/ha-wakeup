/**
 * The small dashboard cards (v0.6, P6.S6; DESIGN.md "v0.6 cards"): Next alarm, Alarms and Ringing.
 * Each is the view (app.ts: the snapshot subscription, the commands, the look) drawing only one of its
 * pieces: the next-alarm card, the alarm rows, the ringing screen. `wakeup-card-editor` is Home
 * Assistant's visual editor of these cards and of `wakeup-card` (RULES.md 5): the person, and the
 * full card's mode.
 */
import { LitElement, css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { WakeupApp, type Hass } from "./app";
import { tokens } from "./theme";
import { styles } from "./styles";
import type { CardConfig, Person, SmallCardConfig, Snapshot } from "./types";
import { clock, possessive, until } from "./format";
import { alarmRow, nextCard } from "./screens/alarms";
import { renderRinging } from "./screens/ringing";

type Kind = "next" | "alarms" | "ringing";

export const CARD_TAGS: Record<Kind, string> = {
  next: "wakeup-next-card",
  alarms: "wakeup-alarms-card",
  ringing: "wakeup-ringing-card",
};

/** What the three cards share: a person from the card's editor, no tabs, sheets or editor of their own. */
abstract class SmallCard extends WakeupApp {
  abstract readonly kind: Kind;

  override setConfig(config: CardConfig | SmallCardConfig): void {
    if (!config || typeof config !== "object") throw new Error("Invalid configuration");
    if (config.person !== undefined && typeof config.person !== "string") throw new Error("person must be a text");
    this.config = { type: config.type, ...(config.person ? { person: config.person } : {}) };
  }

  /** A row tapped in a small card opens the sidebar panel at that person (when the panel is on). */
  override openEditor(alarmId: string | null): void {
    const person = this.person;
    if (!person || !this.snapshot?.hub.panel) return;
    const query = new URLSearchParams({ person: person.id, ...(alarmId ? { editor: alarmId } : {}) });
    window.history.pushState(null, "", `/wakeup?${query.toString()}`);
    window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
  }

  /** Loading, a failed load, or a home without people: one line in the card. */
  protected notReady(): TemplateResult | null {
    if (!this.snapshot) return html`<div class="card pad s sc-line">${this.error ?? "Loading Wake-up…"}</div>`;
    if (!this.person) return html`<div class="card pad s sc-line">No person has alarms yet. Open Wake-up to set one up.</div>`;
    return null;
  }

  override render(): TemplateResult | typeof nothing {
    const waiting = this.notReady();
    if (waiting) return waiting;
    return html`${this.renderCard(this.person as Person)}${this.renderSnack()}`;
  }

  protected abstract renderCard(person: Person): TemplateResult;

  override getGridOptions(): { columns: number | "full"; rows: string; min_columns: number } {
    return { columns: 12, rows: "auto", min_columns: 4 };
  }

  static getConfigElement(): HTMLElement {
    return document.createElement("wakeup-card-editor");
  }
}

/** Next alarm: the view's next-alarm card with the person's name, Skip next or the countdown chips. */
export class WakeupNextCard extends SmallCard {
  readonly kind = "next";

  protected renderCard(person: Person): TemplateResult {
    return html`<div class="sc sc-next">${nextCard(this, person, `Next alarm · ${person.name}`)}</div>`;
  }

  override getCardSize(): number {
    return 3;
  }

  static override getStubConfig(): CardConfig {
    return { type: `custom:${CARD_TAGS.next}` };
  }
}

/** Alarms: the person's alarms as the view's compact rows, each with its switch. */
export class WakeupAlarmsCard extends SmallCard {
  readonly kind = "alarms";

  protected renderCard(person: Person): TemplateResult {
    const masterOn = this.val("alarms_on", person.defaults.alarms_on);
    return html`<div class="card sc sc-alarms">
      <div class="sc-head">${possessive(person.name)} alarms</div>
      ${masterOn ? nothing : html`<div class="hint warnbox sc-warn">All of ${person.name}'s alarms are switched off (Settings).</div>`}
      ${person.alarms.length
        ? person.alarms.map((a) => alarmRow(this, person, a, true))
        : html`<div class="row s">No alarms yet.</div>`}
    </div>`;
  }

  override getCardSize(): number {
    return 1 + (this.person?.alarms.length ?? 2);
  }

  static override getStubConfig(): CardConfig {
    return { type: `custom:${CARD_TAGS.alarms}` };
  }
}

/** Ringing: the ringing screen inside the card while the person rings or is snoozed; else one line. */
export class WakeupRingingCard extends SmallCard {
  readonly kind = "ringing";

  protected renderCard(person: Person): TemplateResult {
    // The card's person only (empty: the signed-in user's person), never someone else's ring (review 62a, 6).
    if (person.state !== "idle" && person.ring) return html`<div class="sc sc-ring">${renderRinging(this, person, true)}</div>`;
    const next = person.next;
    return html`<div class="card pad s sc-line sc-idle">
      No alarm ringing${next ? ` · Next: ${next.name} ${clock(next.time, this.zone)}, ${until(next.time, this.now)}` : ""}
    </div>`;
  }

  override getCardSize(): number {
    const person = this.person;
    return person && person.state !== "idle" && person.ring ? 6 : 1;
  }

  static override getStubConfig(): CardConfig {
    return { type: `custom:${CARD_TAGS.ringing}` };
  }
}

/** One choice of the editor. */
interface Choice {
  value: string;
  label: string;
}

const AUTO = "auto";

/** The visual editor of the Wake-up cards: whose alarms, and for `wakeup-card` the whole view or only ringing. */
export class WakeupCardEditor extends LitElement {
  static override styles = [
    tokens,
    styles,
    css`
      :host {
        display: block;
      }
      .ed {
        display: grid;
        grid-template-columns: minmax(0, 1fr);
        gap: var(--wk-s3);
      }
      .ed label {
        display: grid;
        gap: var(--wk-s1);
        font-size: var(--wk-fs-2);
        color: var(--wk-text-2);
      }
      .ed select {
        width: 100%;
        min-width: 0;
        min-height: var(--wk-touch);
        padding: 0 var(--wk-s3);
        border-radius: var(--wk-radius-s);
        border: var(--wk-line) solid var(--wk-divider);
        background: var(--wk-surface);
        color: var(--wk-text);
        font: inherit;
        font-size: var(--wk-fs-body);
      }
    `,
  ];

  static override properties = {
    hass: { attribute: false },
    config: { state: true },
    people: { state: true },
  };

  hass?: Hass;
  config: CardConfig = { type: "" };
  /** The people the signed-in user may see, from one snapshot; null while loading. */
  people: Choice[] | null = null;
  private unsubscribe?: Promise<() => Promise<void>>;

  setConfig(config: CardConfig): void {
    this.config = { ...config };
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    this.stop();
  }

  override willUpdate(changed: PropertyValues<this>): void {
    if (changed.has("hass") && this.hass && !this.unsubscribe && this.people === null) {
      // One snapshot gives the names; the subscription ends after it.
      const pending = this.hass.connection.subscribeMessage<Snapshot>(
        (snapshot) => {
          if (!snapshot.loaded && !snapshot.people.length) return;
          this.people = snapshot.people.map((p) => ({ value: p.id, label: p.name }));
          this.stop();
        },
        { type: "wakeup/subscribe" },
      );
      this.unsubscribe = pending;
      pending.catch(() => {
        this.unsubscribe = undefined;
        this.people = [];
      });
    }
  }

  private stop(): void {
    const pending = this.unsubscribe;
    this.unsubscribe = undefined;
    pending?.then((unsub) => unsub()).catch(() => undefined);
  }

  /** The full card (`wakeup-card`) also has its mode. */
  private get full(): boolean {
    return this.config.type === "custom:wakeup-card";
  }

  private personChoices(): Choice[] {
    const people = this.people ?? [];
    const chosen = this.config.person;
    const known = !chosen || people.some((p) => p.value === chosen);
    return [
      { value: AUTO, label: "The signed-in user's person" },
      ...people,
      // A person that is gone (or not visible to this user) stays shown, so saving does not drop it.
      ...(known ? [] : [{ value: chosen as string, label: `Unknown person (${chosen})` }]),
    ];
  }

  private modeChoices(): Choice[] {
    return [
      { value: "full", label: "The whole view" },
      { value: "ringing", label: "Only while someone rings" },
    ];
  }

  private change(values: { person?: string; mode?: string }): void {
    const next: CardConfig = { ...this.config };
    if (values.person !== undefined) {
      if (values.person && values.person !== AUTO) next.person = values.person;
      else delete next.person;
    }
    if (values.mode !== undefined) {
      if (values.mode === "ringing") next.mode = "ringing";
      else delete next.mode;
    }
    this.config = next;
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: next }, bubbles: true, composed: true }));
  }

  override render(): TemplateResult {
    const data = { person: this.config.person ?? AUTO, mode: this.config.mode ?? "full" };
    const labels: Record<string, string> = { person: "Person", mode: "Show" };
    const helpers: Record<string, string> = {
      person: "Whose alarms the card shows. The signed-in user's person suits a shared dashboard.",
    };
    if (customElements.get("ha-form")) {
      const options = (choices: Choice[]): { select: { mode: string; options: Choice[] } } => ({ select: { mode: "dropdown", options: choices } });
      const schema = [
        { name: "person", selector: options(this.personChoices()) },
        ...(this.full ? [{ name: "mode", selector: options(this.modeChoices()) }] : []),
      ];
      return html`<ha-form
        .hass=${this.hass}
        .data=${data}
        .schema=${schema}
        .computeLabel=${(s: { name: string }) => labels[s.name] ?? s.name}
        .computeHelper=${(s: { name: string }) => helpers[s.name] ?? ""}
        @value-changed=${(e: CustomEvent<{ value: { person?: string; mode?: string } }>) => {
          // A cleared field (its X) leaves its key out: back to the default.
          const value = e.detail.value;
          this.change({ person: value.person ?? AUTO, ...(this.full ? { mode: value.mode ?? "full" } : {}) });
        }}
      ></ha-form>`;
    }
    // Without Home Assistant's form (the harness): plain selects with the same choices.
    const select = (name: "person" | "mode", choices: Choice[]): TemplateResult => html`<label
      >${labels[name]}
      <select
        name=${name}
        .value=${data[name]}
        @change=${(e: Event) => this.change({ [name]: (e.target as HTMLSelectElement).value })}
      >
        ${choices.map((c) => html`<option value=${c.value} ?selected=${c.value === data[name]}>${c.label}</option>`)}
      </select>
      ${helpers[name] ? html`<span>${helpers[name]}</span>` : nothing}
    </label>`;
    return html`<div class="ed">
      ${select("person", this.personChoices())} ${this.full ? select("mode", this.modeChoices()) : nothing}
    </div>`;
  }
}
