# Wake-up

A Home Assistant integration that decides when each person in the home should be woken and what should happen, and leaves the actual ringing to a script the home owns.

- Clock alarms per person (time, repeat days, sound), created and edited from the dashboard.
- Prayer alarms before Fajr, Dhuhr and Jummah, from the core Islamic Prayer Times integration, with an offset per prayer and per person.
- Wake actions (lights on, other devices off) a few minutes before the alarm, only when the person is home and asleep.
- An alarm rings only while the person is asleep, judged from sensors you choose (for example a phone's focus or sleep mode).
- Stop and snooze from the dashboard, a service, an event or the phone's notification buttons, with a per-person snooze length and limit.
- Several ring devices per person (phones, media players), each with its own sound or sound pool.

Everything is set up from the Home Assistant UI: no YAML configuration.

## How it works

One Wake-up entry holds the home's settings. Each person is added as a sub-entry, which creates one device with an entity for every setting and one set of entities per clock alarm. Wake-up computes the next alarm times from the clock alarms and the prayer times.

At the lights time it calls the home's **wake-actions script** once per enabled wake group. At the alarm time, if the person is asleep, it marks the person as ringing with a fresh `ring_id`, fires the event `wakeup_alarm` and starts the home's **ringing script** with `script.turn_on`, once per group of ring devices that share the same sound, volume and repeat settings. Wake-up never waits for the script. Stop and snooze are kept as entity states, so the ringing script reads them instead of having to catch a one-off event.

The ringing itself (how often to repeat, which notification or media to play, the final notification that silences the phone) lives in the home's script, so every home can shape it freely.

## Requirements

- Home Assistant 2026.8 or newer.
- For prayer alarms: the core [Islamic Prayer Times](https://www.home-assistant.io/integrations/islamic_prayer_times/) integration, with one entry per city you want to use.
- A ringing script and a wake-actions script in your home (defaults `script.wake_up` and `script.wake_lights`). See [Example scripts](#example-scripts).
- For phone alarms: the Home Assistant Companion app on each phone.

## Installation

Wake-up is installed from the Home Assistant Marketplace (HACS) as a custom repository.

1. Open the Marketplace (HACS), open the menu in the top right corner and choose **Custom repositories**.
2. Add `https://github.com/The-HBA/ha-wakeup` with the type **Integration**.
3. Find **Wake-up** in the list, download it and restart Home Assistant.

Manual installation: copy `custom_components/wakeup` into the `custom_components` folder of your configuration directory and restart Home Assistant.

## Setup

**1. Add the hub.** Go to **Settings > Devices & services > Add integration > Wake-up**. One entry per home. Its fields can be changed later with **Configure**:

| Field | Meaning |
|---|---|
| Sounds | The sound names your phones and media players know, for example `a1.wav`. They form each person's sound pool. |
| Home's prayer-times city | The Islamic Prayer Times entry of the home's city (optional). Wake actions run only for people whose city is this one. |
| Home zone | The zone that counts as home (default `zone.home`). |
| Default TTS engine | The `tts` entity used by ring devices of the way TTS that choose none (optional). |
| Show Wake-up in the sidebar | A Wake-up page in the sidebar (on by default). |

From version 0.2 each ring device has its own **way of alarming** (phone, media player, spoken text, siren, Alexa, or your own script), set in **Reconfigure > Ring devices**. A home that used the 0.1 ringing and wake-actions scripts keeps them: the update moves them onto each device and wake group, so nothing changes until you switch a device to another way. Going back to 0.1 needs a backup.

**2. Add a person.** On the Wake-up entry, choose **Add person**:

| Field | Meaning |
|---|---|
| Person | The `person` entity, for example `person.alex`. |
| Asleep sensors | Binary sensors that are on while the person sleeps, for example `binary_sensor.alex_focus`. |
| Asleep when | `any` sensor is on, or `all` of them are on. |
| Ring devices | Where the alarm rings: the person (their Companion app phones), a mobile app notify entity, a media player, a siren or a script. Empty means the person's phones. |
| Alarm-active helper, snooze timer helper | Optional `input_boolean` and `timer` helpers, passed to the ringing script when set. |

**3. Reconfigure.** The person sub-entry's **Reconfigure** menu changes the person's fields, the sounds, volume and repeat interval of each ring device, adds or edits wake groups (lights or areas to turn on with brightness, colour temperature and transition; entities to turn off; "only when" entities), adds a clock alarm (name, time, repeat, custom days, sound, on), and sets the name and custom weekdays of each clock alarm or deletes it.

**4. Daily use.** Everything else (alarm times, repeat, prayer offsets, ring duration, snooze, which sensors, devices, sounds and wake groups are used) is an entity on the person's device, so the native dashboard cards can show and change it. **New alarm** adds a clock alarm; each alarm's **Delete** button removes it, and **Restore deleted alarm** brings back the newest deleted one (up to 10 are kept) with its entity IDs and values. Entity ID renames of the person, sensors, devices, helpers and scripts are followed.

### Asleep and the safety rule

Enabled asleep sensors that are `on` or `off` are counted. If none of them can be read (unavailable or unknown), the person counts as asleep (`assumed` attribute), so an alarm is never missed because of a dead sensor; an Indefinite ring duration then ends after 60 minutes. Each person can turn this off with the switch "Ring when asleep is unknown": the person then counts as awake and is not rung while no sensor can be read. Turning the switch off also ends a ring that relies on the assumed state; a ring already going on is not ended when a sensor becomes unreadable for a moment (for example during a restart).

### Prayer alarms

The alarm time is the prayer sensor's time minus the person's offset. On Fridays the Jummah switch and offset replace Dhuhr. After today's prayer time has passed, the next days are estimated from the same clock time until the sensor updates (attribute `estimated`).

### After a restart

An alarm missed by at most 10 minutes while Home Assistant was down rings once after start. A "once" alarm missed while Home Assistant was down switches off, whether or not it was rung late.

A ring that was going on survives a reload of the integration and a restart of Home Assistant. Wake-up then starts the ringing script again under a fresh `ring_id` with the minutes left (if the ring was snoozed: when the snooze ends). A run that survived the reload sees the new `ring_id` and ends quietly, so a device never rings twice. A stored Indefinite ring is kept for at most 12 hours.

## Entities

Each person gets a device named "<person> wake-up". Entity IDs follow the device name, for example `binary_sensor.alex_wake_up_ringing`.

| Platform | Entity | Purpose |
|---|---|---|
| binary_sensor | Asleep | On while the person counts as asleep. Attributes `assumed`, `sensors`. |
| binary_sensor | Ringing | On while an alarm is active (ringing or snoozed). Attributes `ring_id`, `alarm`, `kind`, `prayer`, `started`, `deadline`, `snoozes`, `snooze_limit`, `snoozes_left`, `snoozed_until`. |
| sensor | Alarm state | `idle`, `ringing` or `snoozed`. |
| sensor | Next alarm, Next Fajr alarm, Next Dhuhr alarm | Timestamps. Attributes `alarm`, `kind`, `estimated`. |
| sensor | Snoozes left, Snoozed until | Snooze counter and snooze end (timestamp). |
| button | Stop, Snooze, Test, New alarm, Restore deleted alarm | Stop or snooze the current alarm, ring a one-minute test, add a clock alarm, bring back the newest deleted one. |
| sensor | Deleted alarms | How many deleted clock alarms can be restored. Attribute `alarms` (names, newest last). |
| number | Before Fajr, Before Dhuhr, Before Jummah | Prayer offsets in minutes. |
| number | Lights lead | Minutes before the alarm that the wake actions run (0: at the alarm time). If the alarm is planned inside this window, they run at once, still only once per alarm. |
| number | Snooze minutes, Snooze limit | Default 5 minutes, at most 3 snoozes. |
| select | City | One option per Islamic Prayer Times entry. |
| select | Ring duration | 5 to 60 minutes in 5-minute steps, or Indefinite. Default 30. |
| switch | Fajr, Dhuhr, Jummah | Prayer alarms on or off. |
| switch | Clock alarms, Prayer alarms | Master switches (default on): off plans no alarm of that kind; the single switches keep their state. |
| switch | Ring when asleep is unknown | On (default): with no readable asleep sensor the person counts as asleep. Off: no ring then. |
| switch | One per asleep sensor | Use this sensor. |
| switch, select, number | One switch, one sound select and one volume per ring device | Ring this device; its sound (`random` from its pool, or one sound); its volume in percent (a later different volume saved in Reconfigure replaces it). |
| switch | One per wake group | Run this group's wake actions. |
| switch | One per sound | The sound is in the person's pool. |

Per clock alarm:

| Platform | Entity | Purpose |
|---|---|---|
| switch | The alarm's name | Alarm on or off. A "once" alarm switches itself off after ringing. |
| time | Time | The alarm time. |
| select | Repeat | `every_day`, `sun_thu`, `fri_sat`, `mon_fri`, `sat_sun`, `once`, `custom` (weekdays set in Reconfigure). |
| select | Sound | `random` from the person's pool, or one sound. |
| button | Delete | Removes the alarm (Restore deleted alarm brings it back). |

## The ringing script contract

At the alarm time Wake-up calls `script.turn_on` on the ringing script with these `variables`:

| Variable | Meaning |
|---|---|
| `person` | The person entity, for example `person.alex`. |
| `ring_id` | A fresh ID for this ring. |
| `ringing_entity` | The person's Ringing binary sensor. |
| `asleep_entity` | The person's Asleep binary sensor. For a test ring this is the Ringing sensor itself, so a test rings while the person is awake. |
| `ring_devices` | List of entity IDs for this run: a person (ring their phones), a mobile app notify entity or a media player. |
| `sounds` | List of sound names to choose from. Omitted when empty. |
| `duration_minutes` | Ring duration; `0` means indefinite. |
| `title` | The alarm's name. |
| `snooze_minutes`, `snooze_limit` | The person's snooze settings. |
| `volume` | Only when set for the device. |
| `repeat_every` | Seconds between repeats, only when set for the device. |
| `ringing_flag`, `snooze_timer` | Only when set in the person's settings. |

The script should keep ringing only while all of these hold, and end as soon as one fails (it may send one last notification that cuts a sound still playing; when the ring ID was replaced by a newer alarm it should end silently, since the newer run is ringing):

1. `state_attr(ringing_entity, 'ring_id') == ring_id`. Stop clears the ring ID, and a newer alarm replaces it; either way this run is no longer current.
2. `is_state(asleep_entity, 'on')`. The person woke up.
3. The deadline in the Ringing sensor's `deadline` attribute has not passed (none for Indefinite). Each snooze moves the deadline, so an alarm never gives up during a snooze. At the deadline the script may send its own "no response" notification before it ends; Wake-up ends the ring 60 seconds after the deadline.

While `snoozed_until` (an attribute of the Ringing sensor) lies in the future, the script should stay silent and resume when it passes.

Several runs can be active at once (one per device group, and one per person), so the script should use `mode: parallel` and read only the entities it was given. A run must never end, snooze or ring again because of an event that names another person.

### Events

Wake-up fires:

- `wakeup_alarm` with `person`, `alarm`, `kind` (`clock`, `prayer` or `test`), `prayer` and `ring_id`, when an alarm starts.
- `wakeup_stop` and `wakeup_snooze` with `person` and `source: wakeup`, when its own button or service acts, so scripts that listen to events follow.

Wake-up listens to:

- `mobile_app_notification_action` with action `WAKEUP_STOP` or `WAKEUP_SNOOZE` and `action_data.person` set to the person entity (the phone's notification buttons).
- `wakeup_stop` and `wakeup_snooze` with `person`.

Events with `source: wakeup` are ignored, and so are events that name another person. Over the snooze limit a snooze does nothing; dashboards can show "No snoozes left" from the Snoozes left sensor.

## The wake-actions script contract

At the lights time (alarm time minus the lights lead), for each enabled wake group whose "only when" entities are all active (not `off`, `unavailable`, `unknown`, `idle`, `standby`, `closed` or `not_home`), and only when the person is in the home zone, asleep and in the home's city, Wake-up calls `script.turn_on` on the wake-actions script with:

| Variable | Meaning |
|---|---|
| `name` | The wake group's name. |
| `lights` | Light entities to turn on. |
| `light_areas` | Areas whose lights to turn on. |
| `brightness_pct` | Brightness in percent. |
| `color_temp_kelvin` | Colour temperature in kelvin. |
| `transition` | Transition in seconds. |
| `turn_off` | Entities to turn off. |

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

## Example scripts

The scripts below are **examples** to start from, not part of the integration. They do not work unchanged: edit the `phones` map at the top of the ringing script (each person's phone notify service; it cannot be worked out from a ring device) and adjust the sound handling to your devices. Sound names must exist on the phone (for iOS, custom sounds in the app's sound folder) or, for media players, as files in the media folder.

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
                    media_content_id: "media-source://media_source/local/{{ sound }}"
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

### Example wake-actions script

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
