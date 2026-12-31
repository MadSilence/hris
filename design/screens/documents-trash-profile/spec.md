---
status: built
screen: documents-trash-profile
owner: Ulia (design) · drawn with Claude
updated: 2026-12-31
---

# Documents trash on a profile: days left

## What it is for
Whoever manages a person's documents sees how long each deleted file can still be brought back.

## Where it lives
Profile › Documents › Trash. Seen by whoever sees it today; nothing changes in access.

## Layout
The trash as built, with two changes:
- A column **Days left** after Moved to trash, 120 wide, text primary, tabular numbers. Grid: check 16 · Name (rest) · Was in 200 · Moved to trash 140 · Days left 120 · actions 104.
- The hint above the table is one line: "Deleted files stay here for 30 days, then they’re gone".

Component: `DataTable`, `DocumentName`, `RowActionsMenu`, all existing.

## States
| State | What the reader sees | Image |
|---|---|---|
| Normal | "21 days", "8 days", "1 day" | TR1 |
| Empty | trash illustration, "Nothing in the trash", the 30-day line, button **Back to Documents** (primary) 20 under it | TR3 |
| Loading, no results, error, several selected, long name | as in `documents-trash-company` DP5, DP4, DP6, DP7, without the Person column and with Restore in the bar | there |
| No permission | the Trash button is not shown, as today | — |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Back to Documents | empty trash | goes to Documents of the same person | no |
| Restore | row on hover, selection bar | back where it was; toast "{name} restored" | no |
| Delete | row ⋯, selection bar | the window in `documents-trash-company` DP9; toast "{name} deleted" | yes |

## Words
| Where | Text |
|---|---|
| Hint, empty state | Deleted files stay here for 30 days, then they’re gone |
| Column | Days left |
| Cell | {n} days · 1 day |
| Empty | Nothing in the trash |
| Button | Back to Documents |
| Toasts | {name} restored · {n} files restored · {name} deleted · {n} files deleted |

## Values
30 comes from `app.documents.trash-retention-days`, never a fixed text. Days left = whole days until the sweep, counted as the hub trash counts them (`HubRemovedService`), never below 1.

## Changes to SPEC
None.

## New components
None.

## Needs from the backend
Days left (or the date it goes) on each trashed document.

## Frames
Drawn at 1710 × 1112. Every element is measured. Measurements win over the picture; this spec wins over the export. The sidebar, the AI tab and the page around the change are the approved ones and are not part of it.

- `TR1-DaysColumn`: picture `images/TR1-DaysColumn.png` (2×: `../../renders-2x/documents-trash-profile/TR1-DaysColumn@2x.png`), page `export/TR1-DaysColumn.html`, values `../../measurements/documents-trash-profile/TR1-DaysColumn.md`.
- `TR3-Empty`: picture `images/TR3-Empty.png` (2×: `../../renders-2x/documents-trash-profile/TR3-Empty@2x.png`), page `export/TR3-Empty.html`, values `../../measurements/documents-trash-profile/TR3-Empty.md`.

## Built
A profile › Documents › Trash.

- Days left, the one-line hint, the windows and the toasts are shared with the company's trash.
- The selection bar has Download as well, for the files the reader may delete.
- Ask noddo stays in the bar, as on the rest of the tab.
