---
status: built
screen: public-holidays-add-calendars
owner: Ulia
updated: 2026-12-22
---

# Add calendars

Added 2026-12-22 — approved by Ulia (every frame here has a green Done on board "noddo · Public holidays").

## What it is for
An admin adds one or several countries' calendars at once.

## Where it lives
A centred window, 560 wide, from **Add calendar** on Settings › Public holidays.

## Layout
- Title "Add calendars"; the search field "Find a country" (the list filters as you type).
- The list scrolls inside the window: group **Where your people live** (each row: flag, country, "{n} people · {n} holidays") and then **All countries** A–Z ("{n} holidays"; a country with regions: "{n} holidays + regional"; one the company already has: "Added").
- A click ticks a row (accent-subtle background, a tick on the right); several can be ticked.
- A country **with regions**: the click opens a field under the row (21). Its list has **National holidays only** and every region with its number of holidays; **several can be ticked** (21a). The picked ones stand in the field as chips with ×; the row says "{n} regions" (21b). Each region becomes its own calendar: "Germany · Bavaria", "Germany · Berlin".
- Footer: on the left **Make your own calendar** (`public-holidays-own-calendar`); on the right Cancel · **Add calendar** / **Add {n} calendars**.

## States
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/public-holidays-add-calendars/`, every element measured in `../../measurements/public-holidays-add-calendars/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| 20-AddCalendars | 20 · Add calendars — several countries at once, first the ones where people live | `images/20-AddCalendars.png` |
| 21-Region | 21 · Click a country with regions — the region is picked right there | `images/21-Region.png` |
| 21a-RegionPicked | 21a · Several regions can be ticked — each one becomes its own calendar | `images/21a-RegionPicked.png` |
| 21b-RegionsDone | 21b · Two regions picked: Germany · Bavaria and Germany · Berlin will be added | `images/21b-RegionsDone.png` |
| 22-SourceDown | 22 · The holidays did not load | `images/22-SourceDown.png` |

States every page of this feature shares, not redrawn per screen: **loading** — skeletons in the same places (frame 5 of `public-holidays-calendars`); **could not load** — only the message with Try again (frame 7 there); **no permission** — the product's no-access page; **long content** — names wrap to a second line and the row grows (frame 46 there); **with the AI panel open** — the content takes the width left (frames 8 and 9b).

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Add {n} calendars | footer | adds them with this year's and next year's holidays; people get them by the company's way | no |
| Make your own calendar | footer left | the Make your own calendar window | no |
| Try again | 22 | loads the holidays again | no |

## Rules
- The holidays could not be loaded (22): a red line on top of the list — "We couldn't load the holidays of Portugal. Try again, or make this calendar by hand." — and the main button becomes **Try again**. See TASKS T-2: this should almost never happen.
- No Russia in the list.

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

- **Where to see it:** Settings › Public holidays › Add calendar, and every calendar field.
- **Differs from the design:**
  - The company's own country stands only under "Your company's country", not again in the full list.
  - While typing, the group headings go; a country found by its region is a grey heading over the regions.
  - When the source does not answer, the red line names the country only if one was ticked.
- **Images of the real screen:** none yet.
