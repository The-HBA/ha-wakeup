# Wake-up

A Home Assistant integration for per-person wake-up alarms. It decides when each person should be woken, rings their phones, speakers and sirens itself, runs the things that should happen around the alarm, and handles snooze and stop.

- **Alarms** per person, each fully its own: a clock time, a **countdown** ("Nap", ringing 20 minutes after you switch it on), or a **trigger** plus an offset ("15 minutes before Fajr", "10 minutes after sunrise", "5 minutes after the bedroom door opens", "when the kitchen timer finishes"); repeat days; **Skip next** for one ring; and per alarm the ring devices, sounds, ring length, snooze, asleep conditions and actions.
- **Triggers**: named time sources you build from any entity: a timestamp entity (a prayer-time sensor, `sun.sun`'s next sunrise, an `input_datetime`, a phone's next-alarm sensor), or something that happens (a state change, a number passing a value, a timer or a voice timer finishing). No prayer code is built in: prayer alarms are triggers on the core Islamic Prayer Times sensors.
- **Actions**: what to do around an alarm: lights on with a brightness, a colour temperature or a colour (optionally fading in like a sunrise), covers opened slowly, a climate set, a switch on or off, a button pressed, a script or a scene, or **any Home Assistant action**. Each alarm chooses its actions and sets, per action, when it runs (minutes before or after the alarm) and only when. An action can belong to places, so one alarm turns on other lights in City A than in City B.
- **Asleep**: per person, the sensors that say they are asleep (a focus or sleep mode, bed occupancy, an `input_boolean`), everywhere or per place. An alarm rings only while the person is asleep (or always, if you turn that off) and while its extra conditions hold (at home, the AC on, a time window, ...), kept as named **saved conditions** with the person's default conditions. A state condition offers the entity's real states.
- **Places**: you make the places ("City A", "City B") and give triggers and actions a place; changing the person's place (by hand or from an automation) moves each alarm to the trigger of the same name in the new place, so travelling is one change. An alarm with no such trigger there is **held**: off while the person is there, on again when they return.
- **Who sees what**: in the view, admins see and change everyone's alarms; other users see and change only their own (shared screens such as a bedside tablet can be allowed to see everyone).
- **A setup flow** on first use walks through the person, a first alarm, where it rings, actions and settings; it can be skipped and run again.
- A **way of alarming** per ring device: iPhone critical alert, Android alarm (optionally opening the Wake-up view), a sound on a media player, a spoken message (TTS), a siren, an Alexa announcement or Alexa sound, or your own script. Phone notifications are set in the view (critical or not, title, message, buttons, the final note); each device has Wake-up's own name, and each alarm its own volume per device.
- Snooze and stop from the phone's notification buttons, the Wake-up view, buttons, services or events.
- Sounds in one folder of your local media, uploaded, renamed and deleted from the view, with an iPhone copy made for you.
- The **Wake-up view**: one screen with the tabs Alarms, Devices (with Sounds), Triggers, Actions and Settings, as a sidebar page and as a dashboard card, on phones, tablets, folds and desktops; and three small **dashboard cards** (Next alarm, Alarms, Ringing) with a visual editor.
- A **stand-alone blueprint** for homes that only want a phone alarm without installing the integration.

Everything is set up from the Home Assistant UI: no YAML configuration. The everyday settings are also entities (each alarm's on/off, time, trigger, offset, repeat and sound, and the person's defaults), so native dashboard cards and automations can show and change them.

## How it works

One Wake-up entry holds the home's settings and its triggers. Each person is added as a sub-entry, which creates one device with an entity for every everyday setting and one set of entities per alarm. The person's ring devices, actions, condition sets and alarms are kept in the sub-entry and edited in the view.

For each alarm Wake-up computes the next fire time T: the clock time, or the trigger's time (in the person's place) plus the alarm's offset. The alarm's actions with a negative offset run before T, by default only while the alarm's conditions say asleep. At T, if the person is asleep, Wake-up runs the actions due at T, marks the person as ringing with a fresh `ring_id`, fires the event `wakeup_alarm` and rings each of the alarm's devices in that device's way of alarming. It repeats the ring until the person wakes up, stops it, or the ring length ends, pauses during a snooze, and sends phones a last note when the ring ends. The alarm's actions with a positive offset run after T (by default whether or not the alarm rang, for example a coffee maker). Stop and snooze are kept as entity states (the Ringing sensor and the Alarm state sensor), so dashboards and scripts can follow them.

## Requirements

