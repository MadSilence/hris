# Tasks — what to build

New feature: the employee profile **Tasks** tab, the sidebar **Tasks** page, and the process colours on Home › Processes. Nothing of it is built yet, so there is no live screen to compare: § 0 and § 1 are empty, § 2 lists every screen.

Drawn and approved on the board "noddo · Profile": page "Tasks · for review" (38 frames, incl. HW09) and page "Tasks page · for review" (TP1–TP11), each with a green "Done" sticky (Ulia, 27–30 Nov 2026). Boards are drawn at **1710×1112** (TO4 1710×2100, TP11 1710×1900, HW09 1440×1720). Sample people: Anna Miller (the person), Emma Brown (her manager, the viewer), Lena Novak (admin), Kate Wilson (a colleague without access), David Clark, Mary Johnson, John Taylor.

**This replaces the v1 brief on one point: people CAN add tasks from the profile** — anyone who sees the tab, also on their own profile (Ulia 30 Nov).

Words everywhere: sentence case; US English; **toasts have no period**; curly quotes and apostrophes; a string approved once is reused word for word; first names in sentences ("Anna"), full names in lists; dates with a weekday "Tue, 24 Nov" (also in Coming up rows — the board draws "Mon 30 Nov", build "Mon, 30 Nov"), another year "18 Dec 2025", column headers short "Wed 25".

