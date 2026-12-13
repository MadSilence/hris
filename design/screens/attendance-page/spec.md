---
status: built
screen: attendance-page
owner: Ulia
updated: 2026-12-10
---

# Attendance page (sidebar › Attendance)

## Added 10 Dec 2026 — approved by Ulia
All 20 frames have a Done sticky on the board "noddo · Attendance", page "Attendance page · approved", plus L01 from page "Log hours from the page · approved".

## What it is for
The people who see others' hours (`canManage` in `AttendanceCapabilitiesDTO`) open it to see, for the current pay period, who logged what, who worked overtime and who has days with no hours — and to nudge those people. They leave having reminded someone, opened a person's hours, or exported the period.

## Where it lives
Sidebar › Attendance (route as built, the Attendance overview). Seen only by those with the Attendance view right for others; a link opened by someone without it shows the product's private page (C15). The page exists only when the Attendance module is on — there is no "nobody has Attendance on" screen.

## Layout (top to bottom) — measured at 1710 × 1112, see `measurements/attendance-page/*.md`
1. **Page header** (as Salary page SL05): title "Attendance"; right: **Share** (secondary 36, `Link01Icon` 16) and **Export** (secondary 36, upload/export icon 16 — Hugeicons `Upload04Icon`). Export is the existing `/attendance/export`.
2. **Tabs** — pill tabs on a Mist track (SPEC § 13.6, product rule "tab rows are pill tabs on a segmented track"): **Hours** · **Missing hours** with the count of people. Picked tab: accent text on `color-mix(accent 13%, white)`, radius pill, height 28, padding 0 14, 14/20 500.
3. **Saved views row** — exactly the calendar's and People's: Everyone · My team · Design · Part-time (sample views) as pills 32 high (picked = accent-subtle, 13/18 600; others Mist 13/18 500, radius pill, padding 0 12), then ghost sm **Save as a view** (accent text, `AddIcon` 16).
4. **Toolbar** (one line, 36 high): Search field (rectangular, as everywhere) · **Filter** (secondary 36, **radius pill** — product-wide rule, see `../PRODUCT-WIDE.md` § 1, `FilterHorizontalIcon` 16) · **Group** (secondary, `LayersIcon`) · right: label "Pay period" 13/18 tertiary + the period stepper (‹ 15 Nov – 14 Dec ›, field 36, radius 10, border-field). No sorting control.
5. **Legend** (13/18 secondary, gap 6): Logged · Overtime · No hours · Time off · Today — each with its square.
6. **The grid** — people × days of the pay period, no table frame (hairlines only, `border-divider`):
   - Header: month names over their own days in Inter Tight 14/20 600 (November / December), the day numbers 12/16 500 in 24 circles (today = accent circle), weekday letters; first column titled **Person** (13/18 500 tertiary, `UserIcon` 14).
   - Row height 64 (46 for the header); person column 230: avatar 32 + name 14/20 500 (full name; long names cut with "…", C12).
   - One square per day, 34 wide column, square 28 × 44 radius 10, **no numbers inside**: logged = `color-mix(accent 13%, white)`; overtime = `color-mix(accent 50%, white)`; no hours = white with 1.5 px dashed `color-mix(status-pending-text 60%, white)`; future = white with `border-divider`; today = white with 1.5 px accent; weekends = `surface-subtle` column behind.
   - **Time off and public holidays look the same**: one white band over their days, 1 px `border-field`, radius pill, 26 high, the name 12/16 500 secondary inside ("Annual leave", "Holiday"). A one-day time off or holiday is a plain outlined square; its name shows on hover. Never in the company colour.
   - Under each week the hours of that week, 12/16 500 secondary, centred under the week (`span.ws`).
   - Right column: period total 15/20 600 ("120:00") and under it 12/16: "of 144:00" (tertiary) / "+1:30" (accent) / "3 missing" (pending text).
7. Sidebar, the AI tab on the right edge (`ap-ear`) and the Support button bottom-right as everywhere.

