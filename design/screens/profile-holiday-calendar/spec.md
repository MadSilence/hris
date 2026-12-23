---
status: built
screen: profile-holiday-calendar
owner: Ulia
updated: 2026-12-22
---

# A person's holiday calendar on the profile

Added 2026-12-22 — approved by Ulia (every frame here has a green Done on board "noddo · Public holidays").

## What it is for
A person and their admin see which holidays the person gets.

## Where it lives
Profile › Personal info › Employment, and Profile › Time off.

## Layout
- **Personal info** (14): in Employment, after Work schedule: **Holiday calendar** — the round flag and the calendar's name — and **Time off policies** — the policies as tags. Editing: `public-holidays-other-places`.
- **Time off** (15): under the month calendar one quiet line: a pink swatch (the holiday tint), the round flag 16, "Holidays of Lithuania". No arrow. On hover the text takes the company's accent colour and an underline (15a). A click opens the year window (18).
- The month calendar: a week is **104 high** (bars 26 high, 4 apart) so a day always fits two things — two time offs, or a holiday and a time off — and the line stays on screen.
- **Air 13** (15b, 1470 × 832): the left card is 288 wide (not 340), the gap 20, "days left" on one line with the number, tighter rows; a week is 78 high with bars 21 high, 2 apart. Never lower than 78.
- **The year window** (18): the whole year of the person's holidays, calendar only (no list): the year stepper, "16 holidays, 10 on working days", twelve months, the legend. Pointing at a day shows its name and date.

## States
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/profile-holiday-calendar/`, every element measured in `../../measurements/profile-holiday-calendar/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| 14-PersonalInfo | 14 · Personal info › Employment | `images/14-PersonalInfo.png` |
| 15-LineUnder | 15 · Time off: whose holidays these are, under the calendar | `images/15-LineUnder.png` |
| 15a-LineHover | 15a · Pointer on the line — it gets the company colour and an underline | `images/15a-LineHover.png` |
| 15b-LineAir13 | 15b · Air 13 in a browser window: narrower card on the left, wider calendar, two bars still fit in a day | `images/15b-LineAir13.png` |
| 18-HolidaysWindow | 18 · Click the line — the whole year of holidays, calendar only | `images/18-HolidaysWindow.png` |

States every page of this feature shares, not redrawn per screen: **loading** — skeletons in the same places (frame 5 of `public-holidays-calendars`); **could not load** — only the message with Try again (frame 7 there); **no permission** — the product's no-access page; **long content** — names wrap to a second line and the row grows (frame 46 there); **with the AI panel open** — the content takes the width left (frames 8 and 9b).

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Holidays of {country} | Time off, under the calendar | opens the year window | no |

## Rules
- A person with no public holidays: the line reads "Company days off" (`public-holidays-other-places`, 26a).
- Holidays stay tinted days on the calendar and are not listed in Upcoming (approved 19 Nov).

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

- **Where to see it:** A person's profile › Employment and Time off.
- **Differs from the design:**
  - The closed field says where the calendar comes from ("Same as the Vilnius office") when nobody picked it by hand; frame 26 shows only its name.
  - Time off policies are read-only there.
- **Images of the real screen:** none yet.
