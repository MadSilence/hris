---
status: built
screen: lifecycle-process-page
owner: Ulia
updated: 2026-12-16
---

# A process page (onboarding), task windows, no-account line, AI panel, manager view, mentor

## What it is for
Whoever runs the process follows it: every task by person and phase, what is late, and changes dates, people or the process itself.

## Where it lives
Opens after Start, from a process card, from Home and from the profile Tasks line. Back link “‹ Lifecycle”.

## Layout
1. Header: “‹ Lifecycle”; title “Onboarding for Anna Miller” with **⋯ right after the title**; meta line: template · “Starts / Started Mon 7 Dec” · avatar + “Peter Clark, onboarding manager” (· avatar + “Emma Brown, mentor” when there is one, MN-3). Right: status pill (Planned grey · In progress blue · Finished green · Canceled grey), **Add task** (secondary), **Finish process** (primary).
2. While the new person has not logged in (LP-E1): one line under the meta (13/18 secondary; link icon 14 #2342A0): “Anna’s tasks before day 1 are on her link page · Sent Mon, 23 Nov · Opened Tue, 24 Nov” (or “· Not opened yet”) + two icon buttons 28: **Open the page** (LinkSquare02) and **Copy link** (Copy01, toast “Link copied”). Each of her tasks before day 1 has the “On the link page” chip. After she logs in (LP-E3) the line, chips and menu item disappear, leaving no trace.
3. Progress: bar + “{done} of {total} done” + “{n} overdue” pill.
4. The board = the template editor’s grid: a row per person, phases Before start · Day 1 · Week 1 · Month 1 · Later, Day 1 tinted. Card = round tick, title, date. Done = green tick, grey text. Overdue = amber card “Overdue · Mon 7 Dec”. **Every task shown, nothing folds** (the cell grows, the page scrolls).
5. A person who did tasks has left (PL-1): row “{Role} · left Fri, 4 Dec”, name grey; each open card gets an amber chip “Pick who does it” (UserEdit01).
6. AI panel open (PR-AI-panel-open): the board does **not** squeeze — it keeps its width and scrolls sideways under the panel (horizontal scrollbar), the people column (200) is pinned with a soft edge shadow; context chip “About: Anna’s onboarding”, placeholder “Ask anything about this onboarding”.

## States
| State | Frames |
|---|---|
| Loading | PR-S4 |
| No tasks | PR-S6 |
| Error | PR-S5 |
| No permission / manager view (read-only: no Add task, Finish, ⋯) | MV-2 |
| Just started | PR-B0 |
| Normal | PR-B, PR-B2 (many), PR-TW-A, PR-T2, PR-T3, PR-TW-A-tasks (same window in Tasks), PR-M |
| Finished / Canceled | PR-S2, PR-S3 |
| No account yet | LP-E1, LP-E2, LP-E3 |
| Typed tasks | TT-1 sign waiting, TT-2 upload done, TT-3 fields done, TT-4 questionnaire answered, TT-5 read and agree |
| Assignee left | PL-1, PL-2 |
| Day off | WD-2 |
| AI panel open | PR-AI-panel-open |
| Air 13 | A13-1, A13-2 |
| Mentor | MN-3 |

### Every frame in this folder
| Frame | What it shows | Size | Picture |
|---|---|---|---|
| `PR-B0-started` | 1 · A process: just started | 1710×1112 | `images/PR-B0-started.png` |
| `PR-B-board` | 2 · A process: in progress | 1710×1112 | `images/PR-B-board.png` |
| `PR-B2-many` | 3 · A process: many tasks, all shown | 1710×1112 | `images/PR-B2-many.png` |
| `PR-TW-A` | 4 · A process: a task open | 1710×1112 | `images/PR-TW-A.png` |
| `PR-M-menu` | 5 · A process: ⋯ menu | 1710×1112 | `images/PR-M-menu.png` |
| `PR-C-complete` | 6 · A process: Finish process | 1710×1112 | `images/PR-C-complete.png` |
| `PR-T2-date` | 7 · A process: a task, move the date | 1710×1112 | `images/PR-T2-date.png` |
| `PR-T3-who` | 8 · A process: a task, change who does it | 1710×1112 | `images/PR-T3-who.png` |
| `PR-TW-A-tasks` | 9 · The same window in Tasks, for the person doing it | 1710×1112 | `images/PR-TW-A-tasks.png` |
| `PR-A1-add-task` | 10 · A process: Add task | 1710×1112 | `images/PR-A1-add-task.png` |
| `PR-A2-change-manager` | 11 · A process: Change onboarding manager | 1710×1112 | `images/PR-A2-change-manager.png` |
| `PR-A3-cancel` | 12 · A process: Cancel process | 1710×1112 | `images/PR-A3-cancel.png` |
| `PR-A4-delete` | 13 · A process: Delete process | 1710×1112 | `images/PR-A4-delete.png` |
| `PR-S1-date-moved` | 14 · A process: the start date moved | 1710×1112 | `images/PR-S1-date-moved.png` |
| `PR-S2-finished` | 15 · A process: finished | 1710×1112 | `images/PR-S2-finished.png` |
| `PR-S3-canceled` | 16 · A process: canceled | 1710×1112 | `images/PR-S3-canceled.png` |
| `PR-S4-loading` | 17 · A process: loading | 1710×1112 | `images/PR-S4-loading.png` |
| `PR-S5-error` | 18 · A process: could not load | 1710×1112 | `images/PR-S5-error.png` |
| `MV-2-manager-process` | 10 · A process as a manager | 1710×1112 | `images/MV-2-manager-process.png` |
| `PR-S6-no-tasks` | 19 · A process: no tasks | 1710×1112 | `images/PR-S6-no-tasks.png` |
| `WD-2-process-task-moved` | 7 · A process: the task moved | 1710×1112 | `images/WD-2-process-task-moved.png` |
| `LP-E1-cards-line` | 1 · Anna hasn’t logged in yet | 1710×1112 | `images/LP-E1-cards-line.png` |
| `LP-E2-cards-line-menu` | 2 · “Send Anna the link again” in ⋯ | 1710×1112 | `images/LP-E2-cards-line-menu.png` |
| `LP-E3-after-login` | 3 · After Anna logs in | 1710×1112 | `images/LP-E3-after-login.png` |
| `PR-AI-panel-open` | 1 · A process with the AI panel open | 1710×1112 | `images/PR-AI-panel-open.png` |
| `TT-1-sign-waiting` | 1 · A process › Sign, waiting | 1710×1112 | `images/TT-1-sign-waiting.png` |
| `TT-2-upload-done` | 2 · A process › Upload, done | 1710×1112 | `images/TT-2-upload-done.png` |
| `TT-3-fields-done` | 3 · A process › Fill in fields, done | 1710×1112 | `images/TT-3-fields-done.png` |
| `TT-4-form-done` | 4 · A process › Questionnaire, answered | 1710×1112 | `images/TT-4-form-done.png` |
| `TT-5-read-done` | 5 · A process › Read and agree, agreed | 1710×1112 | `images/TT-5-read-done.png` |
| `PL-1-assignee-left` | 11 · Someone who does tasks has left | 1710×1112 | `images/PL-1-assignee-left.png` |
| `PL-2-assignee-left-window` | 12 · The task: pick who does it now | 1710×1112 | `images/PL-2-assignee-left-window.png` |
| `A13-1-process-link` | 13 · MacBook Air 13: a process, no account yet | 1470×956 | `images/A13-1-process-link.png` |
| `A13-2-questionnaire` | 14 · MacBook Air 13: the questionnaire task | 1470×956 | `images/A13-2-questionnaire.png` |
| `MN-3-process-mentor` | Process page: “Emma Brown, mentor” in the header, a Mentor row | 1710×1112 | `images/MN-3-process-mentor.png` |

Each frame: `export/<frame>.html` (open in a browser), `images/<frame>.png` (1×), `../../renders-2x/lifecycle-process-page/<frame>@2x.png`, `../../measurements/lifecycle-process-page/<frame>.md` (every element: position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| A card | Board | Opens the task window (560, product-wide TaskDialog): top line process icon + source · ×; title 24/30; description; facts Due · Who does it (chevrons for whoever runs the process: Move to menu; people menu with avatars); Cancel task (ghost red) left, Mark done right. Typed tasks TT-1…5. Day off: “Moved from Sat, 19 Dec: a day off for Peter Clark” under Due (WD-2). Left assignee: grey with “Left {date}” + “{First name} has left the company. Pick who does it now.” (PL-2) | No |
| Add task | Header | “Add a task”: Title · Description · Who does it · Due; hint “Its person hears about it at once.” Only a plain to-do (PR-A1) | No |
| Finish process | Header | “Finish this process?” / “{n} tasks are still open. They are canceled, and nothing more is scheduled.” Cancel · Finish (PR-C) | Yes |
| ⋯ › Send {First name} the link again | Only while no account | Sends the welcome email again; toast “Link sent to {email}” (LP-E2) | No |
| ⋯ › Change onboarding manager | Menu | Simple window, one person field, hint “Peter’s open tasks as onboarding manager move to John.” Cancel · Save (PR-A2) | No |
| ⋯ › Cancel process | Menu | “Cancel this process?” / “It ends without being finished. Tasks still open are canceled; what was done stays done.” Keep process · Cancel process (red) (PR-A3) | Yes |
| ⋯ › Delete process | Menu | “Delete this process?” — Will be deleted: {n} tasks · Will stay: documents, answered questionnaire, history. Cancel · Delete (red) (PR-A4) | Yes |
| Start date moved banner | Above progress | “The start date moved from Mon 7 Dec to Mon 14 Dec. Move the 8 open tasks with it? Done tasks stay where they are.” Keep dates · Move tasks (PR-S1) | The banner is the question |
| Send a reminder | Sign task, waiting | Reminds the signer (TT-1) | No |

## Words
Every string on these frames: `words.md` (per frame, in reading order). Rules: toasts have no period; US spelling; sentence case; approved strings are reused word for word.

## Values
- Board people column 200, pinned; task window 560 / radius 24 / padding 32; Add a task 520.

## Changes to SPEC
- “On the link page” chip and the link line use #2342A0 (exception as drawn, see template editor).

## New components
None — built from existing components (`rules/DESIGN_SYSTEM.md` § 5): PageTitle, pill tabs, SearchBox, FilterChip/FilterPopover, ArchivedToggle, StatusBadge, InlineAlert, ChoiceMenu, DatePicker, DialogContent, EmptyState/ErrorState, TaskDialog, Combobox (people with avatars).

## What the product must do (tasks for Petya)
- Process menu: Change onboarding manager · Cancel process | Delete process. **No Archive for processes** (remove the action, API and any archived filter). Status label “Finished”, not “Completed”.
- Link page data: when the link was sent, when it was first opened; resend = the welcome email again.
- Start date / last day moved: nothing moves until “Move tasks”; “Keep dates” closes the banner.
- A hand-added task stores a description (optional).
- Typed task windows read the task’s result (signature status, uploaded file, saved fields, answers, agreed page).
- **Remove the confidential process** (`LifecycleProcess.confidential`, the narrowing in `TaskAccess`, `ConfidentialTerminations`) and the “Keep it quiet until it’s announced” option in End employment. Offboardings follow the ordinary access rules.

## Open questions
None — every item here was decided by Ulia. Product changes are in `../../FIXES-lifecycle.md` and `../../TASKS-lifecycle.md`.

## Rules that hold on every screen here
- Icons: Hugeicons Stroke Rounded (free set), stroke 1.75 — names are in `../../measurements/<folder>/<frame>.md` and `../../icons/ICONS.md`. No other icon set.
- Buttons are never disabled. Dialogs open centred (no side panels). Toasts have no period.
- People menus always show avatars. Dates: “Mon, 7 Dec” style, no year in the current year.
- The AI tab stays on the right edge of every app screen (the 9 Dec design).
- Words: every string is in `words.md`, word for word; US spelling, sentence case.
- Pictures are at the board's own frame size (desktop 1710×1112 = MacBook Air 15; two frames at 1470×956 = Air 13; phones 375/390). Measurements win over pictures; this spec wins over the export.

---

## Built
- **Where to see it:** Lifecycle › a process, `/processes/{id}`. Code: `components/modules/lifecycle/processes`
  (`ProcessDetailContainer`, `ProcessBoard`, `ProcessLinkLine`, `ProcessDialogs`); the task window is
  `components/modules/tasks/components/TaskDialog`.
- The menu starts with *Edit link page* and *Send {name} the link again*, both only while there is a link. Under the
  link line, an amber line names the empty fields that hold the welcome message back, with *Fill in*.
- **Differs from the design:**
  - The row is "Mentor", not "Buddy" (Q-92); *Change mentor* is in the process menu.
  - **Open the page** is a read-only preview in HR's own session; **Copy link** warns that whoever has it acts as the
    joiner, then issues a fresh link and the one sent before stops working.
  - **Cancel task** has no confirmation: a toast with Undo, held on the server (Q-95).
  - No comments anywhere (Q-90).
  - Delete stays in the menu with what it removes; there is no Archive (Q-97).
  - Not drawn, built with the product's standard states: a 60-character name, a waiting task, the menu of a finished
    process.
