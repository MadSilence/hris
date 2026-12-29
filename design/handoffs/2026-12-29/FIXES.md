# FIXES — 29 Dec 2026

From Ulia's answers of 29 Dec. "Now" is what the questions file says the product does, or what the repo shows (web, commit 2d8be54, 24 Dec). Nothing here was checked live in the sandbox.
Words follow the voice & tone guide: no period after a single sentence or a toast, US spelling, sentence case.

## 1 · Processes, tasks, automations

- **N-1 Onboarding questionnaire.** Now: it closes the day after its due date and its task is canceled. Must be: the questionnaire and its task stay open until the process is finished or canceled. After the due date the task is simply overdue. Other forms close as they do today.
- **N-2 Due date reminder.** Now: only process tasks are reminded about. Must be: a task made by hand or by an automation reminds its assignee on its last day, with the same notification and the same words as a process task.
- **N-3 Automation failure.** Two cases, only the second changes:
  - A step can't work anymore (a form was deleted, the owner left or lost the right): as now, the automation turns off and its authors are notified.
  - A temporary failure (email was down): now it is retried for about 15 minutes, must be **about 24 hours**. The automation stays on, other people's runs go on. If it still fails after that, only this person's run stops, as now.
- **N-15 A leaver's processes.** Now: they go to the leaver's manager even if that manager is blocked or has left. Must be: go up the hierarchy (the manager, the manager's manager and so on) to the first person whose status is Active and who can log in. If there is nobody, they go to an admin. The admin gets a notification:
  - title: "You now run {n} process" / "You now run {n} processes"
  - line: "{Full name} is leaving and has no active manager above"
  - it opens Lifecycle.

## 2 · Forms

- **N-4 The menu of a form with answers.** Send · Edit · Duplicate · Archive, with no Delete and no window with a reason. `forms-archive` already says this, so check only. FO-3 is withdrawn.

## 3 · Salary and holidays

- **N-5 Change salary.** Now: "Paid by Month / Hour" exists only for the first salary. Must be: the same control, with the same words, is in Change salary. It starts on the current way of paying, and the amount's label follows it. In the salary history an hourly amount has "an hour" beside it ("€24.35 an hour"); a monthly amount stays as it is.
- **N-6 Move everyone to the copy.** Window "Make a copy to edit" (`public-holidays-country-calendar`, 11b). Now: people whose office or team gives the calendar of the country they live in stay on the official one. Must be: **everyone moves**. In this company the calendar of that country now means the copy, so it also covers people who get it by where they live, and people who join later. The number in the window counts all of them. The words stay as drawn.
  - Only if this can't be done: the switch names the exact number, "Move {n} people from Germany to the copy", and under it "{n} people stay on Germany's calendar: their office gives the calendar of the country they live in". With one office, name it. Tell Ulia if you take this way.
- **N-18 Allowance in a long transition period.** Example: the period runs 1 Dec – 14 Jan and the lunch allowance is 120 a month. Now it is paid once. Must be: December in full, January by working days (working days in 1–14 Jan ÷ working days in January × 120), the same way salary is counted.
- **N-20 Working week changes from five days to four.** A closed pay period keeps the working week it was closed with. No adjustments appear in closed periods.

## 4 · Names

- **N-7 Lists of people.** The lists of people of a role, an office, a legal entity, a team, a department and two-step login show the name people go by ("Rita Petrova"), as everywhere else. Documents, signatures, salary and logs keep the legal name.
- **N-8 Preferred name.** The field holds the **first name only**. How names are put together stays as built: the preferred name, then the last name from the profile ("Kate" + "Miller").
  - New hint under the field: "Your first name only, the way you want colleagues to see it, like “Kate”. Documents and payroll keep your legal name."
  - The hint is the same wherever a person fills the field in: Personal info, Finish your profile, the welcome screen (it replaces "What your colleagues call you.").
  - No data changes.

## 5 · Home, time off, calendar

- **N-9 "This week".** A joiner whose day has passed moves from "Later this week" to "Also this week", and "joins Thu" becomes "joined Thu".
- **N-10 Balance.** The profile's Time off panel and Home take pending requests off the balance, as the request windows do. The same person sees the same number everywhere.
- **N-11 Cancel your own pending request.** The window "Cancel this request?" no longer opens for it. The request is canceled at once, with the toast "Request canceled" and **Undo**, five seconds (the shared `UndoCard`). It is a held action: the approver hears nothing if it is undone. Time off that is already approved still asks, as now.
- **N-16 Company calendar, "Everyone".** Only people whose status is Active. Joiners and leavers are not in it, so the number matches the other sections.
- **N-19 A break between time off.** Adjoining days of one type count as one absence. Making the second part shorter is not against the policy and is not declined. Example: the policy asks for 30 days between; 1–5 June and 8–12 June with only a weekend between are one absence, and 8–12 June may become 8–10 June.

## 6 · Profile, organization

- **N-12 Personal email.** By default a person may change their own.
- **N-14 Org chart, a narrow window.** While a person's card is open and the minimap would cover it, the minimap is hidden. It comes back when the card closes. Nothing moves.
- **N-21 "Works with" on the public profile.** Shows colleagues without an account too.
- **N-22 A department's export.** Archived sub-departments are not counted.
- **N-23 Job family.** The description is removed.

## 7 · Drawn screens

| Code | Screen | Folder |
|---|---|---|
| N-13 | Attendance: the toast after Remind and "Reminded today" in the row; "{n} day with no hours" on the profile's Attendance card | `2-screens/screens/attendance-reminded` |
| N-13 | My preferences: "Saved" beside the title | `2-screens/screens/my-preferences-saved` |
| N-13 | Chat: the time off request card | `2-screens/screens/chat-time-off-request` |
| N-17 | The menu on a phone | `2-screens/screens/phone-menu` |

N-13: the specs in the repo (`attendance-page`, `attendance-reminder`, `attendance-tab-round2`, `my-preferences`, `ai-answers`) already say the same. Lay the built screens over these frames and fix what differs. There is no new design in it.
