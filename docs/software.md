# Software

## Drivers and firmware

Everything comes from Hercules' official support page: **[support.hercules.com → DJ Console RMX](https://support.hercules.com/en/product/djconsolermx-en/)**. That page has the drivers, the Hercules DJ Control Panel, manuals in 7 languages, the Hercules MIDI Mapper and Traktor mappings.

| Platform | Driver listed (Nov 2026) |
|---|---|
| Windows | **HDJCSeries PC 2020.HDJS.1** (ASIO drivers). Hercules labels it Windows 7–8.1, but it installs and runs on **Windows 11**: on our test PC it provides the `Hercules DJ Console Rmx MIDI` device that Mixxx uses. |
| macOS 11 (Big Sur) and newer | **HDJCSeries MAC, DJSeriesInstall 6.58s** |
| OS X 10.6 – macOS 10.15 | DJSeriesInstall 6.18s |
| PowerPC Macs | DJSeriesInstall_PPC 3.31 |

Install guides ("Hercules DJ Series – Drivers Install PC / MAC") are on the same page under **Manual**.

**What the driver gives you:** the RMX's audio interface (with ASIO on Windows), a MIDI device called **Hercules DJ Console Rmx MIDI**, and the **Hercules DJ Control Panel**, which shows the firmware version on its **About** tab. The driver package also updates the RMX's firmware when needed.

### USB 3 ports and firmware

From Hercules' warning on the support page: on a computer with **USB 3 ports**, the RMX is only detected if its firmware version **ends in 32**. Check it in the DJ Control Panel → About.

If the RMX isn't detected (Hercules KB [1004](https://support.hercules.com/en/kb/1004-en/) for Windows, [1006](https://support.hercules.com/en/kb/1006-en/) for macOS):
1. Use a PC running Windows 7, or one with **no USB 3 ports**.
2. Connect a **USB hub with its own power adapter** to that PC.
3. Install the latest DJ Console Series drivers on that PC.
4. Plug the RMX into the hub. The driver updates the firmware.
5. Afterwards it should be detected on your normal computer.

Hercules also suggests a **short, well-shielded USB 2 cable (1 m / 3.3 ft max)**, or a powered USB 3 hub between the RMX and the computer.

The same reflash is the fix for **blinking LEDs / not recognized after reassembly**; see [troubleshooting](troubleshooting.md#blinking-leds-or-not-recognized-after-reassembly).

## Mixxx

Mixxx ships two RMX mappings: a MIDI one (`Hercules DJ Console RMX.midi.xml`, needs the Hercules driver) and an HID one (`Hercules DJ Console RMX.hid.xml`). The stock MIDI mapping is from 2010 and has dead LEDs and missing buttons on current Mixxx.

This repo has a **rewritten MIDI mapping with LED feedback** in [`mixxx/`](../mixxx). The install steps, button layout and settings are in [mixxx/README.md](../mixxx/README.md).

### Debugging a mapping

- **Mixxx log:** `%LOCALAPPDATA%\Mixxx\mixxx.log` on Windows. Controller errors and warnings are tagged `[Controller]`. It also shows which mapping file was loaded and from where.
- **See every MIDI message:** start Mixxx with `--controller-debug` (Windows: add it to the end of the shortcut's Target), or set `RMX.debug = true` in the custom script.
- **Which mapping is loaded:** Mixxx lists the mappings from its install folder and your user folder together. Pick the custom one by its name, **Hercules DJ Console RMX (Custom)**.

## MIDI implementation

Taken from the stock Mixxx mapping, whose controls respond on a real unit (apart from the ❓ items). Everything is a **Control Change on MIDI channel 1** (status `0xB0`).

**Buttons** send `0x7F` when pressed and `0x00` when released.

| Control | Deck A | Deck B |
|---|---|---|
| Keypad 1–6 | `0x01`–`0x06` | `0x19`–`0x1E` |
| Sync | `0x07` | `0x1F` |
| Beat Lock | `0x08` | `0x15` |
| ◄◄ Previous | `0x09` | `0x21` |
| ►► Next | `0x0A` | `0x22` |
| Play/Pause | `0x0B` | `0x23` |
| Cue | `0x0C` | `0x24` |
| Stop | `0x0D` | `0x25` |
| Kill High (treble) | `0x0E` | `0x26` |
| Kill Mid | `0x0F` | `0x27` |
| Kill Low (bass) | `0x10` | `0x28` |
| Pitch Reset | `0x11` | `0x20` |
| Load Deck | `0x12` | `0x16` |
| Source 1 / 2 | `0x13` | `0x17` |
| Cue Select | `0x14` | `0x18` |

Note that deck B isn't a simple offset of deck A: Beat Lock B is `0x15` and Pitch Reset B is `0x20`.

| Centre control | CC |
|---|---|
| Scratch | `0x29` |
| Up / Down / Left / Right | `0x2A` / `0x2B` / `0x2C` / `0x2D` |
| Mic On/Off | ❓ `0x2E` (unconfirmed) |

**Jog wheels** (relative): deck A `0x2F`, deck B `0x30`. `0x01`–`0x3F` = clockwise (slow → fast), `0x7F`–`0x40` = counter-clockwise (slow → fast). As a signed value: `value >= 0x40 ? value - 0x80 : value`.

**Knobs and faders** (absolute, 0–127, centre `0x3F`; `0x40` on first-generation firmware):

| Control | Deck A | Deck B |
|---|---|---|
| Pitch fader | `0x31` | `0x3B` |
| Channel volume | `0x32` | `0x3C` |
| Gain | `0x33` | `0x3D` |
| Treble | `0x34` | `0x3E` |
| Medium | `0x35` | `0x3F` |
| Bass | `0x36` | `0x40` |

| Master control | CC |
|---|---|
| Balance | `0x37` |
| Main volume | `0x38` |
| Crossfader | `0x39` |
| Monitor (cue/mix) | `0x3A` |

The mic volume and headphone volume knobs are the B50K pots on the TOP-MIC / TOP-HP jack boards. They appear to work on the audio directly and aren't in any mapping. ❓ Confirm they send no MIDI.

**LEDs:** send CC `0xB0` with the **button's own number**: `0x7F` = on, `0x00` = off. The stock mapping also used button number + `0x30` (e.g. `0x3B` Play A, `0x53` Play B) to blink the Play LED. ❓ Whether every button has a blink address isn't confirmed.

**Gotcha:** the MIDI output isn't open yet while a Mixxx script's `init()` runs. Send the first LED states from a short timer (the custom mapping waits 500 ms).
