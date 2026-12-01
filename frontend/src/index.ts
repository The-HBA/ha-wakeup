/**
 * The Wake-up bundle: `wakeup-card` (Lovelace card) and `wakeup-panel` (sidebar panel).
 * Both are the same view (app.ts); each is defined only once, so a second load does no harm.
 */
import { WakeupApp } from "./app";

export class WakeupCard extends WakeupApp {}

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
  }
}

if (!customElements.get("wakeup-card")) customElements.define("wakeup-card", WakeupCard);
if (!customElements.get("wakeup-panel")) customElements.define("wakeup-panel", WakeupPanel);

window.customCards = window.customCards ?? [];
if (!window.customCards.some((c) => c.type === "wakeup-card")) {
  window.customCards.push({
    type: "wakeup-card",
    name: "Wake-up",
    description: "Wake-up alarms: clock and prayer alarms, devices, sounds and wake lights per person.",
    preview: false,
    documentationURL: "https://github.com/The-HBA/ha-wakeup",
  });
}
