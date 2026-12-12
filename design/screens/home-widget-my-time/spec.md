---
status: built
screen: home-widget-my-time
owner: Ulia
updated: 2026-12-10
---

# Home widget "My time"

## Added 10 Dec 2026 — approved by Ulia
Frames W01–W03, page "My time on Home · approved", all Done. **This is a new widget, not the old LW04** (the clock-in timer with Start the day / Break / Finish stays out of the product). Hours are logged, not clocked in.

## What it is for
For a person whose hours are tracked: how many hours are logged this week out of what is needed, how many days have no hours, and a button to log them. Purely functional — no squares, strips or charts inside (drawn and rejected).

## Where it lives
Home, in the widget catalogue under "For me". Offered only when the Attendance module is on and the person's hours are tracked (they have a work schedule). Built with `WidgetCard` and `WidgetGrid` exactly as the other widgets (radius 28, padding 24, `shadow-widget`; S 160 / M 344 high; L two columns). Drawn on the fixed Home layout (container max 1200, 4 fluid columns, gap 24 — `handoffs/2026-11-18-fixes-home` Part 3); at 1710 a column is 282.

## Sizes and layout — measured (`measurements/home-widget-my-time/*.md`)
- **Header** (all sizes): "My time" Inter Tight 20/26 500 · right "My attendance" 13/20 500 accent — the link to your own profile's Attendance tab (as "My time off" on Time off).
- **Small (1 × S)**: the status line + primary **Log hours** full width (36, radius 8).
- **Medium (1 × M)**: "16:00" Inter Tight 52/52 400; "of 40:00 this week" 14/20 secondary; progress bar 6 high (Mist track `#F3F3F5`, accent fill, radius pill), 12 under the text; hairline; the status line; primary **Log hours** full width at the bottom.
- **Large (2 × M)**: left column 206 = the Medium content; right = a Mist panel (radius 16, padding 16): "2 days with no hours" line, then each day with no hours as a row 44 with a hairline: "Thu, 5 Nov" + secondary sm **Log hours** (32); with nothing missing the panel shows only "All hours logged", centred.
- **Status line** (14/20 500): days missing = an 8 px dot `#985A00` (`--status-pending-icon`) + "{n} days with no hours" in `#7A4800` (`--status-pending-text`); nothing missing = a 16 circle-tick in `#1E7A4F` (`--status-approved-icon`) + "All hours logged" in the same green.

## States
| State | What the reader sees | Image |
|---|---|---|
| Days with no hours | S, M, L as above | W03 row 1, W01 |
| All hours logged | Green line; Log hours stays (today still has to be logged) | W03 row 2, W02 |
| A new week, nothing logged yet | "0:00", empty bar; the line counts past working days only (none on Monday morning → "All hours logged") | — (same layout) |
| Loading | Skeleton in the widget's own shape (> 2 s, radius 8 for every bar) | W03 |
| Error | The Home widgets' error: something-broke illustration (96), "Couldn’t load your time" (15/22 600), "Check your connection." (13/18 secondary), secondary **Try again**; the page stays, only this card | W03 |
| Empty / no permission | Not offered when the person's hours are not tracked (catalogue rule "no access = not offered") | — |

## Actions
| Action | Where | What happens |
|---|---|---|
| My attendance | Header | Opens your own profile on the Attendance tab |
| Log hours | S, M, L left | Opens your Attendance tab with the Log hours form open in the left card |
| Log hours on a day | L right | Opens your Attendance tab with that day picked and the form open (as from the Attendance page, profile-attendance L02) |
| Try again | Error | Reloads the widget |

## Words
My time · My attendance · {h:mm} · of {h:mm} this week · 1 day with no hours / {n} days with no hours · All hours logged · Log hours · {Ddd, d Mmm} · Couldn’t load your time · Check your connection. · Try again

## Changes to SPEC
None — the widget tokens are the Home ones already in the code (`rounded-widget` 28, `shadow-widget`, `text-widget-title`, `text-hero-l` 52/52).

## Also change (home-edit)
Q-49 / DQ 16.5 dropped the old My time from the catalogue. Add this new one back under "For me" with sizes Small · Medium · Large; it is not in any role's default Home.

## Decided with the owners

The package's tasks and product-wide rules are in `design/handoffs/2026-12-10-attendance/` (`TASKS-attendance.md`, `PRODUCT-WIDE.md`). These answers win over the frames; the questions back are `QUESTIONS.md` Q-77.

- **Offered only to a person whose hours are tracked** (a personal work schedule in force).

## Built
- **Where to see it:** Edit home › For me › My time. Code: `components/modules/home/widgets/MyTimeWidget.tsx`.
- **Differs from the design:** Offered to whoever may log their own time; a person whose hours are not counted sees an empty state instead (Q-78). Log hours opens the tab on the first day with no hours, or today.
- **Images of the real screen:** in `built/`, each at 1710 and 1470, signed in as a tracked sample person with My time added: W01 (two days with no hours, beside the reminder card it raised), W02 (all hours logged — this person logged on two days of leave, so the week reads "40:00 of 24:00").

## Open questions
None.
