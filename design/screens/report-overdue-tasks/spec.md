# Ready report — Overdue tasks by who does them

status: ready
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
