---
status: built
screen: reports-category
owner: Ulia (design) · drawn with Claude
updated: 2026-12-10
---

# Reports › a category page

Added 2026-12-10 — approved by Ulia. Board "noddo · Analytics", rows 2, 3 and 17. Frames: RP04, RP05, RP27
(People), RP78 (Hiring), RP79 (Leaving), RP80 (Time off), RP81 (Attendance), RP82 (Lifecycle), RP83 (Pay), RP95.

## What it is for
Every ready report of one category on one page — what "All {n} reports" on Overview opens. The person scans the
whole category, opens a report, or pins one.

## Where it lives
Reports → Overview → "All {n} reports" in a section (`/reports/category/{category}`; the name is the code's
choice). Also where "Reports › {Category}" leads from a report opened on Home (`home-widget-report`, RP84). Seen
by everyone with the Reports permission; **Pay** only by people who may see salaries (others have no Pay section,
no Pay chip and no Pay page).

## Layout (RP04; whole pages RP27, RP78–RP83)
1. **Title row** — `BackLink` (‹, returns to where the person came from) · the category name as `PageTitle` ·
   a count tag "{n} reports" (22 high, Mist, radius 6, 12/22) · right: search 260 × 36 "Search in {Category}" ·
   **New report** (primary, plus glyph).
2. **One line** under the title, 8 below, indented to the title's text (36 from the back button's edge), 15/22
   secondary: the category's line from Overview + "These reports come with noddo and stay up to date."
3. **Cards**, 24 under the line: every report of the category as `ReportCard`, two per row, gap 20, in the order of
   `reports-card/READY-REPORTS.md`. The page scrolls; nothing is paged.

With the AI panel open (RP05) and at 1280 × 832 (RP95): the narrow layout — two cards per row stay, the search
is 200 wide.

## States
| State | What the reader sees | Image |
|---|---|---|
| Loading | Title row and line at once; cards as skeletons after 2 s, filling in as they come into view. | as RP19 (reports-overview) |
| Empty | Never: a category always has its ready reports. A report without data is the "no data" card. | RP74 (reports-card) |
| No results | Search in the category found nothing: `EmptyState` **no-results** centred — "No reports match “{query}”" / "Try another word, or make this report yourself." + Clear search · New report (the Overview words, word for word). | as RP18 (reports-overview) |
| Error | One card fails alone: "This report did not load" / "The other reports are fine." / Try again. | as RP20 (reports-overview) |
| No permission | A person without Reports never reaches it (RP21). A person without the salary right who opens the Pay address gets the product's 403 page. | as RP21 |
| Normal | RP04; whole pages RP27, RP78–RP83. | — |
| Long content | A long report name: two lines, then "…". Twelve reports (People) is the longest page: six rows. | RP27-PeopleWholePage |
| With the AI panel | RP05. | RP05-CategoryPanel |
| Small screen | RP95. | RP95-Small1280 |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Back | title row | Returns to the screen the person came from (Overview at the same scroll place, or Home). | no |
| Search | title row | Filters this category's reports by name. | no |
| New report | title row | The New report start (`reports-editor`). | no |
| A card / ⋯ | cards | As on Overview. | no |

## Words
| Where | Text |
|---|---|
| Titles | People / Hiring / Leaving / Time off / Attendance / Lifecycle / Pay |
| Count | 1 report / {n} reports |
| Search | Search in People (… in Hiring, in Leaving, in Time off, in Attendance, in Lifecycle, in Pay) |
| Line | {the category's line}. These reports come with noddo and stay up to date. |
| Button | New report |

The category lines are in `reports-overview/spec.md` → Words. Report names: `reports-card/READY-REPORTS.md`.

## Values
`measurements/reports-category/*.md`. Count per category: People 12 · Hiring 6 · Leaving 8 · Time off 8 ·
Attendance 5 · Lifecycle 6 · Pay 6.

## Changes to SPEC
None beyond `reports-overview`.

## New components
None (uses `ReportCard`).

## Decided with the owners

The package's tasks and questions are in `design/handoffs/2026-12-10-reports/` (`TASKS-reports.md`, `QUESTIONS-reports.md`, `product-wide/`). These answers win over the frames.

- A ready report the engine cannot count yet is not listed until it can; the category shows what exists, its "All {n}" counts those.

---

## Open questions
None. Ten of the reports need data the product does not hold yet — that is a task, `TASKS-reports.md` T-1.

---

## Built
- **Where to see it:** `/reports/category/<slug>`. Code: `components/modules/reports/page/ReportsCategoryPage.tsx`.
- **Differs from the design:** Pay shows only to readers whose salary right reaches beyond themselves; otherwise its page is the no-access page (DR-2).
- **Images of the real screen:** `built/live-1710.png` — the People category, on the demo company; `built/RP04-1710.png` and `built/RP04-1470.png` — the title row "Search in People" and + New report, overlaid on RP04 by the assistant.
