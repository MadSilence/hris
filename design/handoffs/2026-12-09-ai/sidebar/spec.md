---
status: ready
screen: sidebar
owner: Ulia
updated: 2026-12-09
---

# Sidebar — approved 8 Dec 2026

## What it is for
The main navigation. This spec changes the items only; the component is the sidebar already built from the approved G4 design (package of 30 Nov).

## Where it lives
Every page of the app after login. Open by default; nothing folds it by itself (the AI panel included). The one exception stays: the Automations editor canvas, as its own spec says.

## Layout
Frame `SB1-Sidebar` (1710 × 1112; the page behind it is only there to show the sidebar in place).
1. Workspace row, the fold button.
2. Search (⌘K).
3. **Home**, **Chat** (Chat in `--accent-text` with the spark `AiMagicIcon`).
4. Label "Personal": **Inbox** (count badge), **Tasks**.
5. Label "Company": **Organization**, **Calendar**, **Attendance**, **Salary**, **Company hub**, **Documents**, **Lifecycle**, **Reviews**, **Reports**, **Agents & flows**.
6. Bottom: **Settings**, then the person (photo, name, email).

## What changes against the built sidebar
| Item | Now | Must be |
|---|---|---|
| Salary | not in the sidebar | after Attendance; own permission — without it the item is not shown; a direct link shows "Not available to you" (Salary page spec, SL14) |
| Processes | "Processes" | **Lifecycle** (same icon, same route unless you rename it) |
| Automations | "Automations" | **Agents & flows**, the last item of Company (same icon) |

Icons as built (Hugeicons names in `measurements/SB1-Sidebar.md`; the Salary icon is the one already shipped with the Salary page).

## States
| State | What the reader sees | Image |
|---|---|---|
| Normal | the list above, the open page's item on `--accent-muted` | `images/SB1-Sidebar.png` |
| No permission for an item | the item is left out (never greyed) | — |
Folded state, hover, the workspace menu: as built, unchanged.

## Words
`words.md`.

## Values
`measurements/SB1-Sidebar.md` lists every element of the sidebar. **Take sidebar sizes only from this folder (and the G4 spec).** In the other folders of this package the sidebar is drawn by an older board stylesheet and its rows differ by a few pixels; their measurements leave the sidebar out on purpose.

## Changes to SPEC
None — names only.

## Open questions
None.
