---
status: built
screen: lifecycle-template-editor
owner: Ulia
updated: 2026-12-16
---

# Template editor, task window, task types, mentor row

## What it is for
An admin builds a template: who does which task, in which phase, and what kind of task it is. A template saves itself.

## Where it lives
Lifecycle › Templates › a template (Edit, Duplicate, or a new one from Add template). Offboarding templates use the same editor (folder lifecycle-offboarding).

## Layout
1. Header: ‹ Templates · template name (h1) · type label (Onboarding/Offboarding) · **⋯ right after the type** (Duplicate · Archive · divider · Delete red). Right: only **Saved** status (a line, not a button). **No Preview.** A dashed “{n} draft task(s)” button when a task is unfinished.
2. Grid: people column 200, then five phases with equal widths — Before start · Day 1 · Week 1 · Month 1 · Later (second header line: “1–6 days after”, “7–30 days after”, “More than 30 days after”); Day 1 tinted with the accent. Under 216 a phase, the board scrolls sideways, people column pinned.
3. Rows: The new person (“Anna Miller in a preview”), Onboarding manager (“Line manager by default”), **Mentor** (“Picked when a process starts”, MN-1) and named people. “Add person” under the last row.
4. Task card: type icon (To-do CheckmarkCircle02 · Fill in fields InputText · Upload document Upload04 · Acknowledge BookOpen01 · Sign Signature · Questionnaire Task01), title, due pill, optional “Waits for …” (Hourglass). Each of the new person’s tasks before day 1 has the blue chip “On the link page” (link icon 12). Crowded cell: four cards + “{n} more on Day 1”.
5. Hover a card → drag handle (DragDropVertical). Drag to another person = assignee changes; to another phase = that phase’s first day; same-day order is manual; toast “Task moved · Undo”. The “waits for” warning never blocks.
6. **Add task** only on hover of a cell → Add task window (520): Title + Type (six type cards); “For {person} · {phase}”.
7. **Task window** (680, centred): ‹ back · the type as a fixed chip · ×. Title and description edited in place (“+ Add a description”). Property list, no lines between rows: When · Who does it · Waits for · the type’s settings. **When** = [number] days [before ▾] the start day (before · after · on · by); under it the grey line “If it falls on a day off for the person doing it, it moves to the working day before.” (WD-1). Footer: Delete task (secondary, red text) · Done. No Save.
8. Draft tasks: an unfinished task is a dashed card with a Draft pill and a grey line on what’s missing; “Draft tasks are left out of new processes”.

## States
| State | Frames |
|---|---|
| Loading | S1 |
| Empty — new template | S2 |
| Error | S3 |
| No permission | S4 |
| Archived (read-only, Unarchive) | S5 |
| Draft from Chat, AI panel open | S7 |
| Long content | S8, M2 (crowded day) |
| Normal | M1, M3–M7, T1–T7, Y1–Y4, S9, WD-1, TA-5, MN-1 |

### Every frame in this folder
| Frame | What it shows | Size | Picture |
|---|---|---|---|
| `M1-Editor` | 1 · Editor: phases, a row for each person | 1710×1112 | `images/M1-Editor.png` |
| `M2-Editor-crowded-day` | 2 · Editor: many tasks on one day for one person | 1710×1112 | `images/M2-Editor-crowded-day.png` |
| `M3-Editor-drag-to-person` | 3 · Drag a task to another person | 1710×1112 | `images/M3-Editor-drag-to-person.png` |
| `M4-Editor-drag-to-phase` | 4 · Drag a task to another phase | 1710×1112 | `images/M4-Editor-drag-to-phase.png` |
| `M5-Editor-reorder` | 5 · Change the order inside one day | 1710×1112 | `images/M5-Editor-reorder.png` |
| `M6-Editor-drop-conflict` | 6 · After a drop: the task starts too early | 1710×1112 | `images/M6-Editor-drop-conflict.png` |
| `M7-Editor-add-task-hover` | 7 · Add a task: hover any cell | 1710×1112 | `images/M7-Editor-add-task-hover.png` |
| `T1-Add-task` | Add task | 1710×1112 | `images/T1-Add-task.png` |
| `T2-Task-to-do` | A task open (To-do) | 1710×1112 | `images/T2-Task-to-do.png` |
| `T4-Task-unfinished` | A draft task | 1710×1112 | `images/T4-Task-unfinished.png` |
| `T5-Editor-not-saved` | The board when a task is unfinished | 1710×1112 | `images/T5-Editor-not-saved.png` |
| `T6-Editor-drafts-list` | “1 draft” opened | 1710×1112 | `images/T6-Editor-drafts-list.png` |
| `T7-Task-when-open` | When: a number, before or after | 1710×1112 | `images/T7-Task-when-open.png` |
| `Y1-Type-fill-in-fields` | Type: Fill in fields | 1710×1112 | `images/Y1-Type-fill-in-fields.png` |
| `Y2-Type-upload-document` | Type: Upload document | 1710×1112 | `images/Y2-Type-upload-document.png` |
| `Y3-Type-acknowledge` | Type: Acknowledge | 1710×1112 | `images/Y3-Type-acknowledge.png` |
| `Y4-Type-sign` | Type: Sign | 1710×1112 | `images/Y4-Type-sign.png` |
| `S1-Editor-loading` | Editor: loading | 1710×1112 | `images/S1-Editor-loading.png` |
| `S2-Editor-empty` | Editor: a new template with no tasks | 1710×1112 | `images/S2-Editor-empty.png` |
| `S3-Editor-error` | Editor: could not load | 1710×1112 | `images/S3-Editor-error.png` |
| `S4-Editor-no-access` | Editor: no access | 1710×1112 | `images/S4-Editor-no-access.png` |
| `S5-Editor-archived` | Editor: an archived template | 1710×1112 | `images/S5-Editor-archived.png` |
| `S7-Editor-AI-draft` | Editor: a draft from Chat, the AI panel open | 1710×1112 | `images/S7-Editor-AI-draft.png` |
| `S8-Editor-many-and-long` | Editor: many people, long names | 1710×1112 | `images/S8-Editor-many-and-long.png` |
| `S9-Editor-more-menu` | Editor: ⋯ next to the name | 1710×1112 | `images/S9-Editor-more-menu.png` |
| `WD-1-editor-when` | 6 · Template editor: what happens on a day off | 1710×1112 | `images/WD-1-editor-when.png` |
| `TA-5-duplicated` | Duplicate: the copy opens at once, toast “Template duplicated” | 1710×1112 | `images/TA-5-duplicated.png` |
| `MN-1-editor-mentor-lane` | Template: a Mentor row, “Picked when a process starts” | 1710×1112 | `images/MN-1-editor-mentor-lane.png` |

