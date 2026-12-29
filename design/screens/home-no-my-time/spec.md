# Home — no My time for a person who doesn’t log hours

status: built
answers: 14 Dec · 2, D-2
approved by Ulia: 12–14 Dec 2026
frames: Q2-Home — drawn at 1710 × 1520

## What it is for
A person whose hours aren’t counted has no attendance anywhere, so they have no My time widget.

## Where it lives
Home.

## What to build

- The My time widget is removed from their Home. The other widgets close up (the frame shows Home without it).
- It is not offered in the widget catalogue (Edit home).
- If they had added it earlier, it disappears by itself. There is no empty state and no "not counted" text.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `Q2-Home` — picture `images/Q2-Home.png` (2×: `../../renders-2x/home-no-my-time/Q2-Home@2x.png`), page `export/Q2-Home.html`, values `../../measurements/home-no-my-time/Q2-Home.md`.

The measurements win over the picture; this spec wins over the export.

## States
Same Home in every other state.

## Actions
None.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- No new words.

## Components
Existing Home widgets.

## Changes to SPEC
None.

## Needs from the backend
The widget list and the catalogue leave out My time for a person with "logs hours" off, and for everyone when the company has Attendance off.

## Built
- **Where to see it:** Home of a person whose hours are not logged; the widget is also missing from Edit home. Code: `components/modules/home/widgets/catalogue.ts`.
- **Differs from the design:** none. Laid over the frame at 1710 × 1112; Attendance is also gone from the person’s menu.
- **Images of the real screen:** none yet.
