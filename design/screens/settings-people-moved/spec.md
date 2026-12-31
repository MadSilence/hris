---
status: built
screen: settings-people-moved
owner: Ulia (design) · drawn with Claude
updated: 2026-12-31
---

# People moved: a toast

## What it is for
After Move people, the next question ("Archive Backend?") opens at once. The toast says the first step is done.

## Where it lives
Settings › a department, team, office, legal entity or job › Archive or Delete › Move people.

## Layout
The usual toast, bottom left, 24 from the sidebar and 24 from the bottom, green tick. It stands above the dim, beside the open window (`DESIGN_SYSTEM.md`: a toast stands over an open dialog). Crop: `../../components/MovedToast@2x.png`. The counts on the page behind the window drop to 0 at the same moment.

## States
| When | Text |
|---|---|
| People moved to another place | 9 people moved to Engineering |
| One person | 1 person moved to Engineering |
| "Leave them without a department" (office, legal entity, job) | 9 people are now without a department |
| "Take them out of this team" | 9 people taken out of {team} |
| It failed | no toast; the error stays in the Move window, as today |

No Undo: moving back is another move.

## Actions
None.

## Words
As in States.

## Changes to SPEC
None.

## New components
None.

## Frames
Drawn at 1710 × 1112. Every element is measured. Measurements win over the picture; this spec wins over the export. The sidebar, the AI tab and the page around the change are the approved ones and are not part of it.

- `MV1-MovedToast`: picture `images/MV1-MovedToast.png` (2×: `../../renders-2x/settings-people-moved/MV1-MovedToast@2x.png`), page `export/MV1-MovedToast.html`, values `../../measurements/settings-people-moved/MV1-MovedToast.md`.

## Built
- **Where to see it:** Settings › a department, team, office, legal entity or job with people › Archive or Delete › Move people. Code: `components/modules/settings/shared/EndPlace/`.
- **Differs from the design:** nothing.
- **Images of the real screen:** none yet.
