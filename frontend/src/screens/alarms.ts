/** Alarms tab (the next alarm and one card of alarms) and the bedside layout (DESIGN.md v0.3 2). */
import { html, nothing, type TemplateResult } from "lit";
import type { WakeupApp } from "../app";
import type { AlarmView, Person } from "../types";
import { clock, dayWord, repeatText, until } from "../format";
import { icon } from "../icons";
import { avatar, section, toggle } from "../ui";
import { heldText, isEvent, ringsLine, timerTrigger, triggerById, whenLine } from "../words";
import { lengthText, leftText, nextCountdown, shownEnds } from "../countdown";
import { skipAhead, skipEffect, skippedRings, skipTarget } from "../skip";

/** "Night · in 1 h 53 min · Echo Show". */
function nextText(app: WakeupApp, person: Person): string {
  const next = person.next;
  if (!next) return "No alarm set";
  const parts = [next.name, `${next.estimated ? "about " : ""}${until(next.time, app.now)}`];
  if (next.devices.length) parts.push(next.devices.join(", "));
  return parts.join(" · ");
}

/** "04:31 tomorrow" for a skipped ring. */
function skippedAt(app: WakeupApp, at: string): string {
  return `${clock(at, app.zone)} ${dayWord(at, app.now, app.zone)}`;
}

/** Skip the next alarm's ring (v0.6, DESIGN.md "v0.6 cards" 1); the snackbar offers Undo. */
async function skipNext(app: WakeupApp, person: Person, alarm: AlarmView): Promise<void> {
  const name = alarm.config.name || "Alarm";
  const ids = { person: person.id, alarm: alarm.config.id };
  const answer = await app.call("wakeup/alarm/skip", ids);
  if (!answer) return;
  if (answer.off === true) {
    // A once alarm or a countdown switched off: on again is its undo (a countdown would start anew).
    if (alarm.config.when.kind === "countdown") app.toast(`${name} cancelled`);
    else app.undo(`${name} switched off`, () => void app.call("wakeup/alarm/update", { ...ids, changes: { enabled: true } }));
    return;
  }
  const at = typeof answer.skipped === "string" ? ` at ${skippedAt(app, answer.skipped)}` : "";
  // An event alarm's wait (a timer finished) is dropped for good: no Undo (review 62a, 2).
  if (answer.undo === false) {
    app.toast(`${name}${at} skipped`);
    return;
  }
  app.undo(`${name}${at} skipped`, () => void app.call("wakeup/alarm/skip", { ...ids, skip: false }));
}

/** The "Skip next" chip under the next alarm; not for a running countdown (its chips) or someone else's alarms. */
function skipChip(app: WakeupApp, person: Person): TemplateResult | typeof nothing {
  const alarm = app.mayChange(person) ? skipTarget(person.next, person.alarms, app.now) : null;
  if (!alarm) return nothing;
  const off = skipEffect(alarm) === "off";
  const name = alarm.config.name || "Alarm";
  return html`<div class="chips cdchips">
    <button class="rep" data-action="skip-next" aria-label="Skip ${name}${off ? " (it switches off)" : ""}" @click=${() => void skipNext(app, person, alarm)}>
      ${icon("skip")} Skip next
    </button>
  </div>`;
}

/** "Skipped: Fajr 04:31 tomorrow · Undo" for each skipped ring still ahead. */
function skippedLines(app: WakeupApp, person: Person): TemplateResult | typeof nothing {
  const rings = skippedRings(person.alarms, app.now);
  if (!rings.length) return nothing;
  return html`${rings.map(({ alarm, at }) => {
    const name = alarm.config.name || "Alarm";
    const undo = (): void => {
      app.snack = null; // the snackbar's own Undo would only be refused now
      void app.call("wakeup/alarm/skip", { person: person.id, alarm: alarm.config.id, skip: false });
    };
    return html`<div class="hero-k" data-skipped=${alarm.config.id}>
      <span>Skipped: ${name} ${skippedAt(app, at)}</span>
      ${app.mayChange(person) ? html`<button class="lnk" data-action="unskip" aria-label="Undo skipping ${name}" @click=${undo}>Undo</button>` : nothing}
    </div>`;
  })}`;
}

