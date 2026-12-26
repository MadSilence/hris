---
status: built
screen: company-days-off
owner: Ulia
updated: 2026-12-22
---

# Company days off

Added 2026-12-22 — approved by Ulia (every frame here has a green Done on board "noddo · Public holidays").

## What it is for
Days when the whole company does not work — added once, for everyone, on top of whatever calendar a person has.

## Where it lives
The first row of Settings › Public holidays › Calendars, its own page, and a person's Time off.

## Layout
- **The row** (30 empty, 32 filled): the building icon in an accent-subtle circle, "Company days off"; empty — "Days when nobody works, in every country. Add them once, for everyone." and **Add day off**; filled — "Everyone, on top of any calendar" and the figures: days in the year · people · the next day off.
- **Add a company day off** (31), window 520: Name · Date (hint "For several days in a row, pick the first and the last one.") · Length: Full day / Half day · a switch **Repeat every year** · two lines of what it touches: "**63 people** get it on top of their own calendar" · "**6 people** have time off then. These days go back to their balance" · Cancel · **Add day off**.
- **The page** (33): as an own calendar's page without tabs, chip or Duplicate; under the title "Everyone gets these days, on top of any calendar"; totals; the year; top-right **Add day off**. A break of several days is one card.
- **In a person's year window** (34): company days off are an outlined accent circle (a holiday is filled), legend adds "Company day off"; the title line reads "16 holidays and 6 company days off".

## States
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/company-days-off/`, every element measured in `../../measurements/company-days-off/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| 30-DaysOffEmpty | 30 · The first row of the main page, before anything is added | `images/30-DaysOffEmpty.png` |
| 31-DaysOffAdd | 31 · Add a day off — once, for everyone | `images/31-DaysOffAdd.png` |
| 32-DaysOffRow | 32 · After that: the row shows the next one | `images/32-DaysOffRow.png` |
| 33-DaysOffPage | 33 · All company days off — edit and delete as in a custom calendar | `images/33-DaysOffPage.png` |
| 34-DaysOffPerson | 34 · What a person sees — in the same window as public holidays | `images/34-DaysOffPerson.png` |

States every page of this feature shares, not redrawn per screen: **loading** — skeletons in the same places (frame 5 of `public-holidays-calendars`); **could not load** — only the message with Try again (frame 7 there); **no permission** — the product's no-access page; **long content** — names wrap to a second line and the row grows (frame 46 there); **with the AI panel open** — the content takes the width left (frames 8 and 9b).

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Add day off | row / page | the window | no |
| Edit / delete a day off | its card on the page | as a holiday of an own calendar | delete asks |

## Rules
- **Everyone, without exception**: also contractors and people with "No public holidays".
- A day that is both a public holiday and a company day off counts once.
- They are called **Company days off**, never "company holidays".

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

- Changing or deleting a day that **repeats every year** changes this year and all later ones; past years stay. The delete window then has one more line: "It stops repeating".

## Open points
None.

---

## Built

- **Where to see it:** Settings › Public holidays › Company days off.
- **Differs from the design:**
  - The name column of the list is headed "Holiday": it is the calendars' list.
  - Deleting asks first and has no Undo.
  - A break over New Year is listed in the year it starts in.
  - The list is as wide as the other holiday lists, 1100.
