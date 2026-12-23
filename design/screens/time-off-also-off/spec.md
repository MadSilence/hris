---
status: built
screen: time-off-also-off
owner: Ulia
updated: 2026-12-23
---

# Request time off — also off on these days

answers: Q-124 (`1-answers/ANSWERS-2026-12-22.md`)
approved by Ulia: 23 Dec 2026
frames: AO1-Team, AO2-Department, AO3-Nobody, AO4-WithLimit — drawn at 1710 × 1112

## What it is for
When asking for time off, the person sees who else is off on those days.

## Where it lives
Time off › Request time off window, under the balance.

## What to build

- Group "Also off on these days" with a Team / Department switch (seg2).
- Team: the person's team and their manager ("Your manager") (AO1). Department: everyone in the department off then, each with their team (AO2).
- Rows: avatar, name, team, dates on the right.
- If nobody is off, the group is not shown at all (AO3).
- With the busy-days warning, the warning comes first and the list under it (AO4).

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `AO1-Team` — picture `images/AO1-Team.png` (2×: `../../renders-2x/time-off-also-off/AO1-Team@2x.png`), page `export/AO1-Team.html`, values `../../measurements/time-off-also-off/AO1-Team.md`.
- `AO2-Department` — picture `images/AO2-Department.png` (2×: `../../renders-2x/time-off-also-off/AO2-Department@2x.png`), page `export/AO2-Department.html`, values `../../measurements/time-off-also-off/AO2-Department.md`.
- `AO3-Nobody` — picture `images/AO3-Nobody.png` (2×: `../../renders-2x/time-off-also-off/AO3-Nobody@2x.png`), page `export/AO3-Nobody.html`, values `../../measurements/time-off-also-off/AO3-Nobody.md`.
- `AO4-WithLimit` — picture `images/AO4-WithLimit.png` (2×: `../../renders-2x/time-off-also-off/AO4-WithLimit@2x.png`), page `export/AO4-WithLimit.html`, values `../../measurements/time-off-also-off/AO4-WithLimit.md`.

The measurements win over the picture; this spec wins over the export. Sidebar, AI tab and page shell are the approved ones (`DESIGN_SYSTEM.md` § 5) and are not part of this change.

## States
Loading, empty, error and no permission are those of the approved screen this changes; they don't change.

## Actions
Switch Team / Department.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- Also off on these days
- Team
- Department
- Your manager

## Components
Existing: seg2 switch, person row.

## Changes to SPEC
None.

## Needs from the backend
Who in the team / department is off on given dates (respecting what the person may see).

## Built

- **Where to see it:** Time off › Request time off, under the balance.
- **Differs from the design:**
  - When nobody of the team is off but somebody of the department is, the group opens on Department; Team then says "Nobody in the team is off".
  - For a request filed for somebody else the manager is "Their manager".
  - Hidden while a busy time stops the days: they cannot be asked for.
- **Images of the real screen:** none yet.
