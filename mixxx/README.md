# Mixxx mapping

A rewritten Mixxx mapping for the DJ Console RMX: every button mapped, plus **LED feedback** on every button that has a matching Mixxx state. Written for **Mixxx 2.5** (it should also work on 2.4).

| File | What it is |
|---|---|
| [`Hercules DJ Console RMX (Custom).midi.xml`](Hercules%20DJ%20Console%20RMX%20(Custom).midi.xml) | Routes every MIDI message from the RMX to the script |
| [`Hercules-DJ-Console-RMX-custom.js`](Hercules-DJ-Console-RMX-custom.js) | All the behaviour and LED feedback. The button layout is also written at the top of this file. |

> **Status:** ✅ tested on a real RMX with Mixxx 2.5.6 (Nov 2026): the mapping and LED feedback work. If something misbehaves on yours, please open an issue with the button and what it did.
>
> **Licence:** MIT (see [LICENSE](../LICENSE)), so it can be reused in other mappings or offered to Mixxx.

## Why a new mapping?

The mapping that ships with Mixxx (`Hercules DJ Console RMX.midi.xml`, script v1.9.0 from 2010) has several problems on current Mixxx:

- **LEDs stay dark.** It sends its LED states while the controller script starts up, before Mixxx has opened the MIDI output. The Mixxx log shows `MIDI device "Hercules DJ Console Rmx MIDI" not open for output!` at every start.
- **Missing buttons.** Keypads 2, 3, 5 and 6 on both decks aren't in the XML at all. Mic On/Off isn't mapped.
- **Shift never works.** The script gives the deck "Shift" the same MIDI number as Stop (`0x0D` / `0x25`), and the XML maps that number to Stop.
- **Deprecated or broken controls.** It uses the old EQ names (`filterHigh` etc.), a typo (`filterMed`) that doesn't exist, `[Playlist]` library controls and string timers, all of which Mixxx 2.5 warns about or ignores.
- **LED timer bug.** `killLeds()` creates its timers in a `for (var key …)` loop, so every timer uses the last key.

## Install

1. Install the Hercules driver first, so the RMX shows up as a MIDI device. See [docs/software.md](../docs/software.md#drivers-and-firmware).
2. Copy **both files** into your Mixxx **user** controllers folder:
   - Windows: `%LOCALAPPDATA%\Mixxx\controllers`
   - Any OS: in Mixxx, **Preferences → Controllers**, then the **Open User Mapping Folder** button.
3. Restart Mixxx (or reopen Preferences).
4. **Preferences → Controllers → Hercules DJ Console Rmx MIDI**: tick **Enabled**, choose **Hercules DJ Console RMX (Custom)** in the mapping list, then **Apply**.

## Layout

**Deck shift = hold the deck's STOP (■) button.** A quick tap of STOP on its own pauses and jumps back to the cue point. Hold STOP and press another button for its second function (STOP then won't stop).

| Button | Normal | Holding STOP |
|---|---|---|
| Play | play / pause | reverse roll (censor) |
| Cue | cue (follows Mixxx's cue mode) | jump to track start |
| Keypad 1–3 | hotcue 1–3 (set / jump) | delete hotcue 1–3 |
| Keypad 4 | loop in | halve loop |
| Keypad 5 | loop out | double loop |
| Keypad 6 | loop on/off (reloop) | 4-beat auto loop |
| ◄◄ / ►► | rewind / fast forward | beat jump back / forward |
| Sync | tap: sync once, or turn sync lock off · hold 0.5 s: sync lock | tap tempo |
| Beat Lock | keylock on/off | match key to the other deck |
| Pitch Reset | pitch back to 0% | cycle pitch range 6 / 8 / 10 / 16 / 24 / 50% |
| Kill ×3 | kill high / mid / low | – |
| Load Deck A/B | load the selected track | eject |
| Source 1/2 | passthrough (line/vinyl input) on/off | – |
| Cue Select | headphone cue (PFL) | – |
| Bass knob | bass EQ | filter (quick effect) |
| Jog wheel | nudge / seek | fast seek |

**Centre section:**
- **Scratch:** toggles scratch mode for both jog wheels (its LED shows the mode). The RMX jogs have no touch sensor, so scratching stops automatically when the wheel stops moving.
- **Up / Down:** move through the library. Hold Up or Down and turn a jog wheel to scroll fast.
- **Left / Right:** move focus between the library sidebar and the track list.
- **Mic On/Off:** toggles Mixxx's microphone talkover. ❓ Its MIDI number (`0x2E`) is a guess; see below.

**Faders and knobs:** the gain, EQ, channel volume, pitch, crossfader, balance, master volume and cue/mix knobs all use soft takeover, so they don't jump when the hardware and the screen disagree. The main volume fader tops out at unity gain (no boost).

**LEDs:** Play, Cue, hotcues, loop in/out/on, Sync, Beat Lock (keylock), Pitch Reset (lit when pitch is at 0%), the Kill buttons, Load (lit when a track is loaded), Source, Cue Select, Scratch and Mic all follow Mixxx's state. **Play blinks** when a track is near its end. Stop, ◄◄/►► and the menu arrows light while held.

## Settings

At the top of the `.js` file:

| Setting | Default | Use |
|---|---|---|
| `RMX.firstGenerationFirmware` | `false` | Set to `true` if pitch isn't exactly 0% when the fader sits in its centre notch. First-generation firmware (1.0.6.31) centres its faders at `0x40` instead of `0x3F`. |
| `RMX.debug` | `false` | Set to `true` to log every button press to the Mixxx log. |
| `RMX.scratchTicks`, `RMX.scratchRPM` | 128, 45 | Scratch feel. |
| `RMX.pitchRanges` | 6–50% | The ranges Shift + Pitch Reset cycles through. |

## Known unknowns

- ❓ **Mic On/Off:** mapped to `0x2E`, which is a guess. Press it and look in the Mixxx log for `RMX Mic On/Off button: cc=0x…`. If nothing appears, the button may be handled inside the RMX itself; please report what you find.
- ❓ **Hardware blink addresses:** the stock mapping used button number + `0x30` (for example `0x3B` for Play A) as a blink address. This mapping blinks in software instead and only switches those addresses off at start-up.

The full MIDI implementation (every control number) is in [docs/software.md](../docs/software.md#midi-implementation).
