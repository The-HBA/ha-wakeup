/**
 * `wk-entity-picker`: the one searchable picker of the view (RULES.md 12, DESIGN.md "v0.3 screens").
 *
 * A search field that filters Home Assistant's entities by entity ID, friendly name and area, or a
 * list of items given by the screen (phones, triggers). It never shows every entity unfiltered:
 * the screen passes a `filter` for what the field needs, and at most 50 rows are shown, recent
 * choices first. Fires `picked` with `{ value }` when a row is chosen.
 */
import { LitElement, css, html, nothing, type TemplateResult } from "lit";
import { icon } from "./icons";

/** The parts of Home Assistant's `hass` the picker reads. */
export interface HassStates {
  states?: Record<string, { entity_id: string; state: string; attributes: Record<string, unknown> }>;
  entities?: Record<string, { entity_id: string; area_id?: string | null; device_id?: string | null; hidden?: boolean }>;
  devices?: Record<string, { area_id?: string | null }>;
  areas?: Record<string, { area_id: string; name: string }>;
}

/** One row: a value (entity ID, device ID, trigger ID), its name and a second line. */
export interface PickItem {
  value: string;
  name: string;
  detail: string;
  /** Extra words the search matches (area, entity ID). */
  words?: string;
  /** Shown on the right of the row ("Tonight 23:52"). */
  aside?: string;
}

export type EntityFilter = (entityId: string, attributes: Record<string, unknown>, state: string) => boolean;

const MAX_ROWS = 50;
const RECENT_KEY = "wakeup-recent-entities";
const RECENT_MAX = 20;

function recent(): string[] {
  try {
    const value = JSON.parse(window.localStorage.getItem(RECENT_KEY) ?? "[]") as unknown;
    return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
  } catch {
    return [];
  }
}

function remember(value: string): void {
  try {
    const list = [value, ...recent().filter((v) => v !== value)].slice(0, RECENT_MAX);
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(list));
  } catch {
    // No storage (private mode): recent choices are not kept.
  }
}

/** The friendly name of an entity, else its ID. */
export function entityName(hass: HassStates | undefined, entityId: string): string {
  const name = hass?.states?.[entityId]?.attributes.friendly_name;
  return typeof name === "string" && name ? name : entityId;
}

/** The entity's area name (its own area, else its device's), or "". */
export function areaName(hass: HassStates | undefined, entityId: string): string {
  const entry = hass?.entities?.[entityId];
  const areaId = entry?.area_id ?? (entry?.device_id ? hass?.devices?.[entry.device_id]?.area_id : null);
  return areaId ? (hass?.areas?.[areaId]?.name ?? "") : "";
}

/** Rows for the home's entities that pass the filter. */
export function entityItems(hass: HassStates | undefined, filter: EntityFilter | null): PickItem[] {
  const states = hass?.states ?? {};
  const items: PickItem[] = [];
  for (const [id, s] of Object.entries(states)) {
    if (filter && !filter(id, s.attributes, s.state)) continue;
    const area = areaName(hass, id);
    items.push({ value: id, name: entityName(hass, id), detail: `${id} · ${s.state}`, words: `${id} ${area}` });
  }
  return items;
}

export class WkEntityPicker extends LitElement {
  static override properties = {
    source: { attribute: false },
    items: { attribute: false },
    filter: { attribute: false },
    value: {},
    label: {},
    placeholder: {},
    exclude: { attribute: false },
    always: { type: Boolean },
    plain: { type: Boolean },
    query: { state: true },
    open: { state: true },
  };

  /** Gives the newest `hass` (the view keeps its own render rate; states change all the time). */
  source?: () => HassStates | undefined;
  /** Rows given by the screen; without them, the home's entities (with `filter`). */
  items?: PickItem[];
  filter: EntityFilter | null = null;
  value = "";
  label = "Entity";
  placeholder = "Search";
  /** No aside beside the chosen name in the closed field (the editor's Trigger, never clipped at 320 px). */
  plain = false;
  /** Values left out (already chosen elsewhere). */
  exclude: string[] = [];
  /** Show the rows even before the field gets focus (a short list, as in "Add a device"). */
  always = false;
  query = "";
  open = false;

  static override styles = css`
    :host {
      display: block;
    }
    .field {
      display: flex;
      align-items: center;
      gap: var(--wk-s2);
      min-height: var(--wk-touch);
      padding: 0 var(--wk-s3);
      border-radius: var(--wk-radius-s);
      background: var(--wk-surface-2);
      border: var(--wk-hair) solid transparent;
    }
    .field.focus {
      border-color: var(--wk-accent);
      box-shadow: 0 0 0 var(--wk-hair) var(--wk-accent);
    }
    .ic {
      width: var(--wk-icon-s);
      height: var(--wk-icon-s);
      flex: none;
      color: var(--wk-text-2);
    }
    input {
      flex: 1;
      min-width: 0;
      border: 0;
      outline: 0;
      background: transparent;
      font: inherit;
      font-size: var(--wk-fs-name);
      color: var(--wk-text);
      min-height: var(--wk-touch);
    }
    input::placeholder {
      color: var(--wk-text-2);
    }
    .count,
    .aside {
      flex: none;
      font-size: var(--wk-fs-2);
      color: var(--wk-text-2);
      font-variant-numeric: tabular-nums;
    }
    .list {
      margin-top: var(--wk-s2);
      border-radius: var(--wk-radius-s);
      background: var(--wk-surface-2);
      max-height: var(--wk-pick-max-h);
      overflow-y: auto;
      overscroll-behavior: contain;
    }
    button {
      display: flex;
      align-items: center;
      gap: var(--wk-s3);
      width: 100%;
      min-height: var(--wk-touch);
      padding: var(--wk-s2) var(--wk-s3);
      border: 0;
      border-bottom: var(--wk-hair) solid var(--wk-divider);
      background: none;
      font: inherit;
      color: inherit;
      text-align: left;
      cursor: pointer;
    }
    button:last-child {
      border-bottom: 0;
    }
    button:focus-visible {
      outline: var(--wk-line) solid var(--wk-accent);
      outline-offset: calc(var(--wk-line) * -1);
    }
    .rl {
      display: flex;
      flex-direction: column;
      flex: 1;
      min-width: 0;
    }
    .pn {
      font-size: var(--wk-fs-name);
      font-weight: 500;
      overflow-wrap: anywhere;
    }
    .sel .pn,
    .sel .ic {
      color: var(--wk-accent);
    }
    .s {
      font-size: var(--wk-fs-2);
      color: var(--wk-text-2);
      overflow-wrap: anywhere;
    }
    .none {
      padding: var(--wk-s3);
      font-size: var(--wk-fs-2);
      color: var(--wk-text-2);
    }
  `;

