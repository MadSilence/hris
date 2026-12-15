# Reports — the people behind a number

status: built
answers: DR-1
approved by Ulia: 12–14 Dec 2026
frames: DR1-Everyone — drawn at 1710 × 1112

## What it is for
Clicking a number in a report shows who is behind it. Everyone is shown — no cap.

## Where it lives
The opened report window › a bar or a number › the people list (replaces the report body, back arrow top left).

## What to build

- The list holds all the people behind the number and scrolls inside the window. There is no "Showing N of M" line and no limit of 50.
- "Open in People" stays top right, as approved (Analytics N09).
- Header: back arrow · "{n} people in {group}" · second line "{report} · {date}".

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `DR1-Everyone` — picture `images/DR1-Everyone.png` (2×: `../../renders-2x/report-people-list/DR1-Everyone@2x.png`), page `export/DR1-Everyone.html`, values `../../measurements/report-people-list/DR1-Everyone.md`.

The measurements win over the picture; this spec wins over the export.

## States
Loading, error and no permission: as the approved list (Analytics N09). Long names cut with ….

## Actions
A row opens the person’s profile. Open in People opens People with the same filter. Back returns to the report.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- {n} people in {group}
- {report} · {date}
- Open in People
- Name
- Job title
- Office
- Start date
- You see the people you have access to.

## Components
Existing: report window, frameless table, avatar 22.

## Changes to SPEC
None.

## Needs from the backend
The endpoint returns everyone (paged for the scroll), not the first 50.

## Built
- **Where to see it:** any opened report › a number in its table. Code: `components/modules/reports/window/ReportPeopleView.tsx`; the server's drill-down (`ReportService.drilldown`) returns every id.
- **Differs from the design:** the list is in the order the server pages it — by last name, then first name — not A–Z by first name: sorting on the screen would move rows the reader has already scrolled past each time the next page of 100 arrives. Two grey skeleton rows stand at the end while the next page loads.
- **Images of the real screen:** not yet — owed with the first live run.
