# Parts catalogue

Legend: ✅ identified · ❓ unknown, help wanted

## Top board: `DJ CONSOLE RMX-TOP` (©2008)
Silkscreen also shows UL `E222161`, `94V-0`, `XH-101` ❓.

| Function | Part | Status |
|---|---|---|
| **Crossfader** | Alps RS45 dual 10 kΩ linear, 45 mm travel. Replacement: **Alps RS45112A400G** | ✅ |
| Main microcontroller | **Etoms ET44M210Q**, 100-pin QFP, date code 0849, with a crystal beside it | ✅ marking · ❓ datasheet |
| TP1 / TP2 | Test points beside the MCU. Possibly a programming/debug header. | ❓ |
| Channel volume faders (Deck A, Main, Deck B) | Marked **`835C-10KB`**: 10 kΩ linear. Silkscreen `VOLUME_MAIN1/2` suggests dual-gang. | ❓ maker, travel |
| Pitch faders ×2 | Vertical slide pots with centre detent | ❓ |
| Rotary pots ×9 (Bass/Med/Treble ×2, Gain ×2, Balance, Cue Mix) | 9 mm-style PCB rotary pots | ❓ part, taper, detent |
| Buttons | Conductive-rubber keypad on gold interdigitated PCB pads (not tactile switches) | ✅ |
| Button LEDs | SMD, beside each pad | ❓ |
| Jog sensing ×2 | **Optical encoder:** a slotted plastic drum on each jog wheel passes between an upright IR LED (LED1/LED2) and a receiver (OPT1/OPT2). Probably two channels per receiver, giving direction (quadrature). | ✅ mechanism · ❓ part |

![Channel fader marking](../images/originals/06-channel-fader-marking-835C-10KB.jpg)

## Small daughterboards ×2 (left edge, bottom view)
- One IC each, connected by 3-wire cables. **Not** the jog encoders.
- ❓ Function, ❓ IC marking.

## Audio board (along the rear panel)
- Rear jacks ❓ (list them).
- Test points TP2–TP22, DGND1–3.
- ❓ Board code (`170-0174-…`?), ❓ codec/USB audio IC, ❓ ribbon pin counts.

## Front 1/4" jack boards ×2
- Black 6.35 mm jacks on small boards with green terminal-block connectors, 1 screw each.
- ❓ Jack part, ❓ whether threaded.
