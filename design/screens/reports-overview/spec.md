---
status: built
screen: reports-overview
owner: Ulia (design) · drawn with Claude
updated: 2026-12-10
---

# Reports › Overview

Added 2026-12-10 — approved by Ulia. Every state has a green "Done" sticky on the board "noddo · Analytics",
page "★ New — for review", rows 1, 3, 11, 16 and 17. Frames: RP01, RP02, RP03, RP26, RP28, RP29, RP19, RP20,
RP21, RP18, RP22, RP92, RP94.

## What it is for
The first tab of Reports. A person opens it to see how the company is doing without building anything: four
numbers on top, the reports they pinned, then ready reports by category, each drawn with the company's real data.
They leave having read a number, opened a report, or gone into a category.

## Where it lives
Sidebar → Company → **Reports** (`/reports`), tab **Overview** (the default tab). Who sees it: everyone with the
Reports permission. Every report is counted with the reader's own rights (REPORTS_BRIEF "Decided"), so two people
may see different numbers on the same card. Without the permission: RP21.

## Layout (RP01; the whole page RP26)
Page margins as every sidebar page (48 left and right, title 32 from the top).

1. **Title row** — `PageTitle` "Reports" · right: **New report** (`Button glyph="add"`, primary, md 36).
2. **Tabs row**, 28 under the title — pill tabs on a segmented track (DESIGN_SYSTEM § 7): Overview · Mine {n} ·
   Shared with me {n}. Right: search field 260 × 36 "Search reports".
3. **Numbers plaque**, 20 under the tabs — **new** `ReportNumbers`: white, radius 24, the card shadow, padding
   16 16 16 24. Four numbers in a row, each: label 12/16 tertiary, the number (Inter Tight 500, 36/40, tabular),
   a caption 12/16 tertiary beside it; hairlines between. Right end: the Live dot + "Today, 9 Dec" (12/16
   tertiary) and an icon button (sliders) that opens the numbers menu (RP28). The plaque stands only on Overview,
   never on Mine or Shared with me, and never moves when tabs change.
4. **Category chips**, 20 under the plaque — `FilterChip` row, single choice, scrolls the page to that section:
   Pinned (pin icon) · People · Hiring · Leaving · Time off · Attendance · Lifecycle · Pay. The current one:
   `accent-muted` fill, `accent-text`. Never black (`product-wide/SELECTED-CHIP-NO-BLACK.md`).
5. **Sections**, 28 apart. Each: the section name 22/28 600 + one line 13/18 tertiary under it; on the right
   "All {n} reports ›" (accent link) when the category has more than four. Then a grid of report cards, two per
   row, gap 20 (`reports-card` spec — the card is **new**, `ReportCard`).
   - **Pinned** — what the person pinned (no "All" link). Hidden, with its chip, when nothing is pinned.
   - Seven categories, each with its **first four** ready reports, in the order of
     `reports-card/READY-REPORTS.md`.
6. The AI tab on the right edge and the Support button bottom right are the app shell's (not part of this screen).

**While scrolling (RP03):** the chips row and the current section's name row stay pinned under the top edge on the
page colour; cards slide under them through a 40 px fade (`ScrollFade`). Nothing moves sideways and nothing jumps.

**With the AI panel open (RP02), and on a small screen (RP94, 1280 × 832):** one and the same narrow layout
(`product-wide/AI-PANEL-PAGE-STANDARD.md`): still two cards in a row; in the plaque the caption goes **under**
its number and the "Today" label is dropped (the sliders button stays); the search field is 200; chips that do
not fit scroll sideways behind a fade, they never wrap.

**The numbers menu (RP28):** a popover under the sliders button (menu look: radius 10, hairline, level 2):
title "Numbers on top", the line "Four fit here. Untick one to add another.", then every number as a row with a
checkbox on the left; four are ticked (Headcount, Hires and leavers, Turnover, Absence rate) and two more are
offered (People away today, Average tenure). A fifth does not tick until one is unticked. The choice is the
person's own and is kept.

**Overview as your own page (RP29):** the same page for a person who pinned several reports — Pinned grows, the
categories follow. There is no Templates tab (parked on the Outdated page of the board).

