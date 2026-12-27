# Re-hire

status: built
answers: E-3 Re-hire
approved by Ulia: 12–14 Dec 2026
frames: E3-RehireMenu, E3-RehireWindow — drawn at 1710 × 1112

> The frame’s sentence said "his history"; it is now "their history" (noddo holds no gender; rule of 19 Nov: "their").

## What it is for
Brings back a person who left. It starts a new employment in their profile; the earlier one stays in the history.

## Where it lives
The profile of an inactive person › ⋯ menu › Re-hire. A window, centred.

## What to build

- **Re-hire sits in the ⋯ menu**, not as a button next to Edit. Menu of an inactive person: View in org chart · Manage account · Re-hire (frame E3-RehireMenu).
- It is offered for **every** person who left, whatever the "eligible for re-hire" mark says.
- Window "Re-hire {First name}": 640 wide, padding 32, two columns, 24 between rows, 20 between columns, fields 40 high.
- Ten fields, filled in from the last employment: **Start date** · Probation end (empty) · Employment type · Legal entity · Job · Level · Department · Team · Office · Manager (the person picker, with the avatar). No Employee ID and no Work email here.
- Only Start date is required. It carries the star: `*`, weight 600, 4 px after the label, **always Wine #6E1630** (a fixed value, never the accent). The other fields carry no "Optional".
- Every list has "Not set" at the bottom under a divider; an empty field reads "Not set" in tertiary (frame: Level).
- The person comes back as an ordinary employee: roles are given again, not restored.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `E3-RehireMenu` — picture `images/E3-RehireMenu.png` (2×: `../../renders-2x/rehire/E3-RehireMenu@2x.png`), page `export/E3-RehireMenu.html`, values `../../measurements/rehire/E3-RehireMenu.md`.
- `E3-RehireWindow` — picture `images/E3-RehireWindow.png` (2×: `../../renders-2x/rehire/E3-RehireWindow@2x.png`), page `export/E3-RehireWindow.html`, values `../../measurements/rehire/E3-RehireWindow.md`.

The measurements win over the picture; this spec wins over the export.

## States
Drawn: the menu; the window filled in. Re-hire pressed with Start date empty: the field gets the red border and the field error "Pick a start date." under it (the button is never disabled). Saving and a failed save: as every dialog of the profile today. No right to edit employment: the menu has no Re-hire.

## Actions
Re-hire — creates the new employment with these fields and closes the window. Cancel / × / Esc — closes.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- Re-hire
- Re-hire {First name}
- A new employment starts. The earlier one stays in their history.
- Start date
- Probation end
- Pick a date
- Employment type
- Legal entity
- Job
- Level
- Department
- Team
- Office
- Manager
- Not set
- Cancel
- Pick a start date.

## Components
Existing: Dialog, date field with the approved date picker, select, person picker. **New:** the Re-hire window (crop: `components/rehire-window.md`).

## Changes to SPEC
The required star is a fixed Wine #6E1630 (product-wide rule R-1).

## Needs from the backend
New: several employments per person. Re-hire adds one (the ten fields); the earlier one is archived and stays in the history. Later fields of an employment, not in this window: employment status, contract type, notice period, re-hire eligible, termination reason and type, probation status, work schedule.

## Built
- **Earlier service that counts:** the window asks how many years of the earlier employment count towards long service, none unless filled in. The start date does not change.
- **Where to see it:** the profile of an inactive person › ⋯ › Re-hire. Code: `components/modules/organization/modules/profile/components/UserDataHeader/modals/RehireModal/` (the window), `UserDataHeader.tsx` (the menu item); earlier employments are listed on Personal info under Position history (`EmploymentHistoryPanel`).
- **Differs from the design:** fields are the kit's 36 high, not 40. Job lists each title once and Level its levels; "Not set" under Level appears only where the title has a job with no level, because a person holds a job, and a job is a title at a level. Team places one team: a person in several comes back to the first. Set to active stays in the menu for a person made inactive without a last day; a leaver sees only Re-hire.
