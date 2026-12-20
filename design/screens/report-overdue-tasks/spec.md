# Ready report — Overdue tasks by who does them

status: built
answers: DR-11
approved by Ulia: 12–14 Dec 2026
frames: DR11-OnePerson — drawn at 1710 × 1112

## What it is for
Shows who is late with lifecycle tasks. A task always belongs to one person, so the report is a list of people.

## Where it lives
Reports › Lifecycle › "Overdue tasks by who does them" (opened report window).

## What to build

- One bar and one table row per **person**. No group assignees ("IT team" and the like) — they do not exist in the product.
- Under each name, the role in the task: "Manager", "Onboarding manager", "The new person", "Named in the task" (12/16 tertiary).
- Table: Who does it · Overdue · Oldest.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `DR11-OnePerson` — picture `images/DR11-OnePerson.png` (2×: `../../renders-2x/report-overdue-tasks/DR11-OnePerson@2x.png`), page `export/DR11-OnePerson.html`, values `../../measurements/report-overdue-tasks/DR11-OnePerson.md`.

The measurements win over the picture; this spec wins over the export.

## States
Loading, empty, no results, error and no permission are the ones of the approved screen this frame changes — they do not change. Long names cut with … as on that screen. Nothing overdue: the report’s approved empty state.

## Actions
A bar or a number opens the tasks behind it (as every report).

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- Overdue tasks by who does them
- Onboarding tasks past their due date · {date}
- Who does it
- Overdue
- Oldest
- Manager
- Onboarding manager
- The new person
- Named in the task
- {n} days

## Components
Existing: report window, bar list, frameless table.

## Changes to SPEC
None.

## Needs from the backend
None new: assignee is always one person.

## Built
- **Where to see it:** Reports › Lifecycle › Overdue tasks by who does them. The report groups by the new field "Who does it" (`lifecycle:doer`); each group carries its parts in the tasks, worded under the name in the bars and after it in the table ("John Lee · Manager"). A person who is Manager in one task and named in another is one row: "Manager, Named in the task".
- **Counted over:** onboarding and offboarding tasks (the report narrows to people with such a process). In an offboarding the person themselves reads "The leaver" and the process manager "Offboarding manager" — two words not in the design, open for Ulia; the subtitle reads "Onboarding and offboarding tasks past their due date". A task whose named person was deleted has nobody to do it and is not in any row.
- **Oldest:** a new measure, the days the oldest overdue task is late, written "12 days".
- **Differs from the design:** the table's middle column reads "Overdue tasks" — the measure's own name wherever it is used — not "Overdue". The bars keep the opened report's bar (12 high, rows 34 apart with the second line) rather than the frame's 18-high bar.
- **Left:** the two differences above are open for Ulia.
- **Images of the real screen:** in `built/`: DR11 at 1470 and 1710, on the sample company.
