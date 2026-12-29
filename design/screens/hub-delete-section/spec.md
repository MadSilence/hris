# Company hub — delete a section with its pages

status: built
answers: Q-120.2 (`1-answers/ANSWERS-2026-12-22.md`)
approved by Ulia: 23 Dec 2026
frames: H1-DeleteSection, H2-DeleteSection — drawn at 1710 × 1112

## What it is for
A section can be deleted together with its pages; moving the pages is only an option.

## Where it lives
Company hub › Handbook › a section's ⋯ › Delete. Centred window.

## What to build

- "Delete {section}?" Under it: "It has {n} pages." When a page has agreements: "It has 3 pages. One of them, {page}, has agreements, so it goes to Archived."
- Two radio cards: "Delete the section and its pages" — "The pages go to the trash for 30 days" (default); "Keep the pages, move them to another section" — "Only the section is deleted", with a section picker when picked (H2).
- Buttons Cancel · Delete section, or Cancel · Move pages and delete when the second card is picked.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `H1-DeleteSection` — picture `images/H1-DeleteSection.png` (2×: `../../renders-2x/hub-delete-section/H1-DeleteSection@2x.png`), page `export/H1-DeleteSection.html`, values `../../measurements/hub-delete-section/H1-DeleteSection.md`.
- `H2-DeleteSection` — picture `images/H2-DeleteSection.png` (2×: `../../renders-2x/hub-delete-section/H2-DeleteSection@2x.png`), page `export/H2-DeleteSection.html`, values `../../measurements/hub-delete-section/H2-DeleteSection.md`.

The measurements win over the picture; this spec wins over the export. Sidebar, AI tab and page shell are the approved ones (`DESIGN_SYSTEM.md` § 5) and are not part of this change.

## States
Loading, empty, error and no permission are those of the approved screen this changes; they don't change.

## Actions
Delete section → pages to Trash (agreed pages to Archived). Move pages and delete → pages moved, section deleted.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- Delete {section}?
- It has {n} pages.
- It has {n} pages. One of them, {page}, has agreements, so it goes to Archived.
- Delete the section and its pages
- The pages go to the trash for 30 days
- Keep the pages, move them to another section
- Only the section is deleted
- Cancel
- Delete section
- Move pages and delete

## Components
Existing: simple window, radio card.

## Changes to SPEC
None.

## Needs from the backend
Delete a section with its pages (to trash, agreed pages to archived) or move pages to another section.

## Built
- **Where:** Company hub › Handbook, a section's ⋯, and Manage › Pages (`hub/manage/pages/DeleteSectionDialog`).
- **Differs from the design:** the ⋯ on a Handbook card holds Rename, Change icon and colour, Who sees this section and Delete section.
  With no other section, or no pages, the two cards are absent. Several agreed pages are counted, not named.
- **Laid over its frames** at 1710 × 1112; 1470 × 956 not compared.
