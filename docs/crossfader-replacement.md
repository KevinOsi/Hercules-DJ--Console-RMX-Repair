# Crossfader replacement

## Symptoms
- The crossfader does nothing, or jumps around in your DJ software.
- Values change when you tap the case.
- The knob post has snapped off, or the fader feels gritty.

## The part

The original crossfader is an **Alps RS45-series dual slide potentiometer**:

| Spec | Original | Alps RS45112A400G (replacement) |
|---|---|---|
| Body | 60 × 9 mm | 60 × 9 mm |
| Travel | 45 mm | 45 mm |
| Resistance | 2 × 10 kΩ linear (measured 10.5 kΩ) | 2 × 10 kΩ linear (1B) |
| Lever | 4 mm × 1.2 mm flat metal, **15 mm** tall | 4 mm × 1.2 mm flat metal, **20 mm** tall |
| Mounting | Snap-in plate, 2 legs | Snap-in plate, 2 legs |
| Pins | 6 (4 + 2) | 6 (4 + 2) |
| Rated life | about 15,000 cycles | 15,000 cycles |

- **Where to buy (2026):** Mouser `688-RS45112A400G`. It's also on eBay, but buy only listings that say **A400G**. Generic "RS45112" listings may be the version without the mounting plate (`RS451121400A`).
- **Closest exact match:** `RS45112A6A05` has the same 15 mm lever height as the original, but had a long lead time when this was written.
- **Not recommended:** generic 60 mm Amazon faders. They seem to have a 3 + 3 pin layout and no snap-in plate.

### Other options looked at

| Part | Verdict |
|---|---|
| Alps **RS45111A900F** | Single gang, metal lever and mounting plate, but only a **10 mm** lever: too short for the faceplate slot. |
| Alps **RS451111B010** | Single gang with a plastic lever and **no** mounting plate. Not a drop-in. |
| Generic "ALPS RS45112" (eBay/AliExpress) | Often the version without the plate, and fakes are common. Only buy listings that say **A400G**. |
| Pioneer **DCV1023** | A DJ-grade 45 mm B10K 3-pin crossfader. Works electrically, but it's not a drop-in: wire its 3 pins to pins 3, 1 and 2 and fix it down yourself. |
| Generic 45 mm B10K slide pots (e.g. uxcell, 60 × 9 mm dual, 15 mm lever) | Work electrically if the pins are wired to the right pads. Check pin layout and mounting before buying. |

**Why a basic carbon fader is fine here:** the RMX crossfader carries no audio. It's read by the controller and sent as MIDI, so wear shows up as a jumpy reading rather than crackle in the sound.

**Temporary fix if the lever snaps but the fader still works:** rebuild the stem with 2-part epoxy and a piece of styrene or a cut-down fader stem. Roughen the stub first and let it cure fully. It will probably break again eventually, so treat it as a stopgap.

## Footprint and pinout

![Crossfader footprint](../images/originals/05-crossfader-footprint-and-old-fader.jpg)

```
 3  o                                             o 2   (wiper, gang A)  <- used
         (ø2)                         (ø2)        o 1   (track end, gang A) <- used
 3' o                                             o 2'  (wiper, gang B)  unused
                                                  o 1'  (track end, gang B) unused
```
Pin 3 (top left) is also used, as the other end of gang A's track.

- **Only one gang (track) is used electrically:** pin 3 (lone pin, top), pin 1 (2nd pin of the 4-pin column) and pin 2 (top pin of the 4-pin column, the wiper). The second gang's pins (1', 2', 3') are soldered in for strength but not used.
- **What a good fader reads** (power off): pin 3 to pin 1 is a constant ~10 kΩ. Pin 3 to pin 2 (wiper) sweeps 0 → 10 kΩ as you slide, and pin 2 to pin 1 sweeps the opposite way, 10 kΩ → 0.
- The two ø2 mm holes, about 32.5 mm apart, take the snap-in legs. Alps' drawing gives 55 mm between the two pin columns.

![Pin sketch](../images/originals/07-old-crossfader-pin-resistance-sketch.jpg)

*This sketch was measured on the **original, failed fader**. It's useful for identifying the active pins, but the readings are **not a reference for a good part**: that fader was faulty. The replacement Alps RS45112A400G measured and worked correctly.*

## Procedure

> ✅ Done on a real unit (Nov 2026): fitted, reassembled and working, with no software changes needed.
1. Open the unit and take out the top board. See [disassembly.md](disassembly.md).
2. Desolder the 6 pins and 2 snap-in legs of the old fader from the back of the top board. Solder wick or a desoldering pump works; heat the legs well, they're thicker than the pins.
3. Snap the new fader in from the component side. Check the 4-pin end goes to the 4-hole end. On the tested unit it was a **direct snap-in replacement**: the legs, pins and body lined up identically with the original.
4. Solder all 6 pins and both legs. The legs carry the mechanical load, so solder them well.
5. Before closing up: plug in USB and check the crossfader sweeps fully in the Hercules control panel or your DJ software.
6. Reassemble. If it comes back with blinking LEDs and isn't recognized, see [troubleshooting.md](troubleshooting.md#blinking-leds-or-not-recognized-after-reassembly).

## Result

![Reassembled with the new crossfader](../images/originals/22-reassembled-with-new-crossfader.png)

Reassembled with the new fader fitted. The bare 20 mm lever is visible in the crossfader slot, ready for a cap.

## Knob
The stock knob may not sit right on the taller 20 mm lever. A printable cap is in [`cad/`](../cad): it matches the original 22.8 × 12 mm footprint, with a deeper slot for the 20 mm lever.
