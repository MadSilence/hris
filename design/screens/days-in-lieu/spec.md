# Days in lieu — a day for a holiday on a day off

status: built
answers: P3 (`1-answers/ANSWERS-2026-12-23.md`)
approved by Ulia: 23 Dec 2026
frames: PH-130-DayInLieuRule, TT-45a-DaysInLieu, TT-46a-DaysInLieuPage, TT-46b-DaysInLieuChange — drawn at 1710 × 1112

## What it is for
"People get a day to take later" really gives a day: it goes to a Days in lieu balance.

## Where it lives
Public holidays › own calendar › Details (rule); Settings › Time off (policy).

## What to build

- Rule hint: "Days off are the days your company does not work. / Each such holiday adds 1 day to their Days in lieu balance. / They ask for it like any other time off." (PH-130).
- noddo makes the **Days in lieu** policy (Vacation) as soon as one calendar uses the rule. List row: "1 day · for each holiday on a day off", people, "3 months · to use each day" (TT-45a).
- Policy page: figures 1 day / 3 months / people / Paid; line "Made by noddo for holidays that fall on a day off"; Days row has no Change (calendars give the days); Balance "Each day can be used for 3 months, as {country}’s law says. A day not used in time is gone."; no Turn off, no Archive; only Duplicate in the header (TT-46a).
- Balance › Change: "How long can people use each day?" — As the law says (default; follows the law) · Your own time ("Use each day within [6] months after the holiday"; never less than the law; hint "{country}’s law asks for at least {n} months. A day not used in time is gone.") · No limit (TT-46b).

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `PH-130-DayInLieuRule` — picture `images/PH-130-DayInLieuRule.png`, page `export/PH-130-DayInLieuRule.html`, values `measurements/PH-130-DayInLieuRule.md`.
- `TT-45a-DaysInLieu` — picture `images/TT-45a-DaysInLieu.png`, page `export/TT-45a-DaysInLieu.html`, values `measurements/TT-45a-DaysInLieu.md`.
- `TT-46a-DaysInLieuPage` — picture `images/TT-46a-DaysInLieuPage.png`, page `export/TT-46a-DaysInLieuPage.html`, values `measurements/TT-46a-DaysInLieuPage.md`.
- `TT-46b-DaysInLieuChange` — picture `images/TT-46b-DaysInLieuChange.png`, page `export/TT-46b-DaysInLieuChange.html`, values `measurements/TT-46b-DaysInLieuChange.md`.

The measurements win over the picture; this spec wins over the export. Sidebar, AI tab and page shell are the approved ones (`DESIGN_SYSTEM.md` § 5) and are not part of this change.

## States
Loading, empty, error and no permission are those of the approved screen this changes; they don't change.

## Actions
Save → the period applies to new days.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- Each such holiday adds 1 day to their Days in lieu balance.
- They ask for it like any other time off.
- Days in lieu
- for each holiday on a day off
- to use each day
- Made by noddo for holidays that fall on a day off
- How long can people use each day?
- As the law says
- Changes when the law does
- Your own time
- More than the law, never less
- No limit
- Days never run out
- Use each day within
- months after the holiday
- Kept until taken

## Components
Existing: policy page, wizard window, picture cards (day strip).

## Changes to SPEC
None.

## Needs from the backend
Task: the "day to take later" rule grants 1 day per holiday on a day off into Days in lieu; per-day expiry, default from the country law.

## Built
- **Where to see it:** Settings › Public holidays › your own calendar › Details; Settings › Time off › Days in lieu.
- **Differs from the design:**
  - **"As the law says" is offered only where the law names a time.** That is Luxembourg today, 3 months. Everywhere else *No limit* is chosen
    and *Your own time* says "As many months as you give"; the hint asks to check the law.
  - With calendars of several countries, each calendar's days follow its own country, and the policy says that days from the other calendars
    never run out.
  - Your own time is at most 60 months.
  - A copy of the policy is an ordinary one: it gives no days for holidays.
  - A company that has no Vacation category gets a category Days in lieu.
- **Laid over its frames** at 1710 × 1112; 1470 × 956 not compared.
