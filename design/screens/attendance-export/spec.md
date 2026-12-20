# Attendance — Export hours window

status: built
answers: A-ii, D-4
approved by Ulia: 12–14 Dec 2026
frames: A2-Export — drawn at 1710 × 1112

## What it is for
Exports logged time. Attendance and Salary are kept apart: the file has no Rate and no Amount, so the window shows the file exactly as it will be.

## Where it lives
Attendance page › Export (header, top right). Dialog, centred.

## What to build

- Columns of the file and of the preview: Name · Team · Date · From · To · Hours · Overtime · Note. One row for each logged time piece.
- Format is a two-part switch: Excel · CSV.
- Under the preview one quiet line (see Words).
- No Rate, no Amount, no totals in money — anywhere in this window or in the file.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `A2-Export` — picture `images/A2-Export.png` (2×: `../../renders-2x/attendance-export/A2-Export@2x.png`), page `export/A2-Export.html`, values `../../measurements/attendance-export/A2-Export.md`.

The measurements win over the picture; this spec wins over the export.

## States
Default (drawn): the preview shows the first rows of the real file. Toasts, errors and loading are the ones this window has today — nothing new is asked. Long names in the preview cut with ….

## Actions
Export — downloads the file in the picked format and closes the window, as today. Cancel / × / Esc — closes.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- Export hours
- {period} · {view} · {n} people
- Format
- Excel
- CSV
- What’s in the file
- Name
- Team
- Date
- From
- To
- Hours
- Overtime
- Note
- One row for each logged time. Pay isn’t in this file — it’s in Salary.
- Cancel
- Export

## Components
Existing: Dialog, the two-part switch, the frameless table, primary and secondary buttons.

## Changes to SPEC
None.

## Needs from the backend
The export endpoint drops rate and amount and returns one row per logged time piece.

## Built
Built with the round of 14 Dec and pictured; not laid over the frame 1:1.

- **Images of the real screen:** in `built/`: A2 at 1470 and 1710, on the sample company.
