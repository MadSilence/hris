---
status: built
screen: flow-send-a-form
owner: Ulia
updated: 2026-12-16
---

# Agents & flows › “Send a form” step: questions under the field, Edit a copy

## What it is for
The same B pattern as the Lifecycle Questionnaire task replaces the square pencil button in the flow step.

## Where it lives
Agents & flows › a flow › the Send a form step window (board “Automation screens”, FB-1, FB-2).

## Layout
- Under the Form field: the card with the first three questions, “Show all {n} questions” / “Show less”.
- Button “Edit a copy” (secondary 32, LinkSquare02 16); in the narrow step window the hint goes on its own line under the button: “Opens in a new tab. Only this flow uses the copy.”; after editing: “Edit form” and “This flow’s own copy. Opens in a new tab.” (“flow”, not “step” — the copy belongs to the flow, as built, Q-85).
- The window grows taller; on a 900-high screen “Time to answer” scrolls inside the step window — fine.

## States
| State | Frames |
|---|---|
| Normal | FB-1 |
| After editing | FB-2 |

### Every frame in this folder
| Frame | What it shows | Size | Picture |
|---|---|---|---|
| `FB-1-send-a-form-B` | B: questions, Show all, Edit a copy | 1440×900 | `images/FB-1-send-a-form-B.png` |
| `FB-2-send-a-form-B-copy` | B after editing: the flow uses its copy | 1440×900 | `images/FB-2-send-a-form-B-copy.png` |

Each frame: `export/<frame>.html` (open in a browser), `images/<frame>.png` (1×), `../../renders-2x/flow-send-a-form/<frame>@2x.png`, `../../measurements/flow-send-a-form/<frame>.md` (every element: position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Edit a copy / Edit form | Step window | As in lifecycle-questionnaire-task | No |

## Words
Every string on these frames: `words.md` (per frame, in reading order). Rules: toasts have no period; US spelling; sentence case; approved strings are reused word for word.

## Values
- Frames at 1440×900 (the Automation board size).

## Changes to SPEC
- None.

## New components
None — built from existing components (`rules/DESIGN_SYSTEM.md` § 5): PageTitle, pill tabs, SearchBox, FilterChip/FilterPopover, ArchivedToggle, StatusBadge, InlineAlert, ChoiceMenu, DatePicker, DialogContent, EmptyState/ErrorState, TaskDialog, Combobox (people with avatars).

## What the product must do (tasks for Petya)
- None beyond the copy per flow already built.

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
- **Where to see it:** Agents & flows › a flow › a *Send a form* step. Code:
  `components/modules/automations/settings/steps/FormSteps` on `components/modules/forms/shared/FormPreviewCard`
  (three questions, Show all / Show less, Edit a copy / Edit form). *New form* from a template opens in a new tab and
  the step comes back with it picked. Built 2026-12-16, not walked yet.
- **Differs from the design:** the copy belongs to the whole flow — two steps editing the same form share one copy
  (Q-85); it is not on the Forms page.
- **Images of the real screen:** not taken yet.
