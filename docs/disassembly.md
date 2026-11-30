# Disassembly

**Tools:** Phillips screwdriver, small containers or bags for screws, phone camera. For crossfader or fader work you also need a soldering iron and desoldering tools.

> **Bag the screws by location.** They're different sizes, and a long screw in the wrong hole can crack the plastic or the faceplate.

## Overview (Hercules' official procedure)
Hercules' own two-page guide (2010; the original PDF links are dead) says:
1. Remove the screws on the **top, back and sides**.
2. Lift the aluminium top cover off.
3. Replace the broken part, then reassemble and test.

Screenshots of those pages survive in the VirtualDJ forum thread [Opening a hercules RMX](https://www.virtualdj.com/forums/130379/General_Discussion/Opening_a_hercules_RMX.html).

## 1. Top panel screws

![Top panel screws](../images/annotated/01-top-panel-assembled.jpg)

There are **14 visible Phillips screws** on the faceplate. Sizes ❓

Also: screws on the back panel ❓ and sides ❓. Pull all the knob and fader caps off first; they're push-fit.

## 2. Inside (bottom cover off)

![Inside](../images/annotated/02-inside-bottom-view-with-weight-block.jpg)

- **Weight block** (centre): 4 screws into plastic posts. It's just mass; remove it to reach the main board.
- **Jog wheel hubs:** the wheels mount on the other side of the board.
- **Audio board** (right, along the rear jacks): connected by ribbon cables. ❓ Pin counts and where each one goes.
- **FRONT-MIC / FRONT-HEADPHONE boards** (left edge in this photo): the black squares on them are foam pads, not chips.
- **TOP-HP / TOP-MIC boards** (corners, right): 1 screw each.
- **Main board** (right): the black squares on its solder side are foam pads too.

![Weight block removed](../images/originals/03-inside-bottom-view-weight-block-removed.jpg)

## 3. Top board out

![Top board](../images/annotated/04-top-board-component-side.jpg)

The crossfader and all the other controls are on the top board (`DJ CONSOLE RMX-TOP`).

![Top board, solder side](../images/originals/08-top-board-solder-side.jpg)

## 4. Jog wheels (optional)
Each jog wheel comes apart further: **4 Phillips self-tapping screws** hold the top dish to the hub, and the rubber-coated cap sits on top. You only need to do this to refinish or replace the top surface. Refit carefully: the slotted drum must run cleanly between the upright optical sensors.

## Screw map ❓

| Location | Count | Size / type | Notes |
|---|---|---|---|
| Top faceplate | 14 | ❓ | See photo 1 |
| Back panel | ❓ | ❓ | |
| Sides | ❓ | ❓ | |
| Weight block | 4 | ❓ | Into plastic posts |
| Small daughterboards (left edge) | ❓ | ❓ | |
| Main board to base | ❓ | ❓ | |
| Audio board | ❓ | ❓ | |
| TOP-HP / TOP-MIC boards | 2 (1 each) | ❓ | Large, with washer |
| Jog wheel top dish | 4 per wheel | ❓ | Phillips pan-head, self-tapping |
| **Through-screws with loose nuts** | 5 | ❓ | The nuts can fall into the case. Hold or tape them when you refit. |

## Reassembly gotchas
- **Jog sensors stand upright** from the top board and bend easily. Check each jog wheel's slotted drum passes cleanly between the IR LED and the receiver.
- **The 5 loose nuts:** start each screw while holding its nut in place.
- **After reassembly**, if the LEDs blink and the computer doesn't detect the unit, reflash the firmware. See [troubleshooting](troubleshooting.md).
