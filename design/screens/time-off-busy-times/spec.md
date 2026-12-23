---
status: built
screen: time-off-busy-times
owner: Ulia
updated: 2026-12-23
---

# Busy times — days nobody can take off and how many can be away

## What it is for
One rule, "a busy time", keeps enough people at work: either nobody can be away on some days, or only a few people at once. It works for every time off policy; sick leave is never stopped.

## Where it lives
Settings › Time off, the switch under the title: **Policies / Busy times**. Header action on Busy times: **Add** (primary). The people side is the Request time off window (Calendar board W3-Divided, built).

## Frames
Approved by Ulia on the board "noddo · Time off", 21–22 Dec 2026. Board codes (1, 9c, BT1, LW2, H3…) are the first part of each board title below. Each frame: `export/<frame>.html`, `images/<frame>.png` (1710 × 1112), 2× in `../../renders-2x/time-off-busy-times/`, every element measured in `../../measurements/time-off-busy-times/<frame>.md`.

| Frame | What it shows (board title) |
|---|---|
| `TT-26h-BusyTopSwitch` | Busy times · the switch under the title, Policies picked |
| `TT-26i-BusyTopSwitchOn` | Busy times · picked: days nobody can take off, how many can be away |
| `TT-28e-BusyFirstA` | 1 · First visit: close some days / limit who’s away |
| `TT-28c-BusyAddNobody` | 2 · “Close days” opens Add with Nobody picked |
| `TT-28d-BusyAddFew` | 3 · “Set a limit” opens Add with Only a few picked |
| `TT-28i-BusyAddFewDates` | 3b · “Only a few” on some dates: dates + Every year under When |
| `TT-28a-BusyList` | 4 · After saving: the list |
| `TT-27f-RequestPickBlocked` | 5 · Closed days are struck out; hover says why |
| `TT-27e-RequestBlocked` | 6 · Picked across closed days: no Request, says what to do |
| `TT-27g-RequestBusy` | 7 · Limit reached, set to warn: they can still ask |
| `TT-35a-BusyEdit` | BT1 · Opening a busy time: the same window, Save, and a bin in its header |
| `TT-35b-BusyDelete` | BT2 · The bin asks first |
| `TT-35c-BusyLoading` | BT3 · Loading |
| `TT-35d-BusyError` | BT4 · Couldn’t load: only the message, as on the Policies list |
| `TT-35e-BusyViewOnly` | BT5 · Can see, can’t change: no Add |
| `TT-35f-BusyMany` | BT6 · Many busy times, a long name |
| `TT-35g-BusyAddErrors` | BT7 · Add pressed with no name and no days |
| `TT-38a-Air13BusyFew-Scaled` | AIR1 · Add a busy time, Only a few: the window made smaller, no scroll |
| `TT-38b-Air13BusyFewDates-Scaled` | AIR2 · Add a busy time, On some dates: the window made smaller, no scroll |

