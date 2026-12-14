---
status: built
screen: attendance-change-schedule
owner: Ulia
updated: 2026-12-10
---

# Change schedule (window from the profile's Attendance tab)

## Added 10 Dec 2026 — approved by Ulia
Frames S01–S04, page "Change schedule · approved", all Done.

## What it is for
Someone with `canEditSchedule` sets a person's new work schedule — working days and hours a day — from a date. Expected hours on the Attendance page and tab follow it from that date.

## Where it lives
Profile › Attendance tab, ghost button **Change schedule** under the left card. Not shown without `canEditSchedule`, and not on your own profile.

## Data (noddo-api, read-only check)
`UserWorkSchedule`: hours per weekday + `effectiveFrom`; a schedule is created, never edited (a new one from a date replaces the old from that date). **No schedule history in the UI** (Ulia, 10 Dec).

## Layout — measured at 1710 × 1112 (`measurements/attendance-change-schedule/*.md`)
- Centred dialog 520 wide, radius 24, padding 24 24 20, over `--scrim` (SPEC § 13.7).
- Title "Change schedule" Inter Tight 22/30 600; under it "Oliver works Mon–Fri, 8:00 a day now." 14/20 secondary; × top-right (ghost icon sm, `Cancel01Icon`).
- **Working days** (label 13/18 500 secondary): seven chips Mon … Sun, 61 × 36, radius pill; picked = accent-subtle fill + accent text + accent-subtle border; not picked = white with `border-field`, secondary text.
- **Hours a day**: a field (40 high, radius 10) with "8:00", and beside it the accent link **Set hours for each day** (13/18 500).
  - Picked (S02): a field per working day, each labelled with its day, and the link **Same hours every day** to go back.
- **From**: the product's one date picker field ("Tue, 15 Dec 2026", `Calendar03Icon`).
- Footer right: ghost **Cancel** · primary **Save schedule**.

## States
| State | What the reader sees | Image |
|---|---|---|
| Normal | Same hours every day | S01 |
| Hours for each day | A field per picked working day | S02 |
| Error | Save with no day picked: "Pick at least one working day" under the chips (13/18 `status-declined-text`); nothing else changes | S03 |
| Saved | Window closes; toast "Schedule saved"; the card shows "Work schedule · Mon–Fri · 8:00 a day" and under it "From 15 Dec · Mon–Thu · 6:00 a day" | S04 |
| Loading / empty / no results / no permission | Not applicable: the window opens with the person's current schedule (loaded with the tab); without the right the button is not shown | — |
| Long content | A 60-character first name wraps in the sentence under the title (two lines); the chips never wrap (seven fit in 472) | — |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Change schedule | Under the card | Opens the window with the current schedule | — |
| Pick days / hours / from | Window | Edits the draft | No |
| Set hours for each day / Same hours every day | Window | Switches the hours fields | No |
| Save schedule | Footer | Creates a new `UserWorkSchedule` from the date | No — toast "Schedule saved" |
| Cancel / × / Esc | Window | Closes; nothing saved | No |

## Words
| Where | Text |
|---|---|
| Window | Change schedule · {first name} works {days}, {h:mm} a day now. · Working days · Mon · Tue · Wed · Thu · Fri · Sat · Sun · Hours a day · Set hours for each day · Same hours every day · From · Cancel · Save schedule |
| Error | Pick at least one working day |
| Toast | Schedule saved |
| Card after saving | From {d Mmm} · {days} · {h:mm} a day |

## Values
`measurements/attendance-change-schedule/`; crops `components/attendance-change-schedule--*`.

## Changes to SPEC
None.

## Decided with the owners

The package's tasks and product-wide rules are in `design/handoffs/2026-12-10-attendance/` (`TASKS-attendance.md`, `PRODUCT-WIDE.md`). These answers win over the frames; the questions back are `QUESTIONS.md` Q-77.

- **A schedule also decides whether a person's hours are tracked** (missing days, reminders, Salary's deduction); whether that needs its own switch in this window is open with the owners.

## Built
- **Where to see it:** a profile › Attendance › Change schedule (not on your own). Code: `components/modules/attendance/schedule/ChangeScheduleDialog.tsx`.
- **Differs from the design:** The hours are typed (`8:00` or `7.5`) in a plain field; Set hours for each day shows a field per picked day in a grid of four. From defaults to tomorrow.
- **Images of the real screen:** `built/S01-1710.png` and `built/S01-1470.png`. The other states are owed with the overlay check (`(claude)/development_plan/DESIGN_ROUND_DEC14_PLAN.md`).

## Open questions
None.
