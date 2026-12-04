---
status: built
screen: tasks-page
owner: Ulia (design) · drawn with Claude
updated: 2026-11-30
---

# Tasks (sidebar page)

Added 2026-11-30 — approved by Ulia. Every state has a green "Done" sticky on the board "noddo · Profile", page "Tasks page · for review" (TP1–TP11).

Built from the same parts as the profile tab (`screens/profile-tasks/spec.md`): `TaskCard`, `TaskRow`, the columns, Coming up, Completed, the task window and the add-task window. Only what differs is written here.

## What it is for
One place for "what do I have to do" across every person — and, for managers and admins, everything that is due for the people they look after.

## Where it lives
Sidebar → **Tasks** (`/tasks`).
- Opens on **My tasks**: the tasks I do myself, about anyone.
- Managers and admins also get **All tasks**: every task about the people they have access to (a manager — their team, as far as their process access goes; an admin — everyone they have access to). Someone else's task there shows that person's face in the tick slot and can't be ticked (admins can).
- An **employee with nobody else's tasks** sees no tabs and no filters — just their tasks (TP3).
- No process lines on this page (they belong to one person, on the profile).

## Layout — `images/TP1-MyTasks.png`
1. **Page title** "Tasks" **32/40 600 Inter Tight −0.02em** (the bigger page title, product-wide — Changes to SPEC 1), 8 more air above than now.
2. **Tabs** 28 under the title: segmented track (DESIGN_SYSTEM § 7 / T1) "My tasks 12 · All tasks 31" — the count after each label, 500, 75 % opacity. Counts never follow a filter.
3. **Bar** 24 under the tabs: filters on the left as the quiet control of the profile tab (no frame), right: Completed (secondary) · Add task (primary).
   - My tasks: **Person: Everyone ⌄** (who the task is about).
   - All tasks: **Person: Everyone ⌄** · divider · **Assignee: Everyone ⌄**.
4. **Columns** Overdue · Today · Tomorrow · This week — exactly as the profile tab (310 high, scroll + bottom fade).
5. **Card meta** says who the task is about:
   - My tasks: avatar 18 + **full name** ("Anna Miller"), then " · date" when late, " · after …" when waiting. The name cuts with … (the date never does) and shows whole in a light tooltip.
   - All tasks: the person's full name **without** a face (the tick slot already shows the doer's face when it isn't you).
   - Employee's own page: no name line (every task is about her) — only the date when late.
6. **Coming up** as on the profile; the "who" column shows who the task is about (face + full name; no face on All tasks; nothing on the employee's page).

## States
| State | What the reader sees | Image |
|---|---|---|
| My tasks (manager Emma) | her tasks about Anna, David, Mary, John | TP1 |
| All tasks | everyone's tasks about her people; someone else's = their face; filters Person + Assignee; Overdue scrolls with the fade | TP2 |
| Employee | no tabs, no filters, no name line | TP3 |
| Add task | "Add a task": Task · **About** (Pick a person; hint "The task shows on this person’s profile.") · Who does it (you by default: "Emma Brown (you)") · Due; Cancel · Add task. Errors and the date picker as profile TN2/TN3. An employee gets the own-profile window (Task + Due) | TP4 |
| Person menu | ChoiceMenu "Person": Everyone + people A–Z with counts; more than 8 → "Search people" on top, no divider under the title | TP5 |
| Person picked | pill "Person: Mary Johnson ⌄ \| ×"; empty columns "Nothing due"; "Nothing coming up for Mary." | TP6 |
| Completed | trail "My tasks › Completed 11 tasks"; table Task · From · Person · Completed; from All tasks the trail is "All tasks › Completed" and a Done by column is added; tabs hidden while in Completed | TP7 |
| Empty | tasks illustration, "Nothing on your list" / "Tasks you need to do show up here — from onboarding, offboarding, documents and the ones you add."; Completed · Add task stay; no filter; "My tasks 0" | TP8 |
| Loading | title + tabs at once (no counts yet), skeleton columns and rows | TP9 |
| Error | something-broke, "We couldn’t load your tasks" / "Nothing is lost. Try again in a moment." + Try again | TP10 |
| Many and long | columns scroll with the fade; names cut with …; titles two lines then …; Coming up over months; ends "That’s everything planned." | TP11 |
| No permission | the page is everyone's — every person has their own tasks; All tasks shows only for people with access to others' tasks | TP1/TP3 |

## Actions
As the profile tab (tick, open, mark done, move a due date, Completed, filters), plus:
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Switch tab | My tasks / All tasks | instant, no motion (tabs rule) | — |
| Add task | bar | window with **About**; the task shows on that person's profile; toast "Task added" | no |
| Person filter | bar | ChoiceMenu; picked pill with × | — |

## Words
Every string: `words.md`. New here:
| Where | Text |
|---|---|
| Title, tabs | Tasks · My tasks · All tasks |
| Filters | Person: · Assignee: · Everyone · Search people |
| Add task | Add a task · About · Pick a person · The task shows on this person’s profile. · Who does it · {Name} (you) |
| Filter left nothing | Nothing coming up for {first name}. |
| Completed | My tasks › Completed · Person |
| Empty | Nothing on your list · Tasks you need to do show up here — from onboarding, offboarding, documents and the ones you add. |
| Error | We couldn’t load your tasks · Nothing is lost. Try again in a moment. · Try again |
| End of a long list | That’s everything planned. |

## Values
`measurements/tasks-page/*.md`, `components/page-*`. Everything else as the profile tab.

## Changes to SPEC
1. **Page title 32/40 600 Inter Tight −0.02em on every sidebar page** (SPEC § 5 says Page title 24/32) — Ulia 30 Nov: "titles hang in the air, small". 8 more above, 28 between title and tabs.
2. Scroll fade, tick on complete buttons, group labels — as the profile tab's Changes to SPEC.

## New components
None beyond the profile tab's.

## Open questions
None.

## Built
- **Where to see it:** the sidebar's Tasks (`/tasks`). Code: `components/modules/tasks/components/TasksPageContainer.tsx`
  and the profile tab's parts. Built 2026-11-30, walked 2026-11-30 and 2026-12-02.
- **Differs from the design:**
  - While the first answer loads, the tabs are drawn for whoever may see anybody's processes (the access the server
    also uses); the counts follow once it answers (TP9).
  - Switching between My tasks and All tasks clears the Person and Assignee filters — the menus list different people.
  - The employee's Completed (TP3 → Completed) has the columns Task · From · Completed: every task is about her.
  - The trail's count is the Completed list's own total (the page's answer carries no completed count).
  - The process page and the template preview keep the old `TaskList` with its comments (O5); comments are on neither
    the window nor this page.
  - Everything listed under the profile tab's "Built" applies here too (the fade, a hand-made task's source, undated
    tasks, the kinds the boards do not draw).
- **Images of the real screen:** `built/` — TP-Board at 1710 and 1440, All tasks (2026-12-02, the demo company, signed in as its owner: the account line's own address is shown as `owner@example.com` in the picture).
- **Fixed by the walk (2026-12-02):** once the picked person's last task was done, the Assignee pill emptied to
  "Assignee:" and the end line was lost; the pick is kept now, and "Nothing coming up for {name}." shows.
