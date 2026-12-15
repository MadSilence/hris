# Log hours — the block when the day runs over

status: building
answers: AT-4
approved by Ulia: 12–14 Dec 2026
frames: AT4-OverDay, AT4-NotWorkingDay — drawn at 1710 × 1112

## What it is for
Tells the person, before saving, that the time they typed is more than the day asks for — without refusing it.

## Where it lives
Profile › Attendance › Log hours card, under the time rows and the note, above the button.

## What to build

- One quiet block (Surface subtle, radius 12, padding 12 14): a title line 14/20 600 and a second line 13/18 secondary. The same block as the approved overtime frame (`4-icons-remade/screens/attendance-overtime-approval/AT-O1-LogOvertime`).
- Three cases, by company setting and day — see Words.
- A day with no norm (weekend, day off): the card header’s second line reads "Not a working day" instead of "{n} working day".
- The button always logs: "Log {h:mm} hours". Nothing is disabled or refused.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `AT4-OverDay` — picture `images/AT4-OverDay.png` (2×: `../../renders-2x/attendance-overtime-block/AT4-OverDay@2x.png`), page `export/AT4-OverDay.html`, values `../../measurements/attendance-overtime-block/AT4-OverDay.md`.
- `AT4-NotWorkingDay` — picture `images/AT4-NotWorkingDay.png` (2×: `../../renders-2x/attendance-overtime-block/AT4-NotWorkingDay@2x.png`), page `export/AT4-NotWorkingDay.html`, values `../../measurements/attendance-overtime-block/AT4-NotWorkingDay.md`.

The measurements win over the picture; this spec wins over the export.

## States
No overtime: no block. Over, approval off: frame AT4-OverDay. Over, approval on: AT-O1 (approved, 11 Dec). Not a working day: frame AT4-NotWorkingDay. Loading, empty, no results, error and no permission are the ones of the approved screen this frame changes — they do not change. Long names cut with … as on that screen.

## Actions
None new: Log saves the hours; with approval on, the overtime part waits for approval (as shipped 11 Dec).

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- {h:mm} is over your hours
- Overtime needs approval before it’s paid.
- {h:mm} is over the day’s {h:mm}
- It counts as overtime.
- Not a working day
- {Weekday} isn’t a working day
- All {h:mm} count as overtime.
- Log {h:mm} hours
- Cancel

## Components
Existing: the quiet info block of the Log hours card.

## Changes to SPEC
None.

## Needs from the backend
None new.

---

## Built
- **Where to see it:** Profile › Attendance › Log hours (and Edit time) on a day taken past its norm, or on a weekend or holiday: `beyondNormNotice` in `profile/PersonAttendanceTab.tsx`, the block in `profile/AttendanceSideCard.tsx`.
- **Differs from the design:**
  - Only "approval off" is built: overtime approval is parked until the company settings are designed, so "{h:mm} is over your hours · Overtime needs approval before it's paid" never shows.
  - Several picked days: the block has no title and says how many days have no norm or go past it — the frames draw one day only.
  - A day of leave or outside employment also reads "{Weekday} isn't a working day" — it has no norm either.
- **Images of the real screen:** not yet — owed by the walk of the round.
