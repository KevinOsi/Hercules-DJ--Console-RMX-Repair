# Disassembly

**Tools:** Phillips screwdriver, small containers or bags for screws, phone camera. For crossfader or fader work you also need a soldering iron and desoldering tools.

> **Bag the screws by location.** They're different sizes, and a long screw in the wrong hole can crack the plastic or the faceplate.

## Overview
Only **6 screws** need to come out to open the unit (step 1). Everything else is released from the inside.

### Hercules' official procedure
Hercules' own two-page guide (2010; the original PDF links are dead) says:
1. Remove the screws on the **top, back and sides**.
2. Lift the aluminium top cover off.
3. Replace the broken part, then reassemble and test.

Screenshots of those pages survive in the VirtualDJ forum thread [Opening a hercules RMX](https://www.virtualdj.com/forums/130379/General_Discussion/Opening_a_hercules_RMX.html).

## 1. Remove the 6 edge screws (and only those)

![Faceplate screws](../images/annotated/01-top-panel-assembled.jpg)

The faceplate has **14 screws**, but you only remove **6**:

| Colour | Screws | Action |
|---|---|---|
| 🔴 Red (1) | **6 long countersunk machine screws**: 3 down each edge (top corner, below the pitch fader, bottom corner) | **Remove.** These hold the bottom (back) plate on. |
| 🔵 Blue (2) | 4 medium countersunk machine screws, top and bottom centre | **Leave in.** They thread into nuts on the black plastic top housing. |
| 🟡 Yellow (3) | 4 wide-thread self-tapping screws, centre (beside Balance and beside the channel faders) | **Leave in.** They go straight into the plastic. |

The jog wheels don't need any faceplate screws removed either: they come off from the inside once the unit is open.

![Screws by type](../images/annotated/23-faceplate-screws-by-type.png)

1. Unplug USB and all audio cables.
2. Turn the unit face-up and remove the 6 red screws. Keep them together; they're the longest.
3. Holding the unit together, turn it over and lift off the bottom plate.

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

## 5. Top board and top housing

![Top board in the top housing](../images/annotated/20-top-board-installed-in-top-housing.jpg)

The top board screws into the black plastic top housing, which sits under the aluminium faceplate. Under the board are the **silicone rubber keypads**, which just sit on locating pegs. Check they're seated flat before refitting the board, or buttons will feel mushy or stick down.

![Top housing with keypads](../images/annotated/21-top-housing-keypads-and-nuts.jpg)
![Top board screw, 8.1 mm](../images/originals/19-top-board-screw-8mm.jpg)

## Screw map ❓

| Location | Count | Size / type | Notes |
|---|---|---|---|
| **Faceplate edges (remove to open)** | 6 | Long countersunk machine screws ❓ M-size and length | Release the bottom plate |
| Faceplate top/bottom centre (leave in) | 4 | Medium countersunk machine screws ❓ size | Into nuts on the plastic top housing |
| Faceplate centre (leave in) | 4 | Wide-thread self-tapping ❓ size | Straight into the plastic |
| Unknown | 2 | Short countersunk machine screws ❓ | Location to confirm (photo 23) |
| Back panel | ❓ | ❓ | |
| Sides | ❓ | ❓ | |
| Weight block | 4 | ❓ | Into plastic posts |
| Small daughterboards (left edge) | ❓ | ❓ | |
| **Top board to plastic top housing** | about 18 (count from photo 20, verify) | **Phillips pan-head, self-tapping, 8.1 mm long**; diameter ❓ | Silver. See photo 20 |
| Main board to base | ❓ | ❓ | |
| Audio board | ❓ | ❓ | |
| TOP-HP / TOP-MIC boards | 2 (1 each) | ❓ | Large, with washer |
| Jog wheel top dish | 4 per wheel | ❓ | Phillips pan-head, self-tapping |
| **Loose hex nuts** | 3 found (the 2010 forum post mentions 5) ❓ | Hex nuts | The nuts sit in **star-shaped bosses** in the plastic top housing (photos 20 and 21). The centre faceplate machine screws thread into them. They can fall out, so hold or tape them when you refit. |

## Reassembly gotchas
- **Jog sensors stand upright** from the top board and bend easily. Check each jog wheel's slotted drum passes cleanly between the IR LED and the receiver.
- **Loose nuts:** start each screw while holding its nut in place.
- **After reassembly**, if the LEDs blink and the computer doesn't detect the unit, reflash the firmware. See [troubleshooting](troubleshooting.md).
