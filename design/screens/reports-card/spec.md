---
status: built
screen: reports-card
owner: Ulia (design) · drawn with Claude
updated: 2026-12-10
---

# The report card, its ten chart types, and the ready reports

Added 2026-12-10 — approved by Ulia. Board "noddo · Analytics", rows 4 and 5. Frames: RP43 (anatomy), RP31 (the ten
chart types in a card), RP48 (chart colours), RP06 (the card's menu), RP74 (no data yet), RP56 (the list of ready
reports). The list itself, as text: `READY-REPORTS.md` beside this file.

## What it is for
One card for every report, wherever reports are listed: Overview, a category page, Mine, Shared with me. It shows
the report's real numbers at a glance; a click opens the report.

## Where it lives
Inside the grids of `reports-overview`, `reports-category` and `reports-mine-shared`. The Large Home widget is the
same card in the widget's frame (`home-widget-report`).

## Layout (RP43 — numbered on the frame)
**New component `ReportCard`.** White, radius 24, shadow `0 1px 2px rgba(11,11,12,.05), 0 8px 24px
rgba(11,11,12,.06)`, padding 22 24 20, gap 14, **348 high, always** — it never grows. Two in a row. The whole
card is one click target.

1. **Title** — the report's name ("Headcount by department"), 18/24 600. Up to two lines, then "…" (light tooltip
   with the whole name).
