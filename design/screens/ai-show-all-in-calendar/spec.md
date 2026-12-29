# noddo AI — "Show all {N} in Calendar"

status: built
answers: C-6
approved by Ulia: 12–14 Dec 2026
frames: C6-ShowAllInCalendar — drawn at 1710 × 1112

## What it is for
The answer to "who’s out" lists the first five people; the link under them must lead where the whole list really is.

## Where it lives
AI panel (and Chat), the answer card for who is out in a period.

## What to build

- The link under the first five reads "Show all {N} in Calendar" (accent, arrow-right icon 14).
- It opens the Calendar on that period (not People).

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `C6-ShowAllInCalendar` — picture `images/C6-ShowAllInCalendar.png` (2×: `../../renders-2x/ai-show-all-in-calendar/C6-ShowAllInCalendar@2x.png`), page `export/C6-ShowAllInCalendar.html`, values `../../measurements/ai-show-all-in-calendar/C6-ShowAllInCalendar.md`.

The measurements win over the picture; this spec wins over the export.

## States
Five or fewer people out: no link.

## Actions
The link opens Calendar with the asked period.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- {N} people are out this week. Here are the first five.
- Show all {N} in Calendar

## Components
Existing: AI answer card (as shipped 9–10 Dec).

## Changes to SPEC
None.

## Needs from the backend
None.

## Built
- **Where to see it:** the assistant's answer to "who's out", when more than five people are: the link under the first five.
- **Differs from the design:** not known: the answer needs the live model, so it is not laid over the frame yet.
- **Images of the real screen:** none yet.
