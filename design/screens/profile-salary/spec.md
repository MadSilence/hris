---
status: built
screen: profile-salary
owner: Ulia (design) · drawn with Claude
updated: 2026-12-01
---

# Employee profile › Salary tab

Added 2026-11-30 — approved by Ulia. Every state has a green "Done" sticky on the board "noddo · Profile", page "Salary · for review" (SK01–SK25, SK09b, SK10b, SK13b, SK13c, SK16b).

## What it is for
An admin opens a person’s Salary to see what they are paid, what is paid on top, what this pay period will pay and how the salary changed — and to change it, schedule a change, or add a bonus or allowance. A person sees only their own salary and its history (SK18).

## Where it lives
Profile → tab **Salary**. Seeing and changing salary is **its own permission** — by default admin and superadmin only. Without it the tab is not there at all (SK24), also for the person’s manager. The person always sees their own (short view, SK18).

## Layout — `images/SK01-Tab.png`
Two columns under the profile header (existing).
1. **Salary panel** (left, `.sj-hero`): Hide amounts pill on top (eye-off); switch **Month / Year / Hour** (Hour only when there is hourly data — weekly hours set, or paid by the hour); the amount (Inter Tight, SPEC § 5) with “a month” / “a year” / “an hour”; one line “↑ 10.5% on 1 Apr 2026 · last change”; under it the room for a scheduled change is always kept (SK07); **Change salary** (primary); “Add a bonus or allowance” — a quiet ghost button bottom right (SK22).
2. **On top of salary** card (`.sj-ext`): rows icon · name · detail · amount with “last year” / “a year”; the yearly total and **Add** in the header; scrolls after five rows with the fade. No card at all when nothing is added (SK22). Row hover ⋯ → Edit · Remove (SK11).
3. **Current pay period** card: dates, every line paid with this salary (missing days, unpaid leave, overtime “4 h × €24.25”, extras paid with salary, one-off bonus, correction), **To be paid** in the accent; six lines visible, then it scrolls inside with the fade, To be paid always in view (SK23). No card when attendance is off (SK15). Cards are not stretched to each other. Under the card: **All pay periods** — a small quiet button (as “Assign policy” under Time off balances) → the Pay periods window (`../pay-periods/spec.md`).
4. **Salary history** (`.sj-c`): a step line; axis from the person’s own min/max with room, 3–5 round steps (1, 2, 2.5, 5 × 10ⁿ), never from zero; amount above each dot, % next to each riser; colliding labels skipped (the current one always shows). Longer than 3 years → “3 years · All” switch, opens on 3 years (SK16b); “All” = every step, amounts on the first and current only, axis in years, tooltip on hover (SK16). A scheduled change continues as a dashed step (SK07). **All changes** opens the history window. (Renamed 1 Dec from “Pay over time” — it read like overtime.)

Windows (every window is centred — no side panels; dialog title 22/30; every Salary window that shows amounts has Hide amounts in its header, the same switch as the tab):
- **Change salary** (SK04/SK05/SK25): New monthly salary + currency (the currency menu), From (today by default; a date ahead turns the button into “Schedule the change”), the change live (old → new, %, a year; across currencies “New currency” instead of %), Why (single-choice menu, SK06), Note (optional).
- **Add a bonus or allowance** (SK09/SK10): What · How often (every month / quarter / year / once) · Amount (or “Use a percentage instead” → “10 % of yearly salary ⌄”, menu Yearly salary · Monthly salary, SK10b) · From · Until (optional); the yearly sum live.
- **Currency menu** (SK09b, one component): opens 4 under its field; search on top; Euro and US dollar first, a hairline, then every currency A–Z by code; scrolls inside with the fade; the current one ticked. **The Russian rouble (RUB) is never offered — in any money feature of noddo (product rule).**
- **All changes** (SK13): grey “Now” card + Change salary; year pills; one line per change — date in its own left column, amount + % chip, why with the note under it, who changed it quiet on the right (avatar 20 + name, cut with … at 160 + tooltip, SK13c); the scheduled change first on an accent tint with a “Scheduled” tag.

