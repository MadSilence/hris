# Attendance — "Logged by {full name}"

status: building
answers: AT-3
approved by Ulia: 12–14 Dec 2026
frames: AT3-LoggedBy — drawn at 1710 × 1112

## What it is for
When someone else logged a time for a person (a manager, an admin), the person sees who.

## Where it lives
Profile › Attendance: (1) the day card, under that time; (2) Logged days, in that day’s row after the note.

## What to build

- Day card: a quiet line "Logged by {full name}" (13/18, tertiary) under the time piece it belongs to.
- Logged days: the same words after the note, tertiary, 16 from the note.
- Nothing is shown when the person logged the time themselves.
- A day whose pieces were logged by different people (Ulia, 14 Dec): it is still marked. In the day card each piece logged by someone else has its own line. In the Logged days row, everyone other than the person is named once: "Logged by Mary Johnson, Peter Brown". The person themselves is never named.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `AT3-LoggedBy` — picture `images/AT3-LoggedBy.png` (2×: `../../renders-2x/logged-by/AT3-LoggedBy@2x.png`), page `export/AT3-LoggedBy.html`, values `../../measurements/logged-by/AT3-LoggedBy.md`.

The measurements win over the picture; this spec wins over the export.

## States
Loading, empty, no results, error and no permission are the ones of the approved screen this frame changes — they do not change. Long names cut with … as on that screen.

## Actions
None (text).

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- Logged by {full name}

## Components
Existing: day card, Logged days table.

## Changes to SPEC
None.

## Needs from the backend
Each time entry keeps who created it; the API returns it when it is not the person.

---

## Built
- **Where to see it:** Profile › Attendance of someone whose time another person logged: the day card (`profile/AttendanceSideCard.tsx`, under each such time) and Logged days (`profile/LoggedDays.tsx`, after the note). The backend already kept and returned the writer (`AttendanceEntryDTO.loggedBy`).
- **Differs from the design:**
  - Nothing in the layout. A writer whose account was deleted is still somebody else: "Logged by a former colleague".
- **Images of the real screen:** not yet — owed by the walk of the round.