2. **What the numbers show** — one line, 12/16 tertiary: a short finding, " · ", the period ("A third of us are
   engineers · today"). One line, cut with "…". With nothing to say: the period alone. A report the person made
   or renamed: its own name is the title and this line says what is counted ("Headcount by legal entity").
3. **Pin** — a 16 pin in `accent-text`, only on a pinned report.
4. **Live or a date** — "Live": a green dot (8, with a 4 px soft ring) + "Live" 12/16 tertiary — today's numbers,
   counted again each time the page opens. A report as of a date: a date tag (24 high, Mist, radius 6, calendar
   icon 14 + "30 Sep 2026" 12/16 500) — the numbers of that day.
5. **Menu** ⋯ (icon button 32): Pin to the top (or Unpin) · Save a copy · Share · Download. Never a single-item
   menu.
6. **Chart** — one of the ten chart types below, 200 high, in the middle of the free space. The leader in the
   accent, the rest grey; numbers written on the chart. When the parts add up to a whole, their sum stands above
   the values, a little bigger (15/20 600) — no word, no line.
7. **Legend** — only when the chart needs one: right under the chart on the left, it belongs to the chart. A scale
   (Less – More) sits under the chart on the right.
8. **Who sees it** — the bottom line is kept for sharing and nothing else, 12/16 tertiary. Right: who sees it,
   always one line (the cases are on RP43): Only you · Shared with the People team · Shared with 5 teams · Shared
   with 8 teams and people · Public link · ends 12 Dec · Public link · shared with 5 teams. Left: who shared it
   with you (avatar 20 + "Shared by Anna Lee") or the link's views ("4 views"). Hover on a count: the names A–Z,
   up to ten, then "and 4 more". A click on the line opens Share. A ready report nobody shared has no bottom line.

**A number with bars under it** (Early leavers, Cost of unused leave, a report as of a date): the number (56/56)
with its two caption lines and the bars are **one group** in the middle of the card, 28 apart — the number never
sits alone under the title.

### The ten chart types in a card (RP31 — all approved)
| # | Type | When | In the card |
|---|---|---|---|
| 1 | Number | one number | the number 80/80, beside it what it is and how it changed; on the right a small line of the last 12 months with a dot on every month |
| 2 | Bars | names side by side (departments, offices, managers), sorted from the biggest | name · bar 12 high · value; up to six rows, the rest folded into "Other · {n}"; the total above the values |
| 3 | Columns | groups that have an order (tenure, age, weeks, months) | columns with the value above each, the label under; the highlighted ones in the accent |
| 4 | Line | one number over time, with the same period a year earlier | 2 px line, a dot on every point, the last one filled; a soft fill under it; dashed grey line "a year earlier" + legend |
| 5 | Several lines | up to four groups over time | each line named at its end ("64 Vilnius"), no legend |
| 6 | Stacked bars | names split by a second thing | the five biggest rows, the rest "Other"; a 2 px gap between segments; legend under the chart |
| 7 | Two-sided bars | two opposite numbers over time (joined above the line, left below) | legend joined / left |
| 8 | Donut | parts of a whole, **two or three parts only**; with four or more noddo draws Bars | the ring with the total inside; a small table beside it: name · People · Share |
| 9 | Heat map | two things at once, when the pattern matters | rows × months, the value in each cell, five steps; "Less … More" under it on the right |
| 10 | Table | a list of people, or numbers better read than drawn | the first rows (avatar 24 + name, then the columns), a fade at the bottom |

A chart tooltip (hover on a point, a segment, a cell): the light tooltip — white, hairline, level 2, radius 10 —
with the title and name · value rows (RP31 shows it on types 1, 6 and 8).

### Chart colours (RP48)
Set **B**, chosen by Ulia on 9 Dec: `product-wide/CHART-COLOURS-PRODUCT-WIDE.md`. One series: the leader in the
company accent (`--chart-1`), the rest `--chart-neutral`. Several series, in this order: accent · #2F63C4 ·
#C77D0A · #0B978A · #7B55C7 · #C2527A. Joined / left: #2F63C4 / #C25423. Heat map: `--chart-seq-1…5`. Text on
and beside a chart is always Ink or grey, never the series colour.

### The card's menu (RP06)
The action menu (`RowActionsMenu` look: radius 10, hairline, level 2, items 32 with a 16 icon): Pin to the top ·
Save a copy · Share · Download ›. Download opens a second level beside it on the side the arrow points: Excel ·
CSV · Picture (`reports-report`, RP64). On a pinned report the first item is "Unpin".

## States
| State | What the reader sees | Image |
|---|---|---|
| Loading | A skeleton in the card's shape after 2 s. | RP19 (reports-overview) |
| Empty — no data yet | The card stays a card: name, period, Live and the menu in place. In the chart's place, centred: the category's illustration (S, 96 × 60), "Nothing to show yet" 15/22 600, one line 13/18 secondary saying why, and — only when data can be added — one secondary button 32 that opens the place where it is entered. **Never zeros**: a zero looks like a real result. No button when nothing is missing ("Nobody left in this period." is an answer) or when the person may not open that place. | RP74-NoDataYet |
| No results | Not a state of the card. | — |
| Error | "This report did not load" / "The other reports are fine." / Try again — in the card's frame. | RP20 (reports-overview) |
| No permission | A report the person may not see is not listed. A field they may not see: the report says so (`reports-report` RP101, RP102). | — |
| Normal | RP43, RP31. | — |
| Long content | Name two lines then "…"; bar labels "…"; a table fades at the bottom. | RP22 (reports-overview) |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Click the card | anywhere but ⋯ | Opens the report window (`reports-report`). | no |
| Pin to the top / Unpin | ⋯ | The report joins / leaves Pinned on Overview. Toast "Report pinned" + Undo. | no |
| Save a copy | ⋯ | A copy the person owns, in Mine; opens in the editor to be named. | no |
| Share | ⋯ | The Share window (`reports-share`). | no |
| Download › Excel / CSV / Picture | ⋯ | Downloads the file at once. | no |
| The bottom line | card | Opens Share. | no |
| The button of a no-data card | card | Opens Attendance / People / Salary / Lifecycle. | no |

## Words
| Where | Text |
|---|---|
| Badges | Live |
| Legend | a year earlier / joined / left / Less / More |
| Menu | Pin to the top / Unpin / Save a copy / Share / Download / Excel / CSV / Picture |
| Bottom line | Only you / Shared with the People team / Shared with {n} teams / Shared with {n} people / Shared with {n} teams and people / Public link · ends 12 Dec / Public link · shared with {n} teams / Shared by {Name} / 1 view / {n} views / You can view / You can edit / and {n} more |
| Folded rows | Other · {n} |
| No data | Nothing to show yet |
| No data, the line | Nobody has logged hours in this period. / Gender is not filled in for anyone yet. / Salaries are not filled in yet. / No onboarding or offboarding has been finished yet. / Nobody left in this period. / Nobody was away in this period. |
| No data, the button | Open Attendance / Open People / Open Salary / Open Lifecycle |

Report names, findings and periods: `READY-REPORTS.md`. Every string of the frames: `words.md`.

**⚠ Not decided yet (asked of Ulia on 10 Dec):** the voice guide (§ 7.2) lists "headcount" among the words not
used in the UI, and the reports use it as the name of the metric ("Headcount by department"), as approved on the
boards. Build it as drawn; if Ulia changes the word, it changes in the report names only (`READY-REPORTS.md`).

## Values
`measurements/reports-card/*.md` — every element of RP43, RP31, RP74 with its token.

## Changes to SPEC
- **§ 15 charts:** the colour set B and the ten chart types as drawn here (the kit has no chart components yet).
- **§ 10 illustrations:** a report card is a card like a Home widget — it keeps the small (96) size even for a
  scene without an `-s` cut (payroll, onboarding), drawn whole (`keepSmall`, as widgets Q in DESIGN_SYSTEM § 5).
  And `analytics.svg` has sharp polyline corners; § 10 asks for rounded ones — the file needs a redraw.
- A menu with a **second level** (Download › formats) is new to the product: the second menu opens beside the
  first, on the side its arrow points, the parent row stays highlighted.

## New components
- **ReportCard** — above. States: normal, pinned, as of a date, shared (bottom line), no data, failed, loading.
- **Charts** — `NumberChart`, `BarsChart`, `ColumnsChart`, `LineChart`, `MultiLineChart`, `StackedBarsChart`,
  `TwoSidedBarsChart`, `DonutChart`, `HeatMapChart`, `ReportTable` — each in three places: the card (200 high),
  the report window (`reports-report`), the Home widget (`home-widget-report`). Names are the code's choice.
- **ChartTooltip** — the light tooltip with rows.

## Decided with the owners

The package's tasks and questions are in `design/handoffs/2026-12-10-reports/` (`TASKS-reports.md`, `QUESTIONS-reports.md`, `product-wide/`). These answers win over the frames.

- **Chart colours are set B** (now in SPEC § 15 and the tokens). A picked category chip is accent-muted, never Ink (SPEC § 13.4).
- **Every ready report has a hidden stable id**; pinning and Home keep that id.
- **Built in steps:** a ready report the engine cannot count yet is not shown until it can; the "No data yet" card is not used for that.

---

## Open questions
`TASKS-reports.md` T-1 (data for ten reports), T-3 (Picture). The finding line follows the three rules in
`QUESTIONS-reports.md` → Decided. A card on a hidden small group or a field the reader may not see says so the
same way the report window does (RP101–RP104).

---

## Built
- **Where to see it:** Every card on `/reports`. Code: `components/modules/reports/card/`, the charts in `…/charts/` (one per type, sized card / window / widget; `chooseChart` picks the one the data fits).
- **Differs from the design:** The card line shows the period (or a saved report's description); no computed finding yet. The skeleton shows only after 2 s. A ready report the engine marks unavailable is not listed. "No data yet" comes from the server's rule; cards whose fill-in place is departments, offices, legal entities or leave policies have no button yet (DR-14).
- **Images of the real screen:** `built/live-1710.png` — the cards on the People category, on the demo company.
