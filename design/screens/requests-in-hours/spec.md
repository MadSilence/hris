# Policy wizard › Requests — Hours

status: built
answers: U1 (`1-answers/ANSWERS-2026-12-23.md`)
approved by Ulia: 23 Dec 2026
frames: TT-43a-RequestsHours — drawn at 1710 × 1112

## What it is for
A policy counted in hours lets people ask for part of a day in hours.

## Where it lives
Policy wizard › Requests (TT-08), only when "Count in" is Hours.

## What to build

- A third picture card **Hours** — "A few hours of a day too" (caption "Mon, 2 hours"). Not shown for a policy counted in days.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `TT-43a-RequestsHours` — picture `images/TT-43a-RequestsHours.png`, page `export/TT-43a-RequestsHours.html`, values `measurements/TT-43a-RequestsHours.md`.

The measurements win over the picture; this spec wins over the export. Sidebar, AI tab and page shell are the approved ones (`DESIGN_SYSTEM.md` § 5) and are not part of this change.

## States
Loading, empty, error and no permission are those of the approved screen this changes; they don't change.

## Actions
Pick → the smallest part becomes hours.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- Hours
- A few hours of a day too
- Mon, 2 hours

## Components
Existing: picture card.

## Changes to SPEC
None.

## Needs from the backend
None.

## Built
- **Where to see it:** Settings › Time off › a policy counted in hours › Requests.
- **Laid over its frames** at 1710 × 1112; 1470 × 956 not compared.
