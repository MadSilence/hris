---
status: built
screen: attendance-reminded
owner: Ulia
updated: 2026-12-29
---

# Attendance: after a reminder, and days with no hours

This is already specified in the repo. The frames are here so the built screen can be laid over them. Everything around the named elements is only context.

## Frames
| Frame | State | Files |
|---|---|---|
| C17-Reminded | Attendance › Missing hours, after Remind on Oliver’s row | `export/C17-Reminded.html` · `images/C17-Reminded.png` · `measurements/C17-Reminded.md` |
| AT-P03-Tab | Profile › Attendance, the tab at rest | `export/AT-P03-Tab.html` · `images/AT-P03-Tab.png` · `measurements/AT-P03-Tab.md` |

Repo specs: `attendance-page`, `attendance-reminder`, `attendance-tab-round2`, `profile-attendance`.

## What to check
1. **Toast** after Remind: "Reminder sent to {first name}", bottom left of the content area, 24 from the sidebar and 24 from the bottom. After Remind all: "Reminders sent to {n} people". Look: `../../handoffs/2026-12-29/components/toast`.
2. **"Reminded today"** stands in the button's place until the end of the day, 13/18 `--text-tertiary`. One reminder a day per person. Look: `../../handoffs/2026-12-29/components/row-reminded`.
3. **"{n} day with no hours"** on the profile's Attendance card, under the progress bar, 14/20 500, with a white square and a 1.5 px dashed border `color-mix(in srgb, var(--status-pending-text) 60%, #fff)`. The line is left out when there are none. Look: `../../handoffs/2026-12-29/components/attendance-card`.

## States
| State | What the reader sees |
|---|---|
| Reminded | C17 |
| Not reminded yet | The Remind button |
| Reminded all | Every row says "Reminded today" |
| Days with no hours / none | AT-P03 / the line is left out |
| Loading, empty, error, no access, long names | As in the repo specs, unchanged |

## Changes to SPEC
None. **Open questions:** none.

## Built
- **Where to see it:** Attendance › Missing hours after Remind; a profile's Attendance tab. Code: `components/modules/attendance/`.
- **Differs from the design:** "Reminded today" stands from the press, while Undo is still offered, and goes back to Remind on Undo.
