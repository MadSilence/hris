---
status: ready
screen: time-off-long-leave-units
owner: Ulia
updated: 2026-12-26
---

# Time off — long leave in weeks and years

**Added 26 Dec 2026 — approved by Ulia.** Board "noddo · Time off" › "New / for review" › TO-PAR-Years (Done). 1710×1112. Sidebar: build as shipped.

## What it is for
Nobody counts parental leave in days. Now the German templates read "1080 days once" and "98 days once"; the admin should read the leave as the law says it.

## Where it lives
Settings › Time off, the Parental tab — and every place a policy's amount is shown: the policy list figures, the policy page sentence "People get …", the person's Time off tab.

## Layout
As built. Only the figure changes: "14 weeks" / "3 years" (figure style as now), "once" under it.

## States
| State | What the reader sees | Image |
|---|---|---|
| Normal | Maternity leave 14 weeks, Parental leave 3 years | TO-PAR-Years |
| All others | Unchanged | — |

## Actions
None new.

## Rule
- The amount shows in the unit it is set in: whole years → "{n} years" / "1 year"; whole weeks → "{n} weeks" / "1 week"; otherwise days as now.
- Templates store these leaves in the law's unit, not a day count: German maternity 14 weeks, parental 3 years.

## Words
| Where | Text |
|---|---|
| Figure | 14 weeks · 3 years · {n} weeks / 1 week · {n} years / 1 year |
| Under it | once |

## Values
Figure style unchanged (measurements/TO-PAR-Years.md).

## Changes to SPEC
None.

## New components
None.

## Open questions
None.
