---
status: built
screen: attendance-grouped
owner: Ulia
updated: 2026-12-21
package: Ulia's package of 21 Dec, not kept
---

# Attendance: grouped, as on Calendar and Organization

Board: "noddo · Attendance". Frames 1710×1112. Measurements: `../measurements/<frame>.md`.
Sidebar in the pictures may be an older copy: build the sidebar as shipped.
The product-wide rules R-1 … R-7 are in `../../rules/`. The frames below were removed once built; they are in Ulia's archive of 21 Dec.

## Frames
- `C05-Grouped` — `images/C05-Grouped.png`, 2× `renders-2x/C05-Grouped@2x.png`, page `export/C05-Grouped.html`, values `measurements/C05-Grouped.md`

The measurements win over the picture; this spec wins over the export.

## C05 · Grouped (reference — already approved 10 Dec, build as drawn) — AG-1
Live, group headers are plain bold Ink text with no chevron and can't fold; the Group button still says "Group" after a grouping is picked. Must be (C05, the same group row as Calendar and Organization):
- Group row: `ArrowDown01Icon` 16 (folds/unfolds; `ArrowRight01Icon` when folded) + group name 600 13/18 `--accent-text` + count 400 13/18 `--text-tertiary`, gap 8; row 44 high with a hairline under it, across the whole table.
- The Group button shows the picked grouping ("Team", "Department"…) with the layers icon and chevron; "Group" only when nothing is picked.
- People in a group A–Z; groups A–Z. One group-row component across Organization, Calendar and Attendance.

## Changes to SPEC
None.

## Built
- The shared group band (`GroupBandLabel`) and the Group button naming the pick are in; the Group menu offers Team and Department (`?group=team|department`). People with no department sit last under "No department"; the department is withheld from a reader who may not read the field, so such a reader sees everyone there. Not yet watched live.
