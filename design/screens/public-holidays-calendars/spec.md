---
status: built
screen: public-holidays-calendars
owner: Ulia
updated: 2026-12-22
---

# Settings › Public holidays — Calendars

Added 2026-12-22 — approved by Ulia (every frame here has a green Done on board "noddo · Public holidays").

## What it is for
An admin sees every holiday calendar the company uses and the company days off, opens one, and adds more.

## Where it lives
Settings › Public holidays, first tab **Calendars**; the second tab is **Who gets what** (`public-holidays-who-gets-what`). Only people who may change holiday calendars reach the page; everyone else gets the product's usual no-access page (not redrawn here). The very first opening shows `public-holidays-first-opening` instead.

## Layout
- The Settings trail top-left (Settings › Public holidays); the title centred; top-right an icon button **Download** (all calendars to a spreadsheet, as built) and the primary **Add calendar** (plus icon).
- Tabs: **Calendars {n}** · **Who gets what**. {n} counts calendars, not the Company days off row.
- One card, 1000 wide, rows divided by hairlines:
  1. **Company days off** — always the first row (see `company-days-off`). Empty: the line "Days when nobody works, in every country. Add them once, for everyone." and **Add day off**. Filled: the same figures as a calendar row.
  2. The **company's calendar**, with the chip **Company default**.
  3. Every other calendar **A–Z by name**, countries and the company's own calendars together.
- A calendar row: round flag 32 (an own calendar: its icon in an accent-subtle circle) · name · under it who has it ("Vilnius office and everyone without an office", "People who live in Denmark", "Picked person by person", "Everyone") · **{n}** holidays in {year} · **{n}** people / person · the next holiday's date with "next holiday" under it · a chevron. The whole row opens the calendar.
- From 10 calendars a search row stands on top of the card ("Find a calendar", frame 3).
- A long name wraps to a second line and the row grows (frame 46); nothing is cut.

## States
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/public-holidays-calendars/`, every element measured in `../../measurements/public-holidays-calendars/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| 1-Rows | 1 · Calendars — default first, then A–Z | `images/1-Rows.png` |
| 3-ManyCalendars | 3 · 24 calendars — default first, the rest A–Z | `images/3-ManyCalendars.png` |
| 4-NothingFound | 4 · Search found nothing | `images/4-NothingFound.png` |
| 5-Loading | 5 · Loading | `images/5-Loading.png` |
| 6-Empty | 6 · First day — the company’s country is already there | `images/6-Empty.png` |
| 6b-AllRemoved | 6b · Every calendar deleted — ready ones to add back | `images/6b-AllRemoved.png` |
| 6c-NoOffices | 6c · No calendars and no offices — one line: add the calendar of the company’s country | `images/6c-NoOffices.png` |
| 7-Error | 7 · Could not load | `images/7-Error.png` |
| 8-AIPanel | 8 · With the AI panel open | `images/8-AIPanel.png` |
| 46-LongNames | 46 · Main page with long names | `images/46-LongNames.png` |

States every page of this feature shares, not redrawn per screen: **loading** — skeletons in the same places (frame 5 of `public-holidays-calendars`); **could not load** — only the message with Try again (frame 7 there); **no permission** — the product's no-access page; **long content** — names wrap to a second line and the row grows (frame 46 there); **with the AI panel open** — the content takes the width left (frames 8 and 9b).

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Open a calendar | a row | its page: `public-holidays-country-calendar` or `public-holidays-custom-calendar` | no |
| Add calendar | top-right | the Add calendars window (`public-holidays-add-calendars`) | no |
| Add day off | Company days off row | the Add a company day off window (`company-days-off`) | no |
| Add | a suggested country (6b, 6c) | adds that country's calendar and gives it out by the company's way | no |
| Add all 3 | the note of 6b | adds every suggested calendar | no |
| Download | top-right | exports all calendars (as built) | no |
| Try again | 7 | loads the page again | no |

## Rules
- **No calendars at all** is never a bare page. With offices (6b): the note "No calendars now, so nobody has public holidays. These fit your company and offices." with **Add all 3**, then one suggested row per country (flag, name, why it fits, holidays in the year, **Add**). Without offices (6c): one row for the company's country — "No calendars yet, so nobody has public holidays. Start with your company's country." and the primary **Add**. A button beside a country never repeats the country's name.
- First day (6): the company's country is already there, with the note "noddo added the holidays of Lithuania, your company's country. Have people in other countries? Add their calendars too."
- With the AI panel open (8) the card takes the width left; rows keep their parts.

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

- **Where to see it:** Settings › Public holidays › Calendars.
- **Differs from the design:**
  - The row's name is 15/22 semibold: the system has no 16/24 role.
  - The note about the calendar noddo added shows while the company's own country is its only calendar and nobody else works there yet.
- **Images of the real screen:** none yet.
