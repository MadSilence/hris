---
status: built
screen: home-widget-report
owner: Ulia (design) · drawn with Claude
updated: 2026-12-10
---

# Home widget "Report" — the eleventh widget

Added 2026-12-10 — approved by Ulia. Board "noddo · Analytics", rows 14, 15 and 16. Frames: RP76 (sizes and
states), RP77 (the menu item), RP85, RP86, RP87 (choosing the size), RP93 (the toast), RP84 (opened from Home),
RP88, RP89 (in Edit home). It follows `design/screens/home-widgets` (the widget system, LW00) and
`design/screens/home-edit`.

## What it is for
Any report, put on Home. A person keeps the numbers they watch next to their day: headcount, who is leaving,
hours. One widget is one report; several report widgets can stand on Home.

## Where it lives
Home's grid, added in one of two ways: **Add to Home** in a report's ⋯ menu, or the **Report** row in Edit home →
Widgets. Who sees it: the person who added it — Home is personal. The widget shows what that person may see, as
the report itself, and is counted again each time Home opens. Any report the person can see can be added: a ready
one, their own, one shared with them.

## Layout (RP76)
The widget system as it is: Small 254 × 160, Medium 254 × 344, Large 532 × 344; `WidgetCard` (white, radius 28,
the widget shadow, padding 24, Small 20).

**Small** — first line: the report's name 13/18 500 (one line, "…") and the period 12/18 tertiary on the right;
then one thing, at the bottom of the card. **Medium** — the name as the widget title (Inter Tight 20/26 500, two
lines at most, then "…", the whole name on hover), the period line 12/16 tertiary, then the chart. **Large** —
the report card of the Reports page in the widget's frame: title + the link "Reports" on the right, the finding ·
period line, the chart 210 high.

| Chart type | Small | Medium | Large |
|---|---|---|---|
| 1 Number | the number 44 + its word; "+22 vs a year ago" | the number 52, the caption, the line of the last 12 months | as the card |
| 2 Bars | the top three as rows — a 3 × 14 mark (accent for the first), name, value — no bars; "+{n} more" | the top five: name and value, an 8 px bar under; "+{n} more" | as the card |
| 3 Columns | up to six mini columns with their numbers and labels; "+{n} more" | up to twelve; with more than six only the highest is numbered | as the card |
| 4 Line | the latest value 44 with "+14% in a year", a small line beside it | the value 52 ("people now"), the caption, the line with last year dashed | as the card |
| 5 Several lines | **no Small** | the lines (104 high), then their names with today's value | as the card |
| 6 Stacked bars | **no Small** | the top four rows with segments, the legend under | as the card |
| 7 Two-sided bars | the two totals side by side ("47 joined", "14 left") | the totals, then the months | as the card |
| 8 Donut | the ring 72 with the total inside, the parts with their share | the ring 132, the parts under it | as the card |
| 9 Heat map | **no Small** | **no Medium** | its only size |
| 10 Table (people) | how many ("6 people") and three faces | the first four rows (avatar, name, a second line), "+{n} more" | as the card |

"+{n} more" (12/16 tertiary, the last line) says the report has more rows than fit; a click opens them all. A
table of numbers (not people) has no Small. A donut never needs "more": four or more parts are Bars.
**The size choice offers only the sizes the chart has** — nothing is shown disabled.

### Adding from a report (RP77 → RP85–RP87 → RP93)
The ⋯ menu of a report (card or window) gets **Add to Home** (home icon), second, after Pin to the top. On a
report that is already on Home it reads **Remove from Home**.

**The size window (RP85):** small, centred (1240 wide for three sizes; radius 24): title "Add to Home", the line
"{report name} · pick a size"; on a Surface-subtle field **every size this report has, side by side, drawn as it
will look** with its name under it (Small · Medium · Large). One is picked: a 2 px accent ring around the widget
(radius 36, 6 px off) and a tick before its name in accent text. Medium is picked first (or the smallest size the
chart has). A click on another moves the ring (RP86). Footer: "You can move it or change its size on Home later."
(12/16 tertiary) · **Cancel** (secondary) · **Add to Home** (primary, plus glyph). A report with two sizes shows
two (RP87); with one size the window still opens and shows that one.

**After adding (RP93):** the window closes; toast "Added to Home" with the action "Open Home". The widget lands at
the first free place that fits, as "+" in Edit home does.

### Opening from Home (RP84)
A click anywhere on a report widget — any size — opens the report in its usual window (`reports-report`) **over
Home**. Only then the window carries, above the name, a quiet link **"Reports › {Category}"** (13/18 500, accent
text, a 14 chevron between) that leads to the report's category page in Reports; for the person's own report
"Reports › Mine", for a shared one "Reports › Shared with me". "Reports" in a Large widget's title row opens the
Reports page.