## Layout
- **First visit (1):** heading "Keep enough people at work", two picture cards built from product parts — "Close some days" (a mini month with closed days in the accent; button Close days) and "Limit who’s away" (six avatars, two dashed; button Set a limit) — and the link "Or describe it to noddo AI".
- **Add a busy time (2, 3, 3b), window 680:** Name; "How many can be away?" two cards **Nobody** / **Only a few** (Only a few adds "Up to [2] people / % of them away at once"); then "Who and when" as label-left rows (label 14/20 500 in a 170 column): **Who it’s for** Everyone / Some teams / Some departments (+ a field with the picked ones as pills and "Counted in each team on its own"), **When** (Nobody: date field + Every year; Only a few: Always / On some dates → date field + Every year); one hairline; "What happens": **Time off it covers** (category checkboxes in a row, Sick off and "Sick leave is never stopped"), **If someone asks anyway** (two radios: "Stop the request — They can’t ask for these days" / "Warn, let them ask — Whoever approves sees a warning and decides"; the explanations in text-tertiary), **Note for people**. Footer: Cancel left, Add right.
- **Field errors (BT7):** Add pressed with no name and no days — the standard field error under each field: "Add a name", "Pick the days" (12/16 danger text with AlertCircle 14, the field outlined in danger). No period. The window stays open; the button is never disabled.
- **List (4):** hairline rows, no frame: When (dates in 600 + "every year / all year / once") · Away at once (icon + "Nobody / Up to 2 people / Up to 20%" in 600 + who it is for under it) · Name (secondary) · chip Stops requests / Warns · chevron. No "add" row under the list.
- **Edit (BT1):** a row opens the same window, filled in; title "Edit busy time", footer Cancel left, **Save** right; the bin (Delete02, tertiary, light tooltip "Delete") in the header left of ×.
- **Delete (BT2):** the bin asks first — "Delete Year-end close?" / "People can ask for 28 – 31 Dec again. Time off already booked stays as it is." / Cancel · Delete (danger).
- **People side:** 5 closed days struck out in the calendar, a light tooltip says why; 6 a range across closed days: grey note with SquareLock02 and no Request button; 7 a limit set to warn: amber note with Alert02, Request stays.

## States
| State | What the reader sees | Image |
|---|---|---|
| Loading | Real title and switch, skeleton rows | TT-35c-BusyLoading |
| Empty | First visit | TT-28e-BusyFirstA |
| Error | Only the message, as on the Policies list: "We couldn’t load busy times" / "Nothing is lost. Try again in a moment." / Try again | TT-35d-BusyError |
| No permission | Can see, cannot change: no Add; the rows carry no chevron and do not open — everything is on the row | TT-35e-BusyViewOnly |
| Normal | The list; the two Add windows | TT-28a-BusyList, TT-28c-BusyAddNobody, TT-28d-BusyAddFew, TT-28i-BusyAddFewDates |
| Long content | Many busy times; a long name wraps to two lines then …; many teams picked | TT-35f-BusyMany |
| Field errors | No name, no days | TT-35g-BusyAddErrors |
| Edit, delete |  | TT-35a-BusyEdit, TT-35b-BusyDelete |
| People side | Closed, blocked, warned | TT-27f-RequestPickBlocked, TT-27e-RequestBlocked, TT-27g-RequestBusy |
| MacBook Air 13 | The Add window does not fit at full size: it is made smaller with the screen (86 %), no scroll — the rule is in the package README | TT-38a-Air13BusyFew-Scaled, TT-38b-Air13BusyFewDates-Scaled |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Close days / Set a limit | First visit | Open Add with Nobody / Only a few picked | No |
| Add | Header | Opens Add a busy time | No |
| Add | Window | Saves; the list shows it. Missing name or days → field errors | No |
| A row | List | Opens Edit busy time | No |
| Save | Edit window | Saves the changes | No |
| Bin | Edit window header | Asks, then deletes | Yes (BT2) |

## Words
Every string of every frame is in `words.md` next to this spec, word for word from the frames.

## Values
Exact values of every element (position, size, font, colour with its token, border, radius, padding, gap, shadow, icon by Hugeicons name): `measurements/time-off-busy-times/<frame>.md`. Measurements win over pictures; this spec wins over the export.

## Changes to SPEC
None.

## New components
- **Picture cards of the first visit** (mini month, avatars) — built from product parts, not illustrations.

## Notes
The two Air 13 frames are drawn at 1470 × 956 inside the 1710 × 1112 picture: measure them from the frame’s top-left; the window values are the full-size ones × 0.86.

## Open questions
None in `QUESTIONS.md`. What the product must get for this screen is in `../../TASKS-time-off.md`.

---

## Built
- **Where to see it:** Settings › Time off › Busy times; closed days in the Request time off window.
- **Differs from the design:** one list (TT-28a). A department is counted without its sub-departments. The words of the warning in the request window are ours.
- **Images of the real screen:** none yet.
