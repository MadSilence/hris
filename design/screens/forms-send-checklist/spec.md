---
status: built
screen: forms-send-checklist
owner: Ulia
updated: 2026-12-21
package: Ulia's package of 21 Dec, not kept
---

# Send a form: To is a checklist

Board: "Forms" › page "review" (★ New). Frames 48, 49, 50 all have a green Done sticky. Frames 1710×1112.
Sidebar in the pictures may be an older copy: build the sidebar as shipped.
The product-wide rules R-1 … R-7 are in `../../rules/`. The frames below were removed once built; they are in Ulia's archive of 21 Dec.

## Frames
- `UX7-SendChecklist` — `images/UX7-SendChecklist.png`, 2× `renders-2x/UX7-SendChecklist@2x.png`, page `export/UX7-SendChecklist.html`, values `measurements/UX7-SendChecklist.md`

The measurements win over the picture; this spec wins over the export.

## 50 · UX7 · Send: the people list as a checklist — status: ready
Decided 21 Dec (FS6).
- A click in **To** opens a dropdown (popover level 2, radius 12, full width of the To row, 352 high, bottom fade) with everyone in the company, label "People A–Z".
- Each row 40 high: a 16 checkbox on the left (radius 4; off 1.5 `--border-strong`; on `--accent` fill, white tick) · avatar 24 · name · job title 13 `--text-tertiary`. No tick on the right.
- A click ticks the box and adds the chip; the list **stays open**; typing filters it; it closes on a click outside or Esc.

## Changes to SPEC
None.

## Built
- **Where to see it:** Send a form › the people picker.
- **Differs from the design:** None known.
- **Images of the real screen:** owed — built and tested, never run; pictured at the round's walk.
