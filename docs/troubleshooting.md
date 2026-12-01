# Troubleshooting

## Crossfader dead or jumpy
Replace it. See [crossfader-replacement.md](crossfader-replacement.md).

## Jog wheel skips, drifts or reads the wrong direction
The jog wheels are optical encoders: a slotted drum spins between an IR LED and a receiver that stand upright from the top board.
1. Look for dust, hair or debris in the IR gap.
2. Check the slotted drum for cracks or warping.
3. Check the sensors haven't been bent so the drum rubs or misses the gap. This is easy to do while the board is out of the case.
4. Clean the gap with compressed air. Don't wipe the sensor faces with anything abrasive.

## Jog wheel feels too loose or too stiff
Each jog wheel has a **magnetic drag adjuster**, reached through a round hole in the bottom case under each wheel (see [disassembly step 2](disassembly.md#step-2-underside-3-edge-screws-and-2-centre-screws), blue marks). Screwing it **in** moves the magnet closer to the jog assembly (more drag); screwing it **out** moves it away (less drag).
- In practice the difference is slight, and normally no adjustment is needed.
- You can adjust it with the case on. Backing it out does **not** loosen or release the jog wheel.

## Sticky or worn jog wheel tops
The jog wheel caps are plastic discs with a **soft-touch rubberised coating**, which breaks down over the years and goes tacky or rubs off.

To get at the cap, take the jog wheel off. 4 Phillips self-tapping screws hold the top dish to the hub (see the [parts catalogue](parts-catalogue.md#jog-wheels)).

**Option 1: strip the coating.**
- Wipe it off with 90%+ isopropyl alcohol on a cloth, or a melamine sponge ("magic eraser"). It usually comes off as a sticky film.
- Test on the underside first.
- Avoid acetone; it can attack the plastic underneath.
- Bare plastic works fine, or you can finish it afterwards with matte spray paint or a vinyl skin.

**Option 2: make a new top.**
- 3D-print or machine a replacement disc with a finger dimple, or cut a thin cork, rubber or vinyl overlay.
- ❓ The cap's diameter and thickness are still to be measured. An STL will go in [`cad/`](../cad).

## Button doesn't respond, or only works when pressed hard
The buttons are conductive-rubber pads pressing onto gold contacts on the PCB.
- With the board out, clean the gold pads and the black contact pills on the rubber keys with isopropyl alcohol.
- Let them dry fully before reassembling.

## Blinking LEDs or not recognized after reassembly
Reported by another owner after opening the unit: the RMX powered up with blinking lights and wasn't detected. **Reinstalling the firmware** with Hercules' updater brought it back.
- Hercules' driver and firmware downloads: https://support.hercules.com (search "DJ Console Rmx").
- ❓ Document the exact firmware version and updater steps.
