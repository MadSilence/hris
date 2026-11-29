# noddo — for Petya — 27 Nov 2026 (v2)

**One rule: 1:1.** Your screenshot of a state over its board PNG (`tools/overlay.html`, Difference on) should show no difference.

Inside:
- `1-profile-notes/` — the employee profile **Notes** tab, the whole feature: 28 states + 10 corner cases, all approved by Ulia.

Rules:
- Measurements win over pictures; the spec wins over the export. The export is a picture of the board, not a source of values — values come from SPEC, listed in the spec (and under "Changes to SPEC" where they differ).
- These boards are drawn at **1710×1112** (one at 1470×956). Check every state at 1710×1112 and 1440×932. The profile header and tab bar are the existing built components — they are left out of the measurements.
- Never disabled buttons; pickers: the field itself is the search; empty states centred; success tick always green.
- Icons: Hugeicons by name (`icons/ICONS.md`). Illustrations from `styles/noddo/assets/illustrations/`.
- Ulia’s checker re-tests live after the round.

Not in this package: the Tasks tab and the task page ("Open" from a task link opens today’s task view), Salary, Attendance.
