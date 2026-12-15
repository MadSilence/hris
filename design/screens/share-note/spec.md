# Share a report — the note for someone who will see less

status: built
answers: DR-3
approved by Ulia: 12–14 Dec 2026
frames: DR3-ShareNote — drawn at 1710 × 1112

## What it is for
When a person the report is shared with can’t see the people behind the numbers, the sharer is told so, in place.

## Where it lives
Share window of a report, right under that person’s row.

## What to build

- A quiet note under the row: Mist background, radius 10, padding 10 12, info icon 16 (`information-circle`), text 13/18 secondary.
- It is indented to the person’s name (starts where the name starts), not to the avatar.
- Shown only for people and teams whose access is narrower than the report’s data.
- Wording (Ulia, 14 Dec): "{First name} won’t see who is behind the numbers, only the totals." — no pronoun, noddo holds no gender.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `DR3-ShareNote` — picture `images/DR3-ShareNote.png` (2×: `../../renders-2x/share-note/DR3-ShareNote@2x.png`), page `export/DR3-ShareNote.html`, values `../../measurements/share-note/DR3-ShareNote.md`.

The measurements win over the picture; this spec wins over the export.

## States
No one sees less: no note. Only people are covered by this answer; a team or a role in the list gets no note.

## Actions
None (text only).

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- {First name} won’t see who is behind the numbers, only the totals.

## Components
**New:** the quiet inline note (crop and values: `components/share-quiet-note.md`).

## Changes to SPEC
None — built from existing tokens.

## Needs from the backend
The share endpoint says, per person, whether they can see the people behind this report’s numbers.

## Built
- **Where to see it:** a saved report's ⋯ › Share, under a person's row. Code: the note is a slot of the shared grantee row (`components/ui/ShareDialog/ShareGrantees.tsx`, `note`); the report's Share window fills it (`ReportShareDialog`). The server says it per person (`seesLess`, `firstName` on each share).
- **Who gets it:** a person whose reach over people is narrower than the owner's (each reader runs the report with their own access, so they see fewer people behind each number). Someone who cannot open reports at all stays in the preview's "cannot open reports" line, not this note. Teams, departments and roles get none.
- **Differs from the design:** nothing.
- **Images of the real screen:** not yet — owed with the first live run.
