---
status: built
screen: settings-departments
owner: Ulia
updated: 2026-12-22
---

# Settings › Departments

Added 2026-12-22 — approved by Ulia (every frame here has a green Done on board "noddo · Settings").

## What it is for
An admin keeps the department tree: adds, renames, nests and moves departments, sees who is in each.

## Where it lives
Settings › Organization › Departments; a department opens its own page.

## Layout
- Nested list (D1f): header with the org chart icon button ("View in org chart") and **Add department**; search row with **Edit** on the right. Rows: department icon (not folders), name, lead, people count; chevrons fold; 5 levels deep must still read.
- Edit mode (D1e, D1b): drag handles; + on a row adds a department inside it (D6 picks that parent); dropping a row on another nests it.
- Add department (D6, D6b): from + on a row the parent is picked; from the header it is top level unless a parent is picked (tree picker).
- Department page (D4, D4c, D4d): Details (name, lead, parent department — the tree floats over the page), Departments inside, People. No department code.
- Search (D8b) opens the way to a deep match; nothing found D8; no departments D7 (the table stays, Add department only inside it).

Rules for every Settings page (Ulia, 17–22 Dec):
- Settings pages **never autosave**. Changes are kept only by **Save**, which is always shown on the page and just says "Save" (people may press it again to be sure).
- Saving shows noddo's **nodding ring** inside the Save button (never a spinner); then the line beside it says "All changes are saved."
- Ordinary pages keep the Save row **inside the card** (bottom of the sheet). Only long pages (Profile fields, Roles and access) use the floating save bar — see `FIXES.md` SB-1.
- The top-left of a Settings page is a **nested trail** of the whole path (Settings › Offices and legal entities › Vilnius office) — only in Settings; the rest of the product keeps "‹ back".
- Every button that **creates** something starts with the plus icon (`add-01`, 18): Add office, Add team, Add department, Add family… Buttons that don't create (Save, Try again) have none (AP-1).
- Every dropdown field is its own search (DS-1): click → cursor in the field, type to filter, never a search row inside the list.
- Dialogs open centred; the sidebar is dimmed under them too. Only a ✕ when there is no Cancel; a click outside closes a dialog with no unsaved input.
- Success toasts: green check, no period at the end.
- Empty, nothing-found and error states sit in the centre of the free area.
- Could not load: only the message (illustration, title, line, Try again) — no tabs or toolbar.
- View only: the page as is, without the actions the person can't do (no disabled buttons — the action is left out).
- With the AI panel open the content re-centres in the space left; widgets never stretch.

## States
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/settings-departments/`, every element measured in `../../measurements/settings-departments/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| D1f-LinkHeaderIcon | 1 · View — org chart icon in the header, Edit in the search row | `images/D1f-LinkHeaderIcon.png` |
| D1e-Edit | 2 · Editing — handles appear; + on a row adds a department inside it | `images/D1e-Edit.png` |
| D1b-Drag | 3 · Editing — dragging Payments under Frontend | `images/D1b-Drag.png` |
| D6-AddInside | 4 · Add department from + on Payouts — Payouts already picked in the tree | `images/D6-AddInside.png` |
| D6b-AddTop | 5 · Add department from the header — top level unless you pick a parent | `images/D6b-AddTop.png` |
| D4-Page | 6 · Backend — details (name, lead, parent department) and the departments inside | `images/D4-Page.png` |
| D4c-PagePeople | 7 · Backend — people | `images/D4c-PagePeople.png` |
| D4d-PageParentOpen | 6b · Parent department opened — the tree floats over the page; Backend and what is inside it are not offered | `images/D4d-PageParentOpen.png` |
| D8b-Found | 8 · Search finds a deep department and opens the way to it | `images/D8b-Found.png` |
| D8-NothingFound | 9 · Nothing found | `images/D8-NothingFound.png` |
| D7-Empty | 10 · No departments yet — the table stays, Add department only inside it; header empty until the first one | `images/D7-Empty.png` |
| D9-Loading | 11 · Loading | `images/D9-Loading.png` |
| D10-Error | 12 · Could not load | `images/D10-Error.png` |
| D11-ViewOnly | 13 · Can see, can’t change — no Edit, no Add department | `images/D11-ViewOnly.png` |
| D12-AIPanel | 14 · With the AI panel | `images/D12-AIPanel.png` |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Edit | search row | edit mode with handles | no |
| Drag a row | edit mode | nests it under the drop target | no |
| + on a row | edit mode | Add department with that parent | no |

## Words
Every string of every frame: `words.md` (English, sentence case, as drawn). Reuse them word for word.

## Values
All values are in `measurements/` with their tokens; the spec wins over the export, measurements win over pictures. Frames are drawn at 1710×1112 (MacBook Air 15); tall frames are whole pages.

## Changes to SPEC
- Moving a **person** to another department is Profiles · Changes (their Department field), not a Departments right (role rules, 22 Dec).

## Open questions
None.

## Note on the sidebar in the pictures
The sidebar in these frames is a stand-in: build with the product's real sidebar and its current order (Organization · Calendar · Attendance · Company hub · Documents · Lifecycle · Salary · Reviews · Forms · Reports · Agents & flows).

---

## Built
Laid over the frames at 1710 × 1112 in the main states and windows; 1470 × 956, loading, error and the AI panel not compared. Differences from the frames:
- A window with Cancel has no ✕.
- The parent in *Add department* is a field that opens the tree, not the tree itself. *Add department* has a plus.
- Archive, Delete, Export and the archived list are drawn in `settings-archive-delete`.
- Nobody is taken out of a department from its page: a person is moved to another one.
- *Add people* no longer offers rules and dates; a rule is made in Agents & flows.
