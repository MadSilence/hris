---
status: ready
screen: time-off-over-time-off
owner: Ulia
updated: 2026-12-11
---

# Request time off over days already off

## What it is for
Requesting time off over days that already have time off is no longer a red stop ("You already have time off that overlaps these dates."). Approved 11 Dec (T1, T2; TO-6).

## Where it lives
The Request time off dialog (calendar and profile).

## Frames
| Frame | Size | What it shows (board title, word for word) |
|---|---|---|
| `T1-SickOverLeave` — `export/T1-SickOverLeave.html`, `images/T1-SickOverLeave.png` | 1710×1320 | Time off over time off · A: a different kind over days you already have (sick during a holiday): no red stop — the days you already have show on the calendar, and one choice, “Make them Sick leave” by default; the holiday gets its days back |
| `T2-SameKindOverlap` — `export/T2-SameKindOverlap.html`, `images/T2-SameKindOverlap.png` | 1710×1320 | Time off over time off · B: the same kind over days already booked: no red stop — those days stay as they are, the request counts only the new days, and the button says so |

## Layout
- T1 a different kind over existing days (sick during a holiday): the days already off show lightly tinted in the request calendar; one choice in the dialog — "Make them Sick leave" (default) / "Keep Annual leave"; the first kind gets those days back.
- T2 the same kind over booked days: those days stay as they are; the request counts only the new days, and the button says so (e.g. "Request 3 days").

## States
States this change does not touch stay exactly as the built screen and its approved spec.

| State | What the reader sees | Image |
|---|---|---|
| Different kind | T1 | T1-SickOverLeave |
| Same kind | T2 | T2-SameKindOverlap |
| All days already booked, same kind | Not drawn: keep today's behaviour for a request with no new days. | — |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Make them {kind} / Keep {kind} | Dialog | Choice; default switches to the new kind | No |
| Request | Dialog | Sends; the first kind gets its days back if switched | No |

## Words
Every string is in `words.md` next to this spec (word for word from the frames). Sample names and dates are sample data.

## Values
See measurements (1710×1320). Exact values of every element (position, size, font, colour with its token, border, radius, padding, gap, shadow, icon by Hugeicons name): `measurements/time-off-over-time-off/<frame>.md`.

## Changes to SPEC
None.

## New components
None.

## Open questions
None.

---

## Built
*Filled by the code side when the screen is built.*

- **Where to see it:** the Request time off window — pick days that already have time off. The days already off are tinted in its calendar (`LeaveMonthGrid`), the block under the balance row is `components/modules/timeOff/BookedDays`.
- **Differs from the design:** booked days in the middle of the picked ones make two requests, so "This request covers" may name two spans; over several other policies at once the second chip reads "Keep them as they are"; a policy without a limit keeps its "No limit" figure. Every day booked already as the same type: the count stays and the request is refused as before.
- **Images of the real screen:** none yet — not walked.
