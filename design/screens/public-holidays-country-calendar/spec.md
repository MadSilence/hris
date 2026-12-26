---
status: built
screen: public-holidays-country-calendar
owner: Ulia
updated: 2026-12-22
---

# A country's calendar

Added 2026-12-22 — approved by Ulia (every frame here has a green Done on board "noddo · Public holidays").

## What it is for
Anyone who may open Settings › Public holidays looks at a country's official holidays. They cannot be changed here.

## Where it lives
Settings › Public holidays › {country}.

## Layout
- Trail; the round flag 32 and the country's name centred, the chip **Official**; top-right the primary **Make a copy to edit**. Tabs: **Holidays** · **People {n}** · **Details**.
- A strip of totals: **{n}** holidays in {year} · **{n}** on working days · **{n}** on weekends · the next holiday's date with "next holiday, {name}".
- One card: the year stepper ‹ 2027 › on the left, the one switch **Calendar / List** on the right.
  - **Calendar** (9): twelve months, four in a row; a holiday is a filled accent circle, one that falls on a weekend a pale one; legend "Day off · Falls on a weekend".
  - **List** (10): Date · Holiday · Day · Length; weekend days paler.
- Pointing at a holiday shows its card (11): name, "Thursday, 24 June · Full day". No pencil or bin; a click does nothing.
- **A moved holiday** (11d): where the country's rule moves a holiday off a weekend, the day off is the moved date and its card has one more quiet line: "Moved from Sun, 26 Dec". Outside this page (Time off, the company calendar) only the day off itself is shown, as built.
- **Make a copy to edit** (11b), window 520: "Make a copy of Lithuania" · "In a copy you can add, change and delete holidays. It no longer follows the official list." · Name ("Lithuania · Acme") · a switch "Move everyone from Lithuania to the copy" (on by default) with "{n} people. Otherwise nobody has it yet." · Cancel · **Make a copy**.
- With the AI panel open (9b): three months in a row; the totals strip keeps four figures.

## States
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/public-holidays-country-calendar/`, every element measured in `../../measurements/public-holidays-country-calendar/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| 9-Year | 9 · Calendar view — the year steps on the left, one switch on the right | `images/9-Year.png` |
| 9b-CalendarAI | 9b · A calendar’s page with the AI panel open — three months in a row | `images/9b-CalendarAI.png` |
| 10-List | 10 · List view — date, holiday, day; weekends paler | `images/10-List.png` |
| 11-DayCard | 11 · Point at a holiday — its name and date, nothing to edit here | `images/11-DayCard.png` |
| 11b-CopyWindow | 11b · Make a copy to edit | `images/11b-CopyWindow.png` |
| 11d-MovedCard | 11d · A holiday moved by the country’s rule — its card says where from | `images/11d-MovedCard.png` |

States every page of this feature shares, not redrawn per screen: **loading** — skeletons in the same places (frame 5 of `public-holidays-calendars`); **could not load** — only the message with Try again (frame 7 there); **no permission** — the product's no-access page; **long content** — names wrap to a second line and the row grows (frame 46 there); **with the AI panel open** — the content takes the width left (frames 8 and 9b).

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Make a copy to edit | top-right | the window; the copy is an own calendar (`public-holidays-custom-calendar`) | no |
| ‹ › | the year | another year (`public-holidays-other-years`) | no |

## Rules
- No Archive button in the header; removing lives in Details.
- No search in the list (a year has about 16 rows).

## Words
Every string of every frame: `words.md` (English, sentence case, as drawn). Reuse them word for word. Counts have both forms ("1 person" / "{n} people", "1 holiday" / "{n} holidays", "Add calendar" / "Add {n} calendars"). Sample names, dates and numbers are example data.

## Values
All values are in `measurements/` with their tokens; the spec wins over the export, measurements win over pictures. Frames are drawn at 1710×1112 (MacBook Air 15) unless the table says otherwise.

## Changes to SPEC
None.

## New components
None: built from the Settings page layout, the list rows, the windows and the fields that exist.

## Answered after the package
Ulia, 22 Dec 2026.

- The counts and the year a calendar opens on are the **current year**, so the count and the next holiday belong together; the frames show 2027 as sample data.

## Open points
None.

---

## Built

- **Where to see it:** Settings › Public holidays › a country's calendar.
- **Differs from the design:**
  - Calendar / List is the shared segmented control.
  - A half day has a mark of its own, a circle with its lower half tinted, and a line in the legend: no frame draws one.
  - A year's months and the mark of the company's default stand a few px off the frame.
