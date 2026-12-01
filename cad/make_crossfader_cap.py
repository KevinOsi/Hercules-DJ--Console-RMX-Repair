#!/usr/bin/env python3
"""Generate a crossfader cap STL for the Alps RS45112A400G (20 mm, 4 x 1.2 mm lever).

Pure Python + numpy, no CAD package needed. Every dimension is a parameter below;
change one and re-run:

    python3 cad/make_crossfader_cap.py             # writes cad/crossfader-cap.stl
    python3 cad/make_crossfader_cap.py --clearance 2.0 --slot-w 4.2

The cap is modelled sitting the right way up (z = 0 is its underside, the widest face).
Print it standing on that base; the slot needs no supports.

Coordinate system: X = direction of crossfader travel, Y = across the slot (the
cap's long axis), Z = up.
"""
import argparse
import struct
from pathlib import Path

import numpy as np

# ---- defaults (mm) ----------------------------------------------------------
P = dict(
    # Original RMX fader cap, measured with calipers
    length=22.8,       # Y, across the fader slot (original: 22.78)
    base_w=12.0,       # X, width at the underside - widest point (original: 12.04)
    top_w=8.5,         # X, width of the finger surface (sides taper inwards like the original)
    # Lever geometry: Alps RS**1 lever type 4, L1 = 20 mm
    lever_exposed=15.0,  # how far the lever tip stands above the faceplate (measured)
    clearance=1.5,       # gap between cap underside and faceplate
    lever_w=4.0,         # lever width (along travel), datasheet 4 +0.1/-0
    lever_t=1.2,         # lever thickness, datasheet 1.2 +/-0.1
    grip_len=10.0,       # length of the 4 mm wide part of the lever that the cap grips
    # Fit allowances for FDM printing (tune with a test print)
    slot_w=4.15,         # slot width  = lever_w + allowance
    slot_t=1.35,         # slot thickness = lever_t + allowance
    relief_w=5.4,        # wider relief at the bottom of the slot, clears the lever shoulder
    relief_t=1.6,
    # Top detail
    top_wall=2.0,        # material above the slot ceiling
    chamfer=0.6,         # top edge chamfer
    groove_w=0.8,        # centre indicator groove (like the original's line)
    groove_d=0.6,
)


def profile(p, H):
    """X-Z cross-section of the cap, counter-clockwise, as a list of (x, z)."""
    bw, tw, c, gw, gd = p["base_w"] / 2, p["top_w"] / 2, p["chamfer"], p["groove_w"] / 2, p["groove_d"]
    return [(-bw, 0), (bw, 0), (tw, H - c), (tw - c, H), (gw, H), (gw, H - gd),
            (-gw, H - gd), (-gw, H), (-(tw - c), H), (-tw, H - c)]


def ear_clip(poly):
    """Triangulate a simple counter-clockwise polygon. Returns index triples."""
    idx = list(range(len(poly)))
    tris = []

    def cross(o, a, b):
        return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])

    def inside(pt, a, b, c):
        return cross(a, b, pt) >= 0 and cross(b, c, pt) >= 0 and cross(c, a, pt) >= 0

    while len(idx) > 3:
        for k in range(len(idx)):
            i0, i1, i2 = idx[k - 1], idx[k], idx[(k + 1) % len(idx)]
            a, b, c = poly[i0], poly[i1], poly[i2]
            if cross(a, b, c) <= 1e-12:
                continue
            if any(inside(poly[j], a, b, c) for j in idx if j not in (i0, i1, i2)):
                continue
            tris.append((i0, i1, i2))
            idx.pop(k)
            break
        else:
            raise RuntimeError("triangulation failed")
    tris.append(tuple(idx))
    return tris


def rect(xh, yh):
    """Corners of an axis-aligned rectangle centred on the origin, counter-clockwise from above."""
    return [(-xh, -yh), (xh, -yh), (xh, yh), (-xh, yh)]


