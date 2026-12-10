# Questions with the Reports package — from the designers, 10 Dec 2026 (v2)

The task that came out of these (data for ten reports) is in `TASKS-reports.md`.

In the form of `design/QUESTIONS.md`. Only technical questions are left — none of them blocks a screen; every
design and wording point is drawn and decided. Decided in v2 and removed from here: the finding line (rules
below), small groups / narrowed / fields left out (RP101–RP104), Picture (task T-3), the engine's lists and the
definitions (RP136–RP138), the public page (RP132–RP135, task T-4), a view-only report (RP108), the small words
and actions (RP109–RP115).

## Decided — the one-line finding under a report's name
Three rules, in this order: the leader's share ("A third of us are engineers"), the change against a year ago
("We grew 14% in a year"), the peak month ("Most people left in March"). When none fits, the line is the period
alone. The engine's breakdown is the source for the change lines.

## Q-R1 — moved: it is a task, not a question
The ten ready reports that need data the product does not hold yet are a **task** — `TASKS-reports.md`, T-1.
The product must have that data; we do not ask whether it has it.

## Q-R2 — Which numbers the plaque on Overview may offer · reports-overview · from designers · 2026-12-10
RP28 offers six: Headcount, Hires and leavers, Turnover, Absence rate, People away today, Average tenure. Is each a
single engine call that is cheap enough to run on every opening of the page? Which period does each use by
default (drawn: Q4 for hires / leavers, 12 months for turnover, 30 days for absence)?
**Blocks:** nothing

## Q-R10 — Period names · reports-editor · from designers · 2026-12-10
The lists use: Today, End of last month / quarter / year, A year ago, Last 30 days, Last 12 months, This year,
Last year, Last quarter, and a picked date or period. Does the engine keep each as a **relative** date (so a
saved report moves with time)? Rule decided: the words "last month" alone are never shown — a rolling period says
its length, a calendar month its name ("November 2026").
**Blocks:** nothing

## Q-R11 — A Home widget that carries a report · home-widget-report · from designers · 2026-12-10
Home has ten widget kinds; this is the eleventh and the first with a parameter (the report's id) and the first
that can stand on Home several times. Sizes depend on the report's chart type (the table in the spec). Is the
layout list able to hold that, and does the widget read the report with the reader's rights on every opening of
Home?
**Blocks:** nothing in the design

## Q-R12 — A company colour close to a chart colour · system · from designers · 2026-12-10
Decided by design: the accent keeps slot 1; a slot closer than the validator's floor to the accent is skipped and
the next slot takes its place (the order never repeats a colour). Question for the code: can the check run when a
company picks its colour, so the chart set is fixed per company rather than computed on every draw?
**Blocks:** nothing

## Q-R13 — AI answer feedback · system · from designers · 2026-12-10
The thumbs under an AI answer go everywhere (`product-wide/AI-ANSWER-NO-THUMBS.md`). Is feedback stored anywhere
today, and does anything read it?
**Blocks:** nothing
