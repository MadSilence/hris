# Settings › a job — "No level" row

status: built
answers: Q-123.3 (`1-answers/ANSWERS-2026-12-22.md`)
approved by Ulia: 23 Dec 2026
frames: L3-NoLevelRow — drawn at 1710 × 1112

## What it is for
People with a job and no level are visible.

## Where it lives
Settings › Jobs › a job › Levels.

## What to build

- A **"No level"** row at the top of the Levels list, above the lowest level, drawn the same as any level row (avatars and count).
- Shown only when someone has this job with no level.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `L3-NoLevelRow` — picture `images/L3-NoLevelRow.png` (2×: `../../renders-2x/role-no-level/L3-NoLevelRow@2x.png`), page `export/L3-NoLevelRow.html`, values `../../measurements/role-no-level/L3-NoLevelRow.md`.

The measurements win over the picture; this spec wins over the export. Sidebar, AI tab and page shell are the approved ones (`DESIGN_SYSTEM.md` § 5) and are not part of this change.

## States
Loading, empty, error and no permission are those of the approved screen this changes; they don't change.

## Actions
As other level rows (opens the people).

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- No level
- {n} people
- {n} person

## Components
Existing: level row.

## Changes to SPEC
None.

## Needs from the backend
Count of people with the job and no level.

## Built
- **Where:** `components/modules/settings/modules/jobcatalog/RoleLevels`, on a job's page.
- The faces and the number of every row, this one included, now open those people in People. A row with nobody, or for a
  reader who may not see people, is plain text.
- **Differs from the design:** a company that uses no levels keeps one row under "People", without the words "No level".
- **Laid over its frames** at 1710 × 1112; 1470 × 956 not compared.
