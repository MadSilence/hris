---
status: ready
screen: forms-answers-no-due-date
owner: Ulia
updated: 2026-12-26
---

# Forms — a sent form with no due date

**Added 26 Dec 2026 — approved by Ulia.** Board "Forms" › "★ New — for review" › FO-UX-NoDue (Done). 1710×1112. Sidebar: build as shipped.

## What it is for
"No due date" written in the big number style reads like a value and is cut to "No due …" at 1280 (FIXES FO-2). The tile must show the absence of a date as an absence.

## Where it lives
Forms › a sent form › answers page, the numbers strip (FAR-1), tile "Due". Whoever sees the answers.

## Layout
Tile "Due" with no due date: the big value is "—" (same style as the other big numbers), "No due date" next to it in the small-label style of "of 142" / "people".

## States
| State | What the reader sees | Image |
|---|---|---|
| No due date | "—" + "No due date" | FO-UX-NoDue |
| With a due date | The date big, as now | — |
| Others | Unchanged from FAR-1 | — |

## Actions
None.

## Words
| Where | Text |
|---|---|
| Tile | Due · — · No due date |

## Changes to SPEC
None.

## New components
None.

## Open questions
None.