## States
| State | What the reader sees | Image |
|---|---|---|
| SK01 | Salary tab (approved format, 30 Nov): Month / Year / Hour; last change (room kept below it for a scheduled change); Change salary; On top of salary (scrolls after five, total in the header); Current pay period; Pay over time as a step line | `images/SK01-Tab.png` |
| SK03 | How the tab opens: every amount and % as dots, the chart keeps its shape without numbers; “Show amounts” (eye) shows them for this visit | `images/SK03-Hidden.png` |
| SK04 | Change salary, from today: new amount, From (today by default), the change live (old → new, %, a year), Why, Note (optional) → Save · 30 Nov: every Salary window with amounts has Hide amounts in its header (same switch as the tab) | `images/SK04-ChangeToday.png` |
| SK05 | Change salary from a date ahead: the button becomes “Schedule the change” · 30 Nov: every Salary window with amounts has Hide amounts in its header (same switch as the tab) | `images/SK05-ChangePlanned.png` |
| SK06 | Why: a single-choice menu — Annual review, Promotion, New role or duties, Market adjustment, Change of hours, Correction, Other · 30 Nov: the menu opens 4 under the field (it was too far from it) · 30 Nov: every Salary window with amounts has Hide amounts in its header (same switch as the tab) | `images/SK06-Why.png` |
| SK07 | A scheduled change: one line in the salary panel “€4,500 from 1 Apr 2027 · scheduled” under the last change (its room is always kept); the chart continues as a dashed step to that date | `images/SK07-Planned.png` |
| SK08 | Click the planned pill: Edit scheduled change · Cancel scheduled change (red, asks to confirm) | `images/SK08-PlannedMenu.png` |
| SK09 | Add a bonus or allowance: What · How often (every month / quarter / year / once) · Amount · From · Until (optional); the yearly sum live · 30 Nov: every Salary window with amounts has Hide amounts in its header (same switch as the tab) | `images/SK09-AddExtra.png` |
| SK09b | The currency menu (the same in Change salary and in Add a bonus or allowance): opens 4 under the field — search on top; Euro and US dollar first, a hairline, then every currency A–Z by code; the list scrolls inside with the fade; the salary’s currency is ticked · Product rule (Ulia 30 Nov): the Russian rouble (RUB) is never offered — in no currency list of any money feature in noddo · 30 Nov: every Salary window with amounts has Hide amounts in its header (same switch as the tab) | `images/SK09b-CurrencyMenu.png` |
| SK10 | Percentage instead of an amount (Ulia 30 Nov): the amount is the default; “Use a percentage instead” under the field turns it into “10 % of yearly salary” (or monthly salary); the hint turns it into money; “Use an amount instead” goes back · 30 Nov: every Salary window with amounts has Hide amounts in its header (same switch as the tab) | `images/SK10-AddBonusPercent.png` |
| SK10b | “of …” menu for a percentage: a single-choice menu — yearly salary · monthly salary · 30 Nov: every Salary window with amounts has Hide amounts in its header (same switch as the tab) | `images/SK10b-PercentOfMenu.png` |
| SK11 | Hover a row on top of salary: ⋯ → Edit (the same window, filled in) · Remove (red, asks to confirm) | `images/SK11-ExtraMenu.png` |
| SK13 | All changes — a regular centred window (like the time off balance history): grey “Now” card + Change salary; year pills; one line per change: the date in its own column on the left, then amount + %; why with the note under it (wraps); who changed it on the right, quiet; the scheduled change on top on an accent tint with a “Scheduled” tag. Hide amounts / Show amounts sits in the window too and is the same switch as on the tab — pressing it here hides the amounts behind the window at once as well | `images/SK13-AllChanges.png` |
| SK13b | All changes opened while amounts are hidden: every amount and % as dots; “Show amounts” in the window shows them (on the tab too) | `images/SK13b-AllChangesHidden.png` |
| SK13c | A long name of whoever changed the salary: the name column stays 160 wide; the name cuts with … after the avatar and shows whole in a light tooltip on hover (product rule) | `images/SK13c-AllChangesLongName.png` |
| SK14 | Paid by the hour (part-time, outsource): Hour first in the switch, “€30 an hour”; the pay period = logged hours × the rate | `images/SK14-Hourly.png` |
| SK15 | Attendance is off for this person: no Current pay period; Pay over time takes the width | `images/SK15-NoAttendance.png` |
| SK16 | Fifteen raises, “All”: every step drawn with small dots; amounts only on the first and the current one, no %; the axis shows years. Hover any point: a tooltip with the amount, the % from the one before and the date (only in “All”, where the labels are hidden) | `images/SK16-ManyChanges.png` |
| SK16b | A pay history longer than 3 years — the switch “3 years · All” appears and the chart opens on the last 3 years: every step has its amount and its %; “All” shows the whole story with the labels thinned | `images/SK16b-Many3Years.png` |
| SK17 | No salary yet: payroll illustration, “No salary yet” / “Add Kate’s salary to see her pay and how it changes.”, Add salary | `images/SK17-Empty.png` |
| SK18 | Kate on her own profile: a short panel — only her salary (Month / Year), then Pay over time with the numbers — nothing else (no last change line, no extras, no pay period, no All changes, no Change salary) | `images/SK18-Own.png` |
| SK19 | Loading: skeletons in the same places, Mist with shimmer | `images/SK19-Loading.png` |
| SK20 | Couldn’t load: something-broke, “We couldn’t load the salary” / “Nothing is lost. Try again in a moment.” + Try again | `images/SK20-Error.png` |
| SK21 | Long names: a row stays one line — the name cuts at 260 with …, the detail takes the rest and cuts too; both show whole in a light tooltip and in Edit | `images/SK21-LongNames.png` |
| SK22 | Nothing on top of salary (most companies): no card; “Add a bonus or allowance” bottom right of the panel; no hourly data → no Hour | `images/SK22-NothingOnTop.png` |
| SK23 | Current pay period with ten items: six visible, then it scrolls inside with the fade; To be paid always in view; Pay over time keeps its own height (cards are not stretched to each other) | `images/SK23-PayPeriodMany.png` |
| SK24 | No salary permission: seeing and changing salary is its own permission — by default admin and superadmin only. Kate’s manager Mary without it sees no Salary tab at all; the same for any colleague | `images/SK24-NoAccess.png` |
| SK25 | Change salary to another currency (Ulia 30 Nov): the currency next to the amount is the same currency menu as SK09b — here searched: “le” finds lev and leu; old → new shows “New currency” instead of a % (no % across currencies); a.year in the new currency. The company’s default currency (Settings) is pre-set for new people; extras default to the salary’s currency, each can have its own · 30 Nov: every Salary window with amounts has Hide amounts in its header (same switch as the tab) | `images/SK25-ChangeCurrency.png` |

