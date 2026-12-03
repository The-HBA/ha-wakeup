/**
 * The Wake-up bundle: `wakeup-card` (Lovelace card) and `wakeup-panel` (sidebar panel).
 * Both are the same view (app.ts); each is defined only once, so a second load does no harm.
 */
import { WakeupApp } from "./app";
import { CARD_TAGS, WakeupAlarmsCard, WakeupCardEditor, WakeupNextCard, WakeupRingingCard } from "./cards";

export class WakeupCard extends WakeupApp {
  /** Home Assistant's visual card editor (RULES.md 5): the person and the mode. */
  static getConfigElement(): HTMLElement {
    return document.createElement("wakeup-card-editor");
  }
}

export class WakeupPanel extends WakeupApp {
  override isPanel = true;

  override connectedCallback(): void {
    this.setAttribute("panel", "");
    super.connectedCallback();
  }
}

interface CustomCardEntry {
  type: string;
  name: string;
  description: string;
  preview?: boolean;
  documentationURL?: string;
}

declare global {
  interface Window {
    customCards?: CustomCardEntry[];
  }
  interface HTMLElementTagNameMap {
    "wakeup-card": WakeupCard;
    "wakeup-panel": WakeupPanel;
    "wakeup-next-card": WakeupNextCard;
    "wakeup-alarms-card": WakeupAlarmsCard;
    "wakeup-ringing-card": WakeupRingingCard;
    "wakeup-card-editor": WakeupCardEditor;
  }
}

if (!customElements.get("wakeup-card")) customElements.define("wakeup-card", WakeupCard);
if (!customElements.get("wakeup-panel")) customElements.define("wakeup-panel", WakeupPanel);
// The small cards (v0.6, P6.S6) and the editor of every Wake-up card.
const more: [string, CustomElementConstructor][] = [
  [CARD_TAGS.next, WakeupNextCard],
  [CARD_TAGS.alarms, WakeupAlarmsCard],
  [CARD_TAGS.ringing, WakeupRingingCard],
  ["wakeup-card-editor", WakeupCardEditor],
];
for (const [tag, element] of more) if (!customElements.get(tag)) customElements.define(tag, element);

const DOCS = "https://github.com/The-HBA/ha-wakeup";
const cards: CustomCardEntry[] = [
  {
    type: "wakeup-card",
    name: "Wake-up",
    description: "Wake-up alarms: clock and prayer alarms, devices, sounds and wake lights per person.",
    preview: false,
  },
  { type: CARD_TAGS.next, name: "Wake-up: Next alarm", description: "A person's next alarm, how long until it, and Skip next.", preview: true },
  { type: CARD_TAGS.alarms, name: "Wake-up: Alarms", description: "A person's alarms, each with its switch.", preview: true },
  { type: CARD_TAGS.ringing, name: "Wake-up: Ringing", description: "Big Snooze and Stop while the person's alarm rings.", preview: true },
];
window.customCards = window.customCards ?? [];
for (const card of cards) {
  if (!window.customCards.some((c) => c.type === card.type)) window.customCards.push({ ...card, documentationURL: DOCS });
}
