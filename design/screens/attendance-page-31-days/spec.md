# Attendance page — a 31-day period fits

status: ready
answers: D-1
approved by Ulia: 12–14 Dec 2026
frames: D1-Month31 — drawn at 1710 × 1112

## What it is for
The Timesheets grid must show a whole 31-day pay period at 1710 with no sideways scroll. The build gave each day a fixed width (1434 px for 31 days); the approved design never did.

## Where it lives
Attendance › Timesheets and Missing hours; the same rule for the strip on the profile Attendance tab.

## What to build

- Grid columns: `230px repeat(N, minmax(0,1fr)) 110px` — the person column, N day columns that share what is left, the total column. Nothing in the day area has a width in px.
- The day square stays 26 × 26 and is centred in its column.
- Check at 1710 × 1112 and 1470 × 956: 31 days, no horizontal scroll; week sums stay under their week.
- Profile tab strip: every day of the period is visible, none hide.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `D1-Month31` — picture `images/D1-Month31.png` (2×: `../../renders-2x/attendance-page-31-days/D1-Month31@2x.png`), page `export/D1-Month31.html`, values `../../measurements/attendance-page-31-days/D1-Month31.md`.

The measurements win over the picture; this spec wins over the export.

## States
Loading, empty, no results, error and no permission are the ones of the approved screen this frame changes — they do not change. Long names cut with … as on that screen. The legend follows `attendance-legend-day-off` (one grey item "Day off"); this frame was drawn before that answer and still shows "Holiday".

## Actions
None new.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- No new words.

## Components
Existing: the Attendance grid (approved page, 10 Dec).

## Changes to SPEC
None.

## Needs from the backend
None.
