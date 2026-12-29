---
status: built
screen: settings-job-catalog
owner: Ulia
updated: 2026-12-22
---

# Settings › Job catalog

Added 2026-12-22 — approved by Ulia (every frame here has a green Done on board "noddo · Settings").

## What it is for
An admin sets the company's level ladder and the roles in each job family, fast.

## Where it lives
Settings › Organization › Job catalog.

## Layout
- Start (JR6): the company's levels (its own names, e.g. Intern … C-level) or "We don't use levels" (JR7: families and roles only, "Add levels" later).
- Matrix (JR1): families fold and unfold; each role is a row; the company's levels are the columns; a dot = that role has that level.
- Fast add (JR2): type a role, Enter, type the next; a dot opens that level. Many at once is done by asking noddo AI in the chat panel (no "paste a list").
- Role page (JR3): its levels and who is on each; **Open in People** shows everyone in that role. Add a level offers only company levels it lacks (JR15); removing a level people are on confirms (JR16).
- Edit levels (JR5): one ladder for the whole company, drag to reorder. "Staff" is not a level; "C-level" is offered.
- Add family (JR8) appears at the bottom ready to name. Families are not tied to departments.
- Search (JR9), nothing found JR10, loading JR11, error JR12, view only JR13, AI panel JR14.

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
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/settings-job-catalog/`, every element measured in `../../measurements/settings-job-catalog/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| JR6-Start | 1 · The start: the company’s levels (Intern … C-level), or “We don’t use levels” | `images/JR6-Start.png` |
| JR1-Matrix | 2 · Families fold and unfold; each role is a row, the company’s levels are the columns | `images/JR1-Matrix.png` |
| JR7-NoLevels | 3 · A company without levels: families and roles only; “Add levels” if ever needed | `images/JR7-NoLevels.png` |
| JR2-FastAdd | 4 · Adding many roles fast: type, Enter, type the next — a dot opens that level | `images/JR2-FastAdd.png` |
| JR3-Role | 5 · A role opened: levels and who is on each; Open in People shows them all | `images/JR3-Role.png` |
| JR5-EditLevels | 6 · Edit levels: one ladder for the whole company; drag to reorder | `images/JR5-EditLevels.png` |
| JR8-AddFamily | 8 · Add family: a new family appears at the bottom, ready to name | `images/JR8-AddFamily.png` |
| JR9-Found | 9 · Search finds roles in every family | `images/JR9-Found.png` |
| JR10-NothingFound | 10 · Nothing found | `images/JR10-NothingFound.png` |
| JR11-Loading | 11 · Loading | `images/JR11-Loading.png` |
| JR12-Error | 12 · Could not load | `images/JR12-Error.png` |
| JR13-ViewOnly | 13 · Can see, can’t change — no Add family, Edit levels or Add a role | `images/JR13-ViewOnly.png` |
| JR14-AIPanel | 14 · With the AI panel | `images/JR14-AIPanel.png` |
| JR15-RoleAddLevel | 15 · A role: Add a level offers only the company levels it doesn’t have yet | `images/JR15-RoleAddLevel.png` |
| JR16-RemoveLevel | 16 · Removing a level that people are on | `images/JR16-RemoveLevel.png` |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Enter after a role name | matrix | adds it and starts the next | no |
| Edit levels | header | dialog with the ladder | no |
| Remove a level with people | role page | confirms | yes |

## Words
Every string of every frame: `words.md` (English, sentence case, as drawn). Reuse them word for word.

## Values
All values are in `measurements/` with their tokens; the spec wins over the export, measurements win over pictures. Frames are drawn at 1710×1112 (MacBook Air 15); tall frames are whole pages.

## Changes to SPEC
None.

## Open questions
None.

## Note on the sidebar in the pictures
The sidebar in these frames is a stand-in: build with the product's real sidebar and its current order (Organization · Calendar · Attendance · Company hub · Documents · Lifecycle · Salary · Reviews · Forms · Reports · Agents & flows).

---

## Built
Laid over the frames at 1710 × 1112 in the main states and windows; 1470 × 956, loading, error and the AI panel not compared. Differences from the frames:
- A window with Cancel has no ✕.
- A role is called a job, everywhere.
- A position has no code and no description, on the screens or in the export. Duplicating a family is gone.
- Archive, Delete, rename and the archived list are drawn in `settings-archive-delete`.
- The role page has a *No level* row while somebody holds the role without one.
- **26 Dec, the cells (JC2):** an unused level is empty, a used one with nobody shows an outlined 0. For an editor the empty cell keeps its button, seen on hover, focus and touch.
