---
status: built
screen: org-chart-no-title
owner: Ulia
updated: 2026-12-11
---

# Org chart — a person with no job title

## What it is for
A card with nothing under the name keeps its usual size and says so. Approved 11 Dec (variant B; the short card was rejected). Replaces QA OC-L3's "shrink" suggestion and board OC18 on this point.

## Where it lives
Organization › Org chart, people view.

## Frames
| Frame | Size | What it shows (board title, word for word) |
|---|---|---|
| `OF1-NoTitleCard` — `export/OF1-NoTitleCard.html`, `images/OF1-NoTitleCard.png` | 1710×1112 | 1 · Org chart, a person with no job title or department: the card keeps its usual size and says "No job title yet" in grey |

## Layout
Same card size as everyone; under the name "No job title yet" 13/18 --text-tertiary where the job title goes; department line empty.

## States
States this change does not touch stay exactly as the built screen and its approved spec.

| State | What the reader sees | Image |
|---|---|---|
| No title | OF1 | OF1-NoTitleCard |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| — | — | As built | — |

## Words
Every string is in `words.md` next to this spec (word for word from the frames). Sample names and dates are sample data.

## Values
See measurements. Exact values of every element (position, size, font, colour with its token, border, radius, padding, gap, shadow, icon by Hugeicons name): `measurements/org-chart-no-title/<frame>.md`.

## Changes to SPEC
None.

## New components
None.

## Open questions
None.

---

## Built
- **Where to see it:** Sidebar › Organization › Org chart, people view. Code: `components/modules/organization/orgChart/components/PersonCard/`.
- **Differs from the design:** Nothing.
- **Images of the real screen:** in `built/`: OF1 at 1440 and 1470.
