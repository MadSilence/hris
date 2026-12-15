# Profile › Attendance tab — the back link

status: building
answers: D-ii
approved by Ulia: 12–14 Dec 2026
frames: D2-BackLink — drawn at 1710 × 1112

## What it is for
When the tab is opened from the Attendance page, the way back is one link at the very top.

## Where it lives
Person profile › Attendance, opened from a row of the Attendance page.

## What to build

- "‹ Attendance" (chevron-left icon 16 + the word) stands at the very top of the page, above the profile header — exactly as on the approved tab (Attendance board, AT-P03; shipped 11 Dec, re-sent here in `4-icons-remade/screens/attendance-tab-round2/AT-P03-Tab`).
- It is not inside the tab body and not in the tab row.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `D2-BackLink` — picture `images/D2-BackLink.png` (2×: `../../renders-2x/attendance-tab-back-link/D2-BackLink@2x.png`), page `export/D2-BackLink.html`, values `../../measurements/attendance-tab-back-link/D2-BackLink.md`.

The measurements win over the picture; this spec wins over the export.

## States
Loading, empty, no results, error and no permission are the ones of the approved screen this frame changes — they do not change. Long names cut with … as on that screen. Opened any other way (People, org chart, a link): no back link.

## Actions
The link returns to the Attendance page with the same period, tab and view the person came from.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- Attendance

## Components
Existing: the page back link.

## Changes to SPEC
None.

## Needs from the backend
None.

---

## Built
- **Where to see it:** Open a person from a row of Attendance: "‹ Attendance" over the profile header (`profile/BackToAttendance.tsx`, drawn by `ProfileShell`).
- **Differs from the design:**
  - It is the product's back link, so it returns to the page as it was left; its colour is the frame's secondary, not the back link's accent elsewhere.
  - Shown on the Attendance tab only: going to another tab of the profile drops it, as the previous screen is then the tab.
- **Images of the real screen:** not yet — owed by the walk of the round.
