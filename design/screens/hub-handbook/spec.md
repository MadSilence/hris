---
status: built
screen: hub-handbook
owner: Ulia
updated: 2026-12-11
---

# Company hub — Handbook: making sections and pages where you read them

## What it is for
Those who manage the hub make sections and pages right on the Handbook page (variant 1, approved 11 Dec), instead of jumping to Manage hub › Pages. Fixes the usability walk: "Add a page" no longer jumps away, sections are made in place, drafts are visible to managers.

## Where it lives
Company hub › Handbook. Readers see the same page without the making controls.

## Frames
| Frame | Size | What it shows (board title, word for word) |
|---|---|---|
| `V0-Empty` — `export/V0-Empty.html`, `images/V0-Empty.png` | 1710×1112 | 0 · Empty handbook (all variants): the handbook page itself, its own scene (a page with the ring), centred in the page; New section and New page in the header |
| `V1-Cards` — `export/V1-Cards.html`, `images/V1-Cards.png` | 1710×1112 | Variant 1 · The handbook page is where you make pages: the section cards people already see, plus “New page” at the end of each card, a “New section” card, drafts with a Draft tag (only for those who manage the hub). A page opens full width — no second sidebar |
| `V1-N1-FirstSection` — `export/V1-N1-FirstSection.html`, `images/V1-N1-FirstSection.png` | 1710×1112 | Variant 1 · From the empty handbook, “New section” opens the handbook as it will look: search, the new section card with its name field focused, “New page” at its end, and the “New section” card next to it. Enter saves the name, Esc drops the card |
| `V1-N2-SectionMade` — `export/V1-N2-SectionMade.html`, `images/V1-N2-SectionMade.png` | 1710×1112 | Variant 1 · The section is made: the card shows its name and “No pages yet”; “New page” right under it starts the first page in this section |

## Layout
- V0 Empty: the handbook's own scene (a page with the ring, SPEC § 10) centred; "New section" and "New page" in the header.
- V1: section cards as readers see them, plus "New page" at the end of each card, a "New section" card, drafts with the Draft badge (only for managers). A page opens full width — no second sidebar.
- V1-N1: "New section" opens a new card with its name field focused, "New page" at its end, and the "New section" card next to it; Enter saves the name, Esc drops the card.
- V1-N2: the section made — name and "No pages yet"; "New page" under it starts the first page in this section.
Manage hub › Pages stays as an overview list that opens pages in the Handbook.

## States
States this change does not touch stay exactly as the built screen and its approved spec.

| State | What the reader sees | Image |
|---|---|---|
| Empty | V0 | V0-Empty |
| Normal | V1 | V1-Cards |
| Making a section | V1-N1, V1-N2 | V1-N1-FirstSection, V1-N2-SectionMade |
| Loading / Error / No permission | As the built Handbook; readers never see making controls or drafts. | — |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| New section | Header / card | New card with focused name field | No |
| Enter / Esc | Name field | Save / drop | No |
| New page | End of a section card | Opens the page editor (E1) in that section | No |

## Words
Every string is in `words.md` next to this spec (word for word from the frames). Sample names and dates are sample data.

## Values
See measurements. Exact values of every element (position, size, font, colour with its token, border, radius, padding, gap, shadow, icon by Hugeicons name): `measurements/hub-handbook/<frame>.md`.

## Changes to SPEC
None.

## New components
None.

## Open questions
None.

---

## Built
*Filled by the code side when the screen is built.*

- **Where to see it:** Company hub › Handbook, signed in as somebody who manages the hub (`HandbookContainer`).
- **Differs from the design:** the section card's "…" menu is not on the Handbook — sections are renamed, recoloured
  and deleted in Manage hub › Pages. "New page" in the header of a handbook with no section asks for one in the New
  section dialog, as Manage hub does, since a page needs a section. The Draft tag is the product's one Draft badge,
  with its pencil. The page sits under the demo company's banner, so everything is lower by the banner's height.
- **Images of the real screen:** `built/` — V0-Empty, V1-N1-FirstSection and V1-N2-SectionMade at 1710, V1-Cards and
  V1-N2-SectionMade at 1710 and 1470; overlaid on the frames by the assistant.
