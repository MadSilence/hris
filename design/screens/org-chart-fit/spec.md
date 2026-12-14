# Org chart — Fit to screen

status: ready
answers: DO-2
approved by Ulia: 12–14 Dec 2026
frames: DO2-FitTwoLevels — drawn at 1710 × 1112

## What it is for
Fit to screen must give a chart a person can read, not the whole company shrunk to dots.

## Where it lives
Organization › Org chart › the Fit to screen button of the tool column.

## What to build

- Fit to screen opens **two levels only**: the top person and their direct reports.
- Each second-level card keeps its branch pill with the branch’s head count ("214 ⌄", chevron icon), as on the approved chart. The pill opens the branch.
- The minimap (bottom right, above the zoom, as approved in OC32) shows the whole company and marks the part on screen.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `DO2-FitTwoLevels` — picture `images/DO2-FitTwoLevels.png` (2×: `../../renders-2x/org-chart-fit/DO2-FitTwoLevels@2x.png`), page `export/DO2-FitTwoLevels.html`, values `../../measurements/org-chart-fit/DO2-FitTwoLevels.md`.

The measurements win over the picture; this spec wins over the export.

## States
Loading, empty, no results, error and no permission are the ones of the approved screen this frame changes — they do not change. Long names cut with … as on that screen. A company with one level: Fit shows that level.

## Actions
Fit to screen — collapses to two levels and centres them. The pill opens its branch (as today).

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- No new words.

## Components
Existing: org card, branch pill, minimap, zoom.

## Changes to SPEC
None.

## Needs from the backend
None.
