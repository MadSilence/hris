---
status: built
screen: public-holidays-other-years
owner: Ulia
updated: 2026-12-22
---

# A calendar in other years

Added 2026-12-22 — approved by Ulia (every frame here has a green Done on board "noddo · Public holidays").

## What it is for
What the Holidays tab shows for the next year, a year that has ended, and a year a country has not announced.

## Where it lives
A calendar's page, Holidays tab, the year stepper.

## Layout
- **Your own calendar, next year** (45): the note "No holidays in 2028 yet." with the primary small button **Copy from 2027**, then the empty year. Copy brings the same names on the same dates.
- **A year that has ended** (45a): the note "2026 has ended, so its holidays can't be changed."; the holidays are shown; there is no **Add holidays** button and a holiday's card has no pencil or bin.
- **A country's calendar, a year not announced** (45b): the note "The holidays of 2029 are not announced yet. noddo adds them as soon as they are." and the empty year.

## States
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/public-holidays-other-years/`, every element measured in `../../measurements/public-holidays-other-years/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| 45-NextYear | 45 · Your own calendar, next year — empty, one button copies the holidays | `images/45-NextYear.png` |
| 45a-PastYear | 45a · A year that has ended — only to look at | `images/45a-PastYear.png` |
| 45b-YearNotYet | 45b · A country’s calendar — a year that is not announced yet | `images/45b-YearNotYet.png` |

States every page of this feature shares, not redrawn per screen: **loading** — skeletons in the same places (frame 5 of `public-holidays-calendars`); **could not load** — only the message with Try again (frame 7 there); **no permission** — the product's no-access page; **long content** — names wrap to a second line and the row grows (frame 46 there); **with the AI panel open** — the content takes the width left (frames 8 and 9b).

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Copy from {year} | 45 | copies last year's holidays into this year; they can then be edited | no |

## Rules
- A country's years fill by themselves; nobody loads them by hand.

## Words
Every string of every frame: `words.md` (English, sentence case, as drawn). Reuse them word for word. Counts have both forms ("1 person" / "{n} people", "1 holiday" / "{n} holidays", "Add calendar" / "Add {n} calendars"). Sample names, dates and numbers are example data.

## Values
All values are in `measurements/` with their tokens; the spec wins over the export, measurements win over pictures. Frames are drawn at 1710×1112 (MacBook Air 15) unless the table says otherwise.

## Changes to SPEC
None.

## New components
None: built from the Settings page layout, the list rows, the windows and the fields that exist.

## Open points
None.

---

## Built

- **Where to see it:** Settings › Public holidays › a calendar, the year stepper.
- **Differs from the design:**
  - "Copy from {year}" shows only when the year before has holidays.
- **Laid over its frames** at 1710 × 1112; 1470 × 956 not compared.