## States
| State | What the reader sees | Image |
|---|---|---|
| Loading | The page frame at once (title, tabs, plaque frame, chips); cards as skeletons in the card's shape after 2 s (`Skeleton`). Cards fill in one by one — lazy, as they come into view. | RP19-Loading |
| Empty (nothing yet) | Overview is never empty: the ready reports are always there. A ready report whose data does not exist yet is the "no data" card (`reports-card`, RP74). No pinned reports → no Pinned section and no Pinned chip. | RP74 (reports-card) |
| No results | Search with nothing found: the tabs stay; under them `EmptyState` **no-results**, centred in the free area — "No reports match “{query}”" / "Try another word, or make this report yourself." + "Clear search" (secondary) and "New report" (primary, plus glyph). | RP18-SearchNothingFound |
| Error | One report failed: only its card says so — **something-broke** 100, "This report did not load" / "The other reports are fine." + "Try again" (secondary 32). The other cards and the plaque work. | RP20-CardFailed |
| No permission | The page with its title only and `EmptyState` centred: "You do not have access to Reports" / "Ask an admin for access." + "Go to Home" (secondary). No tabs, no New report. | RP21-NoAccess |
| Normal | RP01; whole page RP26. | RP01-Overview, RP26-OverviewWholePage |
| Long content | A report name takes two lines, then "…" with the light tooltip; long bar labels cut with "…"; the card never grows. | RP22-LongNames |
| With the AI panel | RP02. | RP02-OverviewPanel |
| Small screen 1280 × 832 | RP94. | RP94-Small1280 |
| After "Pin to the top" | Toast bottom left of the content: green tick, "Report pinned", action "Undo" (accent text). 5 s. | RP92-ToastPinned |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| New report | title row | Opens the New report start (`reports-editor`, RP23). | no |
| Tab | tabs row | Mine / Shared with me (`reports-mine-shared`). | no |
| Search | tabs row | Filters every report the person can see by name, across tabs; results replace the sections. | no |
| A number in the plaque | plaque | Opens that number's report window (`reports-report`). | no |
| Sliders button | plaque | Opens the numbers menu (RP28). | no |
| A category chip | chips | Scrolls to the section; the chip becomes current as the section passes the top. | no |
| All {n} reports | section row | Opens the category page (`reports-category`). | no |
| A card | section | Opens the report window over the page (`reports-report`). Close returns to the same scroll place. | no |
| ⋯ on a card | card | The card menu (`reports-card`, RP06). | no |
| Undo in the toast | toast | Unpins. | no |

## Words
| Where | Text |
|---|---|
| Title, button | Reports / New report |
| Tabs | Overview / Mine / Shared with me |
| Search | Search reports |
| Plaque labels | Headcount / Hires / leavers · Q4 / Turnover · 12 months / Absence rate · 30 days |
| Plaque captions | +22 vs a year ago / 5 left voluntarily / −1.2 pt / +0.3 pt |
| Plaque date | Today, 9 Dec |
| Numbers menu | Numbers on top / Four fit here. Untick one to add another. / Headcount / Hires and leavers / Turnover / Absence rate / People away today / Average tenure |
| Chips, section names | Pinned / People / Hiring / Leaving / Time off / Attendance / Lifecycle / Pay |
| Section lines | The reports you keep on top. Pin any report from its menu. / Who works here today, and how the company is built. / Who joins, and whether they stay. / Who leaves, how many and why. / How much people are away, and how much leave is piling up. / Hours worked and what they cost. / Onboarding and offboarding: how they run for people who join and leave. / What the company pays, and how pay changes. Each currency on its own. |
| Section link | All {n} reports |
| Card failed | This report did not load / The other reports are fine. / Try again |
| No access | You do not have access to Reports / Ask an admin for access. / Go to Home |
| Search, nothing | No reports match “{query}” / Try another word, or make this report yourself. / Clear search / New report |
| Toast | Report pinned / Undo |

Every other string on the frames (report names, findings, sample people and numbers) is in `words.md`; the
report names and their order are in `../reports-card/READY-REPORTS.md`.

## Values
Exact position, size, font and colour (with its token) of every element: `measurements/reports-overview/*.md`.
Not obvious from the components: cards two per row at every width this page has (never three, never one);
card height 348; section gap 28; plaque → chips 20; chips → first section 28.

## Changes to SPEC
- **Chart colours** (SPEC § 15): the set chosen by Ulia on 9 Dec — `product-wide/CHART-COLOURS-PRODUCT-WIDE.md`
  (accent for the leader, grey for the rest; the series colours; the five-step sequence for heat maps).
- **Selected chip** is never black: `product-wide/SELECTED-CHIP-NO-BLACK.md`.

## New components
- **ReportNumbers** — the plaque: four numbers, the Live date, the menu button; a narrow form with captions under
  the numbers. Used only here.
- **ReportCard** — see `reports-card`.

## Decided with the owners

The package's tasks and questions are in `design/handoffs/2026-12-10-reports/` (`TASKS-reports.md`, `QUESTIONS-reports.md`, `product-wide/`). These answers win over the frames.

- **Pinned** ready reports are kept by their hidden id. A ready report the engine cannot count yet is not listed until it can.
- Q-R2: the four numbers are counted once per reader per day.

---

## Open questions
- Q-R2 (whether the six plaque numbers are cheap enough to count on every opening) — technical, does not block
  the layout. The one-line finding: three rules, `QUESTIONS-reports.md` → Decided.

---

## Built
- **Where to see it:** `/reports`. Code: `components/modules/reports/page/ReportsOverview.tsx`, `ReportNumbers.tsx`.
- **Differs from the design:** The plaque's numbers come from the server, counted once a day; every caption is the change since the same date a year ago ("+22 vs a year ago", "−1.2 pt vs a year ago", hires and leavers as "+3 / −2 vs a year ago" rather than "5 left voluntarily"), and a number with no year-ago value has none. A number opens its ready report in the window; one with none to open is plain text. Pins and the chosen four are kept on the server. Section names do not stay sticky; the chips do. The search field reads "Search in Reports". The Pinned row's skeleton cards show at once while pins are read; a saved card's title appears as soon as it is read. A reader who may not make reports gets "Try another word." and Clear search alone when nothing matches.
- **Images of the real screen:** `built/live-1710.png` — Overview with its numbers and the People category, on the demo company; `built/RP19-Loading-1710.png` (the Pinned row loading on a slowed network) and `built/RP18-NoResults-1710.png` (nothing found), overlaid on their frames by the assistant.
