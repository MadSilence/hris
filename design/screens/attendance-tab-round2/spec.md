---
status: built
screen: attendance-tab-round2
owner: Ulia
updated: 2026-12-11
---

# Profile › Attendance tab — round 2 of the day squares

## What it is for
The person (or whoever may log for them) reads and logs hours on the profile Attendance tab. Round 2 (approved 11 Dec) makes the strip calmer and clearer: a + on days with no hours, a picked day filled with the accent and a white tick, the legend moved into an (i) in the card, hover lifts a day, a short leave shows as an icon pill, and the week total sits under a thin bracket. Replaces the matching details of U01–U16 shipped on 10 Dec; everything not named here stays as shipped.

## Where it lives
Profile › Attendance tab (own profile and others', by permission), as shipped on 10 Dec.

## Frames
| Frame | Size | What it shows (board title, word for word) |
|---|---|---|
| `AT-K00-Legend` — `export/AT-K00-Legend.html`, `images/AT-K00-Legend.png` | 1020×860 | 1 · Legend · what every day square on the Attendance tab means (round 2: + on no-hours days, picked = filled) |
| `AT-P03-Tab` — `export/AT-P03-Tab.html`, `images/AT-P03-Tab.png` | 1710×1112 | 2 · The tab at rest: no legend in the card — an (i) in the card’s top right corner holds it. + on days with no hours; hover lifts the day — try it |
| `AT-P04-Legend` — `export/AT-P04-Legend.html`, `images/AT-P04-Legend.png` | 1710×1112 | 3 · The (i) in the top right corner opens the legend in a small menu — the strip itself stays quiet |
| `AT-P01-Picked` — `export/AT-P01-Picked.html`, `images/AT-P01-Picked.png` | 1710×1112 | 4 · Picked days, simpler: a picked day is filled with the accent — as a picked date in every date picker in noddo, with a white tick; days that already have hours look the same when picked (the card says which). No hours shows a + — click it to log. Hover lifts the day (B). The week total sits under a thin bracket across Mon–Fri, so it reads as the week’s, not one day’s |
| `AT-P02-Copy` — `export/AT-P02-Copy.html`, `images/AT-P02-Copy.png` | 1710×1112 | 5 · Copying a day: the day you copy from keeps its fill and shows the copy icon; the days you copy to are picked — filled with the accent and a tick · Days to copy to are picked by click or by dragging across them (the same drag-select as Log hours); dragged-over days get the tick as the pointer passes |
| `AT-K02-Hover-Lift` — `export/AT-K02-Hover-Lift.html`, `images/AT-K02-Hover-Lift.png` | 1710×1112 | 7 · hover B “Lift”: the day rises 3 px with the level-1 shadow, 100 ms — a change to SPEC § 7 and § 11. Hover any day. 17 Nov drawn hovered |
| `AT-TO1-ShortLeave` — `export/AT-TO1-ShortLeave.html`, `images/AT-TO1-ShortLeave.png` | 1710×1112 | 15 · Short time off on the strip: a 1- or 2-day leave is the same white pill, but its name doesn’t fit — it shows the time-off calendar icon; the name and dates on hover (18 Nov drawn hovered). 3 days and more keep the name |

## Layout
- Left card (as U01): summary of the period. New: an (i) icon button 16 in the card's top right corner (AT-P03); no legend inside the card any more.
- (i) opens the legend as a small menu (menu component, SPEC § 13; AT-P04). Its rows are exactly the legend frame AT-K00: Logged · Overtime · No hours (+) · Still to come · Today · Weekend or holiday · Time off · Picked (accent fill + white tick) · Copying from (copy icon).
- Strip (as U01): the same day squares. Changes:
  - a day with no hours shows a + (click = log that day, AT-P03);
  - a picked day = accent fill + white tick 12, the same as a picked date in noddo's date picker; a picked day that already has hours looks the same — the card says which (AT-P01);
  - copying (AT-P02): the source day keeps its fill and shows the copy icon; target days are picked (accent + tick), by click or by dragging across them;
  - hover = "Lift": the day rises 3 px with the level-1 shadow, 100 ms ease-out (AT-K02);
  - time off of 1–2 days = the same white leave pill with the time-off calendar icon instead of the name; name and dates in a tooltip on hover ("Wed, 18 Nov · Sick leave"); 3+ days keep the name (AT-TO1);
  - week total under a thin bracket across Mon–Fri, so it reads as the week's (AT-P01).

## States
States this change does not touch stay exactly as the built screen and its approved spec.

| State | What the reader sees | Image |
|---|---|---|
| Loading | As U14 (shipped). | — |
| Empty | As U01 with every past day showing +. | AT-P03 |
| No results | n/a — a tab, no search. | — |
| Error | As U15 (shipped). | — |
| No permission | As U11: no +, no picking, no (i) change. | — |
| Normal | The tab at rest; legend open; picked; copying; hover; short leave. | AT-P03, AT-P04, AT-P01, AT-P02, AT-K02, AT-TO1 |
| Long content | Legend rows wrap at the menu width; tooltip names cut with … at 280. | AT-K00 |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Click a + day | Strip | Picks that day; the left card becomes Log hours | No |
| Click a picked day | Strip | Drops it | No |
| Shift-click / drag | Strip | Picks the range | No |
| (i) | Card top right | Opens the legend menu; click outside closes | No |
| Hover a 1–2 day leave | Strip | Tooltip with weekday, date and policy | No |
| Copy to other days | Day card | Source shows the copy icon; targets picked by click or drag | No |

## Words
Every string is in `words.md` next to this spec (word for word from the frames). Sample names and dates are sample data.

## Values
All sizes, colours and shadows in `measurements/attendance-tab-round2/*` with their tokens. Tick 12 white on --accent; + 14 --text-tertiary; bracket 1 px --border-divider. Exact values of every element (position, size, font, colour with its token, border, radius, padding, gap, shadow, icon by Hugeicons name): `measurements/attendance-tab-round2/<frame>.md`.

## Changes to SPEC
- SPEC § 7 and § 11: a hover "lift" for day squares — translateY(-3px) + shadow level 1, 100 ms. Approved by Ulia 11 Dec (screen 7, variant B "Lift"; Quiet and Grow rejected).

## New components
None.

## Open questions
None.

---

## Built
- **Where to see it:** Profile › Attendance (your own, or someone's you may see). Code: `components/modules/attendance/profile/` (`AttendanceStrip` — the strip and the (i) legend; `AttendanceSideCard`), `grid/DayRow.tsx` (the +, the tick, the copy icon, the lift, the short leave, the bracket).
- **Differs from the design:** The (i) sits at the top right of the strip's card, on the period row, as the frames draw it (the Layout text says the left card). The legend opens as a popover drawn like a menu. Where the reader may log, a weekend or holiday day is a square on the grey, so a worked Saturday can be picked and logged.
- **Images of the real screen:** in `built/`: AT-P03 at 1440 and 1470.
