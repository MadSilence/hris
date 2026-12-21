---
status: built
screen: person-hover
owner: Ulia
updated: 2026-12-21
package: Ulia's package of 21 Dec, not kept
---

# A person on hover, everywhere

Board: "noddo · People" › page "review" (all frames below have a green Done sticky).
Sidebar in the pictures may be an older copy: build the sidebar as shipped.
The product-wide rules R-1 … R-7 are in `../../rules/`. The frames below were removed once built; they are in Ulia's archive of 21 Dec.

## Frames
- `HV1-AccentText` — `images/HV1-AccentText.png`, 2× `renders-2x/HV1-AccentText@2x.png`, page `export/HV1-AccentText.html`, values `measurements/HV1-AccentText.md`
- `HV2-AccentTextSun` — `images/HV2-AccentTextSun.png`, 2× `renders-2x/HV2-AccentTextSun@2x.png`, page `export/HV2-AccentTextSun.html`, values `measurements/HV2-AccentTextSun.md`

The measurements win over the picture; this spec wins over the export.

## HV1 / HV2 · A person on hover, everywhere — status: ready
Decided 17 Dec. Every person shown anywhere is clickable to their profile (the Manager column too). On hover the **name** turns `--accent-text` (the company colour's text shade); no underline, no background, the avatar unchanged; cursor pointer. HV2 shows a light company colour (Sun): the token is already darkened (#8C6000).

## Changes to SPEC
None.

## Built
- **Where to see it:** Every list and card that shows a person: `components/ui/PersonName`.
- **Differs from the design:** A whole row that is a link, a picker or menu option, a chip, a row with no person id (report tables) and a name inside a sentence draw the plain name: a link cannot nest.
- **Images of the real screen:** owed — built and tested, never run; pictured at the round's walk.
