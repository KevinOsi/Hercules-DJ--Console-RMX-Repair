# Photos and labels

- `images/originals/`: the original photos, byte-for-byte, never edited.
- `images/labels/`: one YAML file per photo, listing the labels (text, plus pixel coordinates for each box or point).
- `images/annotated/`: labelled copies generated from the two above. Full resolution, with a numbered legend added underneath so no part of the photo is covered by text.

The labels are plain text, so they're easy to review and correct in a pull request. To regenerate:

```sh
pip install pillow pyyaml
python3 tools/annotate.py          # all photos
python3 tools/annotate.py 04       # only photos whose label file contains "04"
```

Label format:

```yaml
image: 04-top-board-component-side.jpg
title: Top board, component side
labels:
  - text: Main MCU - Etoms ET44M210Q
    box: [1378, 405, 1502, 582]   # x1, y1, x2, y2 in original-photo pixels
    at: [1530, 600]               # optional: where the number marker goes
  - text: Faceplate screws
    points: [[85, 85], [2112, 80]]
```

Find coordinates by hovering over the photo in any image editor (GIMP, Paint, Photoshop) and reading the pixel position.

## Adding photos
- Shoot straight on, in even light, at full resolution.
- Remove location (GPS) data before committing.
- Name files `NN-short-description.jpg` so they sort in assembly order.
