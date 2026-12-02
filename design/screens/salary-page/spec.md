---
status: built
screen: salary-page
owner: Ulia (design) · drawn with Claude
updated: 2026-12-01
---

# Sidebar › Salary page

Added 2026-12-01 — approved by Ulia. Every state has a green "Done" sticky on the board "noddo · Profile", pages "Salary page · for review" (SL01–SL22, SL18b — numbered in viewing order) and "Pay periods · for review" (PP12–PP15).

## What it is for
The admin (or whoever pays people) sees everyone’s pay at once: what each person gets for this pay period and how it adds up from attendance, and everyone’s current salary — to check before paying and to export for the accountant.

## Where it lives
Sidebar → Company → **Salary**, right after Attendance (`/salary`). Its own permission (the same salary permission as the profile tab; admin and superadmin by default). Without it the item is not in the sidebar; a direct link shows “Not available to you” (SL14).

## Layout — `images/SL02-Shown.png`
Page margin **48** left and right (product-wide rule, `../../PAGE-MARGINS-PRODUCT-WIDE.md`); title 32 from the top.
1. **Header**: “Salary” (page title 32/40) · right: Hide amounts / Show amounts pill · Export (secondary).
2. **Tabs** (pill tabs as Organization): Pay period · Salaries.
3. **Toolbar**: Search · Filter (shared FilterPopover) · right: Group button (Group by: None · Currency · Department · Team · Office — as Calendar / People; once picked, the Group pill with ×) · pay period ‹ 1–30 Nov › (Pay period tab) / Month · Year switch (Salaries tab).
4. **Currency pills** (People views style): All 17 · EUR 12 · USD 3 · MDL 2 — every pill shows the number of people; the picked one in the accent.
5. **Table** = the Organization › People table (H05): column titles 40 (no vertical line in the titles), rows 48, lines inset 48, a vertical line after Person in the rows, hover pill. **Not grouped by default**; people A–Z by first name, each in their own currency. Group bands exactly as People / Calendar (label + count, no sums).
   - Pay period columns: **Person 320 · To be paid (first, 600) · Salary (secondary) · Taken off (red, status-declined-text) · Added (green, status-approved-text)** · ⌄ (only on the hovered row) — number columns 190, right-aligned.
   - The name opens the profile; ⌄ opens the row in place (SL03).
   - Salaries columns: Person · Salary (600) · Last raise (green badge “+10.5%”) · Since · Next change (“€4,500 on 1 Apr 2027” or —); the whole row opens the person’s Salary tab.
6. **Row open** (SL03–SL05): a compact block (600 wide) under the name, three columns what · details · amount (Salary November · Unpaid leave 13–14 Nov · 2 days × €200 · Overtime 3:15 h × €25 · Bonus · Allowance), To be paid 600 under a line, then Open salary › · Open attendance ›. Hourly: Hours + Rate. No attendance: only the salary line. One line of links under the block: Open salary · Open attendance on the left and **All pay periods ›** on the same line, its right edge under the To be paid amount (PP12) → the Pay periods window with the person’s name in the title (PP13).
7. **Total**, pinned at the bottom, grey (surface-subtle, radius 12): one line per currency (“Total EUR 12 people”), one line when one currency is picked. Only To be paid is 600; the rest regular and coloured as the rows. Salaries: “Total EUR” = a month or a year by the switch (hourly people not in it).

**Many currencies** (PP14, PP15): the pills show All, the three currencies with the most people and “27 more ⌄” (a menu with the rest, searchable); the pinned total shows the three biggest currencies and “Show all 30 currencies ›” (aligned with the word Total) → a centred window **Totals by currency**: “To be paid for 1–30 Nov · 30 currencies · most people first”, search, Currency · People · To be paid, scrolls with the fade; a currency opens the page filtered to it.

**Both tabs open with amounts hidden** (“€ ••••”, raise % “+••%”); Show amounts shows them — the same switch as the profile tab.

