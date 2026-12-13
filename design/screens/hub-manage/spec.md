---
status: built
screen: hub-manage
owner: Ulia
updated: 2026-12-11
---

# Company hub — Manage hub › Settings and Overview tiles

## What it is for
Settings tidied into two columns, the team-lead posting removed; Overview stat tiles fixed. Approved 11 Dec.

## Where it lives
Company hub › Manage hub › Settings and › Overview.

## Frames
| Frame | Size | What it shows (board title, word for word) |
|---|---|---|
| `MS2-TwoColumns` — `export/MS2-TwoColumns.html`, `images/MS2-TwoColumns.png` | 1710×1112 | Manage hub › Settings, tidied (11 Dec) · B: the same cards, block names in a column on the left, so the page uses the width. No team-lead hint: only the people and roles in the field post, always to the whole company (Ulia, 11 Dec) |
| `MS3-OverviewTiles` — `export/MS3-OverviewTiles.html`, `images/MS3-OverviewTiles.png` | 1710×1112 | Manage hub › Overview · the stat tile fix: the number keeps its 36 px size on a 40 px line, and the hint sits 6 px under it, so “0 people” no longer touches “Everyone is on time”. Tile stays 116 high |

## Layout
- MS2 Settings: the same cards; block names in a column on the left, controls on the right, so the page uses the width. No team-lead hint and no team-lead view of Manage hub: only the people and roles picked in the field post, and they always post to the whole company. "Who sees it" on posts and pages stays as is.
- MS3 Overview: stat tile 116 high; the number keeps 36 px on a 40 px line; the hint 6 px under it ("0 people" no longer touches "Everyone is on time").

## States
States this change does not touch stay exactly as the built screen and its approved spec.

| State | What the reader sees | Image |
|---|---|---|
| All | As built, only layout and the tile change. | MS2-TwoColumns, MS3-OverviewTiles |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| — | — | No new actions | — |

## Words
Every string is in `words.md` next to this spec (word for word from the frames). Sample names and dates are sample data.

## Values
Tile 116 high; number 36/40; hint 6 below. Exact values of every element (position, size, font, colour with its token, border, radius, padding, gap, shadow, icon by Hugeicons name): `measurements/hub-manage/<frame>.md`.

## Changes to SPEC
None.

## New components
None.

## Open questions
None.

---

## Built
- **Where to see it:** Sidebar › Company hub › Manage hub › Settings and › Overview. Code: `components/modules/hub/manage/` (`SettingsContainer.tsx`, `OverviewContainer.tsx` — `StatTile`).
- **Differs from the design:** Nothing.
- **Images of the real screen:** in `built/`: MS2 and MS3, each at 1440 and 1470.
