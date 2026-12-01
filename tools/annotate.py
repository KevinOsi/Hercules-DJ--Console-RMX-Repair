#!/usr/bin/env python3
"""Render labelled copies of the repair photos.

Labels live in plain-text YAML files in images/labels/, one per photo, so they
are easy to edit and review on GitHub. Running this script draws numbered
markers and boxes onto a full-resolution copy of each photo and appends a
legend panel underneath. The files in images/originals/ are never modified.

Usage:
    pip install pillow pyyaml
    python3 tools/annotate.py            # render every label file
    python3 tools/annotate.py 04         # only label files whose name contains "04"

Label file format (coordinates are pixels in the ORIGINAL photo):

    image: 04-top-board-component-side.jpg
    title: Top board (DJ CONSOLE RMX-TOP), component side
    labels:
      - text: Main MCU, Etoms ET44M210Q
        box: [1380, 410, 1500, 580]     # x1, y1, x2, y2
      - text: Faceplate screw
        point: [85, 85]                 # x, y
      - text: Main MCU
        box: [1380, 410, 1500, 580]
        at: [1520, 410]                 # optional: where the number marker goes
      - text: Faceplate screws (same group)
        points: [[85, 85], [2112, 80]]  # several markers, one legend number
        ring: 22                        # optional: circle each point and put the number beside it
        offset: [0, -60]                # optional: where the number goes relative to the point
      - text: Third screw, just out of frame
        arrows: [[[1100, 660], [1200, 660]]]  # optional: arrow from -> to (numbered at the start)
"""
import sys
from pathlib import Path

import yaml
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
ORIG = ROOT / "images" / "originals"
LABELS = ROOT / "images" / "labels"
OUT = ROOT / "images" / "annotated"

COLOURS = ["#ff2d55", "#ffcc00", "#00e5ff", "#7cff4f", "#ff8a00", "#d36bff"]
FONT_CANDIDATES = [
    "DejaVuSans-Bold.ttf",
    "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
    "Arial Bold.ttf",
    "arialbd.ttf",
]


def font(size):
    for name in FONT_CANDIDATES:
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            continue
    return ImageFont.load_default()


def marker(draw, xy, num, r, colour, f):
    x, y = xy
    draw.ellipse([x - r, y - r, x + r, y + r], fill=colour, outline="black", width=max(2, r // 8))
    draw.text((x, y), str(num), font=f, fill="black", anchor="mm")


def wrap(draw, text, f, max_w):
    """Split text into lines that fit within max_w pixels."""
    words, lines, cur = text.split(), [], ""
    for wd in words:
        trial = (cur + " " + wd).strip()
        if draw.textlength(trial, font=f) <= max_w or not cur:
            cur = trial
        else:
            lines.append(cur)
            cur = wd
    if cur:
        lines.append(cur)
    return lines


def render(label_file):
    spec = yaml.safe_load(label_file.read_text())
    src = ORIG / spec["image"]
    im = Image.open(src).convert("RGB")
    w, h = im.size
    scale = max(w, h) / 2200          # keep marker size consistent across photos
    r = int(30 * scale)
    lw = max(3, int(6 * scale))
    f_mark = font(int(34 * scale))
    f_leg = font(int(40 * scale))
    f_title = font(int(48 * scale))

    draw = ImageDraw.Draw(im)
    legend = []
    for i, lab in enumerate(spec.get("labels", []), start=1):
        colour = lab.get("colour", COLOURS[(i - 1) % len(COLOURS)])
        pts = []
        if "box" in lab:
            x1, y1, x2, y2 = lab["box"]
            draw.rectangle([x1, y1, x2, y2], outline=colour, width=lw)
            # marker sits on the top-left corner of the box unless "at" is given
            pts.append(tuple(lab["at"]) if "at" in lab else (x1, y1))
        if "point" in lab:
            pts.append(tuple(lab["point"]))
        for p in lab.get("points", []):
            pts.append(tuple(p))
        ring = lab.get("ring")
        for p in pts:
            if ring:
                # circle the feature itself and put the number beside it, so nothing is hidden
                rr = ring * scale
                draw.ellipse([p[0] - rr, p[1] - rr, p[0] + rr, p[1] + rr], outline=colour, width=lw)
                dx, dy = lab.get("offset", [-(rr + r), -(rr + r)])
                marker(draw, (p[0] + dx * (1 if "offset" not in lab else scale), p[1] + dy * (1 if "offset" not in lab else scale)), i, r, colour, f_mark)
            else:
                marker(draw, p, i, r, colour, f_mark)
        for a in lab.get("arrows", []):
            # arrow from (x1, y1) to (x2, y2), e.g. pointing at something just out of frame
            (x1, y1), (x2, y2) = a
            draw.line([x1, y1, x2, y2], fill=colour, width=lw)
            ang = __import__("math").atan2(y2 - y1, x2 - x1)
            hl = 28 * scale
            m = __import__("math")
            draw.polygon([(x2, y2),
                          (x2 - hl * m.cos(ang - 0.45), y2 - hl * m.sin(ang - 0.45)),
                          (x2 - hl * m.cos(ang + 0.45), y2 - hl * m.sin(ang + 0.45))], fill=colour)
            marker(draw, (x1, y1), i, r, colour, f_mark)
        legend.append((i, colour, lab["text"]))

    # legend panel underneath, so no part of the photo is covered by text
    line_h = int(58 * scale)
    pad = int(30 * scale)
    measure = ImageDraw.Draw(Image.new("RGB", (1, 1)))
    text_x = pad + 2 * r + pad // 2
    title_lines = wrap(measure, spec.get("title", spec["image"]), f_title, w - 2 * pad)
    legend_lines = [(num, colour, wrap(measure, text, f_leg, w - text_x - pad))
                    for num, colour, text in legend]
    n_lines = len(title_lines) + sum(len(l) for _, _, l in legend_lines)
    panel_h = pad * 2 + line_h * n_lines
    out = Image.new("RGB", (w, h + panel_h), "white")
    out.paste(im, (0, 0))
    d = ImageDraw.Draw(out)
    y = h + pad
    for line in title_lines:
        d.text((pad, y), line, font=f_title, fill="black")
        y += line_h
    for num, colour, lines in legend_lines:
        marker(d, (pad + r, y + line_h // 2), num, int(r * 0.8), colour, f_mark)
        for line in lines:
            d.text((text_x, y + line_h // 2), line, font=f_leg, fill="black", anchor="lm")
            y += line_h

    OUT.mkdir(parents=True, exist_ok=True)
    dest = OUT / spec["image"]
    out.save(dest, quality=92)
    print(f"{label_file.name} -> {dest.relative_to(ROOT)} ({w}x{h} photo + legend)")


def main():
    filt = sys.argv[1] if len(sys.argv) > 1 else ""
    for lf in sorted(LABELS.glob("*.yaml")):
        if filt in lf.name:
            render(lf)


if __name__ == "__main__":
    main()
