# Time off categories — archive warns about two policies

status: built
answers: O10 (`1-answers/ANSWERS-2026-12-23.md`)
approved by Ulia: 23 Dec 2026
frames: TT-44b-CatArchiveTwoPolicies — drawn at 1710 × 1112

## What it is for
Moving policies out of an archived category can leave people with two policies in the target category; the window says so first.

## Where it lives
Settings › Time off › Categories › Archive (TT-20f).

## What to build

- Under "Move them to": amber note "{n} people already have a policy in {category}. After the move they’ll have two there." + "See who" (opens the people list). Shown only when n > 0.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `TT-44b-CatArchiveTwoPolicies` — picture `images/TT-44b-CatArchiveTwoPolicies.png`, page `export/TT-44b-CatArchiveTwoPolicies.html`, values `measurements/TT-44b-CatArchiveTwoPolicies.md`.

The measurements win over the picture; this spec wins over the export. Sidebar, AI tab and page shell are the approved ones (`DESIGN_SYSTEM.md` § 5) and are not part of this change.

## States
Loading, empty, error and no permission are those of the approved screen this changes; they don't change.

## Actions
See who → the list of those people. Move and archive → as before.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- {n} people already have a policy in {category}. After the move they’ll have two there.
- See who

## Components
Existing: pending note (status-pending colours), window.

## Changes to SPEC
None.

## Needs from the backend
Count and list of people who would hold two policies in one category.

## Built
- **Where to see it:** Settings › Time off › Categories › Archive a category that has policies.
- **Laid over its frames** at 1710 × 1112; 1470 × 956 not compared.
