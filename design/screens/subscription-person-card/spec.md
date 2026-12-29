# Subscription — your person at noddo, without a booking link

status: built
answers: E-5
approved by Ulia: 12–14 Dec 2026
frames: E5-WriteAnytime — drawn at 1710 × 1112

## What it is for
The card of the noddo person on the Subscription page, when that person has no booking account set up.

## Where it lives
Settings › Subscription › the person card.

## What to build

- Fallback only: the second line reads "Questions, setup, a quick tour — write anytime." and the card has one link, "Write a message" (mail icon). No "Book a call".
- When the noddo person has booking set up, the card keeps both links as approved.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `E5-WriteAnytime` — picture `images/E5-WriteAnytime.png` (2×: `../../renders-2x/subscription-person-card/E5-WriteAnytime@2x.png`), page `export/E5-WriteAnytime.html`, values `../../measurements/subscription-person-card/E5-WriteAnytime.md`.

The measurements win over the picture; this spec wins over the export.

## States
Loading, empty, no results, error and no permission are the ones of the approved screen this frame changes — they do not change. Long names cut with … as on that screen.

## Actions
Write a message — opens the message window (as today).

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- Your person at noddo
- Questions, setup, a quick tour — write anytime.
- Write a message

## Components
Existing: the person card.

## Changes to SPEC
None.

## Needs from the backend
None.

## Built
- **Where to see it:** Settings › Subscription, the person card, when that person has no booking link.
- **Differs from the design:** not known: the local person has a booking link, so only the card with both links was seen.
- **Images of the real screen:** none yet.
