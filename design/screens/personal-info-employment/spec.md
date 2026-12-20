---
status: built
screen: personal-info-employment
owner: Ulia
updated: 2026-12-16
---

# Profile › Personal info › Employment — new employment, ending, re-hire

Added 16 Dec 2026 — approved by Ulia (board "noddo · Profile", page "Personal info", rows 3–4, every frame with a green "Done").

## What it is for
The Employment section is the person's current employment. In Edit an admin can add the next employment (promotion, move, new job), end the employment (last day, type, handover) or take back a planned change. Earlier employments stay readable, one click away.

## Where it lives
Profile › Personal info › the first card, "Employment". The two actions are only in Edit mode, at the bottom of the Employment card. Who may use them = who may edit Employment in the access settings.

## Layout and flow (in the order a person goes through it)
1. **QE1 view** — the card as in `../personal-info-sections/spec.md`. Header right: "Since {start date}" 13/18 `--text-tertiary`. With earlier employments (QE4) the bottom of the card gets a line, the small heading "{n} earlier" and one row per past employment: "{Job} · {Level} · {Team}" 15/22 500, under it "{from} – {to} ({duration}) · {how it ended}" 13/18 `--text-secondary`. A row opens the Earlier window (QF09).
2. **QE1b Edit** — under the last Employment field, a line, then two text buttons, left aligned, 16 apart: "Add new employment" (`Add` 16, `--accent-text`) and "End employment" (`--text-secondary`; icon as measured). No ⋯ menu.
3. **QE2 New employment window** — simple window (DESIGN_SYSTEM § 7) 640 wide, radius 24, padding 40, title "New employment", the line "{First name}’s current employment ends the day before and moves to Earlier." Fields, two columns: Start date * · Reason (select, optional — QR4) · Job * · Department * · Team * (chips) · Manager * · Office * · Employment type * (Full-time · Part-time · Contractor · Intern · Temporary) · Contract end · Legal entity · Probation end. Level is not a field — it follows the job. Fields open filled with the current values; only what changes is touched. Buttons right: Cancel (secondary) · Add employment (primary).
   - Error QF10: Add employment with no start date → the field turns red, "Pick a start date." under it.
   - **Reason menu (QR4, approved 16 Dec)** — the product menu (SPEC § 13.7), rows 36, the current one ticked (`Tick02`), three quiet groups split by a hairline, then Other:
     - Promotion · Change of job · Move to another team
     - Change of hours · Change of contract · Move to another office or country · Move to another legal entity
     - Back from long leave · Restructuring
     - Other
     No grey hint lines (tried and rejected as noise). The picked reason shows in Earlier: "{from} – {to} ({duration}) · {reason}" (as QE4 "· Promotion"). Re-hire never asks: its Earlier entry reads "Re-hired". A person back from leave with no change needs no new employment.
   - Toasts (QF14), bottom left, no period: "Employment added" · "Planned employment saved" · "Planned employment removed" · "Employment ends on {date}" (after End employment) · "Last day removed".