def build(p):
    D = p["lever_exposed"] - p["clearance"]          # slot depth: lever tip seats against the ceiling
    H = D + p["top_wall"]                             # overall cap height
    relief_h = max(0.0, D - p["grip_len"])           # wider section below the 4 mm grip zone
    L2 = p["length"] / 2
    tris = []

    def tri(a, b, c):
        tris.append((a, b, c))

    def quad(a, b, c, d):          # a-b-c-d counter-clockwise seen from outside
        tri(a, b, c)
        tri(a, c, d)

    prof = profile(p, H)
    n = len(prof)
    # end caps (y = -L2 faces -Y, y = +L2 faces +Y)
    for i0, i1, i2 in ear_clip(prof):
        A, B, C = prof[i0], prof[i1], prof[i2]
        tri((A[0], -L2, A[1]), (B[0], -L2, B[1]), (C[0], -L2, C[1]))
        tri((A[0], L2, A[1]), (C[0], L2, C[1]), (B[0], L2, B[1]))
    # side walls: every profile edge except the bottom one (index 0 -> 1)
    for i in range(1, n):
        a, b = prof[i], prof[(i + 1) % n]
        quad((a[0], -L2, a[1]), (a[0], L2, a[1]), (b[0], L2, b[1]), (b[0], -L2, b[1]))

    # underside: outer rectangle minus relief opening, faces -Z
    bw = p["base_w"] / 2
    outer = rect(bw, L2)
    rw, rt = p["relief_w"] / 2, p["relief_t"] / 2
    gw, gt = p["slot_w"] / 2, p["slot_t"] / 2
    if relief_h > 0:
        first_w, first_t, first_h = rw, rt, relief_h
    else:
        first_w, first_t, first_h = gw, gt, D
    inner = rect(first_w, first_t)

    def ring(outr, inr, z, down):
        for k in range(4):
            o0, o1 = outr[k], outr[(k + 1) % 4]
            i0, i1 = inr[k], inr[(k + 1) % 4]
            pts = [(o0[0], o0[1], z), (o1[0], o1[1], z), (i1[0], i1[1], z), (i0[0], i0[1], z)]
            if down:
                quad(pts[0], pts[3], pts[2], pts[1])
            else:
                quad(*pts)

    def hole_walls(r, z0, z1):     # walls of a hole face inwards (towards the hole axis)
        for k in range(4):
            a, b = r[k], r[(k + 1) % 4]
            quad((a[0], a[1], z0), (a[0], a[1], z1), (b[0], b[1], z1), (b[0], b[1], z0))

    ring(outer, inner, 0.0, down=True)
    hole_walls(inner, 0.0, first_h)
    if relief_h > 0:
        grip = rect(gw, gt)
        ring(inner, grip, relief_h, down=True)       # step between relief and grip slot, faces -Z
        hole_walls(grip, relief_h, D)
        ceil = grip
    else:
        ceil = inner
    c = [(x, y, D) for x, y in ceil]
    quad(c[0], c[3], c[2], c[1])                     # slot ceiling faces -Z

    tris = fix_orientation(np.array(tris, dtype=float))
    return tris, dict(height=H, slot_depth=D, relief_h=relief_h)


def fix_orientation(t):
    """Safety net: if the whole mesh came out inside-out, flip it."""
    vol = np.einsum("ij,ij->i", t[:, 0], np.cross(t[:, 1], t[:, 2])).sum() / 6
    if vol < 0:
        t = t[:, [0, 2, 1]]
    return t


def check_watertight(t):
    edges = {}
    for f in t:
        for a, b in ((f[0], f[1]), (f[1], f[2]), (f[2], f[0])):
            key = (tuple(np.round(a, 6)), tuple(np.round(b, 6)))
            edges[key] = edges.get(key, 0) + 1
    bad = [e for e, k in edges.items() if k != 1 or edges.get((e[1], e[0]), 0) != 1]
    return len(bad) == 0, len(bad)


def write_stl(t, path):
    with open(path, "wb") as f:
        f.write(b"RMX crossfader cap".ljust(80, b" "))
        f.write(struct.pack("<I", len(t)))
        for a, b, c in t:
            nrm = np.cross(b - a, c - a)
            ln = np.linalg.norm(nrm)
            nrm = nrm / ln if ln else nrm
            f.write(struct.pack("<12fH", *nrm, *a, *b, *c, 0))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    for k, v in P.items():
        ap.add_argument("--" + k.replace("_", "-"), type=float, default=v)
    ap.add_argument("-o", "--out", default=str(Path(__file__).with_name("crossfader-cap.stl")))
    a = ap.parse_args()
    p = {k: getattr(a, k) for k in P}
    t, info = build(p)
    ok, nbad = check_watertight(t)
    write_stl(t, a.out)
    print(f"wrote {a.out}: {len(t)} facets, watertight={ok} ({nbad} bad edges)")
    print(f"cap height {info['height']:.2f} mm, slot depth {info['slot_depth']:.2f} mm "
          f"(4 mm grip zone {info['slot_depth'] - info['relief_h']:.2f} mm, relief {info['relief_h']:.2f} mm)")
    print(f"cap top sits {p['lever_exposed'] + p['top_wall']:.2f} mm above the faceplate, "
          f"underside {p['clearance']:.2f} mm above it")


if __name__ == "__main__":
    main()
