---
status: built
screen: tasks-column-fade
owner: Ulia
updated: 2026-12-15
---

# Tasks — the fade at the bottom of the columns

answers: C1.1 (`1-answers/ANSWERS-2026-12-15.md`)
approved by Ulia: 15 Dec 2026
frames: C1-1-ColumnFade — drawn at 1710 × 1900

## What it is for
The columns on the Tasks page fade out at the bottom the same way as everywhere else in the product.

## Where it lives
Tasks page, the Overdue · Today · Tomorrow · This week columns.

## What to build

- The bottom of a column that has more cards: a 24 px mask from opaque to fully transparent (the product-wide rule).
- The 40 px fade to 80 % drawn on 30 Nov goes.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `C1-1-ColumnFade` — picture `images/C1-1-ColumnFade.png` (2×: `../../handoffs/2026-12-15-answers-from-design/renders-2x/tasks-column-fade/C1-1-ColumnFade@2x.png`), page `export/C1-1-ColumnFade.html`, values `measurements/C1-1-ColumnFade.md`.

The measurements win over the picture; this spec wins over the export.

## States
Loading, empty, error and no permission are those of the approved screen this changes; they don't change.

## Actions
None.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- No new words.

## Components
Existing.

## Changes to SPEC
None.

## Needs from the backend
None.

## Built
Already in the app when the answer came (the column scrolls with the shared fade). **Where to see it:** Tasks › the board. Nothing changed.