Required states: loading SK19 · empty SK17 · error SK20 · no permission SK24 · normal SK01 · long content SK21, SK13c, SK16, SK23 · no results — n/a (no search on the tab).

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Hide / Show amounts | tab or any Salary window | every amount and % to dots and back; the same switch everywhere; the tab opens hidden | no |
| Change salary | salary panel, All changes | window; Save (today) or Schedule the change (date ahead); toast “Salary changed” / “Change scheduled” | no |
| Edit / cancel a scheduled change | the scheduled pill | menu Edit scheduled change · Cancel scheduled change (red) | cancel asks |
| Add a bonus or allowance | panel, card header | window; toast “Bonus added” | no |
| Edit / remove an item on top | row ⋯ | Edit = the same window filled in; Remove (red) | remove asks |
| All changes | Salary history | centred window | — |
| 3 years / All | chart | switches the range | — |

## Words
Every string: `words.md`. Key strings: Hide amounts · Show amounts · Month · Year · Hour · a month · a year · an hour · last change · scheduled · Change salary · Schedule the change · Add a bonus or allowance · On top of salary · Current pay period · To be paid · Salary history · 3 years · All · All changes · Now · Scheduled · New monthly salary · From · Why · Note (optional) · Annual review · Promotion · New role or duties · Market adjustment · Change of hours · Correction · Other · What · How often · Every month · Every quarter · Every year · Once · Amount · Until (optional) · Use a percentage instead · Use an amount instead · of yearly salary · Percentage of · Yearly salary · Monthly salary · New currency · Search currencies · No salary yet · Add Kate’s salary to see her pay and how it changes. · Add salary · We couldn’t load the salary · Nothing is lost. Try again in a moment. · Try again. Toasts have no period.

## Values
`measurements/profile-salary/*.md` (every element: position, size, font, colour with its token) and `components/` (salary-panel, hide-amounts, on-top-card, chart-card, change-salary-window, why-menu, add-extra-window, currency-menu, percent-window, all-changes-window). Type SPEC § 5, colour § 4, radii § 8, shadows § 7, icons § 9 (`icons/ICONS.md`), illustrations § 10, empty/error § 12.

