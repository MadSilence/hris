---
status: built
screen: public-holidays-own-calendar
owner: Ulia
updated: 2026-12-22
---

# Make your own calendar

Added 2026-12-22 — approved by Ulia (every frame here has a green Done on board "noddo · Public holidays").

## What it is for
A company makes a calendar of its own: empty, or starting from a country's holidays.

## Where it lives
A centred window, 520 wide, from **Make your own calendar** — the footer of Add calendars and the bottom of every calendar list. Then the new calendar's page.

## Layout
- **The window** (35): title "Make your own calendar" · **Name** (focused) · **Icon** — ten round icons, one picked (calendar by default; star, globe, sun, flag, gift, plane, briefcase, building, people) · **Start from** — "An empty calendar" by default; its list (35a): An empty calendar · Your calendars · All countries; hint "Start empty, or take a country's holidays and change them." · Cancel · **Make calendar**.
- No name (35b): the field turns red and says "Enter a name". A name another calendar of the company already has (49): "You already have a calendar with this name".
- **The new calendar's page** (36): the icon and the name, the chip **Custom**; top-right an icon button Duplicate and the primary **Add holidays**; tabs Holidays · People {n} · Details. Empty: one note line — "No holidays yet. Click a day in the calendar or press Add holidays." — and the empty year.
- **Add holidays** (37), 720 wide: one line per holiday — **Name** · **Date** (the approved date picker; for several days in a row, the first and the last) · **Length** (Full day / Half day) · × to take the line off — and **Add another**. Hint: "For several days in a row, pick the first and the last one. A half day off is always the afternoon." Cancel · **Add {n} holidays** ("Add 1 holiday"). An empty line is not counted. Opened by clicking a day, the first line has that date.
- With holidays (38): the totals strip appears (holidays in the year · on working days · on weekends · the next holiday).

## States
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/public-holidays-own-calendar/`, every element measured in `../../measurements/public-holidays-own-calendar/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| 35-OwnWindow | 35 · Make your own calendar — a name, and what to start from | `images/35-OwnWindow.png` |
| 35a-OwnStartFrom | 35a · Start from: empty, one of your calendars or any country | `images/35a-OwnStartFrom.png` |
| 35b-OwnNoName | 35b · No name — the field says so | `images/35b-OwnNoName.png` |
| 36-OwnEmpty | 36 · The new calendar is open and empty — click a day or press Add holidays | `images/36-OwnEmpty.png` |
| 37-OwnAddHoliday | 37 · Add holidays — several at once, a line for each | `images/37-OwnAddHoliday.png` |
| 38-OwnFilled | 38 · A few holidays in — the totals appear; nobody has this calendar yet | `images/38-OwnFilled.png` |
| 49-OwnNameTaken | 49 · Make your own calendar — the name is already used | `images/49-OwnNameTaken.png` |

States every page of this feature shares, not redrawn per screen: **loading** — skeletons in the same places (frame 5 of `public-holidays-calendars`); **could not load** — only the message with Try again (frame 7 there); **no permission** — the product's no-access page; **long content** — names wrap to a second line and the row grows (frame 46 there); **with the AI panel open** — the content takes the width left (frames 8 and 9b).

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Make calendar | the window | creates the calendar (with the country's holidays when one was picked) and opens its page; nobody has it yet | no |
| Add holidays | header / a click on a day | the Add holidays window | no |
| Add {n} holidays | the window | adds them; time off from today on is counted again | no |

## Rules
- An own calendar may be empty; its people then simply have no public holidays from it.
- Editing and deleting one holiday: `public-holidays-custom-calendar`. Name, icon, the weekend rule and Delete: `public-holidays-details`.
- An own calendar holds dates only. No repeating rules ("the first Monday of March every year") for launch.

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

- **Where to see it:** Settings › Public holidays › Make your own calendar.
- **Differs from the design:**
  - The window asks before closing with something filled in.
  - The first day is the shared date field, its icon on the left.
