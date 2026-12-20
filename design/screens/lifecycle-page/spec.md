---
status: built
screen: lifecycle-page
owner: Ulia
updated: 2026-12-16
---

# Lifecycle page (Ongoing · Templates), template archive and delete, manager view

## What it is for
People admins open Lifecycle from the sidebar to see every onboarding and offboarding under way, start a new one, and keep the company’s templates. A line manager with view rights over their reports sees only their own team’s processes.

## Where it lives
Sidebar › Company › **Lifecycle** (between Documents and Salary). Tabs Ongoing · Templates. Templates live here, not in Settings. People without the Lifecycle resource get the product-wide no-access page (U5). A manager with VIEW over their reports only gets MV-1.

## Layout
1. Page header: title “Lifecycle” (PageTitle 32/40), action top right — **Start a process** on Ongoing, **Add template** on Templates. Manager view: subtitle “Onboarding and offboarding of your team”, no action, no tabs.
2. Tabs (pill tabs): Ongoing {n} · Templates {n}.
3. Toolbar (Ongoing): SearchBox “Search” · chips **All · Mine** · **Filter** (pill, FilterPopover) · right **Finished {n}**. Templates: SearchBox · right ArchivedToggle “Archived {n}” (AR-3 look).
4. **Two columns** by process type: Onboarding (green dot) · Offboarding (amber dot). Preboarding is not a process any more (see DECISIONS/ONE-PROCESS-ONBOARDING).
5. Process card: avatar 32, name, job · team; template; “Starts / Started / Last day {date}”; progress bar + “{done} of {total}”; “Planned” pill or “{n} overdue” amber pill; footer avatar + manager name + role.
6. Template card: name, one-line description, rows with icons (Task01 tasks · Calendar03 span · UserGroup who does the tasks, warning line when a task names somebody who cannot take it), footer “Used in {n} ongoing” / “Not used yet” / “Used in {n} finished” and “Updated {date}” / “Archived {date}”, ⋯ top right.
7. Finished (U8): “Ongoing › Finished”, frameless list grouped by month: Person · Process · Finished · Manager · Tasks.

## States
| State | Frames |
|---|---|
| Loading | U1 |
| Empty — no processes yet | T7, U6 (Mine empty), U10 (no templates), U12 (first day: the ready templates) |
| No results | U2 (search), U3 (filters) |
| Error | U4 |
| No permission | U5; manager view MV-1 |
| Normal | T1–T6, U8, TA-1…TA-4 |
| Long content | U7 |
| AI panel open | U11 |

### Every frame in this folder
| Frame | What it shows | Size | Picture |
|---|---|---|---|
| `T1-Ongoing` | 1 · Ongoing: All · Mine, search, Filter | 1710×1112 | `images/T1-Ongoing.png` |
| `T2-Mine` | 2 · Ongoing: Mine | 1710×1112 | `images/T2-Mine.png` |
| `T3-Filter-open` | 3 · Ongoing: Filter open | 1710×1112 | `images/T3-Filter-open.png` |
| `T4-Filter-applied` | 4 · Ongoing: filters applied | 1710×1112 | `images/T4-Filter-applied.png` |
| `T5-Templates` | 5 · Templates: the company’s own | 1710×1112 | `images/T5-Templates.png` |
| `T6-New-template` | 6 · Templates: the New template window | 1710×1112 | `images/T6-New-template.png` |
| `T7-Empty` | 7 · Ongoing: no processes yet | 1710×1112 | `images/T7-Empty.png` |
| `U1-Loading` | 8 · Ongoing: loading | 1710×1112 | `images/U1-Loading.png` |
| `U2-No-results` | 9 · Ongoing: search finds nothing | 1710×1112 | `images/U2-No-results.png` |
| `U3-No-match` | 10 · Ongoing: no process matches the filters | 1710×1112 | `images/U3-No-match.png` |
| `U4-Error` | 11 · Ongoing: could not load | 1710×1112 | `images/U4-Error.png` |
| `U5-No-access` | 12 · Lifecycle: no access | 1710×1112 | `images/U5-No-access.png` |
| `U6-Mine-empty` | 13 · Ongoing: Mine is empty | 1710×1112 | `images/U6-Mine-empty.png` |
| `U7-Many-and-long` | 14 · Ongoing: many processes, long names | 1710×1112 | `images/U7-Many-and-long.png` |
| `U8-Completed` | 15 · Ongoing › Completed | 1710×1112 | `images/U8-Completed.png` |
| `U10-Templates-empty` | 17 · Templates: none yet | 1710×1112 | `images/U10-Templates-empty.png` |
| `U11-AI-panel-open` | 18 · Ongoing with the AI panel open | 1710×1112 | `images/U11-AI-panel-open.png` |
| `U12-First-day-templates` | 19 · Templates on a new company’s first day | 1710×1112 | `images/U12-First-day-templates.png` |
| `MV-1-manager-lifecycle` | 9 · Lifecycle as a manager | 1710×1112 | `images/MV-1-manager-lifecycle.png` |
| `TA-1-menu-unused` | A template that was never used: ⋯ = Edit · Duplicate · Archive | Delete | 1710×1112 | `images/TA-1-menu-unused.png` |
| `TA-2-archive-confirm` | Archive a template: confirmation; its running processes carry on | 1710×1112 | `images/TA-2-archive-confirm.png` |
| `TA-3-delete-confirm` | Delete a template: only when it was never used | 1710×1112 | `images/TA-3-delete-confirm.png` |
| `TA-4-archived` | Archived templates: ⋯ = Unarchive · Duplicate (Delete only when never used) | 1710×1112 | `images/TA-4-archived.png` |

