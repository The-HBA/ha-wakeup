/** The ringing screen: the accent colour full screen, a large Snooze above a smaller Stop. */
import { html, nothing, type TemplateResult } from "lit";
import type { WakeupApp } from "../app";
import type { PersonV3 } from "../types";
import { clock, minutesSince } from "../format";
import { icon } from "../icons";

function plural(n: number, word: string): string {
  return `${n} ${word}${n === 1 ? "" : "s"}`;
}

export function renderRinging(app: WakeupApp, person: PersonV3): TemplateResult {
  const ring = person.ring;
  if (!ring) return html``;
  const snoozed = person.state === "snoozed";
  const left = ring.snoozes_left;
  const status = snoozed
    ? `Snoozed until ${ring.snoozed_until ? clock(ring.snoozed_until, app.zone) : "later"} · ${plural(left, "snooze")} left`
    : `Ringing for ${minutesSince(ring.started, app.now)} min${ring.snooze_on === false ? "" : ` · ${plural(left, "snooze")} left`}`;
  const snoozeOn = ring.snooze_on !== false;
  const canSnooze = snoozeOn && !snoozed && left > 0;
  const stop = (): void => void app.call("wakeup/ring/stop", { person: person.id });
  const snooze = async (): Promise<void> => {
    const answer = await app.call("wakeup/ring/snooze", { person: person.id });
    if (answer && answer.done === false) app.toast("No snoozes left");
  };
  return html`<div
    class="ring ${app.layout === "bedside" ? "wide" : ""} ${app.isPanel ? "in-panel" : ""}"
    role="alertdialog"
    aria-label="${ring.name} for ${person.name}"
  >
    <div class="r-top">${icon("alarm")} <span>${person.name} · ${ring.name}</span></div>
    <div class="r-time num">${clock(app.now, app.zone)}</div>
    <div class="r-sub">${status}</div>
    <div class="r-btns">
      ${(snoozeOn && left > 0) || snoozed
        ? html`<button class="r-snz" data-action="snooze" ?disabled=${!canSnooze} @click=${snooze}>
            ${snoozed ? "Snoozed" : "Snooze"}
            <small>${snoozed ? "Stop ends the alarm" : `${ring.snooze_minutes} min`}</small>
          </button>`
        : nothing}
      <button class="r-stop ${(snoozeOn && left > 0) || snoozed ? "" : "big"}" data-action="stop" @click=${stop}>Stop</button>
    </div>
    <div class="r-foot">${ring.devices.length ? `Ringing on: ${ring.devices.join(", ")}` : nothing}</div>
  </div>`;
}
