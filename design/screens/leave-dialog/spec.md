# The leave dialog for any changed form

status: built
answers: DR-9
approved by Ulia: 12–14 Dec 2026
frames: DR9-SaveChanges — drawn at 1710 × 1112

## What it is for
One dialog for leaving a form with unsaved changes — the report editor, the flow editor and every other editor.

## Where it lives
Opens centred over the editor when the person leaves with changes not saved.

## What to build

- It is the approved dialog (Analytics N65) with one addition: a quiet ghost button **Don’t save** on the left, set apart from the two buttons on the right.
- Right: **Keep editing** (secondary) and **Save** (primary).
- "Don’t save" is text-secondary, no fill, no border; it leaves without saving.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `DR9-SaveChanges` — picture `images/DR9-SaveChanges.png` (2×: `../../renders-2x/leave-dialog/DR9-SaveChanges@2x.png`), page `export/DR9-SaveChanges.html`, values `../../measurements/leave-dialog/DR9-SaveChanges.md`.

The measurements win over the picture; this spec wins over the export.

## States
One state. If Save fails: the dialog stays and shows the editor’s usual save error.

## Actions
Save — saves, then leaves. Keep editing / × / Esc — closes the dialog, stays in the editor. Don’t save — leaves, changes are dropped. No further confirm.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- Save your changes?
- You changed {name}. Save the changes before you leave.
- Don’t save
- Keep editing
- Save

## Components
Existing: Dialog 400, buttons (ghost, secondary, primary).

## Changes to SPEC
None.

## Needs from the backend
None.

## Built
- **Where to see it:** leaving any changed form — the report editor (close it after a change), the settings dialogs (departments, teams, offices, legal entities, fields, job catalog, roles, leave types), the profile's Personal tab (a tab or link with an open draft), a legal entity's, an office's or a public holiday calendar's page in edit, a role's permissions and field access, Edit home, a hub post, the review cycle builder and form editor, a task, a process task, a template, a work schedule, a salary change or extra, a person's documents (upload, rename, move). Code: `components/ui/SaveBeforeLeavingDialog/`, reached through `components/ui/ConfirmCancelModal/` (`onSaveAction`, `useConfirmDiscard`'s `onSave`, `submitFormIn`).
- **Save:** runs the form's own save. In a dialog the question closes and the form saves as its own button would: it closes on success; an invalid field or a refusal shows in the form, under the field — behind the question nobody could see it, so Save is never disabled. On a page left by a link the question stays open with Save busy, leaves when the save is through and goes back to the page when it is refused. The report editor keeps the question open on a failed save: its failure is a toast with Try again, which shows over it.
- **Where Save goes through a review, so does this one:** a role's permissions and field access open their review instead of writing unseen.
- **"You changed {name}"** names the thing where the form has a name (a report, a department, a team, a field, an office, a legal entity, a calendar, a post's title); elsewhere — a new item, the profile — the line is "Save the changes before you leave."
- **Differs from the design:** Keep editing is the kit's secondary button (primary text, not the drawing's secondary text), as every secondary button in the product. No ×, as drawn; Esc keeps editing.
- **Left as *Discard changes?*, on purpose:** forms whose commit is an act rather than a save — request time off, end employment, bulk edit, change password, a question to the assistant, the time off policy wizard before its last step, the audience picker of a hub page or post (it only applies into the unsaved post). The automation editor asks nothing: it saves as it goes and sends what is pending on leaving; the template canvas asks only when that save failed.