## Product-wide rules decided in this round (apply everywhere, not only Tasks)
1. **Page titles on sidebar pages: 32/40 600 Inter Tight −0.02em**, 8 more air above, 28 to the tabs (SPEC says 24/32 — Changes to SPEC). Start with Tasks; then every sidebar page.
2. **A box that scrolls inside fades at the bottom**: 40 high, transparent → 80 % of the box's own background, radius following the box, no click blocking.
3. **A button that completes something has a tick** before its label (Tick02 16, gap 6): "✓ Mark done", "✓ Save and mark done".
4. **Simple windows** (task, add task): 520 wide, radius 24, padding 24, title 22/30 600 −0.015em — as "Request time off". At most one primary; no "Close" where there is a ×; **no comments on tasks, no note when adding a task**.
5. **One date picker** = Documents › Expiry X04 (FORMS_AND_FIELDS § 8). "Clear" only where the date is optional — the task's Due is required, so the picker has **Today** only (TN3 still draws Clear: leave it out).
6. **Process colours**: preboarding blue (status in-progress), onboarding green (status approved, Login03), offboarding warm yellow = leave Bronze (Logout03). Overdue = Pending amber, never red; inside a coloured line the overdue pill sits on white.
7. **A menu with a search field has no divider under its title.**
8. **Group labels in lists** 12/16 500 tertiary, no pill; the year only for another year.
9. **A done / success tick is always green** (`status-approved-fill` #1E7A4F, white tick) — also the done ticks in Completed (Ulia 30 Nov), never the accent.
10. Sub-views inside a page open like Documents › Trash: trail "Parent › Current" + count.

## § 0 Fix first
Nothing — new feature.

## § 1 Differences by screen
Nothing — new feature.

## § 2 New screens

### Employee profile › Tasks — `screens/profile-tasks/spec.md`
| Board | File | What |
|---|---|---|
| TG01 | screens/profile-tasks/export/TG01-Tab.html | Tasks tab: one line per running process above “All tasks” — type icon and colour (onboardi |
| TG02 | screens/profile-tasks/export/TG02-Done.html | Emma ticks her task “Send the welcome pack”: it leaves the Today column at once (now “Noth |
| TG03 | screens/profile-tasks/export/TG03-Offboarding.html | Offboarding running: the line in yellow (leave colour Bronze) with the logout icon, “last  |
| TG04 | screens/profile-tasks/export/TG04-Completed.html | Process finished: a quiet grey line with a green tick, “Onboarding · finished Fri, 18 Dec” |
| TG05 | screens/profile-tasks/export/TG05-Own.html | Anna on her own profile (an employee, a manager or HR without admin rights): only tasks sh |
| TG05b | screens/profile-tasks/export/TG05b-OwnAdmin.html | Your own profile as an admin or superadmin: you see everything about yourself, as on anyon |
| TG06 | screens/profile-tasks/export/TG06-Empty.html | No tasks: the tasks illustration centred, “No tasks for Anna” / “Tasks from onboarding, of |
| TG07 | screens/profile-tasks/export/TG07-Many.html | Every column is the same height — room for 3 cards and a bit of the 4th (310), even when i |
| TG08 | screens/profile-tasks/export/TG08-Loading.html | Loading: the four columns with skeleton cards, and the Coming up rows below as skeleton ro |
| TG09 | screens/profile-tasks/export/TG09-Error.html | Couldn’t load: “We couldn’t load the tasks” / “Nothing is lost. Try again in a moment.” +  |
| TG10 | screens/profile-tasks/export/TG10-DoneList.html | Completed opens like Documents › Trash: the trail “All tasks › Completed 11 tasks” (All ta |
| TG11 | screens/profile-tasks/export/TG11-Preboarding.html | Preboarding (before the first day): the line in blue with the calendar icon, “starts Tue,  |
| TG14 | screens/profile-tasks/export/TG14-AllProcesses.html | All kinds: Tasks-tab lines by type colour (preboarding blue, onboarding green, offboarding |
| TG15 | screens/profile-tasks/export/TG15-ColumnCases.html | Column cases: 0 (“Nothing due”), 4 (one more than fits: the 4th card is cut and the column |
| TG16 | screens/profile-tasks/export/TG16-Admin.html | Seen by an admin (Lena): she may tick anyone’s task, so every circle is there; a waiting t |
| TG17 | screens/profile-tasks/export/TG17-AssigneeMenu.html | Assignee filter, kept light: next to “All tasks 11”, after a short divider, a quiet contro |
| TG17b | screens/profile-tasks/export/TG17b-AssigneeMany.html | Many people have tasks here (more than 8 in the list): a search field on top of the menu,  |
| TG18 | screens/profile-tasks/export/TG18-AssigneePicked.html | Filtered to Anna: the control becomes the picked pill (as Group on the calendar) “Assignee |
| TI04 | screens/profile-tasks/export/TI04-CompletedEmpty.html | Completed with nothing in it, as Documents › Trash when empty: the trail “All tasks › Comp |
| TI05 | screens/profile-tasks/export/TI05-FilterNothing.html | The filter leaves nothing (Assignee: Lena, who has no open tasks about Anna): every column |
| TI06 | screens/profile-tasks/export/TI06-LongNames.html | Long task names: a card shows two lines, then “…” (the whole name on hover and in the task |
| TL1 | screens/profile-tasks/export/TL1-Simple-Fill.html | Simple, like the time off request: one column 520, radius 24. Where it is from + ×; the ta |
| TL2 | screens/profile-tasks/export/TL2-Simple-Todo.html | A plain to-do (nothing to fill): the headline, the due line, what to do in one or two sent |
| TL3 | screens/profile-tasks/export/TL3-Simple-Theirs.html | Someone else’s task: the same window; the footer says whose it is — “Anna does this” with  |
| TL4 | screens/profile-tasks/export/TL4-AddTask.html | “Add task” (new): “Add a task for Anna” + ×. Task, Who does it (Anna by default; anyone),  |
| TM1 | screens/profile-tasks/export/TM1-AddTaskButton.html | “Add task” on the tab: the accent button at the right end of the bar, after Completed (one |
| TM2 | screens/profile-tasks/export/TM2-TaskAdded.html | After “Add task”: the window closes, the new card lands in its column (Tomorrow here) with |
| TM3 | screens/profile-tasks/export/TM3-QuickDates.html | Moving a due date: hover a card → a small calendar button on its right (only for people wh |
| TM4 | screens/profile-tasks/export/TM4-WaitingTask.html | A waiting task opened, the same simple window: the title greyed, the due line, what to do, |
| TN1 | screens/profile-tasks/export/TN1-AdminTheirs.html | An admin opens someone else’s task: the same window as TL3, but with “Mark done” (with the |
| TN2 | screens/profile-tasks/export/TN2-AddTaskError.html | “Add task” pressed with empty fields: each empty field turns red with how to fix it under  |
| TN3 | screens/profile-tasks/export/TN3-PickDate.html | Picking the due date: THE product date picker (Documents › Expiry date, X04/X04b) — 300 wi |
| TN4 | screens/profile-tasks/export/TN4-MarkDoneError.html | Mark done didn’t go through: the window stays open with what was filled in, a red line und |
| TO1 | screens/profile-tasks/export/TO1-OwnAddTask.html | Anna on her own profile can add a task for herself (Ulia 30 Nov): “Add task” at the right  |
| TO2 | screens/profile-tasks/export/TO2-OwnAddTaskWindow.html | Adding a task for yourself: “Add a task” + ×; only Task and Due — no “Who does it”, it is  |
| TO3 | screens/profile-tasks/export/TO3-NoAccess.html | A colleague without access to Anna’s tasks (Kate, an ordinary employee): there is no Tasks |
| TO4 | screens/profile-tasks/export/TO4-ComingUpLong.html | A long Coming up (the whole page, scrolled): grouped Next week · December · January 2027 · |

TG14 is the kit of all process kinds with notes (a reference board, not a screen).

### Sidebar › Tasks — `screens/tasks-page/spec.md`
| Board | File | What |
|---|---|---|
| TP1 | screens/tasks-page/export/TP1-MyTasks.html | Sidebar › Tasks, Emma (a manager) — “My tasks”: what Emma does herself, across people. Sam |
| TP2 | screens/tasks-page/export/TP2-AllTasks.html | “All tasks”: everything about the people Emma has access to (her team; an admin — everyone |
| TP3 | screens/tasks-page/export/TP3-Employee.html | An employee (Anna) with nobody else’s tasks: no tabs, no filters — just her tasks, Complet |
| TP4 | screens/tasks-page/export/TP4-AddTask.html | Add task from the page: “Add a task” + ×. Task · For (who it is about — pick a person; emp |
| TP5 | screens/tasks-page/export/TP5-PersonMenu.html | “Person” filter open (single choice, as Assignee TG17b): Everyone first, then people A–Z w |
| TP6 | screens/tasks-page/export/TP6-PersonPicked.html | Filtered to one person (Mary Johnson): the picked pill “Person: Mary Johnson ⌄ / ×” (as TG |
| TP7 | screens/tasks-page/export/TP7-Completed.html | Completed from My tasks, as on the profile (TG10, like Documents › Trash): the trail “My t |
| TP8 | screens/tasks-page/export/TP8-Empty.html | Nothing to do: the tasks illustration, “Nothing on your list” / “Tasks you need to do show |
| TP9 | screens/tasks-page/export/TP9-Loading.html | Loading: title and tabs at once (no counts yet), skeleton columns and Coming up rows as TG |
| TP10 | screens/tasks-page/export/TP10-Error.html | Couldn’t load: “We couldn’t load your tasks” / “Nothing is lost. Try again in a moment.” + |
| TP11 | screens/tasks-page/export/TP11-LongAndMany.html | Many tasks and long text: columns scroll inside (as TG07); a long task title wraps to two  |

### Home › Processes widget — `screens/home-processes/spec.md`
| Board | File | What |
|---|---|---|
| HW09 | screens/home-processes/export/HW09-ProcessesWidget.html | bar colours #4BAE76 / #E3AA48 / #5B8FE0, chips with Login03 / Calendar03 |

## Changes to SPEC (all three screens)
1. Page title 32/40 (SPEC § 5: 24/32).
2. Simple windows 520 / radius 24 (SPEC 13.7: 400/560/800, radius 20).
3. Bar colours #4BAE76 and #E3AA48 (new); leave Bronze used outside leave (offboarding).
4. Icons in use: Login03, Logout03, Hourglass, Tick02.
5. Scroll fade; tick on complete buttons; group labels (rules above).
6. Profile header status slot: Starts / Last day / Onboarding · n of m.
