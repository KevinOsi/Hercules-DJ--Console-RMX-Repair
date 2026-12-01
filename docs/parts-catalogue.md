# Parts catalogue

Legend: ✅ identified · ❓ unknown, help wanted

The RMX has **six boards**:

| Board | Silkscreen / code | What's on it |
|---|---|---|
| Top (controls) board | `DJ CONSOLE RMX-TOP` ©2008 | All faders, knobs, buttons, LEDs, jog sensors, controller MCU |
| Main board | `DJ-CONSOLE RMX (MAIN)` ©2008, `170-0172-1-E` | USB audio interface, codecs, op-amps, rear jacks, USB socket |
| TOP-HP | `(TOP-HP)` ©2007, `170-0172-4-D` | Top-panel headphone jack + headphone volume pot |
| TOP-MIC | `(TOP-MIC)` ©2007, `170-0172-5-D` | Top-panel mic jack + mic volume pot |
| FRONT-HEADPHONE | `(FRONT-HEADPHONE)` ©2007 | Front-edge headphone jack |
| FRONT-MIC | `(FRONT-MIC)` ©2008, `MIC-IN J1` | Front-edge mic jack |

**Fader markings:** the original crossfader is marked **ALPS** on its side and **`839C`**; the channel faders say `835C` and the pitch faders `838C`. These look like Alps date/lot codes (possibly 2008, weeks 35/38/39, matching the ©2008 boards) rather than part numbers, so searching for them finds nothing. ❓ Unconfirmed.

All boards carry the PCB maker's UL mark `XH-101`, `94V-0`, `E222151`, date code `1309` ❓ (the year/week format isn't confirmed).

---

## Top (controls) board

![Top board](../images/annotated/04-top-board-component-side.jpg)

| Function | Part | Status |
|---|---|---|
| **Crossfader** | Alps RS45 dual 10 kΩ linear, 45 mm. Replacement: **Alps RS45112A400G** | ✅ |
| Controller MCU | **Etoms ET44M210Q**, 100-pin QFP, date code 0849, with crystal | ✅ marking · ❓ datasheet |
| TP1 / TP2 | Test points beside the MCU | ❓ |
| 6-pad unpopulated header | Bottom edge of the board, square pad = pin 1. Possibly an MCU programming header. | ❓ |
| Channel volume faders ×3 | Marked **`835C-10KB`** (10 kΩ linear). Silkscreen `VOLUME_MAIN1/2` suggests dual-gang. Probably Alps, like the crossfader. | ❓ maker, travel |
| Pitch faders ×2 | Vertical slide pots marked **`838C-10K`**, with a **centre detent** | ❓ maker, travel |
| Rotary pots ×9 (Bass/Med/Treble ×2, Gain ×2, Balance, Cue Mix) | **One part used for all 9 control pots:** 9 mm-style PCB pot, threaded metal bushing, round metal shaft, teal body, marked `10 4B` / `84 2C` | Marking recorded for reference |
| Buttons | Conductive-rubber keypad on gold interdigitated pads | ✅ |
| Button LEDs | SMD, beside each pad | ❓ |
| Jog sensing ×2 | **Optical encoder:** a slotted drum on each jog wheel passes between an upright IR LED (LED1/LED2) and a receiver (OPT1/OPT2) | ✅ mechanism · ❓ part |
| Ribbon to main board | About 8-way, to main board J1 "CONTROLLER" | ✅ |

![Rotary pot (all 9 control pots are this part)](../images/originals/09-top-board-rotary-pot-marking.jpg)

---

## Main board

![Main board](../images/annotated/10-main-board-component-side.jpg)
![Main board chips](../images/annotated/11-main-board-chips-closeup.jpg)

