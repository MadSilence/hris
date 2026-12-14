# The leave dialog for any changed form

status: ready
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
