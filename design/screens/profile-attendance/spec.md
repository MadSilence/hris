---
status: built
screen: profile-attendance
owner: Ulia
updated: 2026-12-10
---

# Profile › Attendance tab

## Added 10 Dec 2026 — approved by Ulia
Frames U01, U05, U02, U02b, U06–U16 (page "Profile tab · approved", screens 1–14 and 3b, all Done) and L02 (page "Log hours from the page · approved", Done).

## What it is for
**The one place for a person's hours.** The person themselves logs and checks their hours here; a manager or admin with the rights does the same for someone else. They leave with the days logged, a day copied to other days, or an entry fixed. The separate person timesheet page (`/attendance/{id}`) goes away — its numbers, days and schedule live here.

## Where it lives
`/people/{id}`, tab **Attendance** (between Time off and Forms, as the profile's tabs are). Opened from the Attendance page by a click on a person (then "‹ Attendance" over the header returns there, same tab, filter and scroll), from Home's My time widget and the reminder email (own profile), or as a normal profile tab. Who sees what comes from `GET /users/{id}/attendance/capabilities`: `canView` shows the tab, `canLog` shows Log hours / Copy / Add time / edit, `canEditSchedule` shows Change schedule.

## Layout — measured at 1710 × 1112 (`measurements/profile-attendance/*.md`)
- Profile header and the pill tab switcher exactly as the approved Time off tab (Mist track full width, tabs natural width from the left).
- **Left column 340** — one card (white, 1 px `border-divider`, radius 16, padding 16 20) that changes with what you do; the right side never changes while logging:
  - **Summary** (U01): primary **Log hours** full width (36, `AddIcon`); "Logged this period" 12/16 500 tertiary; big "40:00" Inter Tight 34/40 600 with "of 144:00" 14/20 tertiary; progress bar 6 high, Mist track, accent fill, radius pill; then only the lines that are not empty: "13 days with no hours" (with a dashed amber square), "+3:00 overtime" (14/20 500); hairline; "Work schedule" 12/16 tertiary over "Mon–Fri · 8:00 a day" 14/20 500.
  - Under the card, 8 apart: ghost sm **Change schedule** (accent, pencil icon `PencilEdit02Icon` 16) — placed as Assign policy on Time off. Hidden without `canEditSchedule` and on your own profile.
- **Right column** — card **the strip** (white, 1 px `border-divider`, radius 16, padding 16 16 20 20): title = the dates only, "15 Nov – 14 Dec" Inter Tight 18/26 600, ‹ › to step periods; one row of a square per day of the period (28 × 44, radius 10, same colours as the Attendance page; **no numbers inside**); hours of each week 12/16 500 secondary under the week; the hours of a day on hover.
- Under the cards: **Logged days** (Inter Tight 16/22 600) — a plain list, no table frame: **Day · Hours · Note** (12/16 500 tertiary headers; rows 44 with hairlines; newest first; an overtime day shows "+1:30" in accent beside its hours; empty note "—"). Lines up with the cards' content; fades at the bottom when long and scrolls inside the page.

## States
| State | What the reader sees | Image |
|---|---|---|
| Normal | Summary card, the strip, Logged days | U01 |
| A logged day clicked | Left card shows that day: "Tue, 17 Nov" + "8:00", its entries (time span + note; click to edit); **right under the entries "+ Add time"** — ghost sm, accent text, `AddIcon` 16, styled as Assign policy on Time off (`btn gh sm qa-gh`), left edge aligned with the content; then **Copy to other days** (primary, full width, `Copy01Icon`); × closes back to the summary. The day is ringed on the strip | U05 |
| Range picked | Drag on the strip: weekends, time off and holidays are skipped by themselves. Left card = form: "Log hours" 12/16 label, "23 Nov – 9 Dec" Inter Tight 20/28 600, "13 working days" 14/20 secondary; chips **Full day · Half day · 1 hour** (32, radius pill; picked = accent-subtle + accent text); From / To time fields 40 high radius 10 ("09:00", "17:00"); **"+ Add time" right under the From field** (same ghost accent button); Note (optional) textarea; primary full width "Log 104 hours"; ghost "Cancel" | U02 |
| Several pieces of time | "+ Add time" in the form adds another From – To row under the last one, with a × (ghost icon sm, `Cancel01Icon`) to remove that row; the first row has no ×. **No limit on the number of pieces.** The pieces add up per day: 09:00–13:00 + 13:30–17:30 = 8:00 → "Log 104 hours" for 13 days. This is how a break is logged. With pieces, no chip is picked | U02b |
| One day picked from the Attendance page | Same form for one day: "1 working day", "Log 8 hours" | L02 |
| Copy to other days | The copied day ringed; pick days on the strip (only days with no hours can be picked); left card "Copy a day" / "Copy to" / "13 working days, picked on the right" / "Copy to 13 days" · Cancel | U06 |
| Logged | Days fill in; the card goes back to the summary; toast "104 hours logged" (after copying: "Copied to 13 days") | U07 |
| Add time on a logged day | In the same day card, under the entries, a new From – To row with × opens; "+ Add time" under it adds more rows (no limit); Note (optional); "Add 1:30" (the sum of the new rows) · Cancel. Copy to other days is hidden while adding | U08 |
| Edit an entry | "Edit entry": From, To, Note; Save · Cancel; red text button "Delete entry" | U09 |
| Field error | End before start: "Pick a time after 09:00" under To only (13/18 `status-declined-text`, field border declined); nothing is lost | U10 |
| View only | `canView` without `canLog`: no Log hours, no Change schedule; a clicked day shows its entries without actions | U11 |
| Mixed period | Time off = the white outlined band with its name; a one-day holiday = outlined square; overtime = stronger square; a day with no hours = dashed amber | U12 |
| Own profile | No "‹ Attendance", no Change schedule; today waits to be logged | U13 |
| Loading | The real frame and dates; grey bars where hours come (> 2 s) | U14 |
| Error | One centred message in the tab, nothing else (no Log hours): "We couldn’t load the hours" / "Nothing is lost. Try again in a moment." / Try again | U15 |
| AI panel open | Header one line (facts as a short list), tabs a little tighter (padding 9), side column 324, the strip shows the last ~15 days and scrolls | U16 |
| Empty / no results | Not applicable: a period always has its days; a person with nothing logged shows the summary with "0:00" and every past working day dashed amber (as U12/U13 logic) | — |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Log hours | Summary card | Opens the form on **today** (Ulia, 10 Dec); more days can be added by dragging on the strip | No |
| Drag on the strip | Strip | Picks the working days in the range; opens the form | No |
| Full day / Half day / 1 hour | Form | Sets To from From (default From 09:00): Full day = the person's hours a day from their schedule (8:00 → 09:00–17:00), Half day = half of it (09:00–13:00), 1 hour = 09:00–10:00. **No breaks are counted or subtracted: the time from From to To is what is logged** (Ulia, 10 Dec). | No |
| Log {n} hours | Form | One `POST /users/{id}/attendance/entries` per piece (same dates, its start and end, the note) — all written or none; {n} = the sum of the pieces × days | No — toast "{n} hours logged" |
| Click a logged day | Strip | Day in the left card | No |
| Copy to other days → Copy to {n} days | Day card | Writes the day's entries to the picked days (same request with `dates`) | No — toast "Copied to {n} days" |
| + Add time (form) | Under From / under the last row | Adds a From – To row; × removes it | No |
| + Add time → Add {h:mm} | Day card | Adds the new rows as entries of that day | No — toast as Log |
| Edit entry → Save | Day card | `PUT …/entries/{entryId}` | No |
| Delete entry | Day card | `DELETE …/entries/{entryId}`; no confirm window — the toast offers Undo for 5 seconds (product rule § 8, a reversal; Ulia, 10 Dec) | No — toast "Entry deleted · Undo" |
| Change schedule | Under the card | Opens `attendance-change-schedule` | — |
| ‹ Attendance | Over the header | Back to the Attendance page as it was | No |

## Words
Every string per frame: `words.md`. The copy that matters:

| Where | Text |
|---|---|
| Summary | Log hours · Logged this period · {h:mm} · of {h:mm} · {n} day with no hours / {n} days with no hours · +{h:mm} overtime · Work schedule · {days} · {h:mm} a day · Change schedule |
| Strip | {d Mmm} – {d Mmm} · hover: {Ddd, d Mmm} · {h:mm} logged |
| List | Logged days · Day · Hours · Note · — |
| Day card | {Ddd, d Mmm} · {h:mm} logged · Copy to other days · Add time · {h:mm} logged so far |
| Form | Log hours · Add time · {d Mmm} – {d Mmm} · 1 working day / {n} working days · Full day · Half day · 1 hour · From · To · Note · optional · Log {n} hours (1 hour: "Log 1 hour") · Cancel |
| Copy | Copy a day · Copy to · {n} working days, picked on the right · Copy to {n} days |
| Add / edit | Add {h:mm} · Edit entry · Save · Delete entry |
| Error | Pick a time after {hh:mm} |
| Toasts (no period) | {n} hours logged · Copied to {n} days · Entry deleted |
| Load error | We couldn’t load the hours · Nothing is lost. Try again in a moment. · Try again |

Clock times are written with two-digit hours ("09:00", "17:30"); durations H:MM ("8:00", "104 hours" in counts).

## Values
Per element with tokens: `measurements/profile-attendance/`; crops: `components/profile-attendance--*`.

## Changes to SPEC
None beyond the Attendance page's (squares from the accent, the band).

## New components
- **AttendanceStrip** — one row of the AttendanceGrid with week hours under it and range picking (skips non-working days).
- **AttendanceSideCard** — the left card and its five faces (summary, day, log form, copy, add/edit).
- **TimeRanges** — the From – To rows with "+ Add time" under them and × on every row but the first; used in the log form and when adding time to a day.

## Decided with the owners

The package's tasks and product-wide rules are in `design/handoffs/2026-12-10-attendance/` (`TASKS-attendance.md`, `PRODUCT-WIDE.md`). These answers win over the frames; the questions back are `QUESTIONS.md` Q-77.

- **The strip shows the company's pay period** (see attendance-page).
- **An entry somebody else logged says so** ("Logged by {full name}") in the day card, though the frames do not draw it.
- **The form keeps its line when a day goes past its norm** ("all time logged on it counts as overtime"), though the frames do not draw it.
- **Log {n} hours, Copy to {n} days and Add {h:mm} are one request each**, written or refused as a whole.
- **Delete entry** has no confirm and offers Undo held on the server.
- **No money on the tab.**

## Built
- **Where to see it:** a profile › Attendance; `?day=` opens the period holding a day, `&log=1` with the form open. Code: `components/modules/attendance/profile/`.
- **Differs from the design:** "‹ Attendance" is the product's back link at the top of the tab, not over the header (Q-78). The edit card adds Delete (with Undo) under Save; "Logged by" and the over-norm line are kept, as the owners decided. The summary's schedule line is read from the schedule in force, and the next one is named under it.
- **Images of the real screen:** in `built/`, each at 1710 and 1470: U01, U05 (a logged day picked), U06 (copying to two days), U08 (Log hours), U09 (editing an entry: "Edit time", Save · Cancel, "Delete this time"), U13 (the person's own tab), U16 (beside the panel).

## Open questions
None. Decided by Ulia on 10 Dec while packing (not drawn as frames): Log hours with nothing picked opens the form on today; deleting an entry has no confirm, the toast "Entry deleted" offers Undo (the product's `UndoCard`); no breaks are counted — From to To is what is logged.
