/** Alarms tab (the next alarm and one card of alarms) and the bedside layout (DESIGN.md v0.3 2). */
import { html, nothing, type TemplateResult } from "lit";
import type { WakeupApp } from "../app";
import type { AlarmView, Person } from "../types";
import { clock, repeatText, until } from "../format";
import { icon } from "../icons";
import { avatar, section, toggle } from "../ui";
import { heldText, isEvent, ringsLine, triggerById, whenLine } from "../words";

/** "Night · in 1 h 53 min · Echo Show". */
function nextText(app: WakeupApp, person: Person): string {
  const next = person.next;
  if (!next) return "No alarm set";
  const parts = [next.name, `${next.estimated ? "about " : ""}${until(next.time, app.now)}`];
  if (next.devices.length) parts.push(next.devices.join(", "));
  return parts.join(" · ");
}

function nextCard(app: WakeupApp, person: Person): TemplateResult {
  const next = person.next;
  return html`<div class="hero">
    <div class="hero-l">Next alarm</div>
    <div class="hero-t num">${next ? clock(next.time, app.zone) : "--:--"}</div>
    <div class="hero-s">${nextText(app, person)}</div>
  </div>`;
}

/** The time shown in a row: the clock time, the next ring of a trigger alarm, "On event", or "--:--" (held). */
function rowTime(app: WakeupApp, alarm: AlarmView): string {
  if (alarm.held) return "--:--";
  if (alarm.config.when.kind === "clock") return alarm.time;
  if (isEvent(app, alarm)) return "On event";
  if (alarm.next) return clock(alarm.next, app.zone);
  // Off: the time it would ring at, from the trigger's next time.
  const trigger = triggerById(app, alarm.effective.trigger ?? alarm.trigger);
  return trigger?.next ? clock(Date.parse(trigger.next) + alarm.offset * 60_000, app.zone) : "--:--";
}

/** The repeat, or an event alarm's window ("05:00 to 10:00"). */
function rowRepeat(app: WakeupApp, alarm: AlarmView): string {
  const repeat = repeatText(alarm, app.now, app.zone);
  if (!isEvent(app, alarm)) return repeat;
  const w = alarm.config.window;
  return w ? `${w.after} to ${w.before}` : repeat;
}

export function alarmRow(app: WakeupApp, person: Person, alarm: AlarmView, compact = false): TemplateResult {
  const key = `alarm:${alarm.config.id}`;
  const on = app.val(key, alarm.enabled);
  const name = alarm.config.name || "Alarm";
  const time = rowTime(app, alarm);
  const event = time === "On event";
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
        : html`<span class="s2">${icon(when.kind === "clock" ? "clock" : "bolt")} ${whenLine(app, alarm)}</span>
            <span class="s2">${icon("bell")} ${ringsLine(person, alarm)}</span>`}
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
