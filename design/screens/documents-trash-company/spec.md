---
status: built
screen: documents-trash-company
owner: Ulia (design) · drawn with Claude
updated: 2026-12-31
---

# Documents: one trash for the company

## What it is for
A file deleted by mistake can be found without knowing whose profile it was on, and the documents of a deleted profile can still be opened for 30 days, as the Delete profile window promises.

## Where it lives
Sidebar › Documents, **Trash {n}** in the row of the search, left of Request (DP0). It opens in place: Documents › Trash.
- Seen by whoever may manage documents (the same right that opens the trash on a profile, `checkManage`). A person sees only files of people they manage documents for.
- Files of a deleted profile: only those who may manage documents for the whole company.
- With nothing in the trash the link is not shown. TR3 and DP3 are what you see after the last file goes while you are on the page.

## Layout
1. Title "Documents", line "Everything you can see, from every profile".
2. Search, 260 wide.
3. "Documents › Trash" with "{n} files", then the 30-day line.
4. Table without a frame. Grid: check 16 · Name (rest) · Person 260 · Was in 200 · Moved to trash 140 · Days left 120 · actions 104. Newest first.

**Person** is the avatar 22 and the full name, a link to the profile. When the profile is deleted: "Deleted profile", tertiary, no avatar, no link. The name is not kept: the log keeps none either.

Components: `DataTable`, `DocumentName`, `UserChip`, `SelectionBar`, `RowActionsMenu`, `EmptyState`, `ErrorState`, all existing.

## States
| State | What the reader sees | Image |
|---|---|---|
| Way in | "Trash 5" on the Documents page | DP0 |
| Normal | files of people and of deleted profiles together | DP1 |
| Empty | "Nothing in the trash", the 30-day line, Back to Documents (primary). No search | DP3 |
| No results | "Nothing called “contrakt”" / "Try a different word" | DP4 |
| Loading | search, trail and header at once, skeleton rows | DP5 |
| Error | "We couldn’t load the trash" / "Nothing is lost. Try again in a moment." / Try again, primary | DP6 |
| Several selected, long name | bar with "2 selected", Select all 5, Download, Delete, ×; a long name ends in … | DP7 |
| AI panel open | the page narrows, no column leaves | DP8 |
| Deleting | the question | DP9 |
| No permission | no Trash link; the address opens the one no-access page | — |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Trash {n} | Documents | opens the trash in place; Back returns to the list | no |
| Restore | on hover, a file whose person is here | back on that profile, where it was; toast "{name} restored" | no |
| Download | on hover, a file of a deleted profile | downloads the file | no |
| Delete | row ⋯ | DP9, then toast "{name} deleted" | yes |
| Restore in the bar | shown only when every selected file has a person | restores them all; toast "{n} files restored" | no |
| Delete in the bar | several selected | "Delete 2 files?" / "They’re deleted and can’t be undone"; toast "{n} files deleted" | yes |

A file of a deleted profile has no Restore: there is no profile to go back to.

## Words
| Where | Text |
|---|---|
| Link | Trash |
| Trail | Documents › Trash · {n} files · 1 file |
| Line | Deleted files stay here for 30 days, then they’re gone |
| Header | Name · Person · Was in · Moved to trash · Days left |
| Person | Deleted profile |
| Bar | {n} selected · Select all {n} · Restore · Download · Delete |
| Row | Restore · Download · Delete |
| Window | Delete {name}? · It’s deleted and can’t be undone · Cancel · Delete |
| Window, several | Delete {n} files? · They’re deleted and can’t be undone |
| Empty | Nothing in the trash · Back to Documents |
| No results | Nothing called “{query}” · Try a different word |
| Error | We couldn’t load the trash · Nothing is lost. Try again in a moment. · Try again |
| Toasts | {name} restored · {n} files restored · {name} deleted · {n} files deleted |

## Values
Window: 480 wide, radius 24, padding 32, title 20/28 600, text 15/22 `--text-secondary`, buttons 24 under the text. Selection bar and skeleton as on the Documents tab (T05, T16).

