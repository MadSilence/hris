# Change schedule — "{First name} logs hours"

status: built
answers: AT-1a, D-2
approved by Ulia: 12–14 Dec 2026
frames: AT1-LogsHoursOn, AT1-LogsHoursOff — drawn at 1710 × 1112

## What it is for
Says whether a person’s hours are counted at all. Off means the person has no Attendance anywhere.

## Where it lives
Profile › Attendance › Change schedule window: one row at the bottom, above the buttons.

## What to build

- One row: the label "{First name} logs hours" (14/20 500) and a switch on the right. No second line, no hint.
- On for every schedule that exists today.
- Off, once saved: from that moment the person has no Attendance — the tab, the My time widget, "My attendance" in the account menu and the reminders go at once; they are not a row on the Attendance page and not in the export (answer D-2).
- It can be turned back on only in Settings › Attendance (`settings-attendance-who-logs`), because the tab that holds this window is gone.
- Hours the person already logged are **kept, never deleted** (Ulia, 14 Dec): hidden with the rest of their Attendance, and back when Attendance is turned on again.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `AT1-LogsHoursOn` — picture `images/AT1-LogsHoursOn.png` (2×: `../../renders-2x/change-schedule-logs-hours/AT1-LogsHoursOn@2x.png`), page `export/AT1-LogsHoursOn.html`, values `../../measurements/change-schedule-logs-hours/AT1-LogsHoursOn.md`.
- `AT1-LogsHoursOff` — picture `images/AT1-LogsHoursOff.png` (2×: `../../renders-2x/change-schedule-logs-hours/AT1-LogsHoursOff@2x.png`), page `export/AT1-LogsHoursOff.html`, values `../../measurements/change-schedule-logs-hours/AT1-LogsHoursOff.md`.

The measurements win over the picture; this spec wins over the export.

## States
On (frame AT1-LogsHoursOn), Off (frame AT1-LogsHoursOff). The rest of the window is as approved.

## Actions
Save schedule — saves the schedule and the switch together, like every other field of this window. No extra confirm was drawn.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- {First name} logs hours
- Save schedule
- Cancel

## Components
Existing: Dialog, Switch.

## Changes to SPEC
None.

## Needs from the backend
A per-person flag "logs hours" (default on), read everywhere Attendance shows: profile tab, Home widget and catalogue, account menu, reminders, Attendance page rows, export, reports.

## Built
- **Where to see it:** Profile › Attendance › Change schedule. Code: `components/modules/attendance/schedule/ChangeScheduleDialog.tsx`.
- **Differs from the design:** no ✕, as every window with a Cancel. Laid over AT1-LogsHoursOn at 1710 × 1112.
- **Images of the real screen:** none yet.
