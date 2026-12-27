---
status: built
screen: time-off-request-window
owner: Ulia
updated: 2026-12-21
package: Ulia's package of 21 Dec, not kept
---

# Request time off: the wider window, holidays and booked days marked

Board: "noddo · Calendar" › page "★ New — for review". All four frames have a green Done sticky. Frames 1710×1112.
Sidebar in the pictures may be an older copy: build the sidebar as shipped.
The product-wide rules R-1 … R-7 are in `../../rules/`. The frames below were removed once built; they are in Ulia's archive of 21 Dec.

## Frames
- `W3-Divided` — `images/W3-Divided.png`, 2× `renders-2x/W3-Divided@2x.png`, page `export/W3-Divided.html`, values `measurements/W3-Divided.md`
- `TO-A-BookedMarked` — `images/TO-A-BookedMarked.png`, 2× `renders-2x/TO-A-BookedMarked@2x.png`, page `export/TO-A-BookedMarked.html`, values `measurements/TO-A-BookedMarked.md`

The measurements win over the picture; this spec wins over the export.

## W3 · Request time off, the wider window — status: ready
Approved 17 Dec. Replaces the narrow, tall window (it scrolled).
- Window **840** wide, centred. Left: the month calendar **without a frame** (392). A hairline `--border-divider` between the halves. Right: policy (the leave kind picker), the count line ("−{n} working days", "{n} of them come from {next year}"), the balance tile ("{n} days left in {year}"), Note (optional, placeholder "Anything your manager should know").
- The picked range follows the 8 Dec date-range rule (DATE-RANGE-PRODUCT-WIDE).
- **Public holidays are marked** in the calendar: a pale accent circle, number in `--accent-text` (`.rm-d.ph`). They are not counted (fixes EM-4: 21–31 Dec counted 8 days and the person couldn't see why).
- Footer: "Goes to {approver}" with avatar at the left · Cancel · Request {n} days.
- The other form windows (Start a process 760, Log hours, Add a task, End employment) stay as they are. Windows are built exactly as drawn; no width unification (Q-111).

## TO-A · Days you already have off are marked — status: ready
Decided 21 Dec (TO-1: an approved day looked like any other; the clash was reported only after Request).
- In the request calendar, days that already have approved or pending time off show in **that leave's colour** (the leave's light fill, as on the calendar rows) and **can't be picked** (cursor default, no hover).
- Hover on such a day: tooltip "You’re off · {leave name}" and "{dates} · {approved|pending}" (as drawn: "Wed 9 – Fri 11 Dec · approved").
- A key under the calendar: a small square in the leave colour + "Booked".
- A range across booked days follows the rules shipped 11 Dec (T1: a different kind offers the switch; T2: the same kind counts only the new days).

## Changes to SPEC
None.

## Built
- **Where to see it:** Profile › Time off › Request time off.
- **Against the policy:** each broken rule is a red line in the balance box and the button says *Request anyway* (*Save anyway* for an edit); a policy that stops such requests sends nothing. On a policy that asks nobody the line under it says who answers.
- **Differs from the design:** filing or moving somebody else's leave has a *Notify {name}* box, off by default, which the design does not draw.
- **Images of the real screen:** none yet.