### In Edit home (RP88, RP89)
The Widgets panel gets a row **Report** (in "For me"; the counts become All 11 · For me 7): the preview is the
picked report drawn in the picked size; name "Report", description "Any report from Reports, on your home"; **a
field to choose the report** (28 high, the field is its own search — "Search reports" — with the reports grouped
as in Reports: Pinned · Mine · the categories; the picked one in accent with a tick); the size switch with only
the sizes that chart has; "+" on the right (or drag the preview). The row never turns into "On your home" — the
person can add another report.

## States (RP76, drawn in Medium; the same for every size)
| State | What the reader sees | Image |
|---|---|---|
| Loading | A skeleton in the widget's shape after 2 s. | RP76 "Loading, after 2 s" |
| Empty — no data yet | The title stays; centred: the S illustration (96), "Nothing to show yet" 15/22 600, one line ("Nobody is in this report yet."). | RP76 "No data yet" |
| No results | Not a state of a widget. In Edit home's report field: the picker's own "nothing found" line. | — |
| Error | **something-broke**, "Couldn’t load the report" / "Check your connection." + Try again (secondary 32). Only this card fails. | RP76 "Error" |
| No permission / the report is gone | "Report not available" / "It was deleted or is no longer shared with you." + **Remove widget**. | RP76 "The report is gone" |
| Normal | RP76, every type. | — |
| Long content | The Medium title: two lines, then "…"; Small: one line "…". | RP76 (Stacked bars, Table) |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Add to Home | a report's ⋯ | Opens the size window. | no |
| Click a size | size window | Picks it. | no |
| Add to Home (button) | size window | Adds the widget; toast. | no |
| Open Home | toast | Goes to Home. | no |
| Remove from Home | a report's ⋯ | Removes the widget; toast "Removed from Home" + Undo. | no |
| Click the widget | Home | The report window over Home. | no |
| Reports › {Category} | that window | The category page. | no |
| Try again / Remove widget | widget states | Loads again / removes the widget. | no |
| Report row: field, size, + | Edit home | Choose, size, add — saved with Edit home's Save. | no |

## Words
| Where | Text |
|---|---|
| Menu | Add to Home / Remove from Home |
| Size window | Add to Home / {report name} · pick a size / Small / Medium / Large / You can move it or change its size on Home later. / Cancel / Add to Home |
| Toasts | Added to Home / Open Home / Removed from Home / Undo |
| Widget | Reports / +{n} more / joined / left / people now / +14% in a year / +22 vs a year ago |
| States | Nothing to show yet / Nobody is in this report yet. / Couldn’t load the report / Check your connection. / Try again / Report not available / It was deleted or is no longer shared with you. / Remove widget |
| Report window from Home | Reports / {Category} / Mine / Shared with me |
| Edit home | Report / Any report from Reports, on your home / Search reports |

"Removed from Home" + Undo — RP115 (approved).

## Values
`measurements/home-widget-report/*.md` — RP76 has every widget measured.

## Changes to SPEC
None: the widget follows `home-widgets` LW00. The size window is a dialog wider than the simple window because
it shows the widgets at their real size.

## New components
- **ReportWidget** — a `WidgetCard` with the per-chart Small / Medium bodies above; Large reuses the card's chart.
- **AddToHomeDialog** — the size window. Could later serve any "add this to Home" from inside a feature.
- **Report row** in the widget catalogue — a `WidgetCatalogRow` with a report field.

## Decided with the owners

The package's tasks and questions are in `design/handoffs/2026-12-10-reports/` (`TASKS-reports.md`, `QUESTIONS-reports.md`, `product-wide/`). These answers win over the frames.

- The widget keeps the report's id; a ready report keeps its hidden id. Q-R11: the widget id is `report-<id>`, several may stand on Home, each run with the reader's own rights.
- The Widgets panel's picked chip is accent-muted, never Ink (RP88, RP89 show the old Ink).

---

## Open questions
Q-R11 (a widget type that carries a report id; sizes by chart type) — `QUESTIONS-reports.md`.

---

## Built
- **Where to see it:** Home, after Add to Home from a report's menu, or Edit home › Report. Code: `components/modules/home/widgets/report/`.
- **Differs from the design:** A click opens the report at its own address, over the Reports page. Several report widgets may stand together. The deleted-report state is built from the widget's empty state (DR-6). The Widgets panel's picked chip is accent-muted, not Ink.
- **Images of the real screen:** owed after the walk (`(claude)/testing/REPORTS_AND_ORG_CHART_SMOKE_TESTS.md`).
