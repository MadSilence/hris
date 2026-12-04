---
status: built
screen: pay-periods
owner: Ulia (design) · drawn with Claude
updated: 2026-12-01
---

# Pay periods (a person's pay history)

Added 2026-12-01 — approved by Ulia. Every state has a green "Done" sticky on the board "noddo · Profile", page "Pay periods · for review" (PP01–PP15; PP12–PP15 are on the Salary page and are exported under `../salary-page/`).

## What it is for
What a person was actually paid in each past pay period — salary, what was taken off, what was added, the total — and how it added up. For the admin looking at someone, and for the person themselves.

## Where it lives
- Profile › Salary: **All pay periods** — a small quiet button (ghost, accent text, Calendar03 icon; as “Assign policy” under Time off balances) right under the Current pay period card (PP01). On the person’s own profile it sits under the Salary history card (PP10).
- Sidebar › Salary page: a row open → **All pay periods ›** (PP12) → the same window with “{Full name} · Pay periods” as the title (PP13).
- The same salary permission as the tab; the person always sees their own.

## Layout — `images/PP02-Window.png`
A centred window 780 wide (as All changes; no side panels). Header: title 22/30 · Hide amounts / Show amounts (the shared switch) · ×. Year pills (2026 · 2025 · 2024 — only years with pay periods), no subtitle. Table: **Pay period · To be paid (600) · Salary (secondary) · Taken off (red) · Added (green)** · ⌄ (only on the hovered row); newest first; scrolls inside with the fade. **Total {year}** pinned at the bottom, grey (as the page total), To be paid 600.
- A row open (PP03): the breakdown as on the Salary page — what · details · amount, To be paid, Open attendance.
- Currency changed in the year (PP05): each pay period in the currency it was paid in; a quiet line “Paid in EUR until 30 Sep” where it changed; the total one line per currency (“Total 2026 · MDL”, “Total 2026 · EUR”) — never converted.
- Paid by the hour (PP06): Salary shows “160:00 h × €30”, in a wider column (190) so it never runs into To be paid.

## States
| State | What the reader sees | Image |
|---|---|---|
| 01 | Salary tab: “All pay periods” — a small quiet button under the Current pay period card (as “Assign policy” under Time off balances) | `images/PP01-Tab.png` |
| 02 | Pay periods window: year pills, one row per pay period newest first — Pay period · To be paid · Salary · Taken off · Added; ⌄ only on the hovered row (Oct); Total 2026 pinned; Hide amounts in the header | `images/PP02-Window.png` |
| 03 | A pay period open: what · details · amount, To be paid, Open attendance | `images/PP03-RowOpen.png` |
| 04 | Opened while amounts are hidden: every amount as dots; Show amounts in the window shows them (on the tab too) | `images/PP04-Hidden.png` |
| 05 | The currency changed in the year (EUR → MDL from 1 Oct): each pay period in the currency it was paid in; a quiet line where it changed; Total 2026 one line per currency (never converted); the subtitle says both | `images/PP05-CurrencyChanged.png` |
| 06 | Paid by the hour (Sofia): Salary shows hours × rate for each period, in a wider column so it never runs into To be paid; To be paid follows the hours | `images/PP06-Hourly.png` |
| 07 | Joined this month — nothing paid yet: payroll illustration, “No pay periods yet”, “Kate’s first pay period ends on 31 Dec.”; no year pills, no total | `images/PP07-Empty.png` |
| 08 | Loading: skeleton rows under the real column titles | `images/PP08-Loading.png` |
| 09 | Could not load: something-broke, “We couldn’t load the pay periods”, “Nothing is lost. Try again in a moment.”, Try again | `images/PP09-Error.png` |
| 10 | Kate on her own profile: “All pay periods” under the Salary history card — she sees what she was paid each period | `images/PP10-Own.png` |
| 11 | Her own Pay periods: the same window and rows; Open attendance goes to her own Attendance | `images/PP11-OwnWindow.png` |
| 12 | Salary page, a row open: one line of links — Open salary · Open attendance on the left, “All pay periods ›” on the same line, right under the To be paid amount | `../salary-page/images/PP12-PageRowOpen.png` |
| 13 | …it opens the same Pay periods window over the page, with the person’s name in the title | `../salary-page/images/PP13-PageWindow.png` |
| 14 | A company paying in 30 currencies: pills — All, the three with the most people, “27 more ⌄” (a menu with the rest, searchable); the total shows the three biggest currencies, then “Show all 30 currencies ›” | `../salary-page/images/PP14-ManyCurrencies.png` |
| 15 | “Show all 30 currencies” → a centred window: every currency with its people and To be paid, most people first; search on top; scrolls with the fade; a currency opens the page filtered to it | `../salary-page/images/PP15-AllCurrencies.png` |