4. **QE3 Planned** — a start date in the future does not change anything yet. Under the Employment header a planned strip: radius 14, 1 px `--border-divider`, padding 12 16, `Calendar03` 16, "From 1 Jan 2027" 600 + " · {Job} · {Level} · {Office}" `--text-secondary`, link "Open" on the right. Open (QE3b) = the same window titled "Planned employment", line "Starts on {date}. Until then {First name}’s current employment stays as it is.", the fields editable, footer: "Remove" on the left, Cancel · Save on the right.
5. **QE4 Started** — on the start date the new values become the card; header "Since 1 Jan 2027", link "1 earlier". The Earlier window (QF09, 560) is read-only: title = the job, the line "{from} – {to} ({duration}) · Ended by a promotion", the fields as they were (Job, Level, Department, Team, Manager, Office, Legal entity, Employment type), one button Close.
6. **QE5 End employment window** — 560: title "End employment", line "{First name}’s employment ends on the day you pick. Only the last day is needed now." Fields: Last day * (date) · Notice given on (date) · Type (segmented: Voluntary · Involuntary · End of contract) · Reason (multi-line text) · Can be re-hired (segmented: Yes · No). Buttons: Cancel · End employment (primary). Error QF11: "Pick the last day."
   - **QH01–QH03 handover** — when the person looks after anything, the window is 640, its line is "Only the last day is needed now. Nothing changes in noddo until then." and it adds the block "What {First name} looks after" / "On {First name}’s last day each goes to the person picked here." with one row per kind that exists: Requests to approve ("Time off of 4 people") · Open tasks ("3 tasks") · Processes {First name} runs ("2 onboardings") · Time off policies to approve ("1 policy"). Each row has a person picker, pre-filled with the manager ("Mary Johnson · line manager"); the menu (QH02) lists people and, last, "Keep with {First name}". Rows of kinds she has nothing of are not shown; with nothing at all the block is not shown.
   - No "Regrettable" field (removed by Ulia). No "Confidential", no "End access now" switch: access is not cut by ending (see below).
