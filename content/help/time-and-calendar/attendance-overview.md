---
slug: attendance-overview
title: Attendance page and export
summary: See everyone's hours for the pay period, find the days with no hours and send reminders, save views, export the period, and set the working day.
audience: [manager, admin]
routes: ["/attendance", "/settings/time/attendance"]
keywords: [attendance, overview, overtime, missing hours, remind, export, work schedule, working day, timesheet, pay period]
updated: 2026-12-26
---

The **Attendance** page in the sidebar shows, for each person, the hours they logged over the company's pay period. It is available to administrators and to anyone whose role allows it; you see only the people your access covers.

## The grid

Each row is a person and each column a day of the pay period. A day's square is filled when hours were logged, darker when there was overtime, dashed when a working day passed with no hours, and outlined for days still ahead. Leave shows as one band with its name; weekends and public holidays are grey, with the holiday's name on hover. Under each week are that week's hours, and on the right the period's total with what was expected, the overtime, or the days with no hours.

- The arrows beside **Pay period** step between periods. The period starts on the day your company set; until then it is the calendar month.
- Search by name, **Filter** the list and **Group** it by team or department, the same way as on the People table.
- Hover a day to see its hours. Click a person to open the **Attendance** tab on their profile; **‹ Attendance** brings you back to the same view. If you may log time for that person, clicking a day with no hours opens the tab with that day ready to log.

Only people with a personal work schedule can have days with no hours. Expected time leaves out weekends, public holidays and approved leave, and only counts days when the person was employed. Overtime is time beyond a day's norm, plus every minute logged on a day without one. Neither the page nor its export shows money: pay is on the **Salary** page.

## Missing hours and reminders

The **Timesheets** tab shows everyone; the **Missing hours** tab, with its count, lists only the people who have days with no hours. **Remind** sends that person an email and a card on their Home asking them to log the days; **Remind all** does it for everyone on the list. A person is reminded at most once a day, and the reminder never says who sent it.

## Saved views and sharing

**Save as a view** keeps the current tab, search, filters and grouping under a name only you see; your views sit in a row above the toolbar. **Share** gives you a link to the page as you see it, with the pay period — press **Copy link**. The people who open it still see only what their own access covers.

## Export

**Export** downloads the pay period for everyone your search and filters show — on the **Missing hours** tab too — after a preview. The file is one sheet, Excel or CSV, with one row for each logged time: name, team, date, from, to, hours, overtime and note. Pay is not in this file.

## Attendance settings

Under **Settings**, **Attendance** holds:

- **Attendance** — the switch for the whole company. Off, nobody logs hours and Attendance leaves the app; hours already logged are kept.
- **Working day** — when a company working day starts and how long it is. Everyone without a personal schedule is expected to work this long on each company working day. Which weekdays are working days is set under **Settings**, **Company**.
- **Work schedule** — choose a person to see or add their personal schedule: hours per weekday, from a start date. You can also do this with **Change schedule** on the person's Attendance tab. To change the schedule somebody works now, add a new one from the date it starts. A schedule that has not started yet can be changed or canceled. A day with zero hours is a day off, and leave is not charged for it.
- **People who don't log hours** — everyone else logs hours. **Add person** takes somebody off Attendance; **Turn Attendance on** brings them back.

What a person is expected to work also depends on their holidays and leave — see [Public holidays](/help/public-holidays) and [Leave types and policies](/help/leave-types-and-policies). For other exports, see [Export](/help/export).
