# Org chart — Fit to screen

status: built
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

---

## Built
- **Where to see it:** `/organization/chart`, the rail's Fit to screen. Code: `components/modules/organization/orgChart/OrgChartContainer.tsx`, `utils/chartFit.ts`.
- **Differs from the design:** Fit frames the top person and their reports at up to 100 %; other roots and the No manager group stay where they stand, off the frame. The branch pill counts everyone under a person (any depth) everywhere on the People chart, not only at Fit. The minimap shows whenever a branch is folded or the chart does not fit; it draws the whole company laid out open, so its mark is the cards on screen found in that layout, not the screen's exact rectangle; a press on it opens the way to the nearest card and centres it rather than panning. In Departments / Teams the pill still counts sub-units. The rail's hint now reads "The top two levels; the map shows the rest."
- **Images of the real screen:** in `built/`: DO2 at 1470 and 1710, on the sample company.
