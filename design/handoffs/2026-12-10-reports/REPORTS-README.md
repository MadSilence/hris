# 1 · Reports

Sidebar → Company → Reports. The engine is built (`design/briefs/REPORTS_BRIEF.md`,
`REPORTS_CAPABILITIES.md`); these are its screens.

| Screen folder | What it is | Status | Frames |
|---|---|---|---|
| `reports-overview` | The first tab: four numbers, Pinned, seven categories with their first four reports | **ready** | RP01–03, RP26, RP28, RP29, RP18–22, RP92, RP94 |
| `reports-category` | "All {n} reports" — one category on a page (seven pages) | **ready** | RP04, RP05, RP27, RP78–83, RP95 |
| `reports-card` | The report card, the ten chart types, the colours, the card's menu, "no data yet", the list of ready reports | **ready** | RP43, RP31, RP48, RP06, RP74, RP56 |
| `reports-report` | A report opened in its window: ten chart types, the menu and Download, "How it is counted", quick changes, the people behind a number, the "what changed" report | **ready** | RP07–09, RP50–55, RP64, RP32–41, RP75, RP96, RP98–108, RP139 |
| `reports-share` | The product's one Share window, with the public link | **ready** | RP10, RP11, RP44–46, RP109–111, the public page RP132–135 |
| `reports-mine-shared` | The tabs Mine and Shared with me, with their empty states | **ready** | RP12–17, RP112–114 |
| `reports-editor` | New report (the start) and the editor: Settings, noddo AI, the date picker, leaving | **ready** | RP23–25, RP42, RP47, RP62, RP65, RP68–73, RP90, RP91, RP97, RP116–131, RP136–138 |
| `page-404-check` | The 404 page — not new; check the build against it | **ready** | RP140 |
| `home-widget-report` | The eleventh Home widget: any report on Home, adding it, opening it, Edit home | **ready** | RP76, RP77, RP84–89, RP93, RP115 |

The frame numbers are the board's (RP26 = frame 26). `SCREENS.md` lists them all.

## Build order we suggest
1. The **ReportCard** with the ten chart types and the colour set (`reports-card`) — everything else is made of it.
2. **Overview** and the **category pages** with all 51 ready reports (`READY-REPORTS.md`). Ten of them need
   data the product does not hold yet — `TASKS-reports.md`, T-1: the task is to add that data.
3. The **report window** (`reports-report`) with its menu, "How it is counted" and the people behind a number.
4. **Mine / Shared with me** and **Share**.
5. The **editor**.
6. The **Home widget**.

## New components (each is in its screen's spec → New components, and cropped in `components/`)
ReportCard · ReportNumbers · the ten charts (card / window / widget sizes) · ChartTooltip · ReportWindow ·
MeasureDefinition · a second-level menu · ReportEditor · ReportSentence · ChartPicker · ReportWidget ·
AddToHomeDialog · the Report row of the widget catalogue. Reused as built: PageTitle, pill tabs, FilterChip,
BackLink, ScrollFade, EmptyState / ErrorState, Skeleton, CompactSelect, ChoiceMenu, AudienceBuilder, DatePicker /
DateRangePicker, SegmentedControl, CanvasToolBlock, AiField, WidgetCard, WidgetCatalogRow, the toast, the Share
window (if built for views).

## Changes to SPEC, all in one place
- § 15 — the chart colour set B and the ten chart types (`product-wide/CHART-COLOURS-PRODUCT-WIDE.md`).
- § 13.7 — the report window and the editor window are larger than the dialog sizes; the Add to Home window shows
  widgets at their real size.
- § 10 — a report card keeps the small illustration size like a Home widget; `analytics.svg` needs rounded corners.
- A second-level menu; the "How it is counted" popover; the chart picker; the tool block inside a dialog.
- Category chips are never black (`product-wide/SELECTED-CHIP-NO-BLACK.md`).
- No thumbs under an AI answer (`product-wide/AI-ANSWER-NO-THUMBS.md`).
- One Share window for the product (`product-wide/SHARE-WINDOW-PRODUCT-WIDE.md`).
- Every public link page looks like the documents signing guest pages (company bar, "Made with" + noddo wordmark).
- REPORTS_CAPABILITIES "money is never converted" is replaced: converted at today's rate (T-2).

## How the frames were made
Drawn on the board "noddo · Analytics", page "★ New — for review" (25 titled rows; every frame here has a green
"Done" sticky). Checked before packing: every export opened and rendered at its frame size; every frame measured;
no frame shows a category or a report that was dropped.
