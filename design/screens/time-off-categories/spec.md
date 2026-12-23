---
status: built
screen: time-off-categories
owner: Ulia
updated: 2026-12-23
---

# Time off categories

## What it is for
An admin renames, re-icons, adds and archives the categories that group policies (Vacation, Sick, Parental, Unpaid, and their own).

## Where it lives
A window opened from Settings › Time off (the Categories action by the category tabs). 560 wide, centred.

## Frames
Approved by Ulia on the board "noddo · Time off", 21–22 Dec 2026. Board codes (1, 9c, BT1, LW2, H3…) are the first part of each board title below. Each frame: `export/<frame>.html`, `images/<frame>.png` (1710 × 1112), 2× in `../../renders-2x/time-off-categories/`, every element measured in `../../measurements/time-off-categories/<frame>.md`.

| Frame | What it shows (board title) |
|---|---|
| `TT-20a-CatWindow` | Categories · A · Every name and icon can be changed right away; Archived 2 at the top |
| `TT-20d-CatRename` | Categories · A2 · Click a name to type, an icon to pick another |
| `TT-20e-CatAdd` | Categories · A3 · Add a category: a new row with the name field open |
| `TT-20f-CatArchiveBlocked` | Categories · A4 · Archive with policies on: they’re listed; move them, then archive |
| `TT-20g-CatArchive` | Categories · A5 · Archive a category with no policies on |
| `TT-20h-CatArchived` | Categories · A6 · Archived: Unarchive; Delete only an empty one |

## Layout
- Header: "Categories"; top right a pill "Archived {n}".
- Rows: round icon (opens the icon picker: a popover of 12 Hugeicons, 6 × 2, right under the icon, left edges aligned) · the name as a quiet field that gets its outline on click · "{n} policies" in grey · the archive icon.
- One hairline under the last category, then "+ Add a category" (a new row with the name field open).
- Archived (A6): back arrow in the header; each row Unarchive; Delete (bin) only on a category that never had anything in it.

## States
| State | What the reader sees | Image |
|---|---|---|
| Loading / Error | The product window skeleton and the standard error line in the window; nothing of its own | — |
| Empty | Cannot be empty: the four built-in categories always exist | — |
| No permission | The Categories action is left out for view-only people | — |
| Normal |  | TT-20a-CatWindow, TT-20d-CatRename, TT-20e-CatAdd |
| Archive | With policies on: they are listed (dot, people, On chip), "Move them to [Other]" + Move and archive. With none on: asks first | TT-20f-CatArchiveBlocked, TT-20g-CatArchive |
| Archived |  | TT-20h-CatArchived |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Click a name | Row | Edits in place, saves on blur | No |
| Click an icon | Row | Opens the icon picker | No |
| Add a category | Under the list | New row, name field focused | No |
| Archive | Row | With policies on → A4; otherwise A5 | Yes |
| Unarchive | A6 | Brings it back as a tab | No |
| Delete | A6, empty category only | Deletes for good | Yes |

## Words
Every string of every frame is in `words.md` next to this spec, word for word from the frames.

## Values
Exact values of every element (position, size, font, colour with its token, border, radius, padding, gap, shadow, icon by Hugeicons name): `measurements/time-off-categories/<frame>.md`. Measurements win over pictures; this spec wins over the export.

## Changes to SPEC
None.

## New components
- **Icon picker popover** (12 icons).

## Notes
None.

## Open questions
None in `QUESTIONS.md`. What the product must get for this screen is in `../../TASKS-time-off.md`.

---

## Built
- **Where to see it:** Settings › Time off › Categories.
- **Differs from the design:** built after the frame (640, "Time off categories"). A category somebody adds is always "Other". The words of the delete question are ours.
- **Images of the real screen:** none yet.
