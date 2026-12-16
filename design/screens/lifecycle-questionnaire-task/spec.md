---
status: built
screen: lifecycle-questionnaire-task
owner: Ulia
updated: 2026-12-16
---

# Questionnaire task: choosing and editing a form (variant B)

## What it is for
In a template, a Questionnaire task points to one of the company’s forms; the admin sees its questions and can edit a copy that only this task uses.

## Where it lives
Template editor › task window of a Questionnaire task, field **Form**. The same pattern replaces the pencil button in the Agents & flows “Send a form” step (folder flow-send-a-form).

## Layout
1. Form field — the field is the search: “Search forms”. Open list: the company’s forms A–Z, each with its icon tile (24, white, 1 px #EAEAEC, radius 6, the form’s colour and icon 14). The chosen one: accent-subtle + Tick02. After a divider: “New form” (PlusSign, accent).
2. Under the field: a card (1 px #EAEAEC, radius 14, padding 14/16, 460 wide) with the first three questions numbered; “Show all {n} questions” (13/18 500 Wine, chevron down) opens all in place → “Show less” (chevron up).
3. Button “Edit a copy” (secondary 32, LinkSquare02 16) + hint “Opens in a new tab. Only this task uses the copy.”
4. After editing (QF-B2): the field shows “{form} (copy)”, the button reads “Edit form” (same icon), the hint “This task’s own copy. Opens in a new tab.”

## States
| State | Frames |
|---|---|
| Normal | QF-0 (list), QF-B1 (chosen), QF-B3 (all questions), QF-B2 (copy) |
| Air 13 | lifecycle-process-page/A13-2 |

### Every frame in this folder
| Frame | What it shows | Size | Picture |
|---|---|---|---|
| `QF-0-list` | 1 · Choose a form: each form with its own icon | 1710×1112 | `images/QF-0-list.png` |
| `QF-B1-chosen` | 2 · A form chosen: its questions, “Edit a copy” opens a new tab | 1710×1112 | `images/QF-B1-chosen.png` |
| `QF-B3-all-questions` | 3 · “Show all 5 questions” opened | 1710×1112 | `images/QF-B3-all-questions.png` |
| `QF-B2-copy` | 4 · After editing: the task uses its copy | 1710×1112 | `images/QF-B2-copy.png` |

Each frame: `export/<frame>.html` (open in a browser), `images/<frame>.png` (1×), `../../renders-2x/lifecycle-questionnaire-task/<frame>@2x.png`, `../../measurements/lifecycle-questionnaire-task/<frame>.md` (every element: position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Pick a form | Form field | The task uses it | No |
| New form | List foot | Opens the Forms editor (new tab) | No |
| Edit a copy | Under the card | Opens the Forms editor in a new tab on “{form} (copy)”; the task points to the copy; the original stays everywhere else | No |
| Edit form | After a copy exists | Opens the copy directly, no second copy | No |

## Words
Every string on these frames: `words.md` (per frame, in reading order). Rules: toasts have no period; US spelling; sentence case; approved strings are reused word for word.

## Values
- Card width 460, radius 14; tile 24 radius 6.

## Changes to SPEC
- None.

## New components
None — built from existing components (`rules/DESIGN_SYSTEM.md` § 5): PageTitle, pill tabs, SearchBox, FilterChip/FilterPopover, ArchivedToggle, StatusBadge, InlineAlert, ChoiceMenu, DatePicker, DialogContent, EmptyState/ErrorState, TaskDialog, Combobox (people with avatars).

## What the product must do (tasks for Petya)
- Replaces the old card with “Edit form · Choose another” and “and N more”. Copy per task, as built for flows (Q-85).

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
- **Where to see it:** a template's questionnaire task window, in the template editor. Code:
  `components/modules/lifecycle/templates/editor/QuestionnaireFormField` on the shared
  `components/modules/forms/shared/FormPreviewCard` — the same card as a flow's Send form step. Built 2026-12-16, not
  walked yet.
- **Differs from the design:** the copy made by *Edit a copy* belongs to the whole template, not to one task (Q-85); it
  is not on the Forms page.
- **Images of the real screen:** not taken yet.
