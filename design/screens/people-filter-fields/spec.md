---
status: ready
screen: people-filter-fields
owner: Ulia
updated: 2026-12-11
---

# People — filter field menu with the usual fields first

## What it is for
The usual fields were buried in an A–Z list. Approved 11 Dec (U10).

## Where it lives
Organization › People › Filter › Add condition › field.

## Frames
| Frame | Size | What it shows (board title, word for word) |
|---|---|---|
| `PF1-FilterFields` — `export/PF1-FilterFields.html`, `images/PF1-FilterFields.png` | 1710×1112 | 2 · People filter — "Pick a field" opens with the usual fields first: Most used (Department · Team · Manager · Status · Office), a hairline, then All fields A–Z. The field itself is the search: typing narrows both lists |

## Layout
"Pick a field" opens: group "Most used" — Department · Team · Manager · Status · Office; a hairline; "All fields" A–Z. The field itself is the search: typing narrows both lists (product rule: a dropdown's field is its search).

## States
States this change does not touch stay exactly as the built screen and its approved spec.

| State | What the reader sees | Image |
|---|---|---|
| Open | PF1 | PF1-FilterFields |
| Typing, nothing found | The product's standard empty line in a searchable dropdown. | — |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Pick a field | Menu | Condition row gets the field | No |

## Words
Every string is in `words.md` next to this spec (word for word from the frames). Sample names and dates are sample data.

## Values
See measurements. Exact values of every element (position, size, font, colour with its token, border, radius, padding, gap, shadow, icon by Hugeicons name): `measurements/people-filter-fields/<frame>.md`.

## Changes to SPEC
None.

## New components
None.

## Open questions
None.

---

## Built
*Filled by the code side when the screen is built.*

- **Where to see it:**
- **Differs from the design:**
- **Images of the real screen:**