  private all(): PickItem[] {
    const items = this.items ?? entityItems(this.source?.(), this.filter);
    return items.filter((i) => i.value === this.value || !this.exclude.includes(i.value));
  }

  /** Rows matching the query (every word in name, value or words), recent and chosen first. */
  private found(all: PickItem[]): PickItem[] {
    const words = this.query.toLowerCase().split(/\s+/).filter(Boolean);
    const found = all.filter((i) => {
      const text = `${i.name} ${i.value} ${i.words ?? ""}`.toLowerCase();
      return words.every((w) => text.includes(w));
    });
    const order = recent();
    const rank = (i: PickItem): number => {
      if (i.value === this.value) return -1;
      const r = order.indexOf(i.value);
      return r < 0 ? RECENT_MAX : r;
    };
    return found.sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));
  }

  /** Close when the focus left the picker (a tap on a row first moves the focus on touch screens). */
  private closeLater(): void {
    window.setTimeout(() => {
      const root = this.renderRoot as ShadowRoot;
      if (!root.activeElement) this.open = false;
    }, 200);
  }

  private choose(item: PickItem): void {
    remember(item.value);
    this.value = item.value;
    this.query = "";
    this.open = false;
    this.dispatchEvent(new CustomEvent("picked", { detail: { value: item.value }, bubbles: true, composed: true }));
  }

  private row(item: PickItem): TemplateResult {
    const sel = item.value === this.value;
    return html`<button
      class=${sel ? "sel" : ""}
      role="option"
      aria-selected=${sel ? "true" : "false"}
      data-value=${item.value}
      @mousedown=${(e: Event) => e.preventDefault()}
      @blur=${() => this.closeLater()}
      @click=${() => this.choose(item)}
    >
      <span class="rl"><span class="pn">${item.name}</span><span class="s">${item.detail}</span></span>
      ${item.aside ? html`<span class="aside">${item.aside}</span>` : nothing}
      ${sel ? icon("check") : nothing}
    </button>`;
  }

  override render(): TemplateResult {
    const all = this.all();
    const chosen = all.find((i) => i.value === this.value);
    const showing = this.open || !!this.query || this.always;
    const found = showing ? this.found(all) : [];
    const shown = found.slice(0, MAX_ROWS);
    const keys = (e: KeyboardEvent): void => {
      if (e.key === "Escape" && showing) {
        e.stopPropagation();
        this.query = "";
        this.open = false;
      } else if (e.key === "Enter" && shown.length) {
        e.preventDefault();
        this.choose(shown[0]);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        this.open = true;
        void this.updateComplete.then(() => this.renderRoot.querySelector<HTMLElement>(".list button")?.focus());
      }
    };
    return html`<div class="field ${this.open ? "focus" : ""}">
        ${icon("search")}
        <input
          type="search"
          role="combobox"
          aria-label=${this.label}
          aria-expanded=${showing ? "true" : "false"}
          autocomplete="off"
          spellcheck="false"
          placeholder=${chosen && !this.open ? chosen.name : this.placeholder}
          .value=${this.query}
          @focus=${() => (this.open = true)}
          @blur=${() => this.closeLater()}
          @input=${(e: Event) => (this.query = (e.target as HTMLInputElement).value)}
          @keydown=${keys}
        />
        ${showing
          ? html`<span class="count">${found.length} of ${all.length}</span>`
          : chosen?.aside && !this.plain
            ? html`<span class="aside">${chosen.aside}</span>`
            : nothing}
      </div>
      ${showing
        ? html`<div class="list" role="listbox" aria-label=${this.label}>
            ${shown.map((i) => this.row(i))}
            ${found.length > MAX_ROWS
              ? html`<div class="none">${found.length - MAX_ROWS} more: type more of the name.</div>`
              : nothing}
            ${found.length ? nothing : html`<div class="none">Nothing matches.</div>`}
          </div>`
        : chosen && !this.items
          ? html`<div class="list">${this.row(chosen)}</div>`
          : nothing}`;
  }
}

if (!customElements.get("wk-entity-picker")) customElements.define("wk-entity-picker", WkEntityPicker);

declare global {
  interface HTMLElementTagNameMap {
    "wk-entity-picker": WkEntityPicker;
  }
}
