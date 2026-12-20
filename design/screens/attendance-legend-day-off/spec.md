# Attendance page — legend and hover

status: built
answers: 14 Dec · 3
approved by Ulia: 12–14 Dec 2026
frames: Q3-Timesheets, Q3-MissingHours — drawn at 1710 × 1112

## What it is for
A simpler legend, and no editing look on a page that doesn’t edit.

## Where it lives
Attendance › Timesheets and Missing hours.

## What to build

- Legend: weekends and holidays are **one** item — the grey day "Day off". There are no separate "Weekend" and "Holiday" items. On both tabs.
- A holiday’s name still shows on hover (tooltip, as on the frame: "Mon, 30 Nov – Tue, 1 Dec · St Andrew’s Day, National Day").
- No hover lift on this page: the lift (3 px) belongs only to the profile’s Attendance tab, where a day can be edited.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `Q3-Timesheets` — picture `images/Q3-Timesheets.png` (2×: `../../renders-2x/attendance-legend-day-off/Q3-Timesheets@2x.png`), page `export/Q3-Timesheets.html`, values `../../measurements/attendance-legend-day-off/Q3-Timesheets.md`.
- `Q3-MissingHours` — picture `images/Q3-MissingHours.png` (2×: `../../renders-2x/attendance-legend-day-off/Q3-MissingHours@2x.png`), page `export/Q3-MissingHours.html`, values `../../measurements/attendance-legend-day-off/Q3-MissingHours.md`.

The measurements win over the picture; this spec wins over the export.

## States
Loading, empty, no results, error and no permission are the ones of the approved screen this frame changes — they do not change. Long names cut with … as on that screen.

## Actions
None new.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- Logged
- Overtime
- No hours
- Time off
- Day off
- Today

## Components
Existing: legend, day square, tooltip.

## Changes to SPEC
None.

## Needs from the backend
None.

---

## Built
- **Where to see it:** Attendance › Timesheets and Missing hours: `overview/AttendanceLegend.tsx`; the lift in `grid/DayRow.tsx`.
- **Differs from the design:**
  - None. The squares are 14 with the product's glyph radius (4, the frame's 5).
- **Images of the real screen:** in `built/`: Q3 at 1470 and 1710, on the sample company.