## States
| State | What the reader sees | Image |
|---|---|---|
| 01 | Pay period, as it opens: amounts hidden (€ ••••), All, not grouped (people A–Z, each in their own currency); pills say how many people; To be paid first; grey total pinned at the bottom, one line per currency; Show amounts | `images/SL01-Opens.png` |
| 02 | Amounts shown; hover on Anna: the row lights up, ⌄ appears at the end of the row; the name opens the profile | `images/SL02-Shown.png` |
| 03 | EUR picked; Kate’s row open: what · details · amount, To be paid bold, Open salary / Open attendance; one total line | `images/SL03-RowOpen.png` |
| 04 | Hourly person open (Sofia): hours logged × the rate | `images/SL04-HourlyOpen.png` |
| 05 | Person who doesn’t log hours (Karen): only the salary line | `images/SL05-NoAttendanceOpen.png` |
| 06 | Grouped by currency (picked in Group): each currency its own group; EUR folded; the total at the bottom still shows every currency | `images/SL06-Folded.png` |
| 07 | Group opened (nothing grouped yet): Group by — None (ticked) · Currency · Department · Team · Office; 4 px under the button | `images/SL07-GroupMenu.png` |
| 08 | Grouped by team: currencies mix inside a team, each person in their own; the total stays one line per currency | `images/SL08-ByTeam.png` |
| 09 | Search found nobody: “Nothing called “Zoe””, “Try a different word.”; the × in the field clears it | `images/SL09-NoResults.png` |
| 10 | A filter left nobody: “No people match”, “Try fewer filters.”, Clear all | `images/SL10-NoMatch.png` |
| 11 | Loading: skeleton rows under the real column titles, skeleton pills and total | `images/SL11-Loading.png` |
| 12 | Nobody has a salary yet: “No salaries yet”, “Add a salary on a person’s profile, and it shows up here.”, Open People | `images/SL12-Empty.png` |
| 13 | Could not load: “We couldn’t load salaries”, “Nothing is lost. Try again in a moment.”, Try again | `images/SL13-Error.png` |
| 14 | No access (opened by a link): “Not available to you”, “Ask an admin of your company for access.” Salary is not in the sidebar without the permission | `images/SL14-NoAccess.png` |
| 15 | A long name: cut with … at the column edge, whole in the light tooltip on hover; the row keeps its height | `images/SL15-LongName.png` |
| 16 | MacBook Air 13 (1440 × 932), as it opens: margin 48, the same columns, fewer rows, the total pinned | `images/SL16-Air13.png` |
| 17 | Salaries, as it opens: amounts and raise % hidden; dates stay; not grouped; Month · Year switch, Month picked; total per currency (hourly people not in it) | `images/SL17-SalariesOpens.png` |
| 18 | Salaries shown, Month; hover on Kate: the whole row opens her Salary tab. The total line says “Total EUR” — the Month / Year switch already says which | `images/SL18-SalariesShown.png` |
| 18b | Year picked: every salary and the next change a year (monthly × 12); hourly people stay “€30 an hour” and out of the total | `images/SL18b-SalariesYear.png` |
| 19 | Salaries, EUR picked: one group, one total line | `images/SL19-SalariesEur.png` |
| 20 | Salaries loading: skeleton rows under the real column titles | `images/SL20-SalariesLoading.png` |
| 21 | Salaries, search found nobody (empty, error and no access look the same as 12, 13, 14 on both tabs) | `images/SL21-SalariesNoResults.png` |
| 22 | Salaries, long name: cut with …, whole in the tooltip | `images/SL22-SalariesLongName.png` |
| PP12 | Row open with All pay periods › | `images/PP12-PageRowOpen.png` |
| PP13 | The Pay periods window over the page | `images/PP13-PageWindow.png` |
| PP14 | 30 currencies: pills and total | `images/PP14-ManyCurrencies.png` |
| PP15 | Totals by currency window | `images/PP15-AllCurrencies.png` |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Hide / Show amounts | header | amounts and % to dots and back (shared with the profile tab) | no |
| Export | header | a file of the current view (tab, period, currency, search, filter) | no |
| Pay period ‹ › | toolbar | previous / next pay period (pay cycles are not always months) | — |
| Currency pill | under the toolbar | shows only that currency; the total becomes one line | — |
| Group | toolbar | menu; picked → pill with ×; groups fold with their chevron | — |
| Open a row | ⌄ on hover | the breakdown in place; ⌄ again closes | — |
| Open salary / Open attendance | row open | the person’s profile tab | — |
| Month · Year | Salaries toolbar | every salary, next change and total ×12 | — |

