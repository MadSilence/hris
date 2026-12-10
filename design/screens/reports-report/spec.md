---
status: built
screen: reports-report
owner: Ulia (design) · drawn with Claude
updated: 2026-12-10
---

# A report, opened

Added 2026-12-10 — every state is drawn and approved by Ulia (green "Done" on the board "noddo · Analytics",
rows 6, 7, 8, 17, 18). Round 2 (10 Dec, later): the engine's own states RP98–RP108 and the currency list RP139.

Frames: RP07, RP08, RP09, RP50, RP51, RP64, RP52, RP53, RP54, RP55, RP32–RP41, RP75, RP96, RP98–RP108, RP139.

## What it is for
The full report: its name, one line of what it shows, the chart, and the numbers as a table. The person reads it,
changes the split or the date for a moment, opens the people behind a number, shares or downloads it, or goes on
to edit it.

## Where it lives
A **window over the page** (never a page of its own, never a side panel), opened by a click on a report card, on a
number of the plaque, or on a Home widget. Its address is the report's own (`/reports/{id}`), so a link opens the
page with the window on it; someone it is not shared with gets "not found" (REPORTS_BRIEF). Close, Esc or a click
outside returns to the page at the same scroll place.

## Layout (RP07)
**New `ReportWindow`** — a dialog, white, radius 24, level 3, over the scrim. At 1710 × 1112: 280 from the left
and right, 56 from top and bottom (1150 × 1000). On a small screen (RP96, 1280 × 832): 96 from the sides, 32 from
top and bottom. With the AI panel open (RP08) it sits over the page only, never over the chat.

1. **Header**, padding 28 28 0 40: the report's name 22/30 600 + the Live mark (or the date tag) beside it; under
   it one line 14/20 secondary — the finding · the period ("A third of us are engineers · today"). Right: **Edit**
   (secondary 36) · ⋯ (icon button 36) · Close ×. The name is plain text — no icon, no underline.
2. **Quick-change row** (RP52–RP54), 16 under the header, only on a report that has something to change: small
   selects in the product's filter look (`CompactSelect`: 28 high, white, 1 px #DADADF, radius 8, 13/18) — "Split
   by: Department" and the date ("Today", with a calendar icon). They change the view for now; the report itself
   stays as saved.
3. **Body**, padding 40 40 0, gap 56, scrolls inside with a fade at the bottom (`ScrollFade`): the **chart at the
   full width** of the window, then the **table**.
   - A legend, when the chart needs one, stands **above** the chart on the left.
   - **The table** is an ordinary table (never turned on its side, never folded into the chart): header row 36,
     rows 44, hairlines the full width, everything left-aligned, tabular numbers. **The first (name) column gets
     the room (34 %), the number columns stand close together (148 each), the last takes what is left.** The first
     number column is a link in the accent — it opens the people behind that number.
4. **Footer**, padding 12 40 24: left, a lock 14 + "You see the people you have access to." (12/16 tertiary);
   right, the quiet link **"How it is counted"** (12/16, thin underline) — always in a window that shows a metric,
   absent on a list of people (RP55).

### The ten chart types in the window (RP32–RP41)
| Frame | Type | Chart | Table under it |
|---|---|---|---|
| RP32 | Number | the number 96/96 with "people today" and "+22 vs a year ago · +14%"; under it the line of the last 12 months with last year dashed | Compared with · People then · Change to today (A month ago, 9 Nov 2026 / Start of this year, 1 Jan 2026 / A year ago, 9 Dec 2025) |
| RP33 | Bars | every row (not folded), bar 18 high, the value a link; the total above | Department · People · Share · Vs a year ago |
| RP34 | Columns | columns 340 high | Tenure · People · Share |
| RP35 | Line | line 340 high, last year dashed; hover shows a vertical rule and the tooltip | Month · People · A year earlier · Change |
| RP36 | Several lines | lines named at their ends | Office · Now · A year ago · Change |
| RP37 | Stacked bars | rows with segments, the row total a link; legend above | Department · People · Full-time · Part-time · Contractor |
| RP38 | Two-sided bars | joined above the line, left below; legend above | Month · Joined · Left · Net |
| RP39 | Donut | ring 96 radius with the total inside; the parts beside it | Reason · People · Share |
| RP40 | Heat map | cells 40 high with the value; Less … More | Department · Average · Highest month · Lowest month |
| RP41 | Table | no chart — the table is the report | Name · Job title · Office · Start date |

### How it is counted (RP50)
Pointing at (or focusing) "How it is counted" shows a popover above it, 360 wide (radius 10, hairline, level 2,
padding 16): the measure's name 14/20 600, one sentence of what it is, a small label "How it is counted", the
formula in plain words, and the line "Counted the same way in every report." One definition per measure, the same
everywhere (REPORTS_CAPABILITIES: "Every measure has one definition"). **Not on cards** — no icon, no underlined
words there.

