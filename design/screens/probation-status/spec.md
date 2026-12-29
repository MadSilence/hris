# Profile › Employment — probation status

status: built
answers: Q-117.12 (`1-answers/ANSWERS-2026-12-22.md`)
approved by Ulia: 23 Dec 2026
frames: PF1-FailedView, PF2-EditPick, PF3-EditFailed, PF4-ExtendedView — drawn at 1710 × 1112

## What it is for
Probation status follows the end date on its own, and can be set by hand.

## Where it lives
Person profile › Personal info › Employment, the Probation status row (view and Edit).

## What to build

- **In progress** until the end date, then **Passed** on its own.
- In Edit it is a choice: In progress, Extended, Passed or Failed. The menu opens upward when there is no room below (PF2).
- A status set by hand stays; the end date no longer changes it. Under it: "Set by hand, so it stays" (PF3).
- When the end date is moved later, the status turns **Extended** on its own, with "from {old end date}" next to it (PF4).
- Failed: red (declined) pill (PF1). Extended: amber (pending) pill. Passed: green. In progress: neutral.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `PF1-FailedView` — picture `images/PF1-FailedView.png` (2×: `../../renders-2x/probation-status/PF1-FailedView@2x.png`), page `export/PF1-FailedView.html`, values `../../measurements/probation-status/PF1-FailedView.md`.
- `PF2-EditPick` — picture `images/PF2-EditPick.png` (2×: `../../renders-2x/probation-status/PF2-EditPick@2x.png`), page `export/PF2-EditPick.html`, values `../../measurements/probation-status/PF2-EditPick.md`.
- `PF3-EditFailed` — picture `images/PF3-EditFailed.png` (2×: `../../renders-2x/probation-status/PF3-EditFailed@2x.png`), page `export/PF3-EditFailed.html`, values `../../measurements/probation-status/PF3-EditFailed.md`.
- `PF4-ExtendedView` — picture `images/PF4-ExtendedView.png` (2×: `../../renders-2x/probation-status/PF4-ExtendedView@2x.png`), page `export/PF4-ExtendedView.html`, values `../../measurements/probation-status/PF4-ExtendedView.md`.

The measurements win over the picture; this spec wins over the export. Sidebar, AI tab and page shell are the approved ones (`DESIGN_SYSTEM.md` § 5) and are not part of this change.

## States
Loading, empty, error and no permission are those of the approved screen this changes; they don't change.

## Actions
Pick a status in Edit → Save.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- Probation status
- In progress
- Extended
- Passed
- Failed
- from {date}
- Set by hand, so it stays

## Components
Existing: status pill, select menu.

## Changes to SPEC
None.

## Needs from the backend
Task: add Extended and Failed probation statuses, Extended set on its own when the end date moves later, and a "set by hand" flag.

## Built
- **Where:** a profile › Personal info › Employment (`PersonalInfoContainer/components/ProbationStatus`).
- **Differs from the design:** picking "In progress" hands the status back to the dates. The row shows only when the person has a
  probation.
- **Laid over its frames** at 1710 × 1112; 1470 × 956 not compared.