## Changes to SPEC
1. Page title 32/40 (as the Tasks round) — sidebar pages only; the tab follows the profile.
2. Page margin 48 (product-wide, `../../PAGE-MARGINS-PRODUCT-WIDE.md`).
3. Product rule: RUB never offered in a currency list.

## New components
- **CurrencyMenu** — one menu for every money field (Change salary, Add a bonus or allowance, later Settings default currency). States: closed field with code + chevron, open, searched, nothing found.
- **StepChart** (Salary history) — data visualisation per SPEC § 15.
- **HideAmounts** switch — shared state across the tab, its windows and the Salary page.

## Open questions
None blocking. Not drawn yet: the overtime pay setting (Settings › Attendance: paid at the hourly rate / ×1.5 / not paid, per-person override) — comes with Attendance; until then overtime is paid at the hourly rate.

## Built
- **Where to see it:** a profile → Salary (`/organization/people/{id}/salary`). Built 2026-12-01. Walked 2026-12-02 at 1710 × 1112 and 1440 × 932, measured against `measurements/`. Code: `components/modules/salary/profile/` (`SalaryTab`,
  `SalaryPanel`, `OnTopCard`, `PeriodAndHistory`, `ChangeSalaryDialog`, `ExtraDialog`, `AllChangesDialog`). The model
  and its rules: `(claude)/technical_documentation/SALARY.md` (outside git).
- **Shared components a designer should know** (`components/modules/salary/`):
  - `hideAmounts/HideAmounts`: one Hide / Show amounts switch for the tab, every Salary window, the Pay periods window
    and the Salary page. It opens hidden on every visit (a reload hides again), and nothing is stored.
  - `components/CurrencyMenu`: the one currency menu (SK09b). **RUB is in no currency list**, including the custom
    attributes' money fields.
  - `components/StepChart`: Salary history (the axis rule, 3 years · All, the dashed scheduled step, the tooltip in All).
  - `components/MoneyInput`, `YearPills`, `SalaryDialogHeader` (a Salary window's title with Hide amounts).
- **Differs from the design:**
  - **Windows** use the product's simple window frame: 520 wide (Change salary, Add a bonus or allowance) and 780 for
    All changes, not the measured 560 / radius 20 / padding 24 (the simple-window rule of `rules/DESIGN_SYSTEM.md` § 7).
  - **Add a bonus or allowance** has an optional **Details** field (not drawn). The card shows a detail under the name
    (SK21), so it has to be entered somewhere. Editing an extra saves the whole form again.
  - **Bonus or allowance** is not asked. A percentage, every year or once is a bonus; every month or every quarter is an
    allowance. Every extra is paid in the pay period, and an extra may be in a different currency from the salary.
  - **The tab's content** starts on the tab row's line, not 40 in.
  - **The big amount** is `text-number` 32 (the board draws 36; there is no 36 token).
  - **The empty state** says "Add {name}’s salary to see their pay and how it changes.": "their", not "her", for every
    person.
  - **Hours** read as one line: "59:15 h × €30".
  - **Period ›** is not shown on the Current pay period card, because the card already is the current period. Its link
    is *Open attendance*, shown only for a person who logs time.
  - **One scheduled change** at a time: scheduling another warns "This replaces the change to {amount} scheduled for
    {date}." and replaces it.
  - **Nobody but the System Owner can change their own salary**, whatever right they hold.
  - **The own short view** (SK18) appears on a person's own profile only once they have a salary. Somebody who holds the
    salary right over themselves (an Admin) sees the full tab instead.
  - **Overtime** of a salaried person is priced at yearly salary ÷ (52 × weekly hours) until the overtime setting is
    drawn. **The default company currency** comes from the first office's country until its setting is drawn.
  - **A change or an extra dated before the last two closed pay periods** is refused, because a later correction could
    not reach it.
- **Images of the real screen:** `built/` — SK01 at both sizes, SK03, SK04, SK13, SK14, SK15 (2026-12-02, demo data).
- **Fixed by the walk:** no Current pay period for somebody not counted against attendance (SK15); the scheduled
  change's label never covers the current amount on the chart (it moves to the dot's right or is left out).
- **Still differs:** From reads "2 Dec 2026", not "Today, 30 Nov 2026" — the shared date field (asked, 12).



---

# Round of 4 Dec 2026 — the Current pay period card without attendance (SK15b, SK15c)


## Profile › Salary — Current pay period when attendance is off

