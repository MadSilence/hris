---
status: built
screen: public-holidays-calendar-people
owner: Ulia
updated: 2026-12-22
---

# A calendar — the People tab

Added 2026-12-22 — approved by Ulia (every frame here has a green Done on board "noddo · Public holidays").

## What it is for
An admin sees everyone who has this calendar, changes a person's calendar, takes a person off it, or adds people by hand.

## Where it lives
A calendar's page, tab **People {n}** (a country's calendar and an own one alike).

## Layout
- One card, 920 wide. Top row: the search "Find a person" and **Add people** (secondary, plus).
- The list, A–Z, everyone who has the calendar however they got it. Columns: checkbox · **Person** (avatar, name) · **Gets it from** ("Lives in Georgia", "Vilnius office", "Picked by hand"…) · **Since** (date) · two quiet icons: a pencil (**Change calendar**) and a grey × (tooltip "Remove from {calendar}"). Both are grey (text-tertiary).
- Ticking rows turns the top row into the selection bar: "{n} selected · Select all {n}" and, on the right, **Change calendar** and **Remove** (23c).

## States
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/public-holidays-calendar-people/`, every element measured in `../../measurements/public-holidays-calendar-people/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| 23-People | 23 · A calendar’s People tab — everyone who has it, A–Z; the pencil changes the calendar, the × removes the person | `images/23-People.png` |
| 23a-RemoveAuto | 23a · Change calendar for Emma, who got it automatically | `images/23a-RemoveAuto.png` |
| 23b-RemoveHand | 23b · Change calendar for James, picked by hand — back to the one he gets automatically | `images/23b-RemoveHand.png` |
| 23c-Several | 23c · Tick several people — change or remove all of them at once | `images/23c-Several.png` |
| 23d-RemovePerson | 23d · The × asks first — Emma stays with no public holidays | `images/23d-RemovePerson.png` |
| 23e-Removed | 23e · After Remove — she is off the list, Undo is right there | `images/23e-Removed.png` |
| 23f-WhereNone | 23f · Where to find her later: Who gets what › Picked by hand, and give a calendar back | `images/23f-WhereNone.png` |
| 24-AddPick | 24 · Add people: only by hand — you see what each person has now; people who already have this calendar are not listed | `images/24-AddPick.png` |
| 24a-AddFilterOpen | 24a · Filter — the same one as in Add people of Time off | `images/24a-AddFilterOpen.png` |

States every page of this feature shares, not redrawn per screen: **loading** — skeletons in the same places (frame 5 of `public-holidays-calendars`); **could not load** — only the message with Try again (frame 7 there); **no permission** — the product's no-access page; **long content** — names wrap to a second line and the row grows (frame 46 there); **with the AI panel open** — the content takes the width left (frames 8 and 9b).

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Change calendar | pencil / selection bar | window "Change calendar for {name}" ("{n} people" when several): field **New calendar** (the calendar list) and a hint — a calendar picked by hand: "From today. Picked by hand, so it stays until someone changes it."; back to the automatic one: "From today. {First name} gets a calendar automatically again." Cancel · **Change calendar** | no |
| Remove | × / selection bar | window "Remove {name} from {calendar}?" with three lines: "**No public holidays** from today" · "**Company days off** stay, everyone has them" · "**It stays this way** until someone picks a calendar for {first name}". Cancel · **Remove** (red) | yes |
| After Remove | — | the person leaves the list; toast "{Name} has no public holidays now" with **Undo** (23e). The person now stands in Who gets what › Picked by hand with "No public holidays" (23f), where a calendar can be given back | — |
| Add people | top row | window "Add people to {calendar}" (24): search, **Filter** (the product filter, 24a), the people with what each has now ("Has Lithuania"); hint "They switch to {calendar} today. It stays until someone changes it."; Cancel · **Add {n} people** | no |

## Rules
- Add people never lists people who already have this calendar.
- Adding by hand is the only way here: no "everyone who matches" tab. Rules belong to Who gets what.
- A person with no public holidays still gets the company days off.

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

- **Where to see it:** Settings › Public holidays › a calendar › People.
- **Since** is the day the calendar was given. People who have not started or have left are not listed.
- **Differs from the design:**
  - "Gets it from" says "Country they live in", never which: the address is the person's to show.
  - The way back to the automatic calendar reads "The calendar they get automatically", for the same reason.