## States
| State | What the reader sees | Image |
|---|---|---|
| Normal | Hours tab, the pay period so far | C01 |
| Opened mid-period | Days after today are empty future squares; totals count to today | C02 |
| Hover a day | The row lights up; a white tip (radius 8, `shadow-1`, 13/18) "Wed, 9 Dec · 9:30 logged · +1:30"; a click on the row opens the person's profile on the Attendance tab | C03 |
| Hover a day with no hours (those who may log for others) | The tip reads "Wed, 9 Dec · No hours · Log hours"; a click opens that person's tab with the day picked and the Log hours form open | L01 |
| Grouped | Group › Team: a group heading row per team | C05 |
| Filtered | Filter is a pill; the chip "Team: Design ▾ ×" beside it; Save as a view keeps it | C06 |
| Save as a view | The calendar's small popover: Name field, Cancel · Save view | C07 |
| View saved | The new pill is picked; only its author sees it; toast "View saved" | C08 |
| Share | The product's one Share window (`../PRODUCT-WIDE.md`, existing): "Share this view", the link explanation, Copy link | C09 |
| Link copied | toast "Link copied" — give as a toast, not a screen | (toast, see C10 on board; not shipped as a frame) |
| No results | Centred: no-results illustration, "No one found" / "Check the spelling or try another name." | C11 |
| Long content | 60-character name cut with "…"; someone who joined mid-period ("Joined 23 Nov", earlier days not counted); a public holiday | C12 |
| Loading | The real header and days; grey bars where people and hours come (> 2 s, SPEC § 12) | C13 |
| Error | Centred: something-broke illustration, "We couldn’t load the list" / "Nothing is lost. Try again in a moment." / Try again | C14 |
| No permission | The product's private page: "This page is private" / "Ask an admin for access." / Go to home (primary) · Go back | C15 |
| Missing hours | Only people with days with no hours; logged days grey (`surface-mist`), days with no hours filled `status-pending-bg` with 1 px pending border; hours only under weeks with a gap ("24:00 of 40:00"); total + **Remind** (secondary sm 32) per row; **Remind all** in the dates row above the Remind column | C16 |
| Reminded | "Reminded today" (13/18 tertiary) in the button's place; toast "Reminder sent to Oliver" | C17 |
| Reminded all | Every row "Reminded today"; toast "Reminders sent to 4 people" | C18 |
| Nothing missing | Centred: "No missing hours" / "Everyone has logged every working day so far." | C19 |
| AI panel open | Header and toolbar stay one line; days keep their width (fewer show, the grid starts on a Monday and scrolls sideways); names pinned; totals and Remind stay in view | C20, C21 |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Switch tab | Tabs | Hours / Missing hours | No |
| Pick a saved view | Views row | Applies its filters | No |
| Save as a view | Views row | Popover; saves the current filters for its author | No — toast "View saved" |
| Share | Header | The one Share window; Copy link | No — toast "Link copied" |
| Export | Header | Existing export of the period | No |
| Step the period | Toolbar | Previous / next pay period | No |
| Click a person row | Grid | Opens `/people/{id}` on the **Attendance** tab; its back link "‹ Attendance" returns here with the same tab, filter and scroll (product rule "Back returns to where you just were") | No |
| Click a day with no hours | Grid (log-for-others right) | Opens the person's Attendance tab with that day picked and the form open (profile-attendance L02) | No |
| Remind | Missing hours row | Sends the reminder email + the Home card (`attendance-reminder`) to that person; at most one a day | No — toast "Reminder sent to {first name}" |
| Remind all | Missing hours, dates row | Reminds everyone on the list not yet reminded today | No — toast "Reminders sent to {n} people" (all done already: "Everyone reminded today") |

## Words
Every string per frame: `words.md`. The copy that matters:

