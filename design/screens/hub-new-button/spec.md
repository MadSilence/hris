---
status: built
screen: hub-new-button
owner: Ulia
updated: 2026-12-21
package: Ulia's package of 21 Dec, not kept
---

# Company hub: one New button for news and pages

Board: "Company hub — concept" › page "★ New — for review". All frames have a green Done sticky. Frames 1710×1112.
Sidebar in the pictures may be an older copy: build the sidebar as shipped.
The product-wide rules R-1 … R-7 are in `../../rules/`. The frames below were removed once built; they are in Ulia's archive of 21 Dec.

## Frames
- `HB-C-NewMenu` — `images/HB-C-NewMenu.png`, 2× `renders-2x/HB-C-NewMenu@2x.png`, page `export/HB-C-NewMenu.html`, values `measurements/HB-C-NewMenu.md`
- `HB-C2-NewMenuOpen` — `images/HB-C2-NewMenuOpen.png`, 2× `renders-2x/HB-C2-NewMenuOpen@2x.png`, page `export/HB-C2-NewMenuOpen.html`, values `measurements/HB-C2-NewMenuOpen.md`
- `HB-A-NewPostHeader` — `images/HB-A-NewPostHeader.png`, 2× `renders-2x/HB-A-NewPostHeader@2x.png`, page `export/HB-A-NewPostHeader.html`, values `measurements/HB-A-NewPostHeader.md`
- `HB-F-NewPageHeader` — `images/HB-F-NewPageHeader.png`, 2× `renders-2x/HB-F-NewPageHeader@2x.png`, page `export/HB-F-NewPageHeader.html`, values `measurements/HB-F-NewPageHeader.md`

The measurements win over the picture; this spec wins over the export.

## HB-C / HB-C2 · One "New" button for news and pages — status: ready
Decided 21 Dec (HB-4: posting news had no entry on the hub).
- Header: title "Company hub" · right: Saved (ghost) · Manage hub (ghost) · **New** (primary 36, `ArrowDown01Icon` 16 after the label).
- New opens a menu under it, right-aligned (popover level 2, radius 12, width 300, padding 6): rows with an 18 icon (`News01Icon`, `BookOpen01Icon`, `--icon-secondary`), name 14/20 500 and a hint 12/16 `--text-tertiary`:
  - "News post" — "Shows in News for the people you pick" (first; opens the shipped New post dialog CM05)
  - "Handbook page" — "Goes into a handbook section" (opens the shipped new-page flow: asks the section first)
- Only people who may post news **and** edit the handbook see the menu.
- **Search** under the header is **480 wide**, not full width (it stretched to the whole page before).

## HB-A · Someone who may post news but not edit the handbook — status: ready
- The header's primary button is a plain **New post** (no menu: a menu with one item is not allowed). Someone who may do neither sees no New button.

## HB-F · Someone who edits the handbook but doesn't post news — status: ready
Added 21 Dec — approved by Ulia (frame 10). The header's primary button is a plain **New page** (`PlusSignIcon` 16), no menu; it opens the shipped new-page flow (asks the section first).

## Words (new or changed, for the whole area)
"New" · "News post" · "Shows in News for the people you pick" · "Handbook page" · "Goes into a handbook section" · "New page" (button). Everything else is already in the product.

## Changes to SPEC
None.

## Built
- **Where to see it:** Company hub, the header.
- **Differs from the design:** None known.
- **Images of the real screen:** owed — built and tested, never run; pictured at the round's walk.
