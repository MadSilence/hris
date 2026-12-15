---
status: built
screen: org-chart-remove-manager
owner: Ulia
updated: 2026-12-15
---

# Org chart edit mode — drop to remove the manager

answers: A4 (`1-answers/ANSWERS-2026-12-15.md`)
approved by Ulia: 15 Dec 2026
frames: A4-DropPlace, A4-OverDropPlace — drawn at 1710 × 1112

## What it is for
In edit mode a person can be left with no manager by dragging them onto one place that only shows while dragging.

## Where it lives
Organization › Org chart › Edit reporting lines (edit mode).

## What to build

- While a person card is being dragged, a drop place shows **pinned to the bottom centre of the chart viewport** (position absolute in the viewport, bottom 24, centred), not in chart coordinates — it stays in view however the chart is scrolled or zoomed, so it is reachable when someone from the bottom of a long chart is dragged.
- The place: height 56, padding 0 24, radius 16, 1.5 px dashed `--border-strong`, background `--surface-card`, `--shadow-1`, icon user-remove-01 20 + text 14/20 500 `--text-secondary`, gap 8.
- Card over the place: `--accent-subtle` background, `--accent-ring` border, `--accent-text` text and icon; the manager card under the pointer is no longer highlighted.
- Drop on it: the person has no manager and moves to the "No manager" group of the chart (existing). Toast "Manager removed · Undo".
- Not dragging: no place at all.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `A4-DropPlace` — picture `images/A4-DropPlace.png` (2×: `../../handoffs/2026-12-15-answers-from-design/renders-2x/org-chart-remove-manager/A4-DropPlace@2x.png`), page `export/A4-DropPlace.html`, values `measurements/A4-DropPlace.md`.
- `A4-OverDropPlace` — picture `images/A4-OverDropPlace.png` (2×: `../../handoffs/2026-12-15-answers-from-design/renders-2x/org-chart-remove-manager/A4-OverDropPlace@2x.png`), page `export/A4-OverDropPlace.html`, values `measurements/A4-OverDropPlace.md`.

The measurements win over the picture; this spec wins over the export.

## States
Only in edit mode while dragging. Zoom controls stay bottom right; the place never covers them (centred).

## Actions
Drag over → lights up. Drop → manager removed, toast with Undo. Esc or drop elsewhere → nothing changes.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- Drop here to remove the manager
- Manager removed · Undo

## Components
**New:** the drop place (values in the measurements, element `.a4-bar`).

## Changes to SPEC
None — existing tokens only.

## Needs from the backend
Setting a person's manager to none (existing "No manager" group).

## Built
Built 15 Dec, not yet seen live. **Where to see it:** Org chart › Edit › drag a person. Code: `components/modules/organization/orgChart/OrgChartContainer.tsx`.
- **Differs from the design:** none intended. The drop place shows for the whole drag and lights while the pointer is over it; the toast reads "Manager removed". The chart now shows active people only (D5.6).
- **Images of the real screen:** owed after the walk.
