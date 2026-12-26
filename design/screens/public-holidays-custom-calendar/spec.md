---
status: built
screen: public-holidays-custom-calendar
owner: Ulia
updated: 2026-12-22
---

# An own calendar or a copy — editing holidays

Added 2026-12-22 — approved by Ulia (every frame here has a green Done on board "noddo · Public holidays").

## What it is for
An admin adds, changes and deletes holidays in a calendar the company owns.

## Where it lives
Settings › Public holidays › {calendar} with the chip **Custom**.

## Layout
- As a country's calendar, with: the chip **Custom**; top-right an icon button **Duplicate** and the primary **Add holidays** (`public-holidays-own-calendar` § Add holidays).
- **Calendar view**: pointing at a holiday shows its card with a pencil and a red bin on the right of the name (11c); a click on the holiday opens **Edit holiday** at once. A break of several days is one card ("Summer break · 2–13 August · 12 days") and one window (13).
- **List view** (12c): on the row under the pointer a pencil and a red bin (always visible on touch). No ⋯ menu.
- **Edit holiday** (12), window 520: Name · Date (hint "For several days in a row, pick the first and the last one.") · Length: Full day / Half day (hint "A half day off is always the afternoon.") · on the left **Delete** (red text) · Cancel · **Save**.
- **Delete a holiday** (12b), window 560: "Delete St. John's Day?" · "**Thu, 24 June 2027** becomes a working day" · "**33 people** lose this day off" · "**3 people** have time off that day. It takes 1 more day from their balance" · Cancel · **Delete** (red).

## States
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/public-holidays-custom-calendar/`, every element measured in `../../measurements/public-holidays-custom-calendar/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| 11c-CustomDayCard | 11c · Point at a holiday — a card with edit and delete | `images/11c-CustomDayCard.png` |
| 12-EditHoliday | 12 · Click a holiday — this window opens; Add holiday uses the same one | `images/12-EditHoliday.png` |
| 12b-DeleteHoliday | 12b · Delete asks first — what changes, line by line, as in Archive a policy | `images/12b-DeleteHoliday.png` |
| 12c-CustomListMenu | 12c · List view — the same: point at a row for the icons, click it to edit | `images/12c-CustomListMenu.png` |
| 13-ManyDays | 13 · A long break — one card for all its days | `images/13-ManyDays.png` |

States every page of this feature shares, not redrawn per screen: **loading** — skeletons in the same places (frame 5 of `public-holidays-calendars`); **could not load** — only the message with Try again (frame 7 there); **no permission** — the product's no-access page; **long content** — names wrap to a second line and the row grows (frame 46 there); **with the AI panel open** — the content takes the width left (frames 8 and 9b).

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Save | Edit holiday | saves that one holiday; time off from today on is counted again | no |
| Delete | card / row / Edit holiday | asks first (12b) | yes |

## Rules
- No Archive button in the header.
- A holiday is saved one at a time (TASKS T-9: today the code saves a whole year at once).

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

- **Where to see it:** Settings › Public holidays › an own calendar.
- **Differs from the design:**
  - Delete a holiday is the shared confirmation, narrower than the drawn 560.
  - The "becomes a working day" line is left out when the holiday falls only on days the company does not work.
  - The day's field is the shared date field, its icon on the left.