/** "18:42 left" (counting down), "+ 5 min" and "Cancel" while the next alarm is a running countdown. */
function countdownChips(app: WakeupApp, person: Person): TemplateResult | typeof nothing {
  const running = nextCountdown(person.next, person.alarms, app.now);
  if (!running) return nothing;
  const { alarm, ends } = running;
  const name = alarm.config.name || "Countdown";
  const extend = async (): Promise<void> => {
    const answer = await app.call("wakeup/countdown/extend", { person: person.id, alarm: alarm.config.id, minutes: 5 });
    if (answer && typeof answer.ends === "string") app.toast(`${name} rings at ${clock(answer.ends, app.zone)}`);
  };
  const cancel = async (): Promise<void> => {
    const key = `alarm:${alarm.config.id}`;
    app.pending = { ...app.pending, [key]: false };
    const ok = await app.call("wakeup/alarm/update", { person: person.id, alarm: alarm.config.id, changes: { enabled: false } });
    if (ok) app.toast(`${name} cancelled`);
  };
  return html`<div class="chips cdchips" role="group" aria-label="${name} countdown">
    <span class="rep on cdleft num" role="timer" aria-label="${name}: ${leftText(ends, app.now)}">${icon("timer")} ${leftText(ends, app.now)}</span>
    <button class="rep" data-action="extend" @click=${extend}>+ 5 min</button>
    <button class="rep" data-action="cancel-countdown" @click=${cancel}>Cancel</button>
  </div>`;
}

/** The next alarm: its time, name, how long until it, the countdown chips or Skip next, and skipped rings.
 * `label` names the person in the dashboard card ("Next alarm · Alex"). */
export function nextCard(app: WakeupApp, person: Person, label = "Next alarm"): TemplateResult {
  const next = person.next;
  return html`<div class="hero">
    <div class="hero-l">${label}</div>
    <div class="hero-t num">${next ? clock(next.time, app.zone) : "--:--"}</div>
    <div class="hero-s">${nextText(app, person)}</div>
    ${countdownChips(app, person)} ${skipChip(app, person)} ${skippedLines(app, person)}
  </div>`;
}

/** The icon of a row's when line: a clock, a timer (countdowns and timer alarms) or a bolt. */
function whenIcon(app: WakeupApp, alarm: AlarmView): TemplateResult {
  const kind = alarm.config.when.kind;
  if (kind === "clock") return icon("clock");
  return icon(kind === "countdown" || timerTrigger(app, alarm) ? "timer" : "bolt");
}

/** The time shown in a row: the clock time, the next ring of a trigger alarm, "On event", or "--:--" (held). */
function rowTime(app: WakeupApp, alarm: AlarmView): string {
  if (alarm.held) return "--:--";
  const when = alarm.config.when;
  if (when.kind === "clock") return alarm.time;
  if (when.kind === "countdown") {
    // Running: the time it rings; off: its length (DESIGN.md "v0.6 screens" 1).
    const ends = shownEnds(alarm);
    return ends ? clock(ends, app.zone) : lengthText(alarm.minutes ?? when.minutes);
  }
  if (timerTrigger(app, alarm)) return "On timer";
  if (isEvent(app, alarm)) return "On event";
  if (alarm.next) return clock(alarm.next, app.zone);
  // Off: the time it would ring at, from the trigger's next time.
  const trigger = triggerById(app, alarm.effective.trigger ?? alarm.trigger);
  return trigger?.next ? clock(Date.parse(trigger.next) + alarm.offset * 60_000, app.zone) : "--:--";
}

/** The repeat, or an event alarm's window ("05:00 to 10:00"). */
function rowRepeat(app: WakeupApp, alarm: AlarmView): string {
  if (alarm.config.when.kind === "countdown") return "Once";
  const repeat = repeatText(alarm, app.now, app.zone);
  if (!isEvent(app, alarm)) return repeat;
  const w = alarm.config.window;
  if (w) return `${w.after} to ${w.before}`;
  // Every finish of a timer rings (#62); days still apply when set.
  return timerTrigger(app, alarm) && alarm.repeat === "every_day" ? "Every time" : repeat;
}

