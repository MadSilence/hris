---
status: built
screen: attendance-holidays
owner: Ulia
updated: 2026-12-11
---

# Attendance — public holidays as days off

## What it is for
A public holiday is a day off, not a pill in the row: the day is grey like a weekend, no text; its name on hover; the legend gets "Holiday". Same on the profile tab. Approved 11 Dec (H1). Replaces the tiny "Chris…" pills (AT-L5).

## Where it lives
Attendance page (Timesheets and Missing hours) and the profile Attendance tab.

## Frames
| Frame | Size | What it shows (board title, word for word) |
|---|---|---|
| `H1-HolidayDayOff` — `export/H1-HolidayDayOff.html`, `images/H1-HolidayDayOff.png` | 1710×1112 | Holidays · A: a holiday is a day off — the day is grey like a weekend, no text in the row; its name on hover (here 30 Nov – 1 Dec). The legend gets “Holiday” |

## Layout
- The holiday day column: --surface-subtle like a weekend, no square outline, no text. Several holiday days in a row join like the weekend block.
- Hover: tooltip "Mon, 30 Nov – Tue, 1 Dec · St Andrew’s Day, National Day" (dates, then the names).
- Legend: a "Holiday" entry next to Weekend (or "Weekend or holiday" in the tab legend, AT-K00).

## States
States this change does not touch stay exactly as the built screen and its approved spec.

| State | What the reader sees | Image |
|---|---|---|
| All | Unchanged from the shipped page; only how a holiday day looks. | H1-HolidayDayOff |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Hover a holiday | Grid | Tooltip with dates and names | No |

## Words
Every string is in `words.md` next to this spec (word for word from the frames). Sample names and dates are sample data.

## Values
See measurements. Exact values of every element (position, size, font, colour with its token, border, radius, padding, gap, shadow, icon by Hugeicons name): `measurements/attendance-holidays/<frame>.md`.

## Changes to SPEC
None.

## New components
None.

## Open questions
None.

---

## Built
- **Where to see it:** Sidebar › Attendance (Timesheets and Missing hours), and Profile › Attendance. Code: `components/modules/attendance/grid/DayRow.tsx` (the grey day and its hover), `lib/dayCells.ts` (`holidayRun`, the run of holiday days and their names), `overview/AttendanceLegend.tsx`.
- **Differs from the design:** The page has no Weekend legend entry, so "Holiday" sits between Time off and Today. The Missing hours legend has no Holiday entry (it keeps its own four). On the profile tab each holiday is its own grey square, as the weekend is there, not one joined block. A holiday on which hours were logged keeps the grey, with its square on it.
- **Images of the real screen:** in `built/`: H1 at 1440 and 1470, the Attendance page on the demo company.
