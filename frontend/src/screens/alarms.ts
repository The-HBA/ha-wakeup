/** Alarms tab (next alarm, clock alarms, prayer alarms) and the bedside home. */
import { html, nothing, type TemplateResult } from "lit";
import type { WakeupApp } from "../app";
import type { Alarm, Person, PrayerRow } from "../types";
import { clock, prayerAlarmTime, PRAYER_NAMES, repeatText, soundLabel, until } from "../format";
import { icon } from "../icons";
import { avatar, section, stepper, toggle } from "../ui";

const OFFSET_MAX = 120;
const OFFSET_STEP = 5;

/** "Fajr · in 6 h 18 min · phone, speaker". */
function nextText(app: WakeupApp, person: Person, withDevices: boolean): string {
  const next = person.next;
  if (!next) return "No alarm set";
  const parts = [next.name, `${next.estimated ? "about " : ""}${until(next.time, app.now)}`];
  if (withDevices && next.devices.length) parts.push(next.devices.join(", "));
  return parts.join(" · ");
}

function nextCard(app: WakeupApp, person: Person): TemplateResult {
  const next = person.next;
  return html`<div class="hero">
    <div class="hero-l">Next alarm</div>
    <div class="hero-t num">${next ? clock(next.time, app.zone) : "--:--"}</div>
    <div class="hero-s">${nextText(app, person, true)}</div>
  </div>`;
}

export function alarmRow(app: WakeupApp, person: Person, alarm: Alarm, compact = false): TemplateResult {
  const key = `alarm:${alarm.id}`;
  const on = app.val(key, alarm.enabled);
  return html`<div class="row al ${on ? "" : "off"}">
    <button
      class="rl rowbtn"
      data-alarm=${alarm.id}
      aria-label="Edit ${alarm.name || "alarm"} ${alarm.time}"
      @click=${() => app.openEditor(alarm.id)}
    >
      <span class="t num ${compact ? "sm" : ""}">${alarm.time}</span>
      <span class="s">${alarm.name || "Alarm"} · ${repeatText(alarm, app.now, app.zone)}</span>
      ${compact ? nothing : html`<span class="s2">${icon("music")} ${soundLabel(alarm.sound)}</span>`}
    </button>
    ${toggle(on, `${alarm.name || "Alarm"} ${alarm.time} on`, (value) => {
      app.pending = { ...app.pending, [key]: value };
      void app.call("wakeup/alarm/update", { person: person.id, alarm: alarm.id, changes: { enabled: value } });
    })}
  </div>`;
}

/** Prayer times exist: an Islamic Prayer Times entry is set up. */
export function hasPrayerTimes(app: WakeupApp): boolean {
  const hub = app.snapshot?.hub;
  return !!hub && (!!hub.prayer_entry || hub.cities.length > 0);
}

function prayerDetail(app: WakeupApp, row: PrayerRow): string {
  if (!row.prayer_time) return `${row.offset} min before; prayer time not known yet`;
  const before = `${row.offset} min before ${clock(row.prayer_time, app.zone)}`;
  const about = row.estimated ? "about " : "";
  return row.prayer === "jummah" ? `Fridays, ${about}${before}` : `${about}${before}`;
}

export function prayerRow(app: WakeupApp, person: Person, row: PrayerRow, compact = false): TemplateResult {
  const key = `prayer_${row.prayer}` as const;
  const on = app.val(key, person.settings[key]);
  const name = PRAYER_NAMES[row.prayer];
  const open = !compact && app.ui.prayer === row.prayer;
  const offsetKey = `offset_${row.prayer}`;
  const offset = app.val(offsetKey, row.offset);
  return html`<div class="row al ${on ? "" : "off"}">
      <button
        class="rl rowbtn"
        aria-expanded=${open ? "true" : "false"}
        aria-label="${name}: minutes before"
        ?disabled=${compact}
        @click=${() => app.setUi("prayer", open ? null : row.prayer)}
      >
        <span class="t num sm">${prayerAlarmTime({ ...row, offset }, app.zone)}</span>
        <span class="s">${name} · ${prayerDetail(app, { ...row, offset })}</span>
      </button>
      ${toggle(on, `${name} alarm on`, (value) => void app.setSettings({ [key]: value }, key, value))}
    </div>
    ${open
      ? html`<div class="exp inline">
          <span class="s">Ring before ${name}</span>
          ${stepper(offset, `${name}: minutes before`, 0, OFFSET_MAX, OFFSET_STEP, (v) =>
            void app.setPrayerOffset(row.prayer, v),
          "min")}
        </div>`
      : nothing}`;
}

export function renderAlarms(app: WakeupApp, person: Person): TemplateResult {
  const settings = person.settings;
  const trash = person.trash.length;
  const prayer = person.prayer;
  return html`
    ${nextCard(app, person)}
    ${section(
      "Clock alarms",
      html`<span class="links">
        ${trash
          ? html`<button class="lnk" data-action="restore" @click=${() => (app.sheet = "restore")}>Restore</button
              ><span class="dot-sep" aria-hidden="true">·</span>`
          : nothing}
        <button class="lnk" data-action="add-alarm" @click=${() => app.openEditor(null)}>+ Add alarm</button>
      </span>`,
    )}
    ${settings.clock_alarms_on
      ? nothing
      : html`<div class="hint warnbox">Clock alarms are switched off for ${person.name} (Person tab).</div>`}
    ${person.alarms.length
      ? html`<div class="card">${person.alarms.map((a) => alarmRow(app, person, a))}</div>`
      : html`<div class="card pad s">No clock alarms yet.</div>`}
    ${!hasPrayerTimes(app)
      ? html`${section("Prayer alarms")}
          <div class="card pad s">
            ${app.admin
              ? "Add the Islamic Prayer Times integration to use prayer alarms."
              : "Prayer alarms need the Islamic Prayer Times integration; an admin can add it."}
          </div>`
      : prayer.rows.length
      ? html`${section("Prayer alarms", html`<span class="lnk plain">${prayer.city_name ?? "Home city"}</span>`)}
          ${settings.prayer_alarms_on
            ? nothing
            : html`<div class="hint warnbox">Prayer alarms are switched off for ${person.name} (Person tab).</div>`}
          ${prayer.home_city
            ? nothing
            : html`<div class="hint warnbox">
                Prayer alarms ring only in the home city; ${person.name} is elsewhere now.
              </div>`}
          <div class="card">${prayer.rows.map((r) => prayerRow(app, person, r))}</div>
          <div class="hint">Tap a prayer alarm to change how many minutes before it rings.</div>`
      : nothing}
  `;
}

/** Bedside (600 px or wider, under 560 px high): clock and actions left, the alarms right. */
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
        <span class="grow"></span>
        <button class="ib" aria-label="Settings" data-action="settings" @click=${() => app.openTab("person")}>
          ${icon("cog")}
        </button>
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
    <section class="br" aria-label="Alarms">
      <div class="card">
        ${person.alarms.map((a) => alarmRow(app, person, a, true))}
        ${hasPrayerTimes(app) ? person.prayer.rows.map((r) => prayerRow(app, person, r, true)) : nothing}
        ${person.alarms.length || (hasPrayerTimes(app) && person.prayer.rows.length)
          ? nothing
          : html`<div class="row s">No alarms yet.</div>`}
      </div>
    </section>
  </div>`;
}
