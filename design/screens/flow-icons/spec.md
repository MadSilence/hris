# Flow editor — the icon menu

status: built
answers: 14 Dec · 6
approved by Ulia: 12–14 Dec 2026
frames: Q6-IconMenu — drawn at 1710 × 1112

## What it is for
The icons a person can give a flow. Twelve, matched to the flows people set up most (the same as the Templates tab).

## Where it lives
Agents & flows › a flow’s editor › the icon button before the name. The menu opens below the header line.

## What to build

- 12 icons, Hugeicons · Stroke Rounded, 20 px, stroke 1.75, three rows of four.
- In order: `sun-03` time off · `checkmark-circle-02` approval · `user-add-01` onboarding · `logout-03` offboarding · `file-text` documents · `signature` signing · `calendar-03` a date comes up · `notification-01` reminder · `birthday-cake` birthday · `party` work anniversary · `arrow-data-transfer-horizontal` a change (team, role, manager) · `check-list` tasks.
- The picked icon: accent-subtle tile with the icon in the accent (as drawn).

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `Q6-IconMenu` — picture `images/Q6-IconMenu.png` (2×: `../../renders-2x/flow-icons/Q6-IconMenu@2x.png`), page `export/Q6-IconMenu.html`, values `../../measurements/flow-icons/Q6-IconMenu.md`.

The measurements win over the picture; this spec wins over the export.

## States
One menu. A flow made before this set keeps its icon until changed.

## Actions
Picking an icon saves at once (the editor’s autosave) and closes the menu.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- No new words.

Accessible name of each tile = its meaning in the list above.

## Components
Existing: the header icon menu.

## Changes to SPEC
None.

## Needs from the backend
The flow’s icon field takes these 12 names.

---

## Built
- **Where to see it:** Agents & flows › a flow's editor › the icon tile. Code: `components/modules/automations/shared/AutomationIcon.tsx` (the twelve, in order), `editor/frame/EditorHeader.tsx` (the menu); the server's list `AutomationIcons` in `hris-api`.
- **Differs from the spec's words:** the picked tile is `--accent-muted` with the icon in the accent, as measured — the spec's text says accent-subtle; the measurements win.
- **A flow made before this set:** keeps its icon on the tile and on its card until somebody picks one of the twelve; no tile reads as picked for it. Codes whose meaning stayed (time off, onboarding, offboarding, documents, signing, a date, reminder, birthday, tasks) keep their names and take the new drawing. A flow with no icon wears its trigger's, now always one of the twelve.
- **Accessible names:** each tile is named for its meaning — "Time off", "Approval", "Onboarding", "Offboarding", "Documents", "Signing", "A date comes up", "Reminder", "Birthday", "Work anniversary", "A change", "Tasks".
- **Images of the real screen:** none yet — not run in the app.
