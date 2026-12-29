# Profile fields — hide a built-in section

status: built
answers: Q-117.8 (`1-answers/ANSWERS-2026-12-22.md`)
approved by Ulia: 23 Dec 2026
frames: S1-HideSection, S2-SectionHidden — drawn at 1710 × 1112

## What it is for
A built-in section (Bank details) can't be deleted, so the bin goes. It can be hidden, like a built-in field.

## Where it lives
Settings › Profile fields, the section's left column under its settings.

## What to build

- One button in one place: "Hide section" with an eye (S1).
- Once hidden the section stays in place, faded, and the same button in the same spot reads "Hidden" with a crossed eye (S2). Press it again to show the section.
- No bin on built-in sections.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `S1-HideSection` — picture `images/S1-HideSection.png` (2×: `../../renders-2x/hide-built-in-section/S1-HideSection@2x.png`), page `export/S1-HideSection.html`, values `../../measurements/hide-built-in-section/S1-HideSection.md`.
- `S2-SectionHidden` — picture `images/S2-SectionHidden.png` (2×: `../../renders-2x/hide-built-in-section/S2-SectionHidden@2x.png`), page `export/S2-SectionHidden.html`, values `../../measurements/hide-built-in-section/S2-SectionHidden.md`.

The measurements win over the picture; this spec wins over the export. Sidebar, AI tab and page shell are the approved ones (`DESIGN_SYSTEM.md` § 5) and are not part of this change.

## States
Loading, empty, error and no permission are those of the approved screen this changes; they don't change.

## Actions
Hide section → hidden (saved with Save). Hidden → shown again.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- Hide section
- Hidden

## Components
Existing: the field Hide button, as for built-in fields.

## Changes to SPEC
None.

## Needs from the backend
Hidden flag on built-in sections.

## Built
- **Where:** Settings › Profile fields, a section's heading (`profileFields/SectionHeading`).
- **Differs from the design:** Employment, Personal, Emergency contacts, Public profile and Account have no Hide: the product
  stands on their fields. The fields of a hidden section cannot be dragged or opened until it is shown again.
- **Laid over its frames** at 1710 × 1112; 1470 × 956 not compared.
