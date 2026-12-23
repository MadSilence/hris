---
status: built
screen: public-holidays-details
owner: Ulia
updated: 2026-12-22
---

# A calendar — the Details tab

Added 2026-12-22 — approved by Ulia (every frame here has a green Done on board "noddo · Public holidays").

## What it is for
The calendar's own settings: its name and icon, what happens when a holiday falls on a weekend, the link for calendar apps, and removing it.

## Where it lives
A calendar's page, tab **Details**.

## Layout
The Settings section layout (round icon + name on the left, rows on the right), card 920 wide.

**Your own calendar** (39):
1. **Calendar** — Name (field) · Icon (the ten icons, one picked).
2. **A holiday on a weekend** — "When a holiday falls on a day off" + one field. Hints, one sentence per line: "Days off are the days your company does not work." / "Time off from today on is counted again after a change." The list (39a): Nothing moves, the holiday is lost · The next working day is off · The previous working day is off · The nearest working day is off · People get a day to take later.
3. **In a calendar app** — "Link to subscribe" + a field with the link and **Copy**; hint "Paste it into Google Calendar, Outlook or Apple Calendar to see these holidays there."
4. **Delete calendar** — one line: "Its {n} people get their usual calendar again." and the button **Delete** (red text).
5. The Save row inside the card.

**A country's calendar** (40) — nothing to edit except copying the link, so no Save row:
1. **Calendar** — Name · Holidays: "Official, kept up to date by noddo" · A holiday on a weekend: the country's rule, as text. Hints: "This follows the law of {country}, so it can't be changed here." / "To change the holidays, make a copy to edit."
2. **In a calendar app** — the same link row.
3. **Remove calendar** — "{Country} stays in the list of countries. Add it back any time." and the button **Remove**.

## States
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/public-holidays-details/`, every element measured in `../../measurements/public-holidays-details/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| 39-DetailsOwn | 39 · Details of your own calendar — name, icon, what happens on a weekend, the link, delete | `images/39-DetailsOwn.png` |
| 39a-DetailsRule | 39a · A holiday on a weekend — the five choices | `images/39a-DetailsRule.png` |
| 40-DetailsOfficial | 40 · Details of a country’s calendar — all by the country’s law, only to look at; the link; Remove calendar | `images/40-DetailsOfficial.png` |

States every page of this feature shares, not redrawn per screen: **loading** — skeletons in the same places (frame 5 of `public-holidays-calendars`); **could not load** — only the message with Try again (frame 7 there); **no permission** — the product's no-access page; **long content** — names wrap to a second line and the row grows (frame 46 there); **with the AI panel open** — the content takes the width left (frames 8 and 9b).

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Save | own calendar | saves name, icon and the weekend rule | no |
| Copy | the link | copies the link; the product's usual "copied" toast | no |
| Delete | own calendar | asks first (`public-holidays-remove-delete`) | yes |
| Remove | a country's calendar | asks first (`public-holidays-remove-delete`) | yes |

## Rules
- **No archive of calendars** anywhere: no Archive, Deactivate or Unarchive. A country's calendar is removed and stays in the list of countries; an own calendar is deleted. A company that wants a calendar unused takes its people off it.
- A country's weekend rule is the country's law, never a company setting (TASKS T-4).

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

- **Where to see it:** Settings › Public holidays › a calendar › Details.
- **Differs from the design:**
  - The subscription link starts as "Get the link", is shown once, then offers "Create a new link": only its hash is kept.
  - Export is a section "In a file": no frame shows it.
- **Images of the real screen:** none yet.
