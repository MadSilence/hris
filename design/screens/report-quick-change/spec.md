# Opened report — quick change from the header

status: ready
answers: 14 Dec · 9 (RR-3)
approved by Ulia: 12–14 Dec 2026
frames: Q9-HeaderHover — drawn at 1710 × 1112

## What it is for
A reader changes the split, the date or who the report is for without opening the editor.

## Where it lives
The opened report window, its header.

## What to build

- While the pointer is over the header, one row of chips shows under the name and the subtitle: "Split by {field}", the date, and who it is for.
- Each chip is a pill 32 high with a chevron and opens its own list (the single-choice menu).
- Pointer away: the header is calm — name, Live, subtitle. Edit and ⋯ stay as they are.
- Without a pointer (Ulia, 14 Dec): the chips show while anything in the header has keyboard focus, and always on touch screens.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `Q9-HeaderHover` — picture `images/Q9-HeaderHover.png` (2×: `../../renders-2x/report-quick-change/Q9-HeaderHover@2x.png`), page `export/Q9-HeaderHover.html`, values `../../measurements/report-quick-change/Q9-HeaderHover.md`.

The measurements win over the picture; this spec wins over the export.

## States
Loading, empty, no results, error and no permission are the ones of the approved screen this frame changes — they do not change. Long names cut with … as on that screen. A reader without the right to change the view: no chips.

## Actions
What a quick change does is unchanged (RR-3, package of 11 Dec). This answer only sets how a reader starts it.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- Split by {field}
- {date}
- {who}

## Components
Existing: filter pill 32, single-choice menu.

## Changes to SPEC
None.

## Needs from the backend
None.