| Ref | Part | Function | Status |
|---|---|---|---|
| U2 | **TI TUSB3200AC** | USB audio streaming controller (8052 core). It loads its firmware from an I2C EEPROM at power-up, so suspect U4 if firmware problems persist after a reflash. | ✅ |
| X1 | 6.000 MHz crystal | TUSB3200 clock | ✅ |
| U4 | DIP-8, marking covered by paint | Almost certainly the I2C EEPROM (24Cxx) holding the USB firmware/descriptors | ❓ confirm marking |
| U9 | **Wolfson WM8770SIFT** | 8-channel 24-bit codec (ADCs + DACs) | ✅ |
| U8 | **Wolfson WM8716** | Stereo 24-bit DAC | ✅ |
| U6, U7, U10, U11 … | **MC33078** (marked `33078 PCNH`) | Dual low-noise op-amps for line in/out | ✅ |
| U16 | TI, marked `OPA 2374 …` | Probably an **OPA2374** dual CMOS op-amp | ❓ confirm |
| U15 | ST, SO-8, marked `e282B / 9221` (hard to read) | Near the headphone connectors: probably the headphone amp | ❓ |
| U3 | SOT-223 regulator | Probably a 3.3 V LDO | ❓ marking |
| U1 + 15 µH inductor | Switching regulator | ❓ | ❓ |

### Main board connectors

| Ref | Pins | Goes to |
|---|---|---|
| J1 "CONTROLLER" | 8 (2×4) | Top (controls) board, ribbon |
| J4 "MIC-TOP" | 5 | TOP-MIC board |
| J5 "MIC-FRONT" | 3 | FRONT-MIC board |
| J13 "TO HEADPHONE MINI-BOARD-FRONT" | 3 | FRONT-HEADPHONE board |
| J15 "TO HEADPHONE MINI-BOARD-TOP" | 10 (2×5) | TOP-HP board, ribbon |

### Rear panel

![Rear panel](../images/annotated/32-rear-panel-jacks-and-screws.png)

From left to right as printed on the panel:

| Connector | Type | Board part |
|---|---|---|
| Output 3-4 | RCA pair | Cream dual-RCA jack |
| Output 3-4 / +4dBu | 2 × 1/4" jacks | Black jacks |
| Output 1-2 | RCA pair | Cream dual-RCA jack |
| Output 1-2 / +4dBu | 2 × 1/4" jacks | Black jacks |
| Input 3-4 | RCA pair + **Line-Phono** switch + **Ground** post | Cream dual-RCA jack, SW2 |
| Input 1-2 | RCA pair + **Line-Phono** switch + **Ground** post | Cream dual-RCA jack, SW1 |
| USB | USB-B | |

The red ground wire inside runs from the main board to one of the knurled ground posts, held by a nut and ring lug.

![Main board outputs section](../images/originals/12-main-board-outputs-headphone-section.jpg)
![Main board solder side](../images/originals/13-main-board-solder-side.jpg)

The black squares on the solder side are **foam pads**, not chips.

---

## Jack boards

![Front jack boards](../images/originals/14-front-mic-and-headphone-boards.jpg)

- **FRONT-MIC / FRONT-HEADPHONE:** long strip boards along the front edge. Each has a black jack with a threaded plastic nose and a 3-way cable "TO MAIN BOARD". ❓ Jack size (1/4" or 3.5 mm?).

![Top jack boards](../images/originals/15-top-mic-and-headphone-boards.jpg)
![Top jack boards, back](../images/originals/16-top-mic-and-headphone-boards-back.jpg)

- **TOP-HP / TOP-MIC:** each has a 1/4" jack with a threaded nose and a **B50K** volume pot. The pots are green with a knurled split shaft and look like 9 mm Alps-style (one is also marked `9C3`). TOP-HP uses a 10-way ribbon; TOP-MIC uses a 5-way cable.

---

## Jog wheels

![Jog wheel underside](../images/originals/17-jog-wheel-underside-slotted-drum.jpg)

- A steel axle in a bushing; there's old grease or adhesive (amber residue) around it. ❓ Bearing type.
- A **slotted plastic drum** (comb) around the rim passes through the optical sensors. ❓ Slot count (it sets the resolution).
- A metal mass/flywheel disc in the centre, and 4 small silver discs ❓ (weights?).
- **4 Phillips pan-head self-tapping screws** hold the top dish to the hub.

![Jog wheel cap removed](../images/originals/18-jog-wheel-cap-removed.jpg)

- **Top cap:** a black plastic disc with a finger dimple, coated in **soft-touch rubberised paint**. The paint goes sticky or wears through with age; see [troubleshooting](troubleshooting.md#sticky-or-worn-jog-wheel-tops).
- ❓ Cap diameter and thickness, for a printed or machined replacement.