Required: loading PP08 · empty PP07 · error PP09 · no permission = no Salary tab / no button (as the tab) · normal PP02 · long content PP05, PP06, PP14 · no results — n/a.

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| All pay periods | tab, own profile, Salary page row | opens the window | — |
| Year pill | window | that year’s pay periods and total | — |
| ⌄ on a row | window | the breakdown in place | — |
| Open attendance | breakdown | the person’s Attendance tab at that period | — |
| Hide / Show amounts | window header | the shared switch | no |

## Words
Every string: `words.md`. New: All pay periods · Pay periods · {Full name} · Pay periods · Pay period · Total {year} · Total {year} · {CUR} · Paid in {CUR} until {date} · {h:mm} h × {rate} · No pay periods yet · {First name}’s first pay period ends on {date}. · We couldn’t load the pay periods · Nothing is lost. Try again in a moment. · Try again. Rename: **“Pay over time” → “Salary history”** everywhere.

## Values
`measurements/pay-periods/*.md`, `components/pay-periods-*`, `pay-period-row-open`, `currency-changed-line`, `page-row-links`, `totals-by-currency`. Window and table values as All changes (SPEC § 13) and the Salary page table.

## Changes to SPEC
None beyond the Salary tab and page.

## New components
- **PayPeriodsWindow** — reused from the tab, the own profile and the Salary page.

## Open questions
None.

## Built
- **Where to see it:** a profile → Salary → *All pay periods*, the own profile, and a row open on the Salary page.
  Built 2026-12-01. Walked 2026-12-02 at 1710 × 1112 and 1440 × 932, measured against `measurements/`. Code:
  `components/modules/salary/payPeriods/PayPeriodsDialog.tsx`, one component for all three places.
- **Shared components a designer should know:** `RowBreakdown` (the row open, the same as on the Salary page),
  `PinnedTotal`, `YearPills`, `SalaryDialogHeader` with the shared Hide amounts switch.
- **Differs from the design:**
  - **The window** is the product's simple frame at 780 (as All changes), not the measured radius 20 / padding 24.
  - **The current pay period is not in the list**, which shows stored (closed) periods only. A period is stored five
    days after it ends; until then it is the tab's Current pay period, so a person who joined this month sees PP07.
  - **A correction** (time or leave changed after a period was stored) is never written into that period. It becomes a
    *Correction* line in the next one, for changes up to two stored periods back.
  - **Two currencies in one period** (the salary moved mid-period, or an extra in another currency) show as two rows for
    that period, one per currency. This is not drawn.
- **Images of the real screen:** `built/` — PP02, PP05, PP06 (2026-12-02, demo data; the demo's hourly people log time
  only in the last two months, so PP06 shows Salary €0 in stored periods).
- **Fixed by the walk:** *Open attendance* opens the person's Attendance tab at that pay period's month (it opened on
  today's); stored periods remember whether they counted attendance, so the link shows for them too; the columns are the measured 150 · 140 · 130 · 120 · 120, and 130 · 120 · 190 · 110 · 110 for an
  hourly person — one grid had cut "Total 2026 · EUR"; "Paid in … until" marks only a change of the salary's currency,
  not an extra paid in another one.
- **Still differs:** the currency in "Paid in EUR until" is plain text, not the board's small chip.
