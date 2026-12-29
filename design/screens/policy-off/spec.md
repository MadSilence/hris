# Time off — a turned-off policy

status: built
answers: U2, O2 (`1-answers/ANSWERS-2026-12-23.md`)
approved by Ulia: 23 Dec 2026
frames: TT-42a-ListOff, TT-03f-TurnOff — drawn at 1710 × 1112

## What it is for
Turned off = nothing is granted and nothing can be requested; days already earned and approved time off stay.

## Where it lives
Settings › Time off list; Turn off window.

## What to build

- In the list the row stays in its category: grey dot, name in secondary, grey **Off** pill after the name (TT-42a).
- Turn off window: "{n} people can’t ask for new {policy} and get no new days while it’s off. Days they have and time off they asked for stay." (TT-03f).

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `TT-42a-ListOff` — picture `images/TT-42a-ListOff.png`, page `export/TT-42a-ListOff.html`, values `measurements/TT-42a-ListOff.md`.
- `TT-03f-TurnOff` — picture `images/TT-03f-TurnOff.png`, page `export/TT-03f-TurnOff.html`, values `measurements/TT-03f-TurnOff.md`.

The measurements win over the picture; this spec wins over the export. Sidebar, AI tab and page shell are the approved ones (`DESIGN_SYSTEM.md` § 5) and are not part of this change.

## States
Loading, empty, error and no permission are those of the approved screen this changes; they don't change.

## Actions
Turn on brings it back.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- Off
- {n} people can’t ask for new {policy} and get no new days while it’s off. Days they have and time off they asked for stay.

## Components
Existing: pill.

## Changes to SPEC
None.

## Needs from the backend
An Off state: no accrual, no new requests.

## Built
- **Where to see it:** Settings › Time off: a policy's page › Turn off, and the policy's row.
- **Added:** people can be given a policy that is off; their first days come when it is on again. A year that began while it was off gives
  only what is left of it. A category moves its policies that are off together with those that are on.
- **Laid over its frames** at 1710 × 1112; 1470 × 956 not compared.