- Home Assistant 2026.8 or newer.
- For timer lists (voice timers of a satellite) as triggers: Home Assistant 2026.12 or newer.
- For prayer alarms: the core [Islamic Prayer Times](https://www.home-assistant.io/integrations/islamic_prayer_times/) integration, with one entry per city you want to use.
- For phone alarms: the Home Assistant Companion app on each phone (see [Phones](#phones)).
- For uploaded sounds: a local media folder (Home Assistant OS and Container have one; see `media_dirs` in the core documentation otherwise).
- Optional: the Alexa Media Player custom integration for the Alexa way; a TTS integration for the TTS way; the FFmpeg integration (or `ffmpeg` on the path) for the iPhone copy of a sound.

## Installation

Wake-up is installed from the Home Assistant Marketplace (HACS) as a custom repository.

1. Open the Marketplace (HACS), open the menu in the top right corner and choose **Custom repositories**.
2. Add `https://github.com/The-HBA/ha-wakeup` with the type **Integration**.
3. Find **Wake-up** in the list, download it and restart Home Assistant.
4. Reload the browser page (or the Companion app) once, so the Wake-up view and card load.

Manual installation: copy `custom_components/wakeup` into the `custom_components` folder of your configuration directory and restart Home Assistant.

## Upgrading from 0.6

Nothing to do: every alarm keeps its settings and the new **Notify again** starts at "When the sound ends", as 0.6 did. A phone whose sound is only on the phone still gets a notification every 30 seconds until you set that sound's length in **Devices > Sounds** (or upload the same file). One new entity: the select **Notify again** per person.

## Upgrading from 0.5

Nothing to do: version 0.6 keeps the stored settings as they are (no migration), every alarm rings as before, and no entity is removed or renamed. New things appear only when you use them (a countdown, a timer trigger, a card). The stored format stays config entry version 5.1; countdowns and timer triggers are kinds 0.5 does not know, so delete them before going back to 0.5 (or restore a backup).

## Upgrading from 0.4

**Make a backup first** (Settings > System > Backups). Version 0.5 moves the stored settings to config entry version 5 when it starts; version 0.4 cannot read them, so going back to 0.4 means restoring that backup.

Every alarm and every action keeps its times, its entity IDs and when it rings. What changes:

- **Asleep becomes its own setting.** The person's default condition set is split: its entity states (a focus, bed occupancy, an `input_boolean`, a number) become **Asleep** (Everywhere), with the set's "all" or "any"; under "all of these" the other items (at a place, a time window, ...) stay as the same saved condition, now a **default condition** of the person. Asleep and the default conditions together ring exactly where the 0.4 set rang. A set of "any of these" that mixes entity states with other items, or a set without entity states, stays whole as a default condition, and Asleep is left empty, so the person counts as asleep and only the default condition decides (the log says so; the Asleep binary sensor is then always on).
- **The Asleep binary sensor follows Asleep only** (the person's sensors, of their place), no longer the whole default set: a set with a time window or "at home" no longer changes it. This is the one change to conditions; it is logged for every person whose set was split. Two other changes can touch templates and automations: see the "Breaking" lines of the [0.5.0 changelog](#changelog).
- **Alarms.** Alarms on the default set (or on a set that no longer exists) ring "only while asleep" with the default conditions. Alarms on another saved set, or with their own conditions, have **Ring only while asleep** turned off and keep that set as their extra conditions, so they ring as before.
- **Actions** belong to every place (nothing changes until you choose places). An action entry that used the default set gets its own copy of it.
- No entity is removed or renamed, nothing is held, and there is no repair issue: the upgrade changes no ring time.

After it, open **Settings > Asleep** and **Default conditions** in the view and check that they say what you expect; keep the home's old alarms on until you trust the new ones.

## Upgrading from 0.3

**Make a backup first** (Settings > System > Backups). Version 0.4 moves the stored settings to a new format (config entry version 4) when it starts. Version 0.3 cannot read them: going back to 0.3 means restoring that backup.

The upgrade keeps every alarm and every action at the same times, under the same conditions and with the same entity IDs, except the alarms listed below as held or following another trigger (a repair lists them). What it does:

- **Places become things of their own.** One place is made for each place name your triggers had (for example "City A" and "City B"); triggers keep their IDs and point at their place. The person's place stays the same place (a place name no trigger had becomes no place, which is what 0.3 rang for anyway). Places are now added, renamed and deleted in the Triggers tab, and a rename changes nothing else.
- **Trigger labels are unique per place, ignoring case.** If one place had "Fajr" and "FAJR", the later one becomes "FAJR (2)".
- **Held alarms.** In 0.3 an alarm whose person was in a place without a trigger of the same name rang on its chosen trigger in the other place. In 0.4 such an alarm is **held**: off while the person is there (the Alarms tab says why in red, its `{alarm} next` sensor is `unknown` with the attribute `held`), and on again by itself when the person returns or you add the missing trigger. Its switch keeps your choice. Counterparts now also match labels ignoring case and surrounding spaces, so an alarm can follow "fajr " where 0.3 kept its own trigger.
- **The upgrade tells you.** Every alarm that is held or now follows another trigger, and every person left with no place, is listed in a repair (Settings > System > Repairs, "Wake-up 0.4: some alarms changed with the upgrade"; only when something changed) and in the log. Dismiss it when you have checked them.
- **Actions: the timing moves to the alarm.** In 0.3 an action had its own offset, "When" and conditions, and an alarm could override the offset. In 0.4 each alarm's entry for an action holds them: every entry gets the alarm's override, else the action's offset, plus the action's "When" and a copy of its conditions. The actions in the Actions tab keep only what they do. Change an action's time in the alarm editor.
- **Conditions become a library.** The person's default asleep conditions become the condition set "Asleep", the default set. Alarms that used the default keep using it; alarms with their own conditions keep them as "Custom for this alarm".
- **Deleted alarms** (the trash) are upgraded the same way, so Restore deleted alarm still works.
- No entity is removed or renamed. The select "Place" shows the place names as before.

The upgrade can stop and run again at any point without harm (each step gives the same result the second time; until it finishes, each person's 0.3 values are kept beside the new ones). After it, open the view, check the repair and each alarm's next time in the Alarms tab, and keep the home's old alarms on until you trust the new ones.

## Upgrading from 0.2

**Make a backup first** (Settings > System > Backups). Version 0.3 moves the stored settings to a new format (config entry version 3) when it starts. Version 0.2 cannot read them: going back to 0.2 means restoring that backup.

The upgrade keeps every alarm ringing at the same times, the same entity IDs where the thing still exists, and a ring that was going on. What it does:

- **Prayer alarms become triggers and alarms.** For every Islamic Prayer Times entry a person used, it makes the triggers "Fajr" and "Dhuhr" on that entry's sensors, with the entry's title as their place. Each person gets the alarms "Fajr" (every day), "Dhuhr" (every day but Friday) and "Jummah" (Friday, on the Dhuhr trigger), with offsets equal to their old "Minutes before" values (as negative offsets) and switched on as the old prayer switches were. The old switches' entity IDs move to these alarms' switches, so `switch.alex_wake_up_fajr_alarm` keeps working. A person's place is the city their 0.2 alarms rang for.
- **Clock alarms** keep their names, IDs, times, repeat days and sounds.
- **The two master switches** "Clock alarms" and "Prayer alarms" become one switch "Alarms". An alarm that was off only through its master switch is switched off, so nothing starts ringing that did not ring before.
- **Asleep sensors** become the person's default asleep conditions: each sensor that was in use becomes "is on", combined with "all of these" or "any of these" as the old setting said. Alarms use the default set. A person with no sensor in use now counts as asleep, so their alarms ring (in 0.2 they rang only with "Ring when asleep is unknown" on).
- **Wake groups become actions.** A lights group becomes a light action (with its fade, brightness and colour temperature), plus an "<group> off" action for the entities it turned off; a script group becomes a script action called with the same variables. Each runs the old lights lead before the alarm, only while asleep, with the conditions of 0.2 as the action's own conditions: the person at home, and every "only when" entity active. Every migrated alarm chooses all of them, as 0.2 ran every group for every alarm.
- **Ring length, snooze and devices** stay the person's defaults; alarms use them until you change one alarm.
- **Removed entities:** the numbers "Minutes before Fajr", "Minutes before Dhuhr", "Minutes before Jummah" (for example `number.alex_wake_up_minutes_before_fajr`) and "Lights lead", the sensors "Next Fajr alarm" and "Next Dhuhr alarm", the "Use {sensor}" switches and the "Clock alarms" and "Prayer alarms" switches. Each "Wake group {group}" switch is replaced by the switch **Action {action}** of the action made from it (a new entity ID). Update dashboards and automations that use them: the offsets are now each alarm's `{alarm} offset` number, and each alarm has its own `{alarm} next` sensor. The select "City" is now "Place", with the same entity ID (for example `select.alex_wake_up_city`).
- The hub setting "Home's prayer-times city" is gone; places replace it.

The upgrade can stop and run again at any point without harm (each step gives the same result the second time). After it, open the view, check each alarm's next time in the Alarms tab, and keep the home's old alarms on until you trust the new ones.

Upgrading from 0.2 straight to 0.5 works in one go: the steps above, then those of [Upgrading from 0.3](#upgrading-from-03) and [Upgrading from 0.4](#upgrading-from-04) (a migrated wake group's offset, "When" and conditions land in each alarm's entry for it).

Upgrading from 0.1 works the same way, in one go: the 0.1 settings first take the 0.2 shape (every ring device and wake group keeps calling the 0.1 ringing and wake-actions scripts, `script.wake_up` and `script.wake_lights` by default), then the steps above. Make a backup first here too.

## Setup

**1. Add the hub.** Go to **Settings > Devices & services > Add integration > Wake-up**. One entry per home. Its fields can be changed later with **Configure** (or in the view's settings):

| Field | Meaning |
|---|---|
| Sounds already on the devices | Names of sounds already on the devices, for example `default`. Files in the Wake-up media folder are added by themselves. |
| Home zone | The zone that counts as home (default `zone.home`): the default zone of a new "At a place" condition. |
| Default TTS engine | The `tts` entity used by ring devices of the way TTS that choose none (optional). |
| Show Wake-up in the sidebar | The Wake-up page in the sidebar (on by default). |

**2. Open Wake-up in the sidebar.** The first time, the view opens the **setup flow**, six short pages:

1. **Who it is for:** the Home Assistant person (an admin chooses anyone; another user gets their own person, which an admin has to have created in Settings > People and linked to their user). Their Companion app phones become ring devices.
2. **The Alarms tab**, explained on the real tab.
3. **The first alarm:** a set time, or a changing time (an existing trigger, or a new one made from a time entity such as a prayer-time sensor). If that time differs by city, choose or make its place. Then the offset.
4. **Where it rings:** the devices found, and "Add a device".
5. **Actions** (optional): an action and when it runs for this alarm; **+ Add another** for more.
6. **Settings:** the person's place (or **+ New place**), what says they are asleep, and the defaults. Finish.

Each page saves what it made when you press Next, so **Skip setup** keeps every page finished so far, and Back never deletes. The flow opens by itself for a user who has no person yet (for an admin: while the home has no person); **Settings > Run the setup again** starts it again, for example for a second person.

You can also add people without the flow: in the view (as an admin) choose **Add a person**, or on the Wake-up entry choose **Add person** and pick the `person` entity and its ring devices. With no ring device chosen, Wake-up rings all of the person's Companion app phones.

**3. Build the rest in the view:** triggers and places (Triggers tab), actions (Actions tab), ring devices, their names, ways, notifications and the sounds (Devices tab), the person's place, Asleep, default conditions and defaults (Settings tab), then alarms (Alarms tab). The person sub-entry's **Reconfigure** keeps the ring devices and each device's way, sounds, volume and repeat.

## Triggers

A trigger is a named time source for alarms, shared by everyone in the home, in the **Triggers** tab: everyone can use them and add new ones; changing and deleting them is for admins. Its name is its label, or "label - place" when it has a place.

- **Time from an entity:** the entity's state, or one of its attributes, read as a date and time (timestamp sensors, `sun.sun` with `next_rising` or `next_setting`, an `input_datetime`, a phone's next-alarm sensor) or as a time of day (`input_datetime` without date, `time` entities; every day). The form shows the value it reads and the next time. Alarms on it ring at that time plus their offset (before or after, up to 12 hours).
- **When something happens:** an entity turns to a state (optionally for some minutes), or a number goes above or below a value. Alarms on it ring that many minutes after it happens (0 or more), optionally only within a time window ("only between 05:00 and 10:00"), at most once per day and window. Such alarms have no known next time.
- **When a timer finishes** ("A timer finishes" in the trigger form): one or more timer helpers (`timer.*`), or timer lists (`timer_list.*`, the voice timers of a satellite; Home Assistant 2026.12 or newer, and offered only when you have one). Alarms on it ring that many minutes after a timer finishes, **every time** one finishes (no once-per-day rule; the alarm's days still apply). A cancelled timer does not ring, and a finish while the alarm already waits or rings is ignored. The ring says which timer: the phone's message and the ringing screen say "Kitchen timer finished", or for a timer list "Pasta: Kitchen speaker finished" (the timer's name, then the list). The Triggers tab shows a timer's state ("running, finishes 14:32", "2 running").

Prayer times: with the core Islamic Prayer Times integration, add a trigger "Fajr" on the entry's Fajr sensor (and "Dhuhr" and others as you like), and an alarm "15 minutes before Fajr" on it. After today's time has passed, the next days are estimated from the same clock time until the sensor updates (attribute `estimated`). When the sensors move to the next day's times just after midnight, a ring still planned for tonight stays (for example Midnight at 23:52 plus 15 minutes rings at 00:07).

A trigger that is used by an alarm cannot be deleted (the view names the alarms).

## Places

Places are made by you, in the **Places** card of the Triggers tab, or with **+ New place** in an action's form and on the setup's last page (up to 20; anyone can add one, admins rename and delete them). A trigger may belong to a place, for example "Fajr" in "City A" and "Fajr" in "City B" (each on that city's Islamic Prayer Times sensor); a trigger with no place is the same everywhere. Each person has a place (the select **Place**, also in the Settings tab).

An alarm on "Fajr - City A" rings, while the person's place is City B, at its **counterpart** "Fajr - City B" (the same label, ignoring case, and the same kind) with the same offset; the alarm editor says "Follows your place: Fajr - City B". If City B has no such trigger, the alarm is **held**: it is off while the person is in City B (the Alarms tab shows "Off in City B: no Fajr trigger there" in red, and nothing of it runs), and it rings again by itself when the person's place changes back or you add "Fajr" to City B. Its switch keeps your choice the whole time. An alarm already under way (its first action or its ring has started) finishes on its old trigger.

So when travelling, change the place once (or let an automation set it from a zone, see [Services](#services)), and every prayer alarm follows. The Places card shows, per place, its triggers, its people and the labels other places have and it lacks, with **+ Add** to fill them in. Renaming a place changes nothing else; a place still used by a trigger or an action cannot be deleted, and deleting one removes the people's Asleep entries for it.

## Alarms

Each alarm in the **Alarms** tab has:

| Setting | Meaning |
|---|---|
| When | A clock time, a countdown (minutes), or a trigger and an offset in minutes (before or after). |
| Repeat | Every day, Sun to Thu, Fri and Sat, Mon to Fri, Sat and Sun, once, or chosen days. The day counts by the ring time (Midnight at 23:50 plus 15 minutes rings on the next day). A "once" alarm switches itself off after ringing. |
| Rings on | The ring devices for this alarm, each with its own sound and, where the way has one, its own volume; default: the person's enabled devices at their own volume. |
| Ring and snooze | Ring length (5 to 60 minutes in steps of 5, or Indefinite), snooze on or off, its minutes and how many times; and the alarm's sound. Default: the person's settings (30 minutes; snooze 5 minutes, 3 times). |
| Rings only when | **Ring only while asleep** (on by default; off: it rings even when the person is awake), and **Also only when**: the person's default conditions, no extra conditions, a saved condition, or the alarm's own ("Custom for this alarm"; **Save as a named set** keeps it). |
| Actions | The person's actions this alarm runs, each with its own time (minutes before or after the alarm) and "Only when" (see [Actions](#actions)). **+ Add action** adds one at the alarm's time; **Copy actions from another alarm** copies that alarm's actions with their times and conditions. |

Every setting left at its default follows the person's setting when that changes; the editor shows the value with "Default" beside it. On a phone the editor's sections fold to one line each with a summary; on a tablet or desktop the editor shows them side by side. Deleted alarms are kept (the last 10 per person); **Restore deleted alarm** brings back the newest with its entity IDs and values.

**Countdowns.** A countdown alarm ("Nap", "Tea") has a name and its minutes (1 to 720) instead of a time. Switching it on starts it, from the view, its switch on a dashboard, an automation or a voice assistant ("turn on Nap"): it rings once after its minutes and then switches itself off; switching it off cancels it; switching it on again starts it anew. While one runs, the view's next-alarm card counts down ("17:42 left") with **+ 5 min** and **Cancel** (the command `wakeup/countdown/extend` adds 1 to 120 minutes). A new countdown made in the view starts as **Always ring** (no asleep or other conditions, since a nap often fails a night-time asleep check); you can change that like any alarm. Actions before it run at most from its start (a fade then lasts the time left). A countdown has no repeat days.

**Skip next.** **Skip next** on the next-alarm card (the view's and the Next alarm dashboard card) skips that alarm's next ring only: the alarm stays on, its actions before that ring are skipped too, and the line "Skipped: Fajr Thu 04:31" with **Undo** shows until then (the alarm row says "Next ring skipped"). A "once" alarm or a running countdown is switched off instead (Undo in the snackbar switches a once alarm on again). An alarm on "When something happens" that is already waiting drops that wait (no undo). Any change to the alarm (in the view or through its entities) drops the skip; it is kept across a restart.

An alarm on an entity time never rings twice for one time: it skips a ring within 60 minutes after its last one (a sensor that moves from 04:32 to 04:33 after the ring does not ring again).

## Asleep and conditions

**Asleep.** Each person has an **Asleep** setting (**Settings > Asleep**): the sensors that say they are asleep, all or any of them, as entity states or numbers, for example `binary_sensor.alex_focus` is on, or bed occupancy is on. **Everywhere** applies wherever the person is; a place can have its own sensors ("Its own sensors") or be "Same as Everywhere". The person's place chooses which applies; the Asleep binary sensor follows it. An empty Asleep means the person counts as asleep.

**Extra conditions.** An alarm can also ask for other conditions; a condition is "all of these" or "any of these" of:

- **Entity state:** an entity is (or is not) a state, for example `climate.bedroom` is not off.
- **Number:** an entity's number above or below a value, for example bedroom light level below 5.
- **At a place (zone):** a person is in a zone, for example `person.alex` in `zone.home`.
- **Time window:** between two times, crossing midnight when the first is later (21:00 to 12:00 counts 00:15 and not 20:30).

For an entity state, the form offers the entity's real states, named as Home Assistant shows them: its current state, its options (select, enum sensors), its domain's states (on and off, open and closed, heat and cool, home and away and the zones, ...) and the states the recorder saw in the last 10 days. Choosing several means "any of these"; **Other value** types one in.

**Saved conditions and default conditions.** Each person keeps named conditions (up to 30), for example "Night hours" and "At home". In **Settings > Default conditions** a switch beside each makes it a default: an alarm left at "Default" asks for all of the default conditions. An alarm can instead use no extra conditions, one saved condition (a change to it changes every alarm using it) or its own. Deleting a saved condition gives each alarm and action that used it its own copy, so nothing rings differently. The forms show "Right now" for each item.

**An alarm rings** when the person is asleep (if **Ring only while asleep** is on) and its extra conditions hold.

**The safety rule:** an item whose entities cannot be read (missing, unavailable or unknown) is left out, so one dead sensor never makes an alarm miss its ring. A part (Asleep, or one extra condition) of which nothing can be read is left out too, and when nothing at all can be read the person counts as asleep (`assumed`), so the alarm rings, and an Indefinite ring then ends after 60 minutes. Each person can turn this off with the switch "Ring when asleep is unknown": the person then counts as awake and is not rung while nothing can be read.

During a ring, the alarm's conditions are checked again on every change and every minute; when they say awake, the ring ends (reason `awake`). An entity that one of the alarm's own actions changes is checked once, just before that action runs, and the result is kept until the ring ends: with "AC is not off" as a condition and "AC off" as an action, turning the AC off does not end the ring. The view marks such an item "Checked once".

## Actions

An action is something to do around an alarm, kept per person in the **Actions** tab (by that person or an admin). An action only says what to do; each alarm that uses it says when:

| Kind | What it does |
|---|---|
| Light | Lights or areas on with a brightness and either a colour temperature or a colour, and a transition; or a **fade** like a sunrise from a start to an end brightness and colour temperature (default 1 % to 100 %, 2200 K to 5000 K) over "Until the alarm" or a set time (5 to 240 minutes), one step every 30 seconds. Each light gets only what it can take (by its colour modes): a white-only light gets the brightness without the colour, and the form says so for one light. With a colour or temperature, an area is turned on light by light. A light changed by hand leaves the fade. |
| Turn on, Turn off | Any entity that turns on and off (switch, fan, input_boolean, media player, climate, humidifier, light). |
| Climate | An HVAC mode, and a temperature if set. |
| Cover | A position (default open), at once or slowly over some minutes. A cover moved by hand leaves the slow opening. |
| Press | A button or input_button. |
| Run | A script (with variables, if migrated from a 0.2 script group) or a scene. |
| Any action | One Home Assistant action, the same list as an automation's "Perform action" (for example `tts.speak` on a speaker, a notification to a phone, `vacuum.start`), with its target entities and fields filled in a form built from the action's own description. No templates and one call only: for more, use a script. The entities its target names count as changed by the action (checked once, see [Asleep and conditions](#asleep-and-conditions)). **Only admins can add or change an Any action**, because it can call any action in Home Assistant, including admin-only ones; other users can use existing ones in their alarms. Each call is checked against Home Assistant when it is saved. |

Each action has a switch **Action {action}** ("On for every alarm" or "Paused for every alarm" in the view), so an automation can pause one action everywhere, and **Test** runs it now. Removing an action removes it from every alarm.

**Places.** An action can belong to one or more places (the **Places** chips in its form; none means every place). It runs only while the person is in one of them (or has no place), otherwise it is skipped ("not in this place"); a place used by an action cannot be deleted. The Actions tab and the alarm editor group actions by place, so one alarm can turn on the bedroom lights in City A and others in City B.

In the alarm editor, each of the alarm's actions has:

- **Time:** Before, **With the alarm** (the default) or After, with minutes before (negative) or after the alarm, -720 to 720.
- **Only when:** first, whether it waits for the alarm's own check: "Alex is asleep" (and the alarm's conditions hold; for an alarm that rings awake too, "This alarm's conditions hold" or "The alarm rang"), the default before and at the alarm, so an action before the alarm is skipped if the person is already awake and one after the alarm runs only if the alarm rang; or unticked, the default after the alarm, so the coffee maker runs even when the person woke early. Then its own conditions: none (the default), a saved condition, or its own, for example "Alex at home", so no lights in an empty house.

So one action can run 30 minutes before a work alarm and at a weekend alarm, each with its own conditions. For an alarm on "When something happens", an action before the alarm runs when it rings. A fade without its own minutes fades over the time before the alarm (else 15 minutes).

An action never delays or stops a ring: a failing call is logged and shown on the action ("last: failed ..."), and the event `wakeup_action` reports each run. A fade or slow cover stops changing when the ring ends (stopped, awake or the ring length is over); nothing is undone. A restart in the middle resumes it where the clock says it should be; an action is never run twice for one alarm.

Example (made-up names): a work alarm at 06:00 Sun to Thu with "Heater on" 30 minutes before, "Open shades" 20 minutes before over 5 minutes, and "Coffee maker" pressed 10 minutes after, always.

## After a restart

An alarm missed by at most 10 minutes while Home Assistant was down rings once after start; an action due while it was down runs late within the same 10 minutes. A "once" alarm missed while Home Assistant was down switches off, whether or not it was rung late; so does a countdown that ended while it was down (rung late if it ended at most 10 minutes before the start). A countdown still running keeps its end across a restart.

A ring that was going on survives a reload of the integration and a restart of Home Assistant: Wake-up rings again under a fresh `ring_id` with the minutes left (if the ring was snoozed: when the snooze ends). A stored Indefinite ring is kept for at most 12 hours.

## The Wake-up view

The view is one screen for everything, with the tabs **Alarms**, **Devices** (with **Sounds** below the devices), **Triggers**, **Actions** and **Settings**; `?tab=sounds` (or another tab's name) in the address opens a tab. Every entity is chosen with a searchable picker. While someone's alarm rings, it shows large **Snooze** and **Stop** buttons instead.

- **Sidebar page:** **Wake-up** in the sidebar (turn it off with the hub setting "Show Wake-up in the sidebar"). The address `/wakeup?person=<id>` opens one person, where `<id>` is the person's sub-entry ID (listed in the integration's diagnostics download; Android phones that open the view get this address by themselves).
- **Dashboard card:** add the card **Wake-up** from the card picker, or in YAML:

```yaml
type: custom:wakeup-card
# Optional: "ringing" shows nothing until someone's alarm rings, then Snooze and Stop
# (for a bedside tablet). Default "full".
mode: full
# Optional: one person's sub-entry ID. With mode "ringing", only that person's alarms show.
# person: 01JABCDEF...
```

The card shows the card's `person` if set, else the person linked to the logged-in user, else the first; the person picker switches it. Nothing has to be added to the dashboard resources: the integration loads the card itself.

**Small dashboard cards.** Beside the full view, three small cards show one piece of it, for dashboards and wall tablets. Add them from the card picker (search "Wake-up") and choose the **Person** in the card's visual editor (empty: the signed-in user's person, else the first); the editor also sets the full card's person and Show.

| Card | Type | Shows |
|---|---|---|
| Wake-up: Next alarm | `custom:wakeup-next-card` | The person's next alarm: its time, name, how long until it and the devices, with **Skip next**; while a countdown runs, its count with **+ 5 min** and **Cancel**. |
| Wake-up: Alarms | `custom:wakeup-alarms-card` | The person's alarms, each with its switch; tapping one opens the Wake-up page at that person (when the sidebar page is on). |
| Wake-up: Ringing | `custom:wakeup-ringing-card` | While the person's alarm rings or is snoozed: the alarm, the time, a large Snooze and Stop. Otherwise one line, "No alarm ringing · Next: Fajr 04:31". |

To show the Ringing card only while an alarm rings, use Home Assistant's own card visibility (the card's **Visibility** tab: Entity state, the person's **Ringing** entity, state On), or in YAML (made-up names):

```yaml
type: custom:wakeup-ringing-card
person: 01JABCDEF...  # optional
visibility:
  - condition: state
    entity: binary_sensor.alex_wake_up_ringing
    state: "on"
```

The Ringing entity is on while snoozed too, so the card stays during a snooze. The cards follow the view's look (Settings, Look of the view) and its rules on who sees what.

**Who sees what.** A person is a user's own when their Home Assistant person is linked to that user (Settings > People).

- **Admins** see and change everyone.
- **Other users** see only their own person (the person picker hides) and change its alarms, actions (except Any action, above), condition sets, ring devices, place and defaults, and test its ring. They can add their own person through the setup flow if no admin did, and add new triggers and places.
- **Shared screens:** users listed in **Settings > These users see everyone** (chosen by an admin; for example a bedside tablet's user) see every person and can stop and snooze their rings, but change only their own person.
- Stop and Snooze work for every person a user sees.
- Admins only: uploading, renaming and deleting sounds and the iPhone copy (Home Assistant's media upload is admin-only), changing and deleting triggers and places, removing people, the home's colours and the hub settings.

This applies to the Wake-up view. The person's entities (alarm switches, times, triggers, Place, the buttons) and the services `wakeup.stop` and `wakeup.snooze` follow Home Assistant's own user rights, which do not limit users per person.

**Look:** the accent colour follows your Home Assistant theme; the view's settings offer other colours and the mode Auto (follows the device), Light or Dark, for the whole home (admins) or for yourself.

## Ways of alarming

Each ring device has one way, chosen in the view (**Devices**) or in Reconfigure. The default follows the device: a person or phone rings as a phone, a media player plays a sound (Alexa for Alexa Media Player speakers), a siren as a siren, a script as a script.

| Way | What happens | Repeats |
|---|---|---|
| Phone, iPhone | A critical alert (rings even when muted or in a focus) with the chosen sound and volume, with Snooze and Stop buttons (Snooze only while the alarm has snooze on and snoozes are left). With **Critical alert** off: a time-sensitive notification with the sound (no volume). | As **Notify again** says: when the sound sent has played (at least 30 s; 30 s when its length is unknown), or every N seconds. |
| Phone, Android | A high-priority notification on the alarm stream (rings in silent and vibrate mode), with Snooze and Stop buttons (as above). Optionally the alarm volume is set to full first ("Alarm volume to full", on by default), and the Wake-up view opens on the phone ("Sound and open the view", the default; or "Sound only"). With **Critical alert** off: a high-importance notification on the channel "Wake-up", without the alarm stream. | Every 30 s, or every N seconds when Notify again says so. |
| Media player | Plays the sound from the Wake-up folder at the device's volume (as an announcement where the player supports it); the volume before the ring is set back at the end. | When the player stops playing, or every N seconds if set. |
| TTS | Speaks a message on a media player, for example "Good morning {name}. It is {time}." (`{name}`, `{alarm}`, `{time}` are filled in). | Every 30 s. |
| Siren | Turns the siren on, with a tone and volume where it supports them. | Turned on again if it went off. |
| Alexa | Through Alexa Media Player: an announcement or spoken text with the message as above, or an **Alexa sound**. | Every 30 s. |
| Script | Calls your script with the variables of [The script way](#the-script-way). | Once; again after a reload or a restart (during a snooze the script itself waits and goes on). |

**Echo devices play Alexa's own sounds, not uploads.** With "Alexa sound" an Echo plays one of Amazon's built-in sounds (the view offers a list, for example a church bell or an alarm tone), chosen per device or per alarm; it cannot play a file from the Wake-up folder. If no Alexa sound is chosen, it plays a built-in church bell, so an Echo never stays silent.

Each device also has a **name** (Wake-up's own label, set in the device's panel; Home Assistant's names are never changed; a person's phones without one are "All of Alex's devices"), a repeat interval ("Default", which follows Notify again, or a set time), a volume and, where the way plays a file, its own sound pool. Each alarm can set its own volume per device (iPhone critical alert, media player, TTS, Alexa, siren; Alexa's volume is set back at the end); a script always gets the device's volume. One failing device never stops the others; the sensor **Ring devices that rang** shows which devices rang and why one failed. If nothing could ring at all, Wake-up shows a notification in Home Assistant.

**Phone notifications** are set per device in the view: **Critical alert** (on by default), the **title** and **message** (`{alarm}`, `{time}` and `{person}` are filled in; defaults "{alarm}" and "Wake up, it is {time}"), the **buttons** (Snooze, Stop), and the **final note** with its two texts. The final note is a last note without sound when the ring ends ("Finally! Good morning." when the person woke up, "No response after {minutes} min" when the ring length ended); a snooze sends a note too ("Snoozed until 06:35, 2 left"). On Android the alarm notification is removed on stop and snooze.

## Phones

Wake-up talks to phones through the Home Assistant Companion app. A phone is a ring device either directly (picked in the view, so renaming it later does not break anything) or through its person.

**iPhone**

1. Install the Companion app, sign in, and allow notifications **and critical alerts** when it asks. If you said no: iPhone **Settings > Notifications > Home Assistant**, turn on **Critical Alerts**.
2. Put the alarm sounds on the phone (a server cannot send a sound to an iPhone):
   1. In the Wake-up view, **Devices > Sounds**, open the sound and tap its download link on the iPhone; save it to Files.
   2. In the Companion app: **Settings > Companion App > Notifications > Sounds**, tap **Import custom sound** and choose the file.
   3. Restart the iPhone once, so iOS finds the new sound.
3. Sound rules: `.wav`, `.caf` or `.aiff`; another format plays the default sound. Critical alerts play long sounds at full length (a 4:30 sound was checked). The Companion app documentation recommends 32-bit float 48 kHz `.wav`. The iPhone knows a sound by its file name: after a rename, import it again.

**Android**

1. Install the Companion app and sign in; allow notifications.
2. The first alarm creates the notification channel `alarm_stream`. Its sound is the alarm sound: **Settings > Companion app > Notification channels > alarm_stream > Sound** (the files of the Wake-up folder play on media players, not on Android phones).
3. "Sound and open the view" needs the app to open from the background: the first time, the phone shows the permission screen for **Display over other apps**; allow it for the Companion app.
4. "Alarm volume to full" needs **Do Not Disturb access** (notification policy) on some phones; the phone asks the first time.
5. Send a test (in the view as an admin: **Devices**, the phone, **Test this device**; or the person's **Test** button) and check that the phone rings while locked and in silent mode.

**Notify again.** How often a phone gets the next notification while it rings: **When the sound ends** (the default) or every 15 seconds to 5 minutes. Each person sets the default in **Settings > Defaults for alarms** (also the select **Notify again**); each alarm can choose its own in **Ring and snooze**. An alarm's own choice comes first, then a device's set time (the device's panel), then the person's default. "When the sound ends" needs the sound's length: Wake-up reads it from the file in the Wake-up folder; for a sound only on the phones (added under "Sounds already on the devices"), set its **Length** there, or upload the same file too. Without a known length the phone gets a new notification every 30 seconds. Android phones play their own channel sound, so they keep 30 seconds unless a number is chosen.

## Sounds

Sounds live in the folder `wakeup` of your local media (**Media > My media > wakeup**), created by Wake-up. In the view's **Sounds** (below the devices in the Devices tab) an admin uploads files (up to 20 MB, audio only), renames and deletes them; each sound shows its length and which devices can play it (media players: mp3, wav, ogg, flac, m4a; iPhones: wav, caf, aiff). Names already on the devices but not in the folder (for example `default`) are added in the hub setting "Sounds already on the devices", each with an optional length in seconds (see Notify again in [Phones](#phones)).

A rename keeps the extension and updates every alarm, device and pool that uses the sound; names with `#` or `?` are refused (media players cannot fetch them). A rename is refused while an alarm rings. A deleted sound counts as `random` wherever it was chosen.

Which sound rings: the device's sound chosen in the alarm (Rings on), else the alarm's sound (**Sound** at the top of Rings on), else the device's sound, else a random one from the device's pool, else from the person's pool (one switch per sound). Echo devices set to Alexa sound play Amazon's built-in sounds instead (see [Ways of alarming](#ways-of-alarming)).

Files are not converted on upload. For a file an iPhone cannot play (another format), an admin can make an **iPhone copy** in Sounds: a mono `.wav` of the whole sound, never cut, made with FFmpeg (the FFmpeg integration's binary, or `ffmpeg` on the path); without FFmpeg, convert it on a computer. The **?** in Sounds explains which device plays what.


## Entities

Each person gets a device named "<person> wake-up". Entity IDs follow the device name, for example `binary_sensor.alex_wake_up_ringing`.

| Platform | Entity | Purpose |
|---|---|---|
| binary_sensor | Asleep | On while the person's Asleep (of their current place) says asleep; during a ring it stays on until the ring ends. Attributes `assumed`, `entities`. |
| binary_sensor | Ringing | On while an alarm is active (ringing or snoozed). Attributes `ring_id`, `alarm`, `alarm_id`, `kind`, `detail` (which timer finished, for an alarm on a timer), `started`, `deadline`, `snoozes`, `snooze_limit`, `snoozes_left`, `snoozed_until`. |
| sensor | Alarm state | `idle`, `ringing` or `snoozed`. |
| sensor | Next alarm | Timestamp of the person's next alarm (held alarms are skipped). Attributes `alarm`, `alarm_id`, `kind` (`clock` or `trigger`), `trigger`, `estimated`. |
| sensor | Snoozes left, Snoozed until | Snooze counter and snooze end (timestamp). |
| sensor | Ring devices that rang | How many ring devices rang in the current (or last) ring. Attribute `devices`: each device's way and result, by the device's name in Wake-up (for a person's several phones, a phone's own name). |
| sensor | Deleted alarms | How many deleted alarms can be restored. Attribute `alarms` (names, newest last). |
| button | Stop, Snooze, Test alarm, New alarm, Restore deleted alarm | Stop or snooze the current alarm, ring a one-minute test, add a clock alarm, bring back the newest deleted one. |
| select | Place | The person's place (one option per place made in the Triggers tab, shown by name; renaming a place keeps the choice). After an upgrade from 0.2 it keeps the entity ID of the old City select. |
| select | Ring duration | Default ring length: 5 to 60 minutes in 5-minute steps, or Indefinite. Default 30. |
| select | Notify again | A phone's next notification while it rings: `sound` (when the sound ends, the default) or seconds (`15` to `300`); the default of every alarm that sets none. |
| switch | Snooze | Default snooze on or off. |
| number | Snooze length, Snoozes allowed | Default 5 minutes, at most 3 snoozes. |
| switch | Alarms | Master switch (default on): off plans no alarm; the single alarm switches keep their state. |
| switch | Ring when asleep is unknown | On (default): when no condition can be read the person counts as asleep. Off: no ring then. |
| switch | Action {action} | The action runs (for every alarm that uses it). |
| switch, select, number | Ring {device}, {device} sound, {device} volume | Ring this device; its sound (`random` from its pool, or one sound); its volume in percent. |
| switch | Sound {sound} | The sound is in the person's pool. |

Per alarm:

| Platform | Entity | Purpose |
|---|---|---|
| switch | The alarm's name | Alarm on or off. A "once" alarm switches itself off after ringing. For a countdown, on starts it and off cancels it. |
| time | {alarm} time | The alarm time (clock alarms). |
| number | {alarm} minutes | A countdown's minutes, 1 to 720 (countdowns; a change applies from the next start). |
| select | {alarm} trigger | The trigger (alarms on a trigger). |
| number | {alarm} offset | Minutes before (negative) or after the trigger, -720 to 720 (alarms on a trigger; 0 or more for a trigger "When something happens"). |
| select | {alarm} repeat | `every_day`, `sun_thu`, `fri_sat`, `mon_fri`, `sat_sun`, `once`, `custom` (weekdays set in the view); always `once` for a countdown. |
| select | {alarm} sound | `random` from the person's pool, or one sound. |
| sensor | {alarm} next | Timestamp of this alarm's next ring (a running countdown's end; after Skip next, the ring after the skipped one); `unknown` while the alarm is held. Attributes `estimated`, `trigger` (the trigger used now, after the place rule), `asleep`, `held` (why the alarm is held, for example "No Fajr trigger in City B"). |
| button | Delete {alarm} | Removes the alarm (Restore deleted alarm brings it back; the last 10 are kept). |

Triggers, places, actions, Asleep, saved conditions, per-alarm actions, devices, notifications and ring and snooze settings are edited in the view.

## Events

Wake-up fires:

- `wakeup_alarm` with `person`, `alarm` (name), `alarm_id`, `kind` (`clock`, `trigger` or `test`), `trigger` (its name), `detail` (which timer finished, else null) and `ring_id`, when an alarm starts.
- `wakeup_ring_ended` with `person`, `ring_id` and `reason` (`awake`, `stopped`, `duration` or `superseded` by a newer alarm), when a ring ends.
- `wakeup_action` with `person`, `alarm` (the alarm's ID), `action` (the action's ID), `result` (`done`, `skipped` or `failed`) and `reason`, for every action run.
- `wakeup_stop` and `wakeup_snooze` with `person` and `source: wakeup`, when it stops or snoozes, so scripts that listen to events follow.

Wake-up listens to:

- `mobile_app_notification_action` with action `WAKEUP_STOP` or `WAKEUP_SNOOZE` (the phone's notification buttons; the person is found by `action_data.person` or by the notification tag).
- `wakeup_stop` and `wakeup_snooze` with `person`.

Events with `source: wakeup` are ignored, and so are events that name another person. A snooze over the alarm's snooze limit, or for an alarm with snooze off, is refused and the ring goes on; dashboards can show "No snoozes left" from the Snoozes left sensor.

## Services

| Service | Field | Effect |
|---|---|---|
| `wakeup.stop` | `person` | Stops the person's current alarm. |
| `wakeup.snooze` | `person` | Snoozes the person's current alarm, within its snooze limit. |

```yaml
action: wakeup.stop
data:
  person: person.alex
```

Example automation (made-up names): set Alex's place from a zone, so the prayer alarms follow when travelling.

```yaml
triggers:
  - trigger: zone
    entity_id: person.alex
    zone: zone.city_b
    event: enter
actions:
  - action: select.select_option
    target:
      entity_id: select.alex_wake_up_place  # select.alex_wake_up_city after an upgrade from 0.2
    data:
      option: City B
```
## The script way

You only need this if a ring device uses the way **Script** (for example a device kept on its 0.1 script). At the alarm time Wake-up calls `script.turn_on` on the device's script with these `variables`; devices on the same script with the same sounds, volume and repeat share one call:

| Variable | Meaning |
|---|---|
| `person` | The person entity, for example `person.alex`. |
| `ring_id` | A fresh ID for this ring. |
| `ringing_entity` | The person's Ringing binary sensor. |
| `asleep_entity` | The person's Asleep binary sensor. For a test ring this is the Ringing sensor itself, so a test rings while the person is awake. |
| `ring_devices` | List of entity IDs for this run: a person (ring their phones), a mobile app notify entity, a media player or the script. |
| `sounds` | List of sound names to choose from. Omitted when empty. |
| `duration_minutes` | Ring duration; `0` means indefinite. |
| `title` | The alarm's name. |
| `snooze_minutes`, `snooze_limit` | The alarm's snooze settings (`snooze_limit` 0 when its snooze is off). |
| `volume` | Only when set for the device. |
| `repeat_every` | Seconds between repeats, only when set for the device. |
| `ringing_flag`, `snooze_timer` | Only when set in the person's settings (optional `input_boolean` and `timer` helpers). |

The script should keep ringing only while all of these hold, and end as soon as one fails (it may send one last notification that cuts a sound still playing; when the ring ID was replaced by a newer alarm it should end silently, since the newer run is ringing):

1. `state_attr(ringing_entity, 'ring_id') == ring_id`. Stop clears the ring ID, and a newer alarm replaces it; either way this run is no longer current.
2. `is_state(asleep_entity, 'on')`. The person woke up.
3. The deadline in the Ringing sensor's `deadline` attribute has not passed (none for Indefinite). Each snooze moves the deadline, so an alarm never gives up during a snooze. Wake-up ends the ring 60 seconds after the deadline.

While `snoozed_until` (an attribute of the Ringing sensor) lies in the future, the script should stay silent and resume when it passes. Several runs can be active at once (one per device group, and one per person), so the script should use `mode: parallel` and read only the entities it was given. A run must never end, snooze or ring again because of an event that names another person.

## The script action (from 0.2 wake groups)

A 0.2 wake group of the way **Script** becomes a script action that calls `script.turn_on` on the group's script with the same variables as before, so the 0.2 wake group script keeps working:

| Variable | Meaning |
|---|---|
| `name` | The wake group's name. |
| `lights` | Light entities to turn on. |
| `light_areas` | Areas whose lights to turn on. |
| `brightness_pct` | Brightness in percent (when set). |
| `color_temp_kelvin` | Colour temperature in kelvin (when set). |
| `transition` | Transition in seconds (when set). |
| `turn_off` | Entities to turn off. |

A script action made in the view calls the script without variables. Built-in light, turn on and turn off actions do the same without a script.

## Example scripts

The scripts below are **examples** for the script way and the script action, not part of the integration, and not needed with the built-in ways. They do not work unchanged: edit the `phones` map at the top of the ringing script (each person's phone notify service) and adjust the sound handling to your devices.

### Example ringing script

```yaml
# Example only. Save as script.wake_up (Settings > Automations & scenes > Scripts > Edit in YAML).
alias: Wake up
mode: parallel
max: 20
fields:
  person: {}
  ring_id: {}
  ringing_entity: {}
  asleep_entity: {}
  ring_devices: {}
  sounds: {}
  duration_minutes: {}
  title: {}
  snooze_minutes: {}
  snooze_limit: {}
  volume: {}
  repeat_every: {}
sequence:
  - variables:
      # EDIT THIS: the notify service of each person's phone.
      phones:
        person.alex: notify.mobile_app_alex_phone
      phone_service: "{{ phones.get(person) }}"
      players: "{{ ring_devices | default([], true) | select('match', 'media_player\\.') | list }}"
      ring_phone: >-
        {{ phone_service is not none
           and ring_devices | default([], true) | reject('match', 'media_player\\.') | list | count > 0 }}
      pause: "{{ repeat_every | default(60 if players and not ring_phone else 270, true) | int }}"
  - repeat:
      # Ring while this run is current, the person is asleep and the deadline has not passed.
      while:
        - condition: template
          value_template: >-
            {% set d = state_attr(ringing_entity, 'deadline') %}
            {{ state_attr(ringing_entity, 'ring_id') == ring_id
               and is_state(asleep_entity, 'on')
               and (d is none or now() < as_datetime(d | string)) }}
      sequence:
        - if:
            - condition: template
              value_template: >-
                {% set s = state_attr(ringing_entity, 'snoozed_until') %}
                {{ s is not none and as_datetime(s | string) > now() }}
          then:
            # Snoozed: stay silent, look again when anything changes or after a minute.
            - wait_template: >-
                {% set s = state_attr(ringing_entity, 'snoozed_until') %}
                {{ state_attr(ringing_entity, 'ring_id') != ring_id
                   or not is_state(asleep_entity, 'on')
                   or s is none or as_datetime(s | string) <= now() }}
              timeout: "00:01:00"
          else:
            - variables:
                sound: "{{ (sounds | default([], true) | random) if sounds | default([], true) else 'default' }}"
            - if: "{{ ring_phone }}"
              then:
                - action: "{{ phone_service }}"
                  data:
                    title: "{{ title }}"
                    message: Time to wake up
                    data:
                      tag: "wakeup-{{ ring_id }}"
                      actions:
                        - action: WAKEUP_STOP
                          title: I'm awake
                        - action: WAKEUP_SNOOZE
                          title: Snooze
                      action_data:
                        person: "{{ person }}"
                      push:
                        sound:
                          name: "{{ sound }}"
                          critical: 1
                          volume: "{{ volume | default(1.0, true) }}"
            - if: "{{ players | count > 0 }}"
              then:
                - action: media_player.play_media
                  target:
                    entity_id: "{{ players }}"
                  data:
                    media_content_id: "media-source://media_source/local/wakeup/{{ sound }}"
                    media_content_type: music
            # Wait for the next repeat, but wake up at once on stop, awake or snooze.
            - wait_template: >-
                {{ state_attr(ringing_entity, 'ring_id') != ring_id
                   or not is_state(asleep_entity, 'on')
                   or state_attr(ringing_entity, 'snoozed_until') is not none }}
              timeout: "{{ pause }}"
  # Silence the phone: replacing the notification with the same tag cuts the sound.
  - if: "{{ ring_phone }}"
    then:
      - action: "{{ phone_service }}"
        data:
          message: >-
            {{ 'No response to the alarm' if state_attr(ringing_entity, 'ring_id') == ring_id
               and is_state(asleep_entity, 'on') else 'Alarm ended' }}
          data:
            tag: "wakeup-{{ ring_id }}"
```

Notes on the example:

- It reads only `ringing_entity` and `asleep_entity`, never an event, so another person's stop or snooze cannot end or restart this run.
- A newer alarm for the same person gets a new `ring_id`; the older run sees the change and ends.
- The `action_data` block makes the phone's buttons send `WAKEUP_STOP` and `WAKEUP_SNOOZE` with the person, which Wake-up handles itself.

### Example wake script (for a script action)

```yaml
# Example only. Save as script.wake_lights.
alias: Wake lights
mode: parallel
max: 20
fields:
  name: {}
  lights: {}
  light_areas: {}
  brightness_pct: {}
  color_temp_kelvin: {}
  transition: {}
  turn_off: {}
sequence:
  - if: "{{ (lights | default([], true) | count > 0) or (light_areas | default([], true) | count > 0) }}"
    then:
      - action: light.turn_on
        target:
          entity_id: "{{ lights | default([], true) }}"
          area_id: "{{ light_areas | default([], true) }}"
        data:
          brightness_pct: "{{ brightness_pct | default(100, true) }}"
          color_temp_kelvin: "{{ color_temp_kelvin | default(4000, true) }}"
          transition: "{{ transition | default(0, true) }}"
  - if: "{{ turn_off | default([], true) | count > 0 }}"
    then:
      - action: homeassistant.turn_off
        target:
          entity_id: "{{ turn_off }}"
```

## Without the integration (stand-alone blueprint)

For a home that only wants a phone alarm, without installing Wake-up, the repository has an automation blueprint, `blueprints/automation/the-hba/wake_up.yaml`. Import it and fill in its form in the UI (Settings, Automations and scenes, Blueprints); each automation made from it is one alarm.

[![Open your Home Assistant instance and show the blueprint import dialog with this blueprint pre-filled.](https://my.home-assistant.io/badges/blueprint_import.svg)](https://my.home-assistant.io/redirect/blueprint_import/?blueprint_url=https%3A%2F%2Fraw.githubusercontent.com%2FThe-HBA%2Fha-wakeup%2Fmain%2Fblueprints%2Fautomation%2Fthe-hba%2Fwake_up.yaml)

Or import it by hand from `https://raw.githubusercontent.com/The-HBA/ha-wakeup/main/blueprints/automation/the-hba/wake_up.yaml`. It needs Home Assistant 2026.8 or newer and the Companion app on each phone.

- **When**: a clock time, or the time in an entity (a timestamp sensor such as a prayer time, or an `input_datetime`) plus an offset, which may be negative ("15 minutes before Fajr"); the days of the week. An entity's time rings at the first minute start at or after it, and only then: a time already past (the entity came back after an outage, or was moved to before now) does not ring.
- **Asleep when**: any conditions (a focus mode on, the bed occupied). The alarm rings only while all of them hold, and the ring ends as soon as they stop holding. None: it always rings.
- **Ring**: the phones, the sound (iPhone: a sound imported in the Companion app, or `default`), the ring length (5 to 60 minutes, default 30), the snooze length (default 5 minutes) and the number of snoozes (default 3). Every 30 seconds each phone gets an alarm notification (an iPhone critical alert and an Android alarm-stream notification in one message) with Stop and, while snoozes are left, Snooze. A snooze adds its minutes to the ring length.
- **Actions**: wake actions start at the alarm time, beside the ring (a failing action never holds the ring); stop actions run when the ring ends.
- The ring ends on Stop, when the ring length has passed ("No response after 30 min", counting snoozed minutes), or when the asleep conditions stop holding ("Finally! Good morning."). After Stop the notification is cleared and no note is sent.

Limits (the integration does all of these):
- No ring or snooze state entities and no dashboard; a restart or an automation reload during a ring ends it.
- Phones only: no speakers, sirens, TTS or Alexa.
- One alarm per automation, no places.
- Wake actions start at the alarm time; for lights before the alarm, make a second automation with an earlier time.
- iPhone sounds must be imported on the phone first; there is no upload.
- A phone rings only while its Companion app entry is loaded. The blueprint calls `notify.mobile_app_<device name>` with the name the app registered (renaming the device in Home Assistant does not change it).

## Diagnostics

The integration's diagnostics download (on the Wake-up entry) contains the options (with the triggers), the person sub-entries, the stored dashboard values and the planned schedule.

## Changelog

**0.6.2** (2026-12-16)
- The time boxes: a mouse wheel or trackpad steps one value per notch (a light trackpad scroll no longer spins), arrows above and below with a mouse or trackpad, and a haptic tick per step in the Companion app.
- Actions: "At the alarm" is now **With the alarm**, and the setup flow starts new actions there; its actions page has an **Add to** *(the alarm's name)* button that lists each one, and **Clear** instead of "No more".
- Section titles are the header of their card; on a phone a tap on a title folds the section (remembered on that device).

**0.6.1** (2026-12-16)
- Notify again: a phone's next notification when the sound ends or every 15 s to 5 min; the person's default in Settings (and the select **Notify again**), each alarm's own in Ring and snooze.
- Sounds only on the devices can have a length (Devices > Sounds), so "when the sound ends" also works for them; before, such a sound repeated every 30 s.
- The alarm editor: the alarm's sound is at the top of Rings on (it was in Ring and snooze), and a device's sound no longer offers a second "Random"; an open section keeps its title inside its card.

**0.6.0** (2026-12-04)
- Countdown alarms: a named alarm with minutes (1 to 720) that rings once after you switch it on (view, dashboard, automation or voice) and then switches off; + 5 min and Cancel on the next-alarm card with a live count; new countdowns "Always ring"; the entity `{alarm} minutes`; kept across a restart.
- Timer triggers: "A timer finishes" on timer helpers, and on timer lists (voice timers; Home Assistant 2026.12 or newer). Every finish rings; the phone's message, the ringing screen, the Ringing attribute `detail` and the event `wakeup_alarm` say which timer.
- Skip next: skips one ring of an alarm (with its actions before it) and shows it with Undo; a once alarm or a countdown switches off instead.
- Dashboard cards: Wake-up: Next alarm, Wake-up: Alarms and Wake-up: Ringing, each with a visual editor (Person); the full Wake-up card has a visual editor too (Person, Show).
- The stand-alone blueprint `wake_up.yaml` for a phone alarm without the integration (see [Without the integration](#without-the-integration-stand-alone-blueprint)).
- The sensor **Ring devices that rang** lists each phone of a person's "All of ... devices" on its own row.
- A countdown's ring now says `kind: clock` in the `wakeup_alarm` event and the ring, as its Next alarm does (it said `trigger`).
- No migration: upgrading from 0.5 changes nothing that exists (see [Upgrading from 0.5](#upgrading-from-05)).

**0.5.0** (2026-12-03)
- Asleep is its own setting per person: the sensors that say they are asleep, Everywhere and per place, with "Ring when asleep is unknown". An alarm has **Ring only while asleep** and **Also only when** (the person's default conditions, none, a saved condition or its own). Settings has Asleep and Default conditions (a switch per saved condition) instead of Condition sets.
- Actions per place: an action belongs to every place or to chosen ones and is skipped elsewhere; the Actions tab and the alarm editor are grouped by place. A place used by an action cannot be deleted; deleting a place removes the people's Asleep entries for it.
- Light actions take a colour temperature or a colour, sent to each light by its colour modes (a white-only light gets the brightness); the fade's minutes and its start and end values are in the form.
- Phone notifications in the view, per device: critical or time-sensitive, title, message, buttons, the final note and its two texts. An iPhone repeats when the sound sent has played (at least 30 s), unless a repeat time is set.
- A volume per alarm and device (not for Android or a script); Alexa sets and restores its volume.
- Devices have Wake-up's own names, changed in the view; a person's phones are "All of Alex's devices".
- Sounds: the iPhone copy keeps the whole sound (critical alerts play long sounds); one "For iPhone" step per sound.
- The view on big screens: on tablets, folds and desktops lists use two columns, the alarm editor shows its sections side by side (an alarm fits a 1280 x 800 screen), and sheets and the setup flow open centred. On phones the editor's sections fold to a summary.
- Setup: several actions on the actions page, named as what they do ("Bed Light on"); "+ New place" and the Asleep row on the last page.
- The action switch says "On for every alarm" or "Paused for every alarm".
- If Wake-up failed to load, the view says why instead of showing old data.
- Breaking for templates: the `devices` attribute of **Ring devices that rang** is keyed by the device's name in Wake-up, so a person's single phone is "All of Alex's devices" (was the person's name; several phones keep their own names).
- Breaking for templates: the **Asleep** binary sensor follows the person's Asleep only, no longer the whole default condition set.
- Breaking for automations that watch calls: light actions with a colour or temperature on an area name each light in their calls, instead of one call with `area_id`.
- Upgrading from 0.4 keeps every alarm and action ringing and running as before (see [Upgrading from 0.4](#upgrading-from-04)); going back to 0.4 needs a backup.

**0.4.0** (2026-12-03)
- Places are things of their own: made, renamed and deleted in the Triggers tab, with each trigger assigned to one. Changing a person's place swaps every alarm to its counterpart trigger in the new place; an alarm with none there is **held** (off while the person is there, shown in red with the reason, on again when they return), never left ringing on the old place.
- Actions only say what to do; each alarm sets, per action, its time before or after the alarm, "only while asleep" or "always", and its conditions. "+ Add action" and "Copy actions from another alarm" in the alarm editor.
- Condition sets: a named library per person (Settings > Condition sets) with a default set; an alarm uses the default, a named set or its own, with "Save as a named set".
- Real states: a state condition offers the entity's current state, options, its domain's states and the states the recorder saw, named as Home Assistant shows them.
- Any action: one Home Assistant action call as an action kind, with a form built from the action's description; checked on save; only admins add or change one.
- Who sees what: admins see and change everyone; other users only their own person; "These users see everyone" for shared screens.
- A setup flow on first use (the person, the Alarms tab, a first alarm with its place, where it rings, actions, settings); skippable, and "Run the setup again" in Settings.
- The view's tabs are Alarms, Devices (Sounds below the devices), Triggers, Actions and Settings; `?tab=` opens one; 24-hour number boxes for times.
- The `{alarm} next` sensor has the attribute `held`; the person's Next alarm skips held alarms.
- Upgrading from 0.3 keeps every alarm's and action's times, makes places from the trigger place names, moves action timing into each alarm, turns the default conditions into the set "Asleep", and lists alarms that are now held or follow another trigger in a repair (see [Upgrading from 0.3](#upgrading-from-03)); going back to 0.3 needs a backup.

**0.3.0** (2026-12-02)
- Alarms are fully their own: per alarm a clock time or a trigger plus an offset, repeat days, ring devices with their own sounds, ring length, snooze on or off with its minutes and count, asleep conditions and actions. The person's settings are defaults an alarm can override.
- Triggers: named time sources from any entity (a timestamp or time-of-day entity, with an optional attribute, or a state or number change with an optional time window). Prayer alarms are no longer built in; they are triggers on the Islamic Prayer Times sensors.
- Places: triggers can have a place, and the person's place (the select "Place", formerly "City") moves their alarms to that place's triggers.
- Actions replace wake groups: lights (with the sunrise fade), turn on or off, climate, covers (at once or slowly), buttons, scripts and scenes, each with an offset before or after the alarm, its own conditions, "only while asleep" or "always", and a Test button. The event `wakeup_action` reports each run.
- Asleep conditions replace asleep sensors: entity state, number, zone and time window, all or any, per alarm or the person's default; an entity the alarm's own action changes is checked once.
- Echo devices can play Alexa's built-in sounds (Alexa way, "Alexa sound").
- The view has the tabs Alarms, Triggers, Actions, Devices, Sounds and Settings; a searchable entity picker everywhere; an iPhone copy of a sound with FFmpeg; the page no longer slides under an iPhone's status bar.
- New entities per alarm: `{alarm} trigger`, `{alarm} offset`, `{alarm} next`; per person `Snooze` and the master `Alarms`. Removed: the prayer offset numbers and switches (their entity IDs move to the migrated prayer alarms' switches), Lights lead, Next Fajr and Next Dhuhr alarm, the asleep-sensor and wake-group switches, Clock alarms and Prayer alarms.
- Reconfigure keeps the person and the ring devices; alarms, triggers, actions and conditions are edited in the view.
- Upgrading from 0.2 migrates prayer alarms, clock alarms, asleep sensors and wake groups (see [Upgrading from 0.2](#upgrading-from-02)); going back to 0.2 needs a backup.

**0.2.0** (2026-12-01)
- Wake-up rings the devices itself, with a way of alarming per device: iPhone critical alert, Android alarm stream (optionally opening the Wake-up view), media player, TTS, siren, Alexa, or a script. Snooze and Stop buttons on the phones; a last note when the ring ends; a notification when nothing could ring; the sensor "Ring targets".
- The Wake-up view: one screen for people, alarms, sounds, devices, wake groups and settings, as a sidebar page and as the card `custom:wakeup-card` (with a ringing-only mode for bedside screens). Accent colour and light or dark mode per home or per user.
- Sounds: a `wakeup` folder in the local media; upload, rename, delete and download from the view, with steps for iPhone and Android.
- Wake groups run without a script, with an optional sunrise fade.
- The event `wakeup_ring_ended`.
- Upgrading from 0.1: devices and wake groups keep using the 0.1 scripts until switched; going back to 0.1 needs a backup.

**0.1.1** (2026-12-01)
- Deleted clock alarms are kept (the last 10 per person). The button "Restore deleted alarm" brings back the newest one with its entity IDs and values, so dashboards keep working; the sensor "Deleted alarms" counts them.
- Reconfigure of a person has "Add a clock alarm" (name, time, repeat, days, sound, on).
- Per person: "Clock alarms" and "Prayer alarms" switches turn each kind off at once; the single alarm switches keep their state.
- A volume number (0 to 100 %) per ring device on the dashboard; it overrides the Reconfigure volume until Reconfigure saves a new one.
- Fix: renaming an entity ID (person, asleep sensor, ring device, script, zone) no longer breaks Wake-up; the new ID is followed everywhere.
- Fix: device changes in Reconfigure apply at once instead of after a restart.

**0.1.0** (2026-11-29)
- First release.

## License

MIT. See [LICENSE](LICENSE).
