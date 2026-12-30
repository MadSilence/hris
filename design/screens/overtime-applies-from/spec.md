---
status: built
screen: overtime-applies-from
owner: Ulia
updated: 2026-12-30
---

# Payroll: when a change of overtime starts

> Frames, words and measurements: `design/handoffs/2026-12-30/6-answers-part-4/screens/overtime-applies-from/`. Paths below are from there.

## What it is for
The date is asked only when there is something to date.

## Where it lives
Profile › Personal info › Payroll, Edit.

## Frames
Approved by Ulia, 30 Dec 2026. Drawn at 1710 × 1112.

| Frame | State | Files |
|---|---|---|
| B4-09-OvertimeAsIs | Nothing about overtime was changed: no date | `export/B4-09-OvertimeAsIs.html` · `images/B4-09-OvertimeAsIs.png` · `../../renders-2x/overtime-applies-from/B4-09-OvertimeAsIs@2x.png` · `../../measurements/overtime-applies-from/B4-09-OvertimeAsIs.md` |
| B4-10-OvertimeChanged | Overtime pay was changed: the date is there | `export/B4-10-OvertimeChanged.html` · `images/B4-10-OvertimeChanged.png` · `../../renders-2x/overtime-applies-from/B4-10-OvertimeChanged@2x.png` · `../../measurements/overtime-applies-from/B4-10-OvertimeChanged.md` |

## Layout
The shipped Payroll card and its fields; the card and the save bar are context. "Applies from" is a row under the last overtime row, the product's date picker, with the default it has now.

## Behavior
- It appears as soon as Overtime eligible, Paid as, Overtime pay, Time off given or Added to differs from the saved value.
- It goes again when the values are back to the saved ones.
- It does not count as a change of its own: overtime and its date are "1 change".
- "Company default" in the view is `--text-tertiary` (B-1 in FIXES).

## States
| State | What the reader sees |
|---|---|
| Unchanged | No row |
| Changed | The row, and "Different from the company settings. Saved only for {name}" when it is an exception. No period |
| A change is already planned | "This replaces the change planned for {date}", as now |
| No date | The field's own error, as now |
| Loading, error, no permission | As the tab |

## Words
Every string of the frames is in `words.md`. The other cases are in the tables above.

## Changes to SPEC
None.

---

## Built

- **Where to see it:** Profile › Personal info › Payroll, Edit.
- **Differs from the design:**
  - It was in the product already; only the full stop after the line about the exception went.
- **Images of the real screen:** none yet; walked by the assistant beside the frames at 1710.
