# Report editor — the sentence

status: built
answers: U12 (`1-answers/ANSWERS-2026-12-23.md`)
approved by Ulia: 23 Dec 2026
frames: U12a-ListSentence, U12b-ConditionNamed — drawn at 1710 × 1112

## What it is for
The sentence over a report says what it shows.

## Where it lives
Reports › editor.

## What to build

- A list report (counts nothing): "List {people}, {when}." e.g. "List people whose department is Engineering, today." — never "Show what to count." (U12a).
- Any condition on people names its field: "people whose {field} is {value}" — "for people whose department is Sales" (U12b).

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `U12a-ListSentence` — picture `images/U12a-ListSentence.png`, page `export/U12a-ListSentence.html`, values `measurements/U12a-ListSentence.md`.
- `U12b-ConditionNamed` — picture `images/U12b-ConditionNamed.png`, page `export/U12b-ConditionNamed.html`, values `measurements/U12b-ConditionNamed.md`.

The measurements win over the picture; this spec wins over the export. Sidebar, AI tab and page shell are the approved ones (`DESIGN_SYSTEM.md` § 5) and are not part of this change.

## States
Loading, empty, error and no permission are those of the approved screen this changes; they don't change.

## Actions
None new.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- List {people}, {when}.
- people whose {field} is {value}

## Components
Existing: editor.

## Changes to SPEC
None.

## Needs from the backend
None.

## Built
- **Where:** Reports › a report › Edit, the first line of the report card; `reports/editor/ReportSentence` and `PeopleInSentence`. No other
  screen shows the sentence.
- **Added to the words:** every operator of the People conditions — "is not Sales", "is Sales or Legal", "is before 1 Jan 2025", "is
  between … and …", "includes Admin", "contains “acme”", "is empty". Several conditions are joined: "department is Sales and
  office is Vilnius". More than four values read "Engineering, Sales, Design, or 2 more".
- **Dates against today** read "today", "30 days from now".
- **Added states:** a deleted value reads "a deleted value", a deleted field "deleted field", a value the reader may not open "a value you
  can’t see". While the fields load the sentence says "some people".
- A list of people is as of the day *When* names; a list of changes reads "List changes for …" and takes periods only.
- **Laid over its frames** at 1710 × 1112; 1470 × 956 not compared.