Each frame: `export/<frame>.html` (open in a browser), `images/<frame>.png` (1×), `../../renders-2x/lifecycle-page/<frame>@2x.png`, `../../measurements/lifecycle-page/<frame>.md` (every element: position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Start a process | Ongoing header | Opens the Start a process window (folder lifecycle-start-process) with no person picked | No |
| Add template | Templates header | Opens the Add template window (960, like New automation / New report): Draft with AI, or start from a noddo template (chips All · Onboarding · Offboarding) | No |
| A process card | Ongoing | Opens the process page | No |
| Mine | Toolbar | Processes I manage or where I have a task; the card says why | No |
| Finished {n} | Toolbar right | Opens the Finished list | No |
| Template ⋯ › Edit | Template card | Opens the template editor | No |
| Template ⋯ › Duplicate | Template card | Makes “{name} (copy)” and opens it in the editor at once; toast “Template duplicated” (TA-5) | No |
| Template ⋯ › Archive | Template card | TA-2 confirmation: “Archive {name}?” / “It won’t be offered when someone starts a process. The {n} processes that use it carry on as they are.” Cancel · Archive | Yes |
| Template ⋯ › Delete | Only on a template that was never used | TA-3: “Delete {name}?” / “It was never used, so nothing else changes. You can’t undo this.” Cancel · Delete (red fill) | Yes |
| Archived {n} | Templates toolbar | Shows only archived templates (TA-4); the chip turns filled with ×; again = back | No |
| Archived ⋯ › Unarchive / Duplicate | Archived card | Unarchive puts it back in the list; Delete is offered only when it was never used | Unarchive no |

## Words
Every string on these frames: `words.md` (per frame, in reading order). Rules: toasts have no period; US spelling; sentence case; approved strings are reused word for word.

## Values
- Columns: two equal columns, gap 16; column tint Surface subtle, radius 16 (as drawn). Cards white, radius 16, 1 px #EAEAEC.
- Process colours: onboarding #4BAE76 (bar, dot), offboarding #E3AA48 (bar, dot).
- Every value with its token is in the measurement table of each frame.

## Changes to SPEC
- None new in this folder. (The “On the link page” blue chip is listed under the template editor.)

## New components
None — built from existing components (`rules/DESIGN_SYSTEM.md` § 5): PageTitle, pill tabs, SearchBox, FilterChip/FilterPopover, ArchivedToggle, StatusBadge, InlineAlert, ChoiceMenu, DatePicker, DialogContent, EmptyState/ErrorState, TaskDialog, Combobox (people with avatars).

## What the product must do (tasks for Petya)
- Remove preboarding as a process type everywhere (one onboarding per start).
- “Used in {n} ongoing” / “Used in {n} finished” counts per template.
- A template that has processes can’t be deleted (TEMPLATE_IN_USE, as built); archive is allowed. Delete is not offered in its menu at all.
- Finished, not Completed: rename the status and the tab label (DECISIONS/PROCESS-FINISHED-NO-ARCHIVE).
- Manager view: processes of the manager’s reports only (VIEW scoped on PEOPLE.LIFECYCLE_PROCESSES).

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
- **Where to see it:** Lifecycle in the sidebar, `/processes` (`?tab=templates`). Code: `components/modules/lifecycle/page`
  (`LifecyclePage`, `OngoingTab`, `ProcessCard`, `FinishedList`, `TemplatesTab`, `TemplateCard`, `AddTemplateWindow`).
  Built 2026-12-16, not walked yet.
- **Differs from the design:**
  - Cards keep the kit's card radius, 16 (`rounded-card`), not the 14 drawn.
  - Filter › *Start date* takes is / before / after / between, as every date filter in the product, not one day.
  - A template card names the role as "the mentor", not "a buddy" (Q-92).
  - Add template's **Draft with AI** opens noddo AI's panel with the description, as New automation does; the template
    is made when the draft is opened in the editor, so there is no "Save template" (Q-98).
  - *Not used yet* everywhere (TA-4, Q-98); Delete only on a template never used, Archive otherwise (S9, Q-98).
  - The Settings › Automation lifecycle tabs are gone; their old addresses open the same templates here.
  - Not drawn, built with the product's standard states: the Templates tab and Finished loading, error and no results.
- **Images of the real screen:** in `built/`: T1, T5 at 1470 and 1710, on the sample company.