Each frame: `export/<frame>.html` (open in a browser), `images/<frame>.png` (1×), `../../renders-2x/lifecycle-template-editor/<frame>@2x.png`, `../../measurements/lifecycle-template-editor/<frame>.md` (every element: position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Hover a cell › Add task | Board | Add task window, then the task window | No |
| Drag a card | Board | Moves it; toast “Task moved · Undo” | No (Undo) |
| ⋯ › Duplicate / Archive / Delete | Header | As on the Templates tab (folder lifecycle-page) | Archive, Delete |
| Delete task | Task window | Removes the task | No (template saves itself) |

## Words
Every string on these frames: `words.md` (per frame, in reading order). Rules: toasts have no period; US spelling; sentence case; approved strings are reused word for word.

## Values
- People column 200; phase min width 216; Day 1 tint and underline in the accent. All other values per frame in measurements.

## Changes to SPEC
- **“On the link page” chip**: background #EAF0FD, text and icon #2342A0 (the former preboarding blue). Not a SPEC chip colour; Ulia kept it on purpose (exception as drawn, 16 Dec).

## New components
None — built from existing components (`rules/DESIGN_SYSTEM.md` § 5): PageTitle, pill tabs, SearchBox, FilterChip/FilterPopover, ArchivedToggle, StatusBadge, InlineAlert, ChoiceMenu, DatePicker, DialogContent, EmptyState/ErrorState, TaskDialog, Combobox (people with avatars).

## What the product must do (tasks for Petya)
- Draft tasks: unfinished tasks saved as drafts, left out of new processes.
- **Mentor**: new assignee kind MENTOR (today TARGET, ONBOARDING_MANAGER, SPECIFIC_USER, LINE_MANAGER) — picked when a process starts.
- Due date on a day off: DECISIONS/TASK-ON-DAY-OFF — use the assignee’s work schedule and public holiday calendar; tasks on Day 1 / the last day never move; keep the original date to show “Moved from …”.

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
- **Where to see it:** Lifecycle › Templates › a template, `/processes/templates/{id}`. Code:
  `components/modules/lifecycle/templates/editor` (`TemplateEditor`, `TemplateGrid`, `TemplateTaskCard`, `TaskWindow`,
  `AddTaskWindow`, `DraftsMenu`); the grid is `components/modules/lifecycle/shared/phaseGrid/PhaseGrid`, shared with the
  process page.
- **Link page** (onboarding, next to *Saved*) opens `components/modules/lifecycle/linkPage/LinkPageWindow`, shared with
  the process page; the button is not there on an archived template. Closing it with changes asks to save them.
- **Differs from the design:**
  - **No "Not saved" line:** an unfinished task is saved as a draft (T-15), so the header says *Saved* and
    "{n} draft tasks" (Q-98). Only what the server refuses outright — no template name, a Sign task outside the person's
    row — waits, with the reason.
  - **The Mentor row is always shown** on an onboarding, empty or not, so a mentor task has a place to be added
    (MN-1); an offboarding has none.
  - No list view and no Preview (Q-91): the grid is the keyboard path (Tab through cards, Enter opens the window, the
    window's fields move a task); the link page's own preview is on the process page.
  - A questionnaire draft's reason is "Choose a form" — a questionnaire sends one of the company's forms (Q-98).
  - Cards keep the kit's card radius, 16.
