# Hercules DJ Console RMX: repair guide and parts catalogue

Community repair notes for the **Hercules DJ Console RMX**, the 2008 USB DJ controller with a built-in audio interface and a brushed-aluminium top. This is **not** the RMX2.

If your **crossfader is dead, jumpy, scratchy, or the knob post has snapped off**, the fix is a standard Alps part that solders straight in. See the quick fix below.

![Top panel](images/annotated/01-top-panel-assembled.jpg)

## Quick fix: crossfader replacement

| | |
|---|---|
| **Original** | Alps 60 mm dual slide pot, 10 kΩ linear, 45 mm travel, 4 mm flat metal lever (15 mm tall), snap-in mounting plate |
| **Replacement** | **Alps RS45112A400G** (Mouser `688-RS45112A400G`, about CA$9 / US$6) |
| **Fit** | Exact drop-in: the snap-in legs, the 6 pins and the body all match. **Tested on a real unit (Nov 2026): installed, reassembled and working.** |
| **Only difference** | Its lever is 20 mm tall instead of 15 mm. Use a deeper knob or a 3D-printed one. |

Full procedure: [docs/crossfader-replacement.md](docs/crossfader-replacement.md)

## Contents

| Document | What's in it |
|---|---|
| [Disassembly](docs/disassembly.md) | Opening the unit, screw map, gotchas, reassembly |
| [Crossfader replacement](docs/crossfader-replacement.md) | Part choice, footprint, pinout, soldering notes |
| [Parts catalogue](docs/parts-catalogue.md) | Every board and part identified so far, plus unknowns |
| [Troubleshooting](docs/troubleshooting.md) | Jog wheels, flaky buttons, firmware reflash after reassembly |
| [Photos and labels](docs/photos.md) | How the labelled photos are made, and how to add your own |
| [Software](docs/software.md) | Drivers and firmware, USB 3 detection fix, full MIDI implementation |
| [Mixxx mapping](mixxx/README.md) | A rewritten Mixxx mapping: every button mapped, LED feedback, shift layer |

**Tools you need:** Phillips screwdrivers (every screw is Phillips), a soldering iron with desoldering wick or a pump, a small pick and pliers for the jog wheel clips. **Parts:** Alps RS45112A400G for the crossfader; optionally the printed cap in [`cad/`](cad).

## Status

Work in progress. Items marked **❓** still need identifying. If you have an RMX open on your bench, photos and part markings are very welcome. Open an issue or a pull request.

## Licence

Text and photos: [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Code in `tools/` and `mixxx/`: MIT. See [LICENSE](LICENSE).
Hercules and DJ Console RMX are trademarks of Guillemot Corporation. This project is not affiliated with Hercules.
