# Wake-up

A Home Assistant integration for per-person wake-up alarms. It decides when each person should be woken, rings their phones, speakers and sirens itself, and handles snooze and stop.

- Clock alarms per person (time, repeat days, sound).
- Prayer alarms before Fajr, Dhuhr and Jummah, from the core Islamic Prayer Times integration, with an offset per prayer and per person.
- A **way of alarming** per ring device: iPhone critical alert, Android alarm (optionally opening the Wake-up view), a sound on a media player, a spoken message (TTS), a siren, an Alexa announcement, or your own script.
- Wake groups: lights on (optionally fading in like a sunrise) and other devices off a few minutes before the alarm, only when the person is home and asleep.
- An alarm rings only while the person is asleep, judged from sensors you choose (for example a phone's focus or sleep mode).
- Snooze and stop from the phone's notification buttons, the Wake-up view, buttons, services or events, with a per-person snooze length and limit.
- Sounds in one folder of your local media, uploaded, renamed and deleted from the view.
- The **Wake-up view**: one screen for people, alarms, sounds, ring devices, wake groups and settings, as a sidebar page and as a dashboard card.

Everything is set up from the Home Assistant UI: no YAML configuration. Every setting is also an entity, so native dashboard cards can show and change it.

## How it works

One Wake-up entry holds the home's settings. Each person is added as a sub-entry, which creates one device with an entity for every setting and one set of entities per clock alarm. Wake-up computes the next alarm times from the clock alarms and the prayer times.

At the lights time (the alarm time minus the person's lights lead) Wake-up runs the person's enabled wake groups. At the alarm time, if the person is asleep, it marks the person as ringing with a fresh `ring_id`, fires the event `wakeup_alarm` and rings every enabled ring device in that device's way of alarming. It repeats the ring until the person wakes up, stops it, or the ring duration ends, pauses during a snooze, and sends phones a last note when the ring ends. Stop and snooze are kept as entity states (the Ringing sensor and the Alarm state sensor), so dashboards and scripts can follow them.

## Requirements

- Home Assistant 2026.8 or newer.
- For prayer alarms: the core [Islamic Prayer Times](https://www.home-assistant.io/integrations/islamic_prayer_times/) integration, with one entry per city you want to use.
- For phone alarms: the Home Assistant Companion app on each phone (see [Phones](#phones)).
- For uploaded sounds: a local media folder (Home Assistant OS and Container have one; see `media_dirs` in the core documentation otherwise).
- Optional: the Alexa Media Player custom integration for the Alexa way; a TTS integration for the TTS way.

## Installation

Wake-up is installed from the Home Assistant Marketplace (HACS) as a custom repository.

1. Open the Marketplace (HACS), open the menu in the top right corner and choose **Custom repositories**.
2. Add `https://github.com/The-HBA/ha-wakeup` with the type **Integration**.
3. Find **Wake-up** in the list, download it and restart Home Assistant.
4. Reload the browser page (or the Companion app) once, so the Wake-up view and card load.

Manual installation: copy `custom_components/wakeup` into the `custom_components` folder of your configuration directory and restart Home Assistant.

## Upgrading from 0.1

**Make a backup first.** Version 0.2 moves the stored settings to a new format when it starts; version 0.1 cannot read them, so going back to 0.1 means restoring that backup.

The update changes nothing in how your alarms ring, as long as 0.1 had its ringing and wake-actions scripts set:

- Every ring device gets the way **Script**, with the ringing script that 0.1 used (`script.wake_up` by default), called with the same variables as before.
- Every wake group gets the way **Script**, with the 0.1 wake-actions script (`script.wake_lights` by default), and no fade.
- The hub settings "Ringing script" and "Wake-actions script" are gone (they now live on each device and group), and the setting "Show Wake-up in the sidebar" is added, on.
- Entity IDs stay the same.
- If a 0.1 script setting was empty, devices get the default way of their target instead (for example Phone for a person), and wake groups the way Lights without fade.

Then switch one device at a time to a built-in way in the Wake-up view (**Devices**), try it with **Test**, and keep the home's old alarms on until you trust the new ones. Your scripts can stay as long as any device or group uses them.

## Setup

**1. Add the hub.** Go to **Settings > Devices & services > Add integration > Wake-up**. One entry per home. Its fields can be changed later with **Configure** (or in the view's settings):

| Field | Meaning |
|---|---|
| Sounds on the phones | Names of sounds already on the phones, for example `default`. Files in the Wake-up media folder are added by themselves. |
| Home's prayer-times city | The Islamic Prayer Times entry of the home's city (optional). Wake groups run only for people whose city is this one. |
| Home zone | The zone that counts as home (default `zone.home`). |
| Default TTS engine | The `tts` entity used by ring devices of the way TTS that choose none (optional). |
| Show Wake-up in the sidebar | The Wake-up page in the sidebar (on by default). |

**2. Add people.** In the Wake-up view (as an admin) choose **Add a person**, or on the Wake-up entry choose **Add person** and pick the `person` entity, its asleep sensors and its ring devices. With no ring device chosen, Wake-up rings all of the person's Companion app phones.

**3. Set the rest in the view:** alarms, prayer offsets, ring duration, snooze, asleep sensors, ring devices and their ways, wake groups and sounds. The same settings stay available without the view: the person sub-entry's **Reconfigure** menu (person fields, each device's sound, volume, repeat and way options, wake groups, clock alarms) and the entities on the person's device.

### Asleep and the safety rule

Enabled asleep sensors that are `on` or `off` are counted (`any` or `all` of them must be on). If none of them can be read (unavailable or unknown), the person counts as asleep (`assumed` attribute), so an alarm is never missed because of a dead sensor; an Indefinite ring duration then ends after 60 minutes. Each person can turn this off with the switch "Ring when asleep is unknown": the person then counts as awake and is not rung while no sensor can be read. Turning the switch off also ends a ring that relies on the assumed state; a ring already going on is not ended when a sensor becomes unreadable for a moment (for example during a restart).

### Prayer alarms

The alarm time is the prayer sensor's time minus the person's offset. On Fridays the Jummah switch and offset replace Dhuhr. After today's prayer time has passed, the next days are estimated from the same clock time until the sensor updates (attribute `estimated`).

### After a restart

An alarm missed by at most 10 minutes while Home Assistant was down rings once after start. A "once" alarm missed while Home Assistant was down switches off, whether or not it was rung late.

A ring that was going on survives a reload of the integration and a restart of Home Assistant: Wake-up rings again under a fresh `ring_id` with the minutes left (if the ring was snoozed: when the snooze ends). A sunrise fade in progress resumes where the clock says it should be. A stored Indefinite ring is kept for at most 12 hours.

## The Wake-up view

The view is one screen for everything: choose the person, see the next alarms, add and change alarms with a time wheel, prayer alarms, snooze and ring settings, asleep sensors, ring devices and their ways, wake groups, sounds, and the look. While someone's alarm rings, it shows large **Snooze** and **Stop** buttons instead.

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

Who can do what: every user can change alarms, prayer settings, snooze and ring settings, and stop or snooze a ring. Ring devices, wake groups, asleep sensors, adding and removing people, and uploading, renaming and deleting sounds are for admins.

**Look:** the accent colour follows your Home Assistant theme; the view's settings offer other colours and the mode Auto (follows the device), Light or Dark, for the whole home (admins) or for yourself.

## Ways of alarming

Each ring device has one way, chosen in the view (**Devices**) or in Reconfigure. The default follows the device: a person or phone rings as a phone, a media player plays a sound (Alexa for Alexa Media Player speakers), a siren as a siren, a script as a script.

| Way | What happens | Repeats |
|---|---|---|
| Phone, iPhone | A critical alert (rings even when muted or in a focus) with the chosen sound and volume, with Snooze and Stop buttons (Snooze only while snoozes are left). | Every 30 s. |
| Phone, Android | A high-priority notification on the alarm stream (rings in silent and vibrate mode), with Snooze and Stop buttons (Snooze only while snoozes are left). Optionally the alarm volume is set to full first ("Alarm volume to full", on by default), and the Wake-up view opens on the phone ("Sound and open the view", the default; or "Sound only"). | Every 30 s. |
| Media player | Plays the sound from the Wake-up folder at the device's volume (as an announcement where the player supports it); the volume before the ring is set back at the end. | When the player stops playing, or every N seconds if set. |
| TTS | Speaks a message on a media player, for example "Good morning {name}. It is {time}." (`{name}`, `{alarm}`, `{time}` are filled in). | Every 30 s. |
| Siren | Turns the siren on, with a tone and volume where it supports them. | Turned on again if it went off. |
| Alexa | An announcement (or TTS) on the speaker through Alexa Media Player, with the message as above. | Every 30 s. |
| Script | Calls your script with the variables of [The script way](#the-script-way). | Once; again after a reload or a restart (during a snooze the script itself waits and goes on). |

Each device also has a repeat interval (0 = the way's default), a volume and, where the way plays a file, its own sound pool. One failing device never stops the others; the sensor **Ring targets** shows which devices rang and why one failed. If nothing could ring at all, Wake-up shows a notification in Home Assistant.

Phones get a last note without sound when the ring ends ("Finally! Good morning." when the person woke up, "No response after N min" when the duration ended) and a note when snoozed ("Snoozed until 06:35, 2 left"). On Android the alarm notification is removed on stop and snooze.

## Phones

Wake-up talks to phones through the Home Assistant Companion app. A phone is a ring device either directly (picked in the view, so renaming it later does not break anything) or through its person.

**iPhone**

1. Install the Companion app, sign in, and allow notifications **and critical alerts** when it asks. If you said no: iPhone **Settings > Notifications > Home Assistant**, turn on **Critical Alerts**.
2. Put the alarm sounds on the phone (a server cannot send a sound to an iPhone):
   1. In the Wake-up view, **Sounds**, open the sound and tap its download link on the iPhone; save it to Files.
   2. In the Companion app: **Settings > Companion App > Notifications > Sounds**, tap **Import custom sound** and choose the file.
   3. Restart the iPhone once, so iOS finds the new sound.
3. Sound rules: `.wav`, `.caf` or `.aiff`, shorter than 30 seconds (the view warns about longer ones); a longer sound or another format plays the default sound. The Companion app documentation recommends 32-bit float 48 kHz `.wav`. The iPhone knows a sound by its file name: after a rename, import it again.

**Android**

1. Install the Companion app and sign in; allow notifications.
2. The first alarm creates the notification channel `alarm_stream`. Its sound is the alarm sound: **Settings > Companion app > Notification channels > alarm_stream > Sound** (the files of the Wake-up folder play on media players, not on Android phones).
3. "Sound and open the view" needs the app to open from the background: the first time, the phone shows the permission screen for **Display over other apps**; allow it for the Companion app.
4. "Alarm volume to full" needs **Do Not Disturb access** (notification policy) on some phones; the phone asks the first time.
5. Send a test (in the view as an admin: **Devices**, the phone, **Test this device**; or the person's **Test** button) and check that the phone rings while locked and in silent mode.

## Sounds

Sounds live in the folder `wakeup` of your local media (**Media > My media > wakeup**), created by Wake-up. In the view's **Sounds** an admin uploads files (up to 20 MB, audio only), renames and deletes them; each sound shows its length and which devices can play it (media players: mp3, wav, ogg, flac, m4a; iPhones: wav, caf, aiff under 30 s). Names already on the phones but not in the folder (for example `default`) are added in the hub setting "Sounds on the phones".

A rename keeps the extension and updates every alarm, device and pool that uses the sound; names with `#` or `?` are refused (media players cannot fetch them). A rename is refused while an alarm rings. A deleted sound counts as `random` wherever it was chosen.

Which sound rings: the alarm's sound, else the device's sound, else a random one from the device's pool, else from the person's pool (one switch per sound).

## Wake groups and the sunrise fade

A wake group is a set of lights (or areas) to turn on and entities to turn off, run at the lights time when the person is at home, asleep, in the home's city, and every "only when" entity of the group is active. Its way is **Lights** (Wake-up does it) or **Script** (your script, see [The wake group script](#the-wake-group-script)).

With **Fade** on, the lights rise like a sunrise from a start to an end brightness and colour temperature (default 1 % to 100 %, 2200 K to 5000 K) over the fade time (default the lights lead), one step every 30 seconds. A light you change by hand, or that an automation changes, leaves the fade; the others go on. The fade stops when the ring ends (stopped, awake or the duration is over), and the lights stay as they are. Without fade the lights turn on once with the group's brightness, colour temperature and transition.

## Entities

Each person gets a device named "<person> wake-up". Entity IDs follow the device name, for example `binary_sensor.alex_wake_up_ringing`.

| Platform | Entity | Purpose |
|---|---|---|
| binary_sensor | Asleep | On while the person counts as asleep. Attributes `assumed`, `sensors`. |
| binary_sensor | Ringing | On while an alarm is active (ringing or snoozed). Attributes `ring_id`, `alarm`, `kind`, `prayer`, `started`, `deadline`, `snoozes`, `snooze_limit`, `snoozes_left`, `snoozed_until`. |
| sensor | Alarm state | `idle`, `ringing` or `snoozed`. |
| sensor | Next alarm, Next Fajr alarm, Next Dhuhr alarm | Timestamps. Attributes `alarm`, `kind`, `estimated`. |
| sensor | Snoozes left, Snoozed until | Snooze counter and snooze end (timestamp). |
| sensor | Ring targets | How many ring devices rang in the current (or last) ring. Attribute `devices`: each device's way and result. |
| button | Stop, Snooze, Test, New alarm, Restore deleted alarm | Stop or snooze the current alarm, ring a one-minute test, add a clock alarm, bring back the newest deleted one. |
| sensor | Deleted alarms | How many deleted clock alarms can be restored. Attribute `alarms` (names, newest last). |
| number | Before Fajr, Before Dhuhr, Before Jummah | Prayer offsets in minutes. |
| number | Lights lead | Minutes before the alarm that the wake groups run (0: at the alarm time). If the alarm is planned inside this window, they run at once, still only once per alarm. |
| number | Snooze minutes, Snooze limit | Default 5 minutes, at most 3 snoozes. |
| select | City | One option per Islamic Prayer Times entry. |
| select | Ring duration | 5 to 60 minutes in 5-minute steps, or Indefinite. Default 30. |
| switch | Fajr, Dhuhr, Jummah | Prayer alarms on or off. |
| switch | Clock alarms, Prayer alarms | Master switches (default on): off plans no alarm of that kind; the single switches keep their state. |
| switch | Ring when asleep is unknown | On (default): with no readable asleep sensor the person counts as asleep. Off: no ring then. |
| switch | One per asleep sensor | Use this sensor. |
| switch, select, number | One switch, one sound select and one volume per ring device | Ring this device; its sound (`random` from its pool, or one sound); its volume in percent (a later different volume saved in Reconfigure replaces it). |
| switch | One per wake group | Run this group. |
| switch | One per sound | The sound is in the person's pool. |

Per clock alarm:

| Platform | Entity | Purpose |
|---|---|---|
| switch | The alarm's name | Alarm on or off. A "once" alarm switches itself off after ringing. |
| time | Time | The alarm time. |
| select | Repeat | `every_day`, `sun_thu`, `fri_sat`, `mon_fri`, `sat_sun`, `once`, `custom` (weekdays set in the view or Reconfigure). |
| select | Sound | `random` from the person's pool, or one sound. |
| button | Delete | Removes the alarm (Restore deleted alarm brings it back; the last 10 are kept). |

## Events

Wake-up fires:

- `wakeup_alarm` with `person`, `alarm`, `kind` (`clock`, `prayer` or `test`), `prayer` and `ring_id`, when an alarm starts.
- `wakeup_ring_ended` with `person`, `ring_id` and `reason` (`awake`, `stopped`, `duration` or `superseded` by a newer alarm), when a ring ends.
- `wakeup_stop` and `wakeup_snooze` with `person` and `source: wakeup`, when it stops or snoozes, so scripts that listen to events follow.

Wake-up listens to:

- `mobile_app_notification_action` with action `WAKEUP_STOP` or `WAKEUP_SNOOZE` (the phone's notification buttons; the person is found by `action_data.person` or by the notification tag).
- `wakeup_stop` and `wakeup_snooze` with `person`.

Events with `source: wakeup` are ignored, and so are events that name another person. A snooze over the snooze limit is refused and the ring goes on; dashboards can show "No snoozes left" from the Snoozes left sensor.

## Services

| Service | Field | Effect |
|---|---|---|
| `wakeup.stop` | `person` | Stops the person's current alarm. |
| `wakeup.snooze` | `person` | Snoozes the person's current alarm, within the snooze limit. |

```yaml
action: wakeup.stop
data:
  person: person.alex
```

## The script way

You only need this if a ring device uses the way **Script** (for example after the update from 0.1). At the alarm time Wake-up calls `script.turn_on` on the device's script with these `variables`; devices on the same script with the same sounds, volume and repeat share one call:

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
| `snooze_minutes`, `snooze_limit` | The person's snooze settings. |
| `volume` | Only when set for the device. |
| `repeat_every` | Seconds between repeats, only when set for the device. |
| `ringing_flag`, `snooze_timer` | Only when set in the person's settings (optional `input_boolean` and `timer` helpers). |

The script should keep ringing only while all of these hold, and end as soon as one fails (it may send one last notification that cuts a sound still playing; when the ring ID was replaced by a newer alarm it should end silently, since the newer run is ringing):

1. `state_attr(ringing_entity, 'ring_id') == ring_id`. Stop clears the ring ID, and a newer alarm replaces it; either way this run is no longer current.
2. `is_state(asleep_entity, 'on')`. The person woke up.
3. The deadline in the Ringing sensor's `deadline` attribute has not passed (none for Indefinite). Each snooze moves the deadline, so an alarm never gives up during a snooze. Wake-up ends the ring 60 seconds after the deadline.

While `snoozed_until` (an attribute of the Ringing sensor) lies in the future, the script should stay silent and resume when it passes. Several runs can be active at once (one per device group, and one per person), so the script should use `mode: parallel` and read only the entities it was given. A run must never end, snooze or ring again because of an event that names another person.

## The wake group script

For a wake group of the way **Script**, at the lights time Wake-up calls `script.turn_on` on the group's script with:

| Variable | Meaning |
|---|---|
| `name` | The wake group's name. |
| `lights` | Light entities to turn on. |
| `light_areas` | Areas whose lights to turn on. |
| `brightness_pct` | Brightness in percent. |
| `color_temp_kelvin` | Colour temperature in kelvin. |
| `transition` | Transition in seconds. |
| `turn_off` | Entities to turn off. |

## Example scripts

The scripts below are **examples** for the script ways, not part of the integration, and not needed with the built-in ways. They do not work unchanged: edit the `phones` map at the top of the ringing script (each person's phone notify service) and adjust the sound handling to your devices.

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

### Example wake group script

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

## Diagnostics

The integration's diagnostics download (on the Wake-up entry) contains the options, the person sub-entries, the stored dashboard values and the planned schedule.

## Changelog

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
