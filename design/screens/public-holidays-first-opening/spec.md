---
status: built
screen: public-holidays-first-opening
owner: Ulia
updated: 2026-12-22
---

# Public holidays — the first opening

Added 2026-12-22 — approved by Ulia (every frame here has a green Done on board "noddo · Public holidays").

## What it is for
The first time an admin opens Settings › Public holidays, the company picks once how people get their holiday calendar.

## Where it lives
Settings › Public holidays, instead of the tabs, until a way is picked. Until then everyone has the company's calendar, as today.

## Layout
- The page title, then one card with the question **"Which holidays do your people get?"** and the line "Pick once. New people get theirs the same way."
- Four picture cards in a row (one is picked): **The same for everyone** — "One calendar for the whole company: a country's or your own." · **By office** — "Everyone gets the calendar of their office." · **By country** — "Everyone gets the calendar of the country they live in." · **Custom mix** — "Mix offices, teams, countries and your own calendars, line by line."
- Under the cards a strip that depends on the pick:
  - **By country** (1B): the flags of the countries people live in, "{n} calendars · From home addresses", button **Add {n} calendars**. Nobody has a home address: "Nobody has a home address yet · Until they add one, people have {calendar}", button **Continue** (words of the build).
  - **The same for everyone** (1B-2): "Everyone gets" + the calendar field (the product-wide calendar list, see `public-holidays-who-gets-what` § The calendar list) + "{n} holidays in {year} · Next: {date}" + **Give to everyone**. Typing filters the list; a country with regions opens them right in the list (1B-2a).
  - **Custom mix** (1B-3): "Set it up line by line — Starts with your {n} offices. Change any line, or add your own", button **Set up the mix** → Who gets what with Custom mix picked.
  - **By office** (48): the flags of the offices' countries, "{n} calendars · From your offices", button **Add {n} calendars**.
- **A company with no offices** (48a): By office is not offered — three cards in the row (The same for everyone · By country · Custom mix), each a third of the width. The card appears once the company has an office. The same holds for the cards on Who gets what.

## States
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/public-holidays-first-opening/`, every element measured in `../../measurements/public-holidays-first-opening/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| 1B-FirstQuestion | 1B · First opening: pick once how people get calendars | `images/1B-FirstQuestion.png` |
| 1B-2-FirstSame | 1B-2 · The same for everyone — every country, scrolled or typed; your own at the bottom | `images/1B-2-FirstSame.png` |
| 1B-2a-FirstRegion | 1B-2a · Typed Germany — the region is picked right in the list | `images/1B-2a-FirstRegion.png` |
| 1B-2b-FirstSameAfter | 1B-2b · After Give to everyone: one calendar, everyone has it | `images/1B-2b-FirstSameAfter.png` |
| 1B-3-FirstMix | 1B-3 · Custom mix — goes on to 2d to set it up | `images/1B-3-FirstMix.png` |
| 1D-CountryAfter | 1D · After By country: the calendars are here and already given out | `images/1D-CountryAfter.png` |
| 1D-2-NewCountry | 1D-2 · Someone joined from a new country — its calendar is added and given to that person | `images/1D-2-NewCountry.png` |
| 48-FirstOffice | 48 · First opening, By office picked — the calendars of the offices’ countries | `images/48-FirstOffice.png` |
| 48a-FirstNoOfficeA | 48a · A company with no offices — By office is not offered | `images/48a-FirstNoOfficeA.png` |

States every page of this feature shares, not redrawn per screen: **loading** — skeletons in the same places (frame 5 of `public-holidays-calendars`); **could not load** — only the message with Try again (frame 7 there); **no permission** — the product's no-access page; **long content** — names wrap to a second line and the row grows (frame 46 there); **with the AI panel open** — the content takes the width left (frames 8 and 9b).

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Pick a card | the four cards | the strip under them changes | no |
| Add {n} calendars | By country | adds the calendars and gives each person the one of the country they live in (1D) | no |
| Add {n} calendars | By office | adds the calendars of the offices' countries and gives each person the one of their office | no |
| Give to everyone | The same for everyone | that calendar becomes the company's; everyone has it (1B-2b) | no |
| Set up the mix | Custom mix | opens Who gets what › Custom mix | no |

## Rules
- After the pick the page is the usual Calendars tab (1B-2b, 1D).
- **A new country appears by itself** (1D-2): when someone joins, or moves, to a country the company has no calendar for, noddo adds that country's calendar and gives it to the person. The row carries the chip **New** and the line "Added when {name} joined". Only while the way uses the country people live in.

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

- **Where to see it:** Settings › Public holidays, until the company has picked a way.
- **Differs from the design:**
  - "Next: {date}" shows only for calendars the company already has; the others have no next date yet.
  - "Set up the mix" saves the proposed office lines at once: the page asks until a way is stored.
- **Images of the real screen:** none yet.
