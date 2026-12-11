# 1 · Attendance

Board "noddo · Attendance" (Ulia has it; you get everything as files here).

| Screen | Frames | What it is |
|---|---|---|
| `attendance-page` | C01–C03, C05–C21 (no C04, C10 is a toast only, given in the spec) + L01 | Sidebar › Attendance: Hours and Missing hours by pay period, saved views, Share, Remind / Remind all, every state, AI panel open |
| `profile-attendance` | U01, U05, U02, U02b, U06–U16 + L02 | Profile › Attendance tab — the one place for a person's hours: the strip, Logged days, the left card that logs, copies, adds and edits |
| `attendance-change-schedule` | S01–S04 | The Change schedule window from the tab |
| `home-widget-my-time` | W01–W03 | The new My time widget on Home (S, M, L, states) |
| `attendance-reminder` | R01–R03 | What Remind sends: the email (document layout, sender noddo) and the Home card |

Order to build: T-2 (the tab, remove the timesheet page) → the page changes (C-frames) → T-3 copy, T-4 log from the page → T-6 schedule → T-1 Remind (email + card) → T-7 widget. `TASKS-attendance.md` lists each.

Frame numbers in the board titles (1, 2, 3…) are Ulia's review order; the file codes (C01, U05…) are what the specs use.
