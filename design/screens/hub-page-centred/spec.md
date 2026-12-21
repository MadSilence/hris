---
status: built
screen: hub-page-centred
owner: Ulia
updated: 2026-12-21
package: Ulia's package of 21 Dec, not kept
---

# Handbook page and editor, centred

Board: "Company hub — concept" › page "★ New — for review". All frames have a green Done sticky. Frames 1710×1112.
Sidebar in the pictures may be an older copy: build the sidebar as shipped.
The product-wide rules R-1 … R-7 are in `../../rules/`. The frames below were removed once built; they are in Ulia's archive of 21 Dec.

## Frames
- `CP03-PageCentred` — `images/CP03-PageCentred.png`, 2× `renders-2x/CP03-PageCentred@2x.png`, page `export/CP03-PageCentred.html`, values `measurements/CP03-PageCentred.md`
- `CP04-EditorCentred` — `images/CP04-EditorCentred.png`, 2× `renders-2x/CP04-EditorCentred@2x.png`, page `export/CP04-EditorCentred.html`, values `measurements/CP04-EditorCentred.md`

The measurements win over the picture; this spec wins over the export.

## CP03 · A handbook page, document centred — status: ready
Approved 21 Dec. Replaces the CP02 layout.
- Rule: what belongs to the whole page sits at the page edges; the document sits in the middle of the space right of the sidebar.
- Page bar 64 high, full width, padding 0 48: breadcrumb "Company hub / Handbook / {section}" (13/18 500, `--accent-text`, "/" in `--text-disabled`) at the left; at the right "Edit page" (secondary 36, `PencilEdit02Icon` 16; managers only) and Save (secondary icon button 36, `Bookmark02Icon` 18).
- Document column 720 (SPEC § 6), centred (margin auto), 40 under the bar: icon tile 52, radius 16, the page tag colour, icon 24; title 20 under it, Inter Tight 36/44 600; meta line 16 under: avatar 22 + owner (14/20 `--text-secondary`) · "Updated {date}" · "{n} min read" (13/18 `--text-tertiary`, "·" in `--text-disabled`); the audience TagChip at the right end of the meta line; hairline 24 under the meta line; text 28 under it, 15/26.
- Agree bar: 720, centred on the same line as the column, 28 above the window bottom.
- Changed from CP02: audience chip moves to the meta line; Edit page and Save move to the page bar; read time moves to the meta line.
- "Updated {date}" has no year in the current year (EM-6).

## CP04 · Page editor, centred — status: ready
- "‹ Handbook" at the left edge (padding 48), "Published · {audience}" + Preview at the right edge.
- Editing column 760 centred. Everything inside as approved (E1–E3, shipped 11 Dec).

## Changes to SPEC
None.

## Built
- **Where to see it:** Company hub › a page, and its editor.
- **Differs from the design:** None known.
- **Images of the real screen:** owed — built and tested, never run; pictured at the round's walk.
