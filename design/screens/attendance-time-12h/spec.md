# Log hours — time fields in a US company

status: ready
answers: D-3, AT-6
approved by Ulia: 12–14 Dec 2026
frames: D3-TimeAmPm — drawn at 1710 × 1112

## What it is for
A time is typed, never picked from a list. US companies keep the 12-hour clock; everyone else the 24-hour clock.

## Where it lives
Every time field of Log hours (From, To), and any other time field in the product.

## What to build

- Remove the hour dropdown. The field is a typed field: any hour, any minutes.
- US company: the field reads "9:00" and has a small two-part switch **AM | PM** inside the field on the right: Mist track, the picked half white, 12/16, 24 high. Each field has its own switch.
- Typing "6:30 pm" or "18:30" sets PM by itself.
- Other companies: the same typed field, 24-hour clock, no switch (as approved).

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `D3-TimeAmPm` — picture `images/D3-TimeAmPm.png` (2×: `../../renders-2x/attendance-time-12h/D3-TimeAmPm@2x.png`), page `export/D3-TimeAmPm.html`, values `../../measurements/attendance-time-12h/D3-TimeAmPm.md`.

The measurements win over the picture; this spec wins over the export.

## States
Empty: placeholder as today. Focus: accent border (frame: the To field). Wrong time (To not later than From, or not a time): the existing field error under the field. Loading, empty, no results, error and no permission are the ones of the approved screen this frame changes — they do not change. Long names cut with … as on that screen.

## Actions
Clicking AM or PM changes that field only. Tab moves field → switch → next field.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- From
- To
- AM
- PM
- Add time

## Components
**New:** the AM | PM switch inside a time field (crop and values: `components/time-field-am-pm.md`).

## Changes to SPEC
Adds the in-field AM | PM switch to the time field (only shown for companies on the 12-hour clock).

## Needs from the backend
None (the company’s clock setting exists).