7. **QE5b Ending** — after End employment, the card gets an end block on top: `--status-pending-bg` (#FFF3DF), radius 16, padding 14 20 10, title "Employment ends on 31 Dec 2026" Inter Tight 15/22 600 #7A4800, rows 28 high (Last day · Notice given on · Type · Can be re-hired), and in the header the "Last day 31 Dec" mark. QE5c = the short version (only Last day filled). QE5d = Edit: the same fields editable inside the block (Reason = multi-line text field), plus "Remove last day" (QF12) → confirm 400 "Remove the last day?" / "{First name}’s employment goes on." / Cancel · Remove last day (QF13).
8. **QE6 Ended** — after the last day: the Employment card reads "No current employment" / "{First name}’s last day was 31 Dec 2026." with two buttons: "Set to inactive" (secondary) and "Re-hire" (primary; opens the New employment window). The ended employment is in Earlier: "… · Voluntary".
9. **QE7** — a reference sheet for Petya (not a screen): how the statuses fit together.

## Rules (decided by Ulia)
- "End employment" is the only name of this action everywhere (never "Terminate", "Offboard" in this place).
- **Nobody becomes inactive by themselves.** On the last day noddo creates a task for admins: "Set {full name} to inactive". A company may add an automation with the action "Set the person to inactive" on the last day.
- Ending does **not** block access: the person keeps logging in until someone sets them to inactive. (Code today: `applyTerminationEffects` sets ARCHIVED + BLOCKED at once — change it.)
- Status is one of Draft · Joining · Active · Inactive. On probation / Off / Last day are marks beside Active, not statuses. Login (Invited · Blocked) and Employment type are separate things.

## States
| State | What the reader sees | Image |
|---|---|---|
| Loading / error / no permission | as the whole tab — `../personal-info-states` | |
| Empty (no employment yet) | new hire, QF04 | |
| Normal | QE1, QE4 | images/QE1-Employment.png |
| Planned change | QE3, QE3b | |
| Reason menu open | QR4 | images/QR4-ReasonsAll.png |
| Ending ahead | QE5b, QE5c, QE5d | |
| Ended | QE6 | |
| Errors in windows | QF10, QF11 | |
| Long content | QF06 (long job, long team names) | |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Add new employment | Edit, bottom of the card | opens New employment (QE2) | no |
| Add employment | window | today or past date → becomes current, old one to Earlier; future → planned strip; toast "Employment added" | no |
| Open | planned strip | Planned employment window; Remove deletes the plan | Remove: no (the window is the confirmation) |
| A row under "{n} earlier" | bottom of the card | Earlier window, read-only | no |
| End employment | Edit, bottom of the card | End employment window | no |
| End employment (button) | window | the end block appears; handover runs on the last day | no |
| Remove last day | end block, Edit | confirm "Remove the last day?" | yes |
| Set to inactive | ended card | status Inactive, can't log in | no |
| Re-hire | ended card | New employment window, empty dates | no |

## Words
All strings: `words.md` (QE1–QH03). Fixed copy: Since {date} · {n} earlier · Add new employment · End employment · New employment · {First name}’s current employment ends the day before and moves to Earlier. · Start date · Reason · Promotion · Change of job · Move to another team · Change of hours · Change of contract · Move to another office or country · Move to another legal entity · Back from long leave · Restructuring · Other · Re-hired · Add employment · Employment added · Planned employment saved · Planned employment removed · Employment ends on {date} · Last day removed · From {date} · Open · Planned employment · Starts on {date}. Until then {First name}’s current employment stays as it is. · Remove · Ended by a promotion · Close · {First name}’s employment ends on the day you pick. Only the last day is needed now. · Only the last day is needed now. Nothing changes in noddo until then. · Last day · Notice given on · Type · Voluntary · Involuntary · End of contract · Can be re-hired · Yes · No · What {First name} looks after · On {First name}’s last day each goes to the person picked here. · Requests to approve · Open tasks · Processes {First name} runs · Time off policies to approve · {name} · line manager · Keep with {First name} · Employment ends on {date} · Last day {date} · Remove last day · Remove the last day? · {First name}’s employment goes on. · No current employment · {First name}’s last day was {date}. · Set to inactive · Re-hire · Pick a start date. · Pick the last day. · Set {full name} to inactive (admins' task).
No "her / his" in these strings — the person is named instead (product rule).

## Values
Measured: `../../measurements/personal-info-employment/`. Components: `../../components/` (new-employment-window, end-employment-window, handover, handover-menu, end-block, end-block-short, end-block-edit, planned-strip, earlier-window, remove-last-day-confirm, toast). Windows: DESIGN_SYSTEM § 7 simple window, but 560/640 (see Changes). Confirm window: SPEC § 13.7, 400. Status colours SPEC § 4.5.

## Changes to SPEC (as drawn, approved by Ulia)
- Windows **560 / 640** wide, padding **40** (DESIGN_SYSTEM § 7 simple window: 520 / 32) — they hold two-column field grids.
- End block and planned strip radii 16 / 14 (not on the § 8 scale; nearest 16).
- Fields 40 high, required Wine star — as in the sections spec.

## New components
- **EndBlock** (status-pending band inside a card, view + edit).
- **PlannedStrip** (a future change on top of a card, with Open).
- **HandoverRow** (what + count + person picker with "Keep with …"). Also used later by Lifecycle offboarding.

## Open questions
None blocking.

## Tasks for the code
- `TerminateUserRequest`: drop `regrettable`, `confidential`, `endAccessNow`; add `noticeGivenOn` (date), `type` (Voluntary · Involuntary · End of contract), `canBeRehired` (bool), `reason` (text). `reassign` must accept "keep with the person". "Open tasks" includes the leaver’s tasks in Lifecycle processes: on her last day they move to the person picked (the Lifecycle package relies on this); left with her, the process shows "Pick who does it".
- Stop setting ARCHIVED + BLOCKED on termination; create the admins' task "Set {full name} to inactive" on the last day; add the automation action "Set the person to inactive".
- Planned employments (future start date) stored and applied on that date; Earlier list with "how it ended".
- Reason: store one of the ten values of QR4 (or none) per employment change, person-facing; Re-hire writes "Re-hired" by itself. The technical `UserJobChangeReason` values stay internal.
- Durations: years and months ("3y 6m"), months only under a year.

## Built
On the same tab, laid over QE1, QE2, QE5 and QE6. What differs:

- The side margin is the app's 48, not 32, so the tabs start 16 further in and the pill sits higher and further left; field borders, the status badge's icon and weight, and the date icon on the left are the kit's.
- **Fields in the windows are 40**, as the spec says; the measurements show 44.
- **Remove last day** is not offered once the last day has passed; *Set to inactive* on the ended card asks nothing, while the header's ⋯ item still confirms.
- **Images of the real screen:** in `built/`: QE1, QE6 at 1710, on the sample company.