export function alarmRow(app: WakeupApp, person: Person, alarm: AlarmView, compact = false): TemplateResult {
  const key = `alarm:${alarm.config.id}`;
  const on = app.val(key, alarm.enabled);
  const name = alarm.config.name || "Alarm";
  const time = rowTime(app, alarm);
  const event = time === "On event" || time === "On timer";
  const when = alarm.config.when;
  const missing = when.kind === "trigger" && !triggerById(app, when.trigger);
  const error = alarm.error ?? heldText(app, person, alarm) ?? (missing ? "Its trigger was deleted: choose another one." : null);
  // A held alarm shows the off colours, but its switch stays as the user left it (RULES.md 16).
  return html`<div class="row al ${on && !alarm.held ? "" : "off"}">
    <button
      class="rl rowbtn"
      data-alarm=${alarm.config.id}
      aria-label="Edit ${name} ${time}"
      @click=${() => app.openEditor(alarm.config.id)}
    >
      <span class="t num ${event ? "ev" : ""}">${time}${alarm.estimated && !event ? html`<small> about</small>` : nothing}</span>
      <span class="s"><b class="nm">${name}</b> · ${rowRepeat(app, alarm)}</span>
      ${compact
        ? nothing
        : html`<span class="s2">${whenIcon(app, alarm)} ${whenLine(app, alarm)}</span>
            <span class="s2">${icon("bell")} ${ringsLine(person, alarm)}</span>`}
      ${skipAhead(alarm.skipped, app.now) && !error
        ? html`<span class="s2" data-skipped>${icon("skip")} Next ring skipped (${skippedAt(app, alarm.skipped as string)})</span>`
        : nothing}
      ${error ? html`<span class="s2 warn">${icon("info")} ${error}</span>` : nothing}
    </button>
    ${toggle(on, `${name} on`, (value) => {
      app.pending = { ...app.pending, [key]: value };
      void app.call("wakeup/alarm/update", { person: person.id, alarm: alarm.config.id, changes: { enabled: value } });
    })}
  </div>`;
}

export function renderAlarms(app: WakeupApp, person: Person): TemplateResult {
  const trash = person.trash.length;
  const masterOn = app.val("alarms_on", person.defaults.alarms_on);
  return html`
    ${nextCard(app, person)}
    ${section(
      "Alarms",
      html`<span class="links">
        ${trash
          ? html`<button class="lnk" data-action="restore" @click=${() => (app.sheet = "restore")}>Restore</button
              ><span class="dot-sep" aria-hidden="true">·</span>`
          : nothing}
        <button class="lnk" data-action="add-alarm" @click=${() => app.openEditor(null)}>+ Add alarm</button>
      </span>`,
    )}
    ${masterOn
      ? nothing
      : html`<div class="hint warnbox">All of ${person.name}'s alarms are switched off (Settings).</div>`}
    ${person.alarms.length
      ? html`<div class="card list2">${person.alarms.map((a) => alarmRow(app, person, a))}</div>`
      : html`<div class="card pad s">No alarms yet. An alarm rings at a clock time or at a trigger, such as a prayer time.</div>`}
  `;
}

/** Bedside (600 px or wider, under 560 px high): the clock card left, the chosen tab right. */
export function renderBedside(app: WakeupApp, person: Person): TemplateResult {
  const next = person.next;
  return html`<div class="bed">
    <section class="bl" aria-label="Clock">
      <div class="prow">
        ${app.people.map(
          (p) =>
            html`<button
              class="pc ${p.id === person.id ? "sel" : ""}"
              aria-pressed=${p.id === person.id ? "true" : "false"}
              @click=${() => app.pick(p.id)}
            >
              ${avatar(p.name, p.picture)}<b>${p.name}</b>
            </button>`,
        )}
      </div>
      <div class="b-clock num">${clock(app.now, app.zone)}</div>
      <div class="b-next">
        ${next
          ? `Next: ${next.name} ${clock(next.time, app.zone)} · ${until(next.time, app.now)}`
          : "No alarm set"}
      </div>
      <div class="b-acts">
        <button class="btn" @click=${() => app.openEditor(null)}>${icon("plus")} Alarm</button>
        <button class="btn ghost" @click=${() => void app.testRing()}>${icon("bell")} Test ring</button>
      </div>
    </section>
    <section class="br" aria-label="Wake-up">
      ${app.renderTabs()}
      <div class="br-body" role="tabpanel">
        ${app.tab === "alarms"
          ? html`<div class="card">
              ${person.alarms.map((a) => alarmRow(app, person, a, true))}
              ${person.alarms.length ? nothing : html`<div class="row s">No alarms yet.</div>`}
            </div>`
          : app.renderTab(person)}
      </div>
    </section>
  </div>`;
}
