# noddo — for Petya — 30 Nov 2026 · Tasks

**One rule: 1:1.** Your screenshot of a state over its board PNG (`tools/overlay.html`, Difference on) should show no difference.

Inside:
- `1-tasks/` — the **Tasks** feature, all approved by Ulia: the employee profile Tasks tab (37 states), the sidebar Tasks page (11 states), and the new process colours on Home › Processes.

Read first — it changes earlier decisions:
- **Add task from the profile: yes** (anyone who sees the tab, also on their own profile) — this overrides the v1 brief.
- **No comments on tasks, no notes when adding a task.** Tasks are simple to-dos.
- **Reviews are not shown in Tasks** (they live in the Reviews tab).
- Product-wide rules from this round (page title 32/40, scroll fade, tick on complete buttons, simple windows 520/24, one date picker, process colours, no divider under a menu title with search): `1-tasks/FIXES-tasks.md` § Product-wide.

Rules:
- Measurements win over pictures; the spec wins over the export. Values come from SPEC, listed in the spec (and under "Changes to SPEC" where they differ).
- Boards are drawn at **1710×1112** (TO4 1710×2100, TP11 1710×1900, HW09 1440×1720). Check every state at 1710×1112 and 1440×932. The sidebar and the existing profile header and tab bar are left out of the measurements — only the header's status slot is new.
- Never disabled buttons; pickers: the field itself is the search; empty states centred; success tick always green; toasts without a period.
- Icons: Hugeicons by name (`1-tasks/icons/ICONS.md`). Illustrations from `styles/noddo/assets/illustrations/`.
- Ulia’s checker re-tests live after the round.

Not in this package: the process page itself ("Open ›" goes to it), Salary, Attendance, time off and the calendar.