### The ⋯ menu (RP51, RP64)
The same menu as on the card: Pin to the top · Save a copy · Share · Download ›. Download highlighted opens the
second level on the side the arrow points (to the right): Excel · CSV · Picture — one click downloads.

### A quick change (RP52 → RP53 → RP54)
RP53: the date select open — a `ChoiceMenu` (label "Date"; Today ✓ · End of last month · End of last quarter · End
of last year · A year ago · Pick a date → the product's `DatePicker`). RP54, after "Split by: Office": the chart
and table redraw at once; the changed select turns accent (accent-subtle fill, accent text); a note row appears
under the selects — "You changed the view. The report itself stays as it was." with **Reset** (text button) and
**Save a copy** (secondary sm). The second line of the header keeps only the period until the finding is counted
again.

### The people behind a number (RP09)
A click on a number replaces the window's content in place (same window, same size): ‹ Back, the title "64 people
in Engineering", the line "Headcount by department · today", and **Open in People** (secondary) on the right;
then the people as a table — Name (avatar 24 + name) · Job title · Office · Start date — sorted A–Z by first
name. Back returns to the report. "Open in People" opens the People table with that filter (a live cell) — a
past or bucketed cell stays a fixed list here (REPORTS_BRIEF § 4).

### A "what changed" report (RP55)
"Job and team changes": a list report, no chart. Quick selects "All changes" and "Last 30 days". Columns: Name ·
What changed · Was · Now · From; newest first. No "How it is counted" (nothing is counted).

## States
| State | What the reader sees | Image |
|---|---|---|
| Loading | The window opens at once with the name and the period; chart and table as Mist skeletons after 2 s (SPEC § 12). | RP98-Loading |
| Empty — no data yet | The header stays; in the body, centred: the category's illustration (M, 120 high), "Nothing to show yet" 18/26 600, the same line as on the card, and the same one button when data can be added. | RP75-NoDataYet |
| No results | A quick change that leaves nobody: no-match-s 120, "Nobody matches this view" / "Try another split or date." + **Reset**; the changed selects stay marked. | RP100-Nobody |
| Error | In the body, centred: something-broke 120, "This report did not load" / "Nothing is lost. Try again in a moment." + **Try again**. Header and Close stay; no "How it is counted". | RP99-Error |
| No permission | Not shared with the reader → the product's "not found" page, no window. | — |
| Normal | RP07; with a menu RP51, RP64; chart types RP32–RP41. | — |
| Long content | A long name wraps to two lines in the header; a table longer than the window scrolls inside it under the fade; a bars chart with many rows scrolls with the body. | RP33-ChartBars |
| With the AI panel | RP08 — the window narrows to the page's width. | RP08-ReportPanel |
| Small screen | RP96. | RP96-Small1280 |

### The engine's states (drawn 10 Dec, approved)
Air rule for all of them: 40 between the header and the chart when nothing stands between; 32 after the quick
selects or a note line.
- **Narrowed** (RP101) — a Mist line under the header (radius 10, padding 10 14, 13/18, lock 16 grey):
  "Narrowed to the 12 people whose Salary you can see." The numbers are of those people only.
- **A field left out** (RP102) — the same line: "Salary is left out. You don’t have access to it." The report
  draws without that field.
- **Unknown before history** (RP103) — the same line with a calendar icon: "Level has no history before 1 Nov
  2026. Earlier dates show it as unknown." The field's values show as one "Unknown" row; never today's value.
- **A small group** (RP104) — anonymous answers only (inside the company other figures are not hidden): the
  figure is "—", the bar is a short dashed stub, the count of people stays. Hover on "—": "Fewer than 5 people" /
  "We hide figures for small groups so no one can be identified." (`design/screens/small-groups` G1).
- **Money in more than one currency** (RP105, RP139) — **converted, not split** (Ulia 10 Dec): one figure in the
  company's default currency; other currencies converted at today's rate. The line: "Salaries in PLN are
  converted to EUR at today’s rate." — with several other currencies: "Salaries in other currencies are
  converted to EUR at today’s rate." A quick select "In EUR" switches the currency; its list holds only the
  currencies the company pays in, the company's own first ("EUR · Euro", "PLN · Polish zloty"…). This replaces
  REPORTS_CAPABILITIES "money is never converted" — see `TASKS-reports.md` T-2.
- **A long table** (RP106) — it scrolls inside the window; a grey total row stays pinned at the bottom
  ("Total · 24 teams"), radius 12, 600 on the label and the main number.
- **Too big** (RP107) — analytics illustration 120: "This report is too big to count" / "Pick fewer people or a
  shorter period." + **Edit report**.
- **Shared with me to view** (RP108) — **Save a copy** in place of Edit; under the name a hint row with the
  sharer's avatar 20: "Shared by Anna Lee · You can view". The ⋯ menu has no Share.

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Edit | header | Opens the editor on this report (`reports-editor`). A ready report: the changes are saved as the person's copy. | no |
| ⋯ | header | Pin to the top · Save a copy · Share · Download ›. | no |
| Close / Esc / click outside | window | Back to the page. | no |
| A quick select | row 2 | Changes the view for now. | no |
| Reset | note row | Back to the saved view. | no |
| Save a copy | note row | A copy with this view, in Mine, opened in the editor to be named. | no |
| A number (link) | chart, table | The people behind it (RP09). | no |
| Back | people view | Back to the report. | no |
| Open in People | people view | The People table, filtered. | no |
| How it is counted | footer | The definition popover (hover / focus). | no |
| Download › Excel / CSV / Picture | ⋯ | Downloads at once. | no |

## Words
| Where | Text |
|---|---|
| Header | Live / Edit |
| Menu | Pin to the top / Save a copy / Share / Download / Excel / CSV / Picture |
| Quick selects | Split by / Department / Office / Today / All changes / Last 30 days |
| Date menu | Date / Today / End of last month / End of last quarter / End of last year / A year ago / Pick a date |
| Changed view | You changed the view. The report itself stays as it was. / Reset / Save a copy |
| Footer | You see the people you have access to. / How it is counted |
| Definition | the words of every measure: `reports-editor` → RP138 (one card per measure: what it is · How it is counted). Ends with "Counted the same way in every report." |
| People view | {n} people in {group} / Open in People / Name / Job title / Office / Start date |
| What changed | Job and team changes / 9 changes · last 30 days / Name / What changed / Was / Now / From |
| Number report table | Compared with / People then / Change to today / A month ago, 9 Nov 2026 / Start of this year, 1 Jan 2026 / A year ago, 9 Dec 2025 |
| Legends | a year earlier / joined / left / Less / More |
| No data | Nothing to show yet / Nobody has logged hours in this period. / Open Attendance |
| Loading, error, nobody | This report did not load / Nothing is lost. Try again in a moment. / Try again / Nobody matches this view / Try another split or date. / Reset |
| Engine lines | Narrowed to the {n} people whose {field} you can see. / {Field} is left out. You don’t have access to it. / {Field} has no history before {date}. Earlier dates show it as unknown. / Unknown |
| Small group | Fewer than 5 people / We hide figures for small groups so no one can be identified. |
| Money | In / Salaries in {CUR} are converted to {CUR} at today’s rate. / Salaries in other currencies are converted to {CUR} at today’s rate. / {CUR} · {currency name} |
| Long table | Total · {n} teams |
| Too big | This report is too big to count / Pick fewer people or a shorter period. / Edit report |
| View only | Save a copy / Shared by {name} · You can view |

Column headings of every chart type are in the table above; every string of the frames: `words.md`.

## Values
`measurements/reports-report/*.md`. Window geometry and the table's columns are stated under Layout.

## Changes to SPEC
- **ReportWindow** is larger than the dialog sizes of SPEC § 13.7 (it is a full report, not a form): 1150 × 1000
  at 1710 × 1112, margins as above.
- The definition popover and the second-level menu are new patterns (see New components).
- **Picture** as a download format — a PNG of the chart with its name and period, made in the browser (task T-3).
- Money converted at today's rate (T-2) — a change to REPORTS_CAPABILITIES, not to SPEC.

## New components
- **ReportWindow** — header, quick-change row, scrolling body, footer; the people view inside it.
- **MeasureDefinition** — the "How it is counted" link with its popover.
- **Second-level menu** — see `reports-card`.
- The ten charts in their window size — see `reports-card`.

## Decided with the owners

The package's tasks and questions are in `design/handoffs/2026-12-10-reports/` (`TASKS-reports.md`, `QUESTIONS-reports.md`, `product-wide/`). These answers win over the frames.

- **Share** and **Create link** on a ready report go through a saved copy (it has no id of its own to share).
- Money: **waiting for the owners** (T-2) — until then every amount stays in its own currency, and **Convert** is not built.

---

## Open questions
None — every state and word is on a board. Tasks: T-2 (currency conversion), T-3 (Picture) in `TASKS-reports.md`.

---

## Built
- **Where to see it:** A card's click, or `/reports/<key or id>` directly. Code: `components/modules/reports/window/`.
- **Differs from the design:** Money stays in its own currency with a currency select; no Convert (DR-16). The people behind a number open from the table, not from the chart. The "what changed" report has the period select only, not "All changes". The total row reads "Total · N groups". The Number chart compares one date, not three. The window does not narrow for the AI panel yet. Picture is drawn in the browser; Safari may refuse it (DR-15).
- **Images of the real screen:** owed after the walk (`(claude)/testing/REPORTS_AND_ORG_CHART_SMOKE_TESTS.md`).
