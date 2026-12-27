---
status: built
screen: lifecycle-link-page
owner: Ulia
updated: 2026-12-16
---

# The new hire’s link page (no account yet)

## What it is for
Before the first day, a new hire who has no noddo account does their own tasks on a page behind a link from the welcome email.

## Where it lives
Public page behind the person’s link (GuestPage family: company bar look, “Made with noddo” foot). The link stays valid; after the person logs in it shows “Your tasks are in noddo now”.

## Layout
1. Header: company logo + name left, the new hire’s name right. No coloured band.
2. Welcome tile in the company colour: “Welcome, Anna” / “A few things to do before you start at Acme” (no periods). Tile beside it: “12 days to go” / “Your first day” / “Monday, 7 December”.
3. “Your next step”: one wide tile with the next task, due date, description and its action.
4. “Everything before you start” + “{done} of {total} done” + progress bar in the company colour; task tiles five in a row (done: light green, green tick, “Done”; next: outlined in the company colour, “Next · by {date}”; others white “by {date}”).
5. “This link stays valid, so you can come back.” · “Made with noddo”.
6. A task opens in a centred window (560, padding 32, radius 24, × only): due, title, description, content, one main action bottom right — Upload (drop area, “Choose a file”), Read and agree (“Read the page” → the handbook page PB5-F with “Back to your tasks” and the agree bar “Agree by Fri 4 Dec” / “Acme will see that you agreed and when” / “I agree”), Fill in fields (“Save”), plain to-do (“Mark done”).
7. All done (PB5-H): celebrations illustration (no baseline), “You’re all done. Thank you!” / “Everything is ready. We can’t wait to see you at Acme.”
8. After login (PB9): “Your tasks are in noddo now” / “You have your own account at {company}, so everything left before your first day is waiting for you there.” + “Log in to noddo”; tasks illustration, ring in the company colour.

## States
| State | Frames |
|---|---|
| Loading | PB8-loading |
| Error | PB8-error: “We couldn’t load this page” / “Nothing is lost. Try again in a moment.” / “Try again” |
| Normal | PB2-5-bento, PB2-5-bento-15, green company PB2-5-bento-15-green-co |
| Task windows | PB5-A, PB5-C, PB5-D, PB5-E, PB5-F |
| All done | PB5-H |
| Questionnaire | PB6 (= forms-new-joiner as built) |
| Phone | PB7-phone-page, PB7-phone-window |
| Long content | PB8-long-names (two lines, clamp) |
| After login | PB9 |

### Every frame in this folder
| Frame | What it shows | Size | Picture |
|---|---|---|---|
| `PB2-5-bento` | 1 · The page · 5 tasks | 1710×1118 | `images/PB2-5-bento.png` |
| `PB2-5-bento-15` | 2 · The page · 15 tasks | 1710×1502 | `images/PB2-5-bento-15.png` |
| `PB2-5-bento-15-green-co` | 3 · The page · company colour is green | 1710×1502 | `images/PB2-5-bento-15-green-co.png` |
| `PB5-A-task-window` | 4 · A task window · upload | 1710×1118 | `images/PB5-A-task-window.png` |
| `PB5-C-read` | 5 · A task window · read and confirm | 1710×1118 | `images/PB5-C-read.png` |
| `PB5-D-fields` | 6 · A task window · fill in fields | 1710×1118 | `images/PB5-D-fields.png` |
| `PB5-E-todo` | 7 · A task window · a plain to-do | 1710×1118 | `images/PB5-E-todo.png` |
| `PB5-F-read-doc` | 8 · A handbook page to read and agree · opens from 5 | 1710×1118 | `images/PB5-F-read-doc.png` |
| `PB5-H-all-done` | 10 · All done | 1710×1118 | `images/PB5-H-all-done.png` |
| `PB6-form-band` | 11 · The questionnaire · as approved in Forms | 1710×1112 | `images/PB6-form-band.png` |
| `PB7-phone-page` | 12 · Phone · the page | 390×1212 | `images/PB7-phone-page.png` |
| `PB7-phone-window` | 13 · Phone · a task window | 390×844 | `images/PB7-phone-window.png` |
| `PB8-long-names` | 14 · Long task names | 1710×1118 | `images/PB8-long-names.png` |
| `PB8-loading` | 15 · Loading | 1710×1118 | `images/PB8-loading.png` |
| `PB8-error` | 16 · Error | 1710×1112 | `images/PB8-error.png` |
| `PB9-tasks-moved` | 2 · The link page after the new hire logs in | 1710×1112 | `images/PB9-tasks-moved.png` |

Each frame: `export/<frame>.html` (open in a browser), `images/<frame>.png` (1×), `../../renders-2x/lifecycle-link-page/<frame>@2x.png`, `../../measurements/lifecycle-link-page/<frame>.md` (every element: position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| A task tile / Your next step | Page | Opens its window | No |
| I agree | Handbook page | Completes the task | No |
| Log in to noddo | After login state | Goes to the company login | No |

## Words
Every string on these frames: `words.md` (per frame, in reading order). Rules: toasts have no period; US spelling; sentence case; approved strings are reused word for word.

## Values
- This page keeps its own round (pill) buttons as drawn; nothing changes in the product’s buttons.

## Changes to SPEC
- Pill buttons on this public page only (as drawn, approved 16 Dec).

## New components
None — built from existing components (`rules/DESIGN_SYSTEM.md` § 5): PageTitle, pill tabs, SearchBox, FilterChip/FilterPopover, ArchivedToggle, StatusBadge, InlineAlert, ChoiceMenu, DatePicker, DialogContent, EmptyState/ErrorState, TaskDialog, Combobox (people with avatars).

## What the product must do (tasks for Petya)
- Remove “Ask a question” (task comments) from this page.
- An acknowledgement task can carry a handbook page as its material, readable by link without an account; agreeing completes the task.
- Wording: “You’re all done. Thank you!” (exclamation mark).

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
- **Where to see it:** the joiner's link, `/joining?token=…` (the page is no longer called "preboarding"); its form and
  signing pages `/joining/form/{taskId}` and `/joining/sign/{taskId}`; HR's read-only preview from the process page.
  Code: `components/modules/lifecycle/joiner`.
- **Differs from the design:**
  - Beside the tasks it shows what the company switched on: the welcome message, the first day, who they'll meet. Faces
    are initials, never photos. With no tasks the line "A few things to do before you start" is left out.
  - The tint of the day count and the icon circles is the company colour at 5 %, so it follows another brand colour.
  - It holds only the joiner's own tasks due before day 1, matching the "On the link page" chip (Q-93).
  - Pill buttons on this page only (approved); the chip and the line are the tokens
    `--link-page-bg` / `--link-page-text`.
  - No "Ask a question": comments are gone (Q-90).
  - A handbook page attached to a task opens in the page's own reader; agreeing there completes the task, it is not a
    handbook agreement.
  - Not drawn, built as Q-93 recommends: a dead link (canceled, finished or unknown) with the error picture, no Try
    again and "Ask {company} for a new link"; after registration, "moved" with the login address and nothing else.
- **Images of the real screen:** not taken yet.