### Added 4 Dec 2026 — approved by Ulia
Before (SK15, now outdated): attendance off → no Current pay period card, Salary history full width. **Now: the card always stays.** Live today (Catalina Soto) still follows the old SK15 — change it.

Layout: exactly as SK01 / PP01 — the two-column row under the salary panel: Current pay period card on the left (with "All pay periods" under it), Salary history on the right. Card sizes, paddings, radii, type: unchanged from PP01 (see `measurements/profile-salary/`).

What changes inside the card when attendance is off for the person:
- Title row: "Current pay period" + dates ("1–30 Nov"). **No "Attendance ›" link.**
- Lines block (grey `--surface-subtle`, radius 14, lines 44 high, hairline #EAEAEC between):
  - "Monthly salary" · amount (always first);
  - then **each extra paid with salary in this period**, one line each: name 14/20 + details 13 `--text-tertiary` · amount 15/22 500 `--status-approved-text` with "+" (SK15b: "Home office  Oct–Dec · paid with salary  +€150");
  - **no** missing days, overtime or other attendance lines.
- If nothing extra is paid this period → the block holds only "Monthly salary" (SK15c).
- "To be paid" block as always (accent-subtle, radius 14, label 14/20 600 `--accent-text`, amount Inter Tight 22/28 600): salary + extras (SK15b €4,350; SK15c €4,200).
- "All pay periods" ghost button under the card, as PP01.

Hourly people without attendance: not a case — hourly pay needs attendance (SK14).
Hidden amounts: as everywhere ("€ ••••", no sign).
States: loading / error of the tab as SK19 / SK20.

### Words
See `words.md`.

### Changes to SPEC
None.

### Words of this round

### Words — Current pay period, attendance off (4 Dec 2026)
- Current pay period
- 1–30 Nov  (the period's dates)
- Monthly salary
- {Extra name}  {details} · paid with salary   e.g. "Home office  Oct–Dec · paid with salary"
- To be paid
- All pay periods
Removed in this state: "Attendance ›".

### Built (round of 4 Dec)
Built 2026-12-08, not yet walked. Covers this round's fixes to the tab, the Salary page, the Pay periods window and
the People list.
- **The card without attendance (SK15b/c):** the Current pay period card always shows, with the lines the period pays
  (salary, extras paid with it, and "Not employed" when the person joined or left inside the period — that is
  employment, not attendance), To be paid and All pay periods; no Attendance link.
- **History card width (SAL-QA6):** the card was shrunk to its content by a left alignment in its column; it now fills
  the column, so both cards end on the panel's right edge.
- **% labels (SAL-QA7):** beside the riser, under the higher step — right of it for a rise, left of it for a fall — and
  skipped when the next or previous riser leaves under 50 px; the current step's always shows. A fall reads
  "↓ 2.6%" (arrow icon and the value), in the fall colour.
- **Pay periods (SAL-QA1):** the list starts with the last finished period even before it closes (a period stays open
  for five days of late timesheets after its end); that period is computed exactly as the Salary page computes it.
- **Money (MONEY-1):** whole amounts everywhere except an opened row (its lines and its To be paid), rates ("2 days ×
  €258.10", "€30 an hour") and the Change salary / bonus windows, which echo the typed amount. Halves round away from
  zero. Hidden amounts carry no sign (SAL-QA4).
- **Dates (DATE-QA1):** every Salary date in a sentence or cell is "1 Apr 2026", the year always written; "Paid in EUR
  until 30 Nov" keeps no year where the period gives it.
- **Salary page:** Person is `minmax(260px, 320px)` instead of 320 — the only way the Pay period tab (4 × 190 money
  columns) fits a 1440 screen with the sidebar; the table scrolls sideways only below that. The Salaries grid is the
  drawn one with that Person. The toolbar's Month · Year then Group order applies to the Salaries tab only; on Pay
  period Group stays before ‹ period › (asked). The pills keep the counts of the last answer without a search while a
  term is in the box.
- **Tables (TBL-FADE-1, PL-STICKY-1):** no bottom fade and no 72 spacer on People and Salary; the grid holds the page's
  scroll (`overscroll-behavior` contained), its titles sticky as before.
- **People:** the loading state draws the default columns' titles, a pill in Status, and the Group button before the
  fields arrive. "Job" is "Job title" and "Level" is "Job level" wherever the system field is named (Columns, filters,
  bulk edit, field access), not only in the column title.