## Changes to SPEC
None.

## New components
None.

## Needs from the backend
- `GET` the company's trash: trashed documents the reader may manage, with their person or none, folder name, date moved, days left; search by name.
- Documents of a deleted profile stay listed. Today the owner column clears when the person goes (`UserDeleteService`), so no list returns them.
- Download and purge for a document without an owner, checked against the company-wide right. Today `DocumentTrashService` checks the right against the owner.
- Restore without an owner is refused.

## Frames
Drawn at 1710 × 1112. Every element is measured. Measurements win over the picture; this spec wins over the export. The sidebar, the AI tab and the page around the change are the approved ones and are not part of it.

- `DP0-DocumentsTrashLink`: picture `images/DP0-DocumentsTrashLink.png` (2×: `../../renders-2x/documents-trash-company/DP0-DocumentsTrashLink@2x.png`), page `export/DP0-DocumentsTrashLink.html`, values `../../measurements/documents-trash-company/DP0-DocumentsTrashLink.md`.
- `DP1-CompanyTrash`: picture `images/DP1-CompanyTrash.png` (2×: `../../renders-2x/documents-trash-company/DP1-CompanyTrash@2x.png`), page `export/DP1-CompanyTrash.html`, values `../../measurements/documents-trash-company/DP1-CompanyTrash.md`.
- `DP3-TrashEmpty`: picture `images/DP3-TrashEmpty.png` (2×: `../../renders-2x/documents-trash-company/DP3-TrashEmpty@2x.png`), page `export/DP3-TrashEmpty.html`, values `../../measurements/documents-trash-company/DP3-TrashEmpty.md`.
- `DP4-TrashNoResults`: picture `images/DP4-TrashNoResults.png` (2×: `../../renders-2x/documents-trash-company/DP4-TrashNoResults@2x.png`), page `export/DP4-TrashNoResults.html`, values `../../measurements/documents-trash-company/DP4-TrashNoResults.md`.
- `DP5-TrashLoading`: picture `images/DP5-TrashLoading.png` (2×: `../../renders-2x/documents-trash-company/DP5-TrashLoading@2x.png`), page `export/DP5-TrashLoading.html`, values `../../measurements/documents-trash-company/DP5-TrashLoading.md`.
- `DP6-TrashError`: picture `images/DP6-TrashError.png` (2×: `../../renders-2x/documents-trash-company/DP6-TrashError@2x.png`), page `export/DP6-TrashError.html`, values `../../measurements/documents-trash-company/DP6-TrashError.md`.
- `DP7-TrashSelected`: picture `images/DP7-TrashSelected.png` (2×: `../../renders-2x/documents-trash-company/DP7-TrashSelected@2x.png`), page `export/DP7-TrashSelected.html`, values `../../measurements/documents-trash-company/DP7-TrashSelected.md`.
- `DP8-TrashWithAI`: picture `images/DP8-TrashWithAI.png` (2×: `../../renders-2x/documents-trash-company/DP8-TrashWithAI@2x.png`), page `export/DP8-TrashWithAI.html`, values `../../measurements/documents-trash-company/DP8-TrashWithAI.md`.
- `DP9-TrashDelete`: picture `images/DP9-TrashDelete.png` (2×: `../../renders-2x/documents-trash-company/DP9-TrashDelete@2x.png`), page `export/DP9-TrashDelete.html`, values `../../measurements/documents-trash-company/DP9-TrashDelete.md`.

## Built
Documents › **Trash {n}** (`/documents?view=trash`), for whoever manages other people's documents; the address answers anybody else with the no-access page.

- One table for the company and a profile. A file remembers the name and icon of its folder from the moment it is deleted, so a deleted profile's files still say where they were.
- A person whose personal data was erased reads as a deleted profile too.
- Download in the bar is offered for any selection the reader may delete, and a selection of more than 200 is sent in parts.
- While it loads, the 30-day line is a skeleton: the number comes with the list.
- The selection bar is the one of the Documents tab: the cross leads.
- The Delete window has today's size; its words and buttons are as drawn.
