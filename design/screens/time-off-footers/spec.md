---
status: built
screen: time-off-footers
owner: Ulia
updated: 2026-12-23
---

# Time off windows — Cancel and the main action together on the right

answers: TO-F (fix)
approved by Ulia: 22 Dec 2026 (rule), frames fixed in place 23 Dec
frames: TB-00-Name, TT-05b-ChangeEdited, TT-25a-EditSaveDraft, TT-28c-BusyAddNobody, TT-28d-BusyAddFew, TT-28i-BusyAddFewDates, TT-35a-BusyEdit, TT-35g-BusyAddErrors, TT-38a-Air13BusyFew-Scaled, TT-38b-Air13BusyFewDates-Scaled — drawn at 1470 × 956 / 1710 × 1112

## What it is for
Product rule of 14 Dec: the footer is "Cancel · {main action}" together on the right; extra actions (Reset, Delete, Test run first…) sit on the left; Cancel alone never stands on the left. These Time off windows had Cancel alone on the left.

## Where it lives
Settings › Time off: the policy wizard (Name step), policy changes, Add a busy time / Edit busy time (also at MacBook Air 13 size, scaled).

## What to build

- Every window footer listed here: Cancel (secondary) · {action} (primary) together on the right, gap 8. Nothing else in these windows changes.
- A "{n} changes" count, where there is one, stays right before Cancel (TT-05b).

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `TB-00-Name` — picture `images/TB-00-Name.png` (2×: `../../renders-2x/time-off-footers/TB-00-Name@2x.png`), page `export/TB-00-Name.html`, values `../../measurements/time-off-footers/TB-00-Name.md`.
- `TT-05b-ChangeEdited` — picture `images/TT-05b-ChangeEdited.png` (2×: `../../renders-2x/time-off-footers/TT-05b-ChangeEdited@2x.png`), page `export/TT-05b-ChangeEdited.html`, values `../../measurements/time-off-footers/TT-05b-ChangeEdited.md`.
- `TT-25a-EditSaveDraft` — picture `images/TT-25a-EditSaveDraft.png` (2×: `../../renders-2x/time-off-footers/TT-25a-EditSaveDraft@2x.png`), page `export/TT-25a-EditSaveDraft.html`, values `../../measurements/time-off-footers/TT-25a-EditSaveDraft.md`.
- `TT-28c-BusyAddNobody` — picture `images/TT-28c-BusyAddNobody.png` (2×: `../../renders-2x/time-off-footers/TT-28c-BusyAddNobody@2x.png`), page `export/TT-28c-BusyAddNobody.html`, values `../../measurements/time-off-footers/TT-28c-BusyAddNobody.md`.
- `TT-28d-BusyAddFew` — picture `images/TT-28d-BusyAddFew.png` (2×: `../../renders-2x/time-off-footers/TT-28d-BusyAddFew@2x.png`), page `export/TT-28d-BusyAddFew.html`, values `../../measurements/time-off-footers/TT-28d-BusyAddFew.md`.
- `TT-28i-BusyAddFewDates` — picture `images/TT-28i-BusyAddFewDates.png` (2×: `../../renders-2x/time-off-footers/TT-28i-BusyAddFewDates@2x.png`), page `export/TT-28i-BusyAddFewDates.html`, values `../../measurements/time-off-footers/TT-28i-BusyAddFewDates.md`.
- `TT-35a-BusyEdit` — picture `images/TT-35a-BusyEdit.png` (2×: `../../renders-2x/time-off-footers/TT-35a-BusyEdit@2x.png`), page `export/TT-35a-BusyEdit.html`, values `../../measurements/time-off-footers/TT-35a-BusyEdit.md`.
- `TT-35g-BusyAddErrors` — picture `images/TT-35g-BusyAddErrors.png` (2×: `../../renders-2x/time-off-footers/TT-35g-BusyAddErrors@2x.png`), page `export/TT-35g-BusyAddErrors.html`, values `../../measurements/time-off-footers/TT-35g-BusyAddErrors.md`.
- `TT-38a-Air13BusyFew-Scaled` — picture `images/TT-38a-Air13BusyFew-Scaled.png` (2×: `../../renders-2x/time-off-footers/TT-38a-Air13BusyFew-Scaled@2x.png`), page `export/TT-38a-Air13BusyFew-Scaled.html`, values `../../measurements/time-off-footers/TT-38a-Air13BusyFew-Scaled.md`.
- `TT-38b-Air13BusyFewDates-Scaled` — picture `images/TT-38b-Air13BusyFewDates-Scaled.png` (2×: `../../renders-2x/time-off-footers/TT-38b-Air13BusyFewDates-Scaled@2x.png`), page `export/TT-38b-Air13BusyFewDates-Scaled.html`, values `../../measurements/time-off-footers/TT-38b-Air13BusyFewDates-Scaled.md`.

The measurements win over the picture; this spec wins over the export. Sidebar, AI tab and page shell are the approved ones (`DESIGN_SYSTEM.md` § 5) and are not part of this change.

## States
Unchanged: these frames were approved in the Time off package (22 Dec); only the footer moved.

## Actions
Unchanged.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- Cancel
- Next
- Save
- Add
- {n} changes

## Components
Existing: window footer.

## Changes to SPEC
None.

## Needs from the backend
None.

## Built

- **Where to see it:** Settings › Time off: the policy wizard, a policy's changes, Assign policy, Add and Edit busy time.
- **Differs from the design:** nothing known.
- **Images of the real screen:** none yet.