## Words
Every string: `words.md`. Product strings: Salary · Hide amounts · Show amounts · Export · Pay period · Salaries · Search · Filter · Group · Group by · None · Currency · Department · Team · Office · All · Person · To be paid · Salary · Taken off · Added · {n} people / 1 person · Total {CUR} · November · Unpaid leave · Overtime · Bonus · Allowance · Hours · Rate · logged · an hour · Open salary · Open attendance · Month · Year · Last raise · Since · Next change · {amount} on {date} · New · {amount} an hour · No salaries yet · Add a salary on a person’s profile, and it shows up here. · Open People · Nothing called “{query}” · Try a different word. · No people match · Try fewer filters. · Clear all · We couldn’t load salaries · Nothing is lost. Try again in a moment. · Try again · Not available to you · Ask an admin of your company for access. · All pay periods · {n} more · Show all {n} currencies · Totals by currency · To be paid for {period} · {n} currencies · most people first · Search currencies · Currency · People

## Values
`measurements/salary-page/*.md` and `components/` (page-toolbar, currency-pills, table-titles, row-hover, total-pinned, row-open, group-band, group-menu, empty-state, month-year, raise-badge). The board CSS is the Organization › People board’s (`export/assets/docs.css`, `cal.css`). Type SPEC § 5, colour § 4 (status-declined-text / status-approved-text for − / +), radii § 8, icons § 9, illustrations § 10 (payroll, no-results, something-broke, policies), empty states § 12 — centred in the free area under the column titles.

## Changes to SPEC
1. **Page margin 48** (SPEC § 6 says 32; 32 under 1280) — product-wide, see `PAGE-MARGINS-PRODUCT-WIDE.md`.
2. Page title 32/40 (from the Tasks round).
3. Column titles row: no vertical line after Person (rows only).

## New components
- **CurrencyPills** — the People views pills used as a currency switch (counts only).
- **RowBreakdown** (row open) — what · details · amount block.
- **PinnedTotal** — the grey per-currency total at the bottom of a money table.

## Open questions
- Which pay period opens by default — **built as: the last finished pay period** (now 1–30 Nov), unless Ulia says otherwise.
- The picked Group pill (round) vs the Group button (rounded rectangle) — kept as Calendar / People for now; a product-wide decision later.
- Overtime pay setting (Settings › Attendance) — not drawn yet; overtime at the hourly rate until then.

## Built
- **Where to see it:** the sidebar's Salary (`/salary`), after Attendance. Built 2026-12-01. Walked 2026-12-02 at 1710 × 1112 and 1440 × 932, measured against `measurements/`. Code: `components/modules/salary/page/` (`SalaryPageContainer`,
  `SalaryTable`, `TotalsByCurrencyDialog`, `salaryGrouping`).
- **Shared components a designer should know:**
  - `components/ui/Grouping/`: the Group button, menu, pill and band label of People and the calendar, unchanged.
  - The table shares the People table's grid styles (column titles 40 with no vertical line, rows 48, lines inset 48,
    the hover plate, the line after Person in the rows only, the bottom fade). It is a component of its own, because
    the page selects nothing and its cells are money.
  - `components/modules/salary/`: `CurrencyPills` (the views row's pills as a currency switch), `RowBreakdown`,
    `PinnedTotal`, `hideAmounts/HideAmounts` (the switch shared with the profile tab and its windows).
  - `components/audience/FilterPopover` and the shared `SearchBox`.
- **Differs from the design:**
  - **Who sees it:** anybody whose salary right reaches beyond themselves. The rows are the people that right reaches (a
    payroll role scoped to one legal entity sees its people). Without such a right the item is not in the sidebar, and
    a link shows SL14.
  - **It opens on the last finished pay period** (the open question's default). That period stays live for five days
    after it ends; then it is closed and stored.
  - **Group** offers only what the reader may see (no Department / Team / Office for a reader who may not see that
    column).
  - **Totals by currency** and the pills count every row of the reader's scope: the page has no paging.
  - **Export** downloads an `.xlsx` of exactly the current view (tab, period, currency, search, filters; Month or Year on
    Salaries), with no dialog. Pay period comes as two sheets, Summary and Lines.
  - **The group pill vs the group button** is kept as on People and the calendar (the open question).
- **Images of the real screen:** `built/` — SL01 at both sizes, SL03 a row open, SL08 by team, SL18 Salaries
  (2026-12-02, demo data).
- **Fixed by the walk:** the search field is 36 high, as People's; the table starts 16 under the pills; the titles
  row is 40 (the People fix).
