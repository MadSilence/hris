---
status: built
screen: public-holidays-who-gets-what
owner: Ulia
updated: 2026-12-22
---

# Settings › Public holidays — Who gets what

Added 2026-12-22 — approved by Ulia (every frame here has a green Done on board "noddo · Public holidays").

## What it is for
An admin sees and changes the one way the company gives out holiday calendars, and the people who have a calendar picked by hand.

## Where it lives
Settings › Public holidays, second tab.

## Layout
- The same four picture cards as on the first opening; the picked one has the accent border and a tick. Under them: "New people get their calendar the same way."
- Then the sections of the picked way (round icon + name on the left, rows on the right — the Settings page layout):
  - **The same for everyone** (2b): section **Everyone** — "All people · {n} people" + the calendar field; hint "Your own calendar or any country's." This field **is the company's calendar**: the same setting as Holiday calendar in Settings › Company; both places change it and show the same value.
  - **By office** (2): section **Offices** — one row per office ("Tallinn office · 15 people") with its calendar field; the headquarters has the home icon. Last row "People without an office · {n} people" → "Company's calendar" (read only).
  - **By country** (2a): section **Countries** — one row per country people live in ("Georgia · 5 people") with its calendar field (the country's calendar, or the company's own copy, e.g. "Lithuania · Acme"). Last row "No home address yet · {n} people" → the company's calendar and the button **Ask them** (`public-holidays-home-address`). Hint: "noddo takes the country from the home address and adds its calendar. New people are asked for the address when they join." A country where the region matters asks for the region once, in the row (2e).
  - **Custom mix** (2d): section **Your mix** — lines, each "{an office | a team | a country | an employment type} · {n} people" + what they get: a calendar, **Country they live in**, or **No public holidays**; a grey × takes the line off. **Add a line** opens a menu: Office · Team · Country · Employment type (2d-2). **Everyone else** is always the last line and has no ×. Hint: "Someone who fits two lines gets the upper one. Drag a line to change the order."
- Always last: section **Picked by hand** — the people whose calendar was picked for them, A–Z, each with the calendar field (it may read "No public holidays"); **Add a person**; hint "For those who need a different calendar. It stays until someone changes it."
- The Save row inside the card: "All changes are saved." / the unsaved line, and **Save**.

## States
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/public-holidays-who-gets-what/`, every element measured in `../../measurements/public-holidays-who-gets-what/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| 2-WhoGetsWhat | 2 · Who gets what — one choice for the whole company: By office | `images/2-WhoGetsWhat.png` |
| 2a-ByCountry | 2a · By country — noddo adds the calendars | `images/2a-ByCountry.png` |
| 2b-SameForAll | 2b · The same for everyone — here the company’s own calendar | `images/2b-SameForAll.png` |
| 2c-Switch | 2c · Another choice asks first — who and what changes | `images/2c-Switch.png` |
| 2d-NoOffice | 2d · Custom mix — who gets which calendar, line by line | `images/2d-NoOffice.png` |
| 2d-2-MixAdd | 2d-2 · Add a line — an office, a team, a country or an employment type | `images/2d-2-MixAdd.png` |
| 2e-Region | 2e · By country — someone joined from a country where the region matters | `images/2e-Region.png` |
| 2f-PickCalendar | 2f · Every calendar field opens the same list: your calendars, then every country | `images/2f-PickCalendar.png` |
| 44-MixHandle | 44 · Pointer on a line — a handle to drag it | `images/44-MixHandle.png` |
| 44a-MixDragging | 44a · Dragging — a line shows where it lands | `images/44a-MixDragging.png` |

States every page of this feature shares, not redrawn per screen: **loading** — skeletons in the same places (frame 5 of `public-holidays-calendars`); **could not load** — only the message with Try again (frame 7 there); **no permission** — the product's no-access page; **long content** — names wrap to a second line and the row grows (frame 46 there); **with the AI panel open** — the content takes the width left (frames 8 and 9b).

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Pick another way | the cards | a window asks first (2c): "Switch to By country?" with one line per effect — "{n} people get another calendar from today", "{n} calendars are added: …", "{n} people picked by hand keep theirs", "{n} people have no home address yet and get Lithuania". Cancel · Switch | yes |
| Change a calendar field | any row | the list opens (2f); the change waits for Save | no |
| Add a line | Custom mix | menu of four kinds, then the picker of that kind | no |
| Drag a line | Custom mix | a handle shows on the line under the pointer (44); while dragging, the line lifts and an accent line shows where it lands (44a). Everyone else does not move | no |
| × | a mix line | takes the line off (waits for Save) | no |
| Ask them | By country | the Ask window (`public-holidays-home-address`) | yes |
| Add a person | Picked by hand | a person picker, then the calendar field for them | no |
| Save | bottom of the card | saves; time off from today on is counted again | no |

## Rules
- **One way for the whole company.** New people get their calendar by the same way, by themselves. Everything else is done by hand: a calendar picked by hand always wins and stays until someone changes it.
- **The calendar list** (2f), the same in every calendar field of the product: groups **Your calendars** (the company's own) · **Your company's country** · **All countries** A–Z (a country with regions shows "Regions" and opens them in place); at the bottom, under a divider, **Make your own calendar** (`public-holidays-own-calendar`). The field itself is the search (DS-1). No Russia in the list.
- Legal entities have no holiday calendar: there is no legal-entity step anywhere.
- The same switch can be asked of noddo AI (`public-holidays-other-places`).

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

- While a country's region is not picked (2e), its people have the country's **national holidays**, from the first day; picking the region replaces them.

## Open points
None.

---

## Built

- **Where to see it:** Settings › Public holidays › Who gets what.
- **Differs from the design:**
  - "Switch" saves at once, since its window says "from today".
  - "People without an office" and "No home address yet" are hidden when nobody is there.
  - The windows have Cancel and no ✕, the product's rule.
  - The "By country" card says one sentence more, about regions.
  - After "The same for everyone" is picked, the note about the holidays noddo added stays.
  - The page keeps one width, 1100, for its cards.
