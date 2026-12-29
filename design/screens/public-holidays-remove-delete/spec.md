---
status: built
screen: public-holidays-remove-delete
owner: Ulia
updated: 2026-12-22
---

# Remove a country's calendar · delete your own

Added 2026-12-22 — approved by Ulia (every frame here has a green Done on board "noddo · Public holidays").

## What it is for
Both ask first and say plainly what happens to the people.

## Where it lives
From the Details tab of a calendar.

## Layout
- **Remove a country's calendar** (41), window 560: "Remove Estonia?" and one line per effect, each with an icon: "**15 people** get the company's calendar, Lithuania, from today" · "Time off from today on is counted again" · "**Estonia** stays in the list of countries". Cancel · **Remove** (red).
- **The company's calendar** (41a): the Remove section has no button; it says "This is your company's calendar. To remove it, pick another one in Who gets what first."
- **Delete your own calendar** (42), window 560: "Delete Support team?" · "**4 people** get their usual calendar again from today" · "**4 holidays** are deleted" · "Time off from today on is counted again". Cancel · **Delete** (red).
- **After Remove** (43): back on Settings › Public holidays without that row; toast bottom-left "Estonia removed" with **Undo**.
- **After Delete** (50): the same page without the deleted calendar; toast "Support team deleted" with **Undo**. Undo brings the calendar back with its holidays and its people.
- **A country people live in, while the way is By country** (51): the Remove section has no button; it says "People live in Estonia, so this calendar stays." The same holds while a Custom mix line gives "Country they live in" and someone lives there.

## States
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/public-holidays-remove-delete/`, every element measured in `../../measurements/public-holidays-remove-delete/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| 41-RemoveAsk | 41 · Remove a country’s calendar — it asks first and says what its people get | `images/41-RemoveAsk.png` |
| 41a-RemoveDefault | 41a · The company’s calendar can’t be removed until another one is picked | `images/41a-RemoveDefault.png` |
| 42-DeleteAsk | 42 · Delete your own calendar — it asks first | `images/42-DeleteAsk.png` |
| 43-Removed | 43 · After Remove — back on the main page, Undo is right there | `images/43-Removed.png` |
| 50-OwnDeleted | 50 · After deleting your own calendar — the main page with Undo | `images/50-OwnDeleted.png` |
| 51-RemoveLivedIn | 51 · By country: a country people live in can’t be removed | `images/51-RemoveLivedIn.png` |

States every page of this feature shares, not redrawn per screen: **loading** — skeletons in the same places (frame 5 of `public-holidays-calendars`); **could not load** — only the message with Try again (frame 7 there); **no permission** — the product's no-access page; **long content** — names wrap to a second line and the row grows (frame 46 there); **with the AI panel open** — the content takes the width left (frames 8 and 9b).

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Remove | 41 | the calendar leaves the company; its people get the company's calendar from today | this window |
| Delete | 42 | the calendar and its holidays are deleted; its people get their calendar by the company's way again | this window |
| Undo | the toast | brings the calendar back with its people | no |

## Rules
- A toast is bottom-left of the content area and has no period.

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

- Removing a country's calendar and deleting an own one do the same to people: each gets **their usual calendar** by the company's way. An office or a line that gave the removed calendar gives the company's calendar instead. This wins over the words of frame 41 where somebody's usual calendar is not the company's.

## Open points
None.

---

## Built

- **Where to see it:** Settings › Public holidays › a calendar › Details.
- **Differs from the design:**
  - "get the company's calendar, {name}" shows only when everybody has the same one; otherwise "their usual calendar".
  - A company calendar says in the same place, instead of the button, that another one has to be picked first.
- **Laid over its frames** at 1710 × 1112; 1470 × 956 not compared.
