---
status: building
screen: draft-badge
owner: Ulia
updated: 2026-12-11
---

# One Draft badge for the whole product

## What it is for
"Draft" looks the same everywhere. Approved 11 Dec (DR1, DR2; DR-1).

## Where it lives
Agents & flows cards, automation editor, report editor, Company hub pages, Lifecycle templates — every place "Draft" shows.

## Frames
| Frame | Size | What it shows (board title, word for word) |
|---|---|---|
| `DR1-Draft-in-list` — `export/DR1-Draft-in-list.html`, `images/DR1-Draft-in-list.png` | 1710×1112 | Draft · one badge everywhere: the status badge “Draft” — white, 1 px dashed #9C9CA3, text #45454A, pencil icon 14, 24 high like Active and Paused (SPEC § 4.5, StatusBadge “draft”). Here on an Agents & flows card |
| `DR2-Draft-everywhere` — `export/DR2-Draft-everywhere.html`, `images/DR2-Draft-everywhere.png` | 1710×760 | Draft · the same badge in every place it appears today: Agents & flows, automation editor, report editor, Company hub pages, Lifecycle templates |

## Layout
The status badge "draft" (SPEC § 4.5, StatusBadge): white, 1 px dashed #9C9CA3, text #45454A, pencil icon 14, 24 high like Active and Paused. Replaces every other Draft pill/tag/text.

## States
States this change does not touch stay exactly as the built screen and its approved spec.

| State | What the reader sees | Image |
|---|---|---|
| All | Same badge in every place. | DR1-Draft-in-list, DR2-Draft-everywhere |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| — | — | None | — |

## Words
Every string is in `words.md` next to this spec (word for word from the frames). Sample names and dates are sample data.

## Values
From SPEC § 4.5 and measurements. Exact values of every element (position, size, font, colour with its token, border, radius, padding, gap, shadow, icon by Hugeicons name): `measurements/draft-badge/<frame>.md`.

## Changes to SPEC
None — uses SPEC § 4.5 as written.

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