| Where | Text |
|---|---|
| Tabs | Hours · Missing hours |
| Views | Everyone · Save as a view |
| Toolbar | Search · Filter · Group · Pay period |
| Legend | Logged · Overtime · No hours · Time off · Today |
| Grid header | Person |
| Totals | {h:mm} · of {h:mm} · +{h:mm} · {n} missing ("1 missing" / "3 missing") |
| Time off band | the leave type's name ("Annual leave"); public holiday "Holiday" |
| Tip | {Ddd, d Mmm} · {h:mm} logged · +{h:mm} — or — {Ddd, d Mmm} · No hours · Log hours |
| Joined mid-period | Joined {d Mmm} |
| Missing hours | Remind · Remind all · Reminded today · {h:mm} of {h:mm} |
| Toasts (no period) | View saved · Link copied · Reminder sent to {first name} · Reminders sent to {n} people · Everyone reminded today |
| Save view popover | Name · Cancel · Save view |
| Share | Share this view · The link opens the page as you see it now: · People see only what they have access to. · Copy link |
| No results | No one found · Check the spelling or try another name. |
| Nothing missing | No missing hours · Everyone has logged every working day so far. |
| Error | We couldn’t load the list · Nothing is lost. Try again in a moment. · Try again |
| No permission | This page is private · Ask an admin for access. · Go to home · Go back |

Durations always H:MM (`rules/FORMS_AND_FIELDS.md`, `formatMinutes`). Dates with weekday have the comma ("Wed, 9 Dec").

## Values
Everything measured per element with its token in `measurements/attendance-page/<frame>.md`; component crops in `components/attendance-page--*`. Spacing follows SPEC § 6, radii SPEC § 8, status colours SPEC § 4.5.

## Changes to SPEC
- Filter button radius pill (product-wide, `../PRODUCT-WIDE.md` § 1).
- Day squares use `color-mix(accent 13% / 50%, white)` for logged / overtime — derived from the accent (SPEC § 4.4), shown in every company colour on the board page "Attendance page · company colours" (not shipped as frames; the formula is the rule).

## New components
- **AttendanceGrid** — people × days, the squares, the band, week hours, totals. Used here and (one row) on the profile tab.
- **TimeOffBand** — white outlined pill over consecutive days with the name; one-day variant is an outlined square with a hover name.

## Decided with the owners

The package's tasks and product-wide rules are in `design/handoffs/2026-12-10-attendance/` (`TASKS-attendance.md`, `PRODUCT-WIDE.md`). These answers win over the frames; the questions back are `QUESTIONS.md` Q-77.

- **The period is the company's pay period**, from a first day the company sets (1st by default); the stepper steps period by period. Until a company sets another day it reads "1 Dec – 31 Dec". The custom range of the old page goes.
- **Only tracked people can have missing days** — those with a personal work schedule. *Missing hours*, its count, Remind and Remind all follow that rule.
- **No money on the page**: the old Amount column goes; the export keeps Amount and Rate.
- **Remind has no Undo**; the toast says it is sent.
- **The Filter button is a pill** in the whole product (built 10 Dec).

## Built
- **Where to see it:** Sidebar › Attendance. Code: `components/modules/attendance/overview/` (the page), `grid/` (`AttendanceGrid`, `DayRow`, `DayHeader` — the squares and the band, shared with the tab).
- **Differs from the design:** The tabs are the product's `SegmentedControl`. Group offers No grouping · Team; a person in two teams is under each. Remind all sits in the dates row over the totals. The Export window's preview prints the file's columns without Amount and Currency (the page's rows carry no money; its "Included" line says the file has them). A day with no hours opens the form for anyone who may log for others at all; the tab then asks the server about that person.
- **Images of the real screen:** in `built/`, each at 1710 and 1470, on the demo company in a 31-day pay period: C01, C02 (the 12th, a Saturday), C03, L01, C05, C06 (Department: Sales), C07, C08, C09, C11, C12, C13, C14, C15, C16, C17, C18, C19, C20, C21. The error is the product's one error state ("This didn't load" and the reason), not the frame's own words. Someone who joined mid-period writes "Joined {d Mmm}" over the weekdays before the first day (over all of them when the longest run is under three days); the C12 picture predates it and still shows grey days. A filter that leaves nobody on Missing hours shows the product's no-results state, not "No missing hours".

## Open questions
None blocking. See `../TASKS-attendance.md` for what the code must add (Remind, saved views for Attendance, removal of the person timesheet page).
