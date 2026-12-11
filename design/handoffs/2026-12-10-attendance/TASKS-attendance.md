# Tasks for the code — Attendance (10 Dec 2026)

What the approved design needs that the product does not do yet. Each is a task, not a question. The screens and words are in `screens/*/spec.md`.

| # | Task | Screen | Notes from the backend (noddo-api, read only) |
|---|---|---|---|
| T-1 | **Remind** one person and **Remind all**: send the reminder email and put the reminder card in their Home's Waiting on you; at most one reminder a day per person; the page then shows "Reminded today" | attendance-page C16–C18, attendance-reminder | No endpoint yet. Needs: who was reminded today (per person, per day), the email, the card kind "Log your hours" (kind "Do") that leaves the deck when every day in it has hours |
| T-2 | **One place for a person's hours**: the profile gets the **Attendance** tab; a click on a person on the Attendance page opens `/people/{id}` on that tab with "‹ Attendance" back (same tab, filter, scroll). **Remove the person timesheet page** `/attendance/{id}` | profile-attendance, attendance-page C03 | `GET /users/{id}/attendance/log` and `/capabilities` already give what the tab needs (`canView`, `canLog`, `canViewSchedule`, `canEditSchedule`) |
| T-3 | **Copy a day to other days** | profile-attendance U05–U07 | `POST /users/{id}/attendance/entries` takes `dates[]` + start/end/description — write each of the day's entries to the picked dates, as a whole |
| T-4 | **Log hours for someone from the Attendance page**: a day with no hours is clickable for those who may log for others; it opens the person's tab with that day picked and the form open | attendance-page L01, profile-attendance L02 | `canLog` on the person (PEOPLE.ATTENDANCE_FOR_OTHERS EDIT) |
| T-5 | **Saved views and Share on the Attendance page**, the same as the calendar and People (Save as a view, the views row, the one Share window) | attendance-page C06–C10 | Saved views need to be stored for this page |
| T-6 | **Change schedule** from the tab | attendance-change-schedule | `UserWorkSchedule` create-only with `effectiveFrom` — fits; no history UI |
| T-7 | **The My time widget** (new, replaces the dropped LW04) in Home's catalogue | home-widget-my-time | Hours this week vs the schedule's hours this week; days with no hours this week (past working days only, without time off and holidays) |
| T-8 | Full day / Half day / 1 hour fill From–To from the person's hours a day; **no break is counted or subtracted** — From to To is what is logged. **Several pieces a day** ("+ Add time", no limit) — a break is logged as two pieces | profile-attendance U02, U02b, U08 | `minutes` = end − start per entry; one write per piece, all or none |
| T-9 | Filter as a pill, system email sender noddo, two-digit clock hours | all | `PRODUCT-WIDE.md` |

## Not in this round
- **Overtime pay setting** (paid at the usual rate / at a higher rate / not paid; per-person override) — parked by Ulia until the company settings are designed. Nothing about overtime pay changes now; the Salary tab's overtime line stays as built.
- Attendance in other company colours: the squares are derived from the accent (`color-mix(accent 13% / 50%, white)`); no frames needed.
