---
status: built
screen: documents-tab
owner: Ulia
updated: 2026-11-17
---

# Documents tab on a profile — what exists, redesigned (V2, M3, T01–T26)

## What it is for
Whoever manages a person's documents opens their Documents tab to find, upload, sort, move, rename and trash their files. The person opens their own tab to see the files visible to them and to upload their own. This round redraws what exists today. It adds no new capability except folder icons and colours, column hiding and renaming in the preview.

## Where it lives
Profile → **Documents** tab (`/people/:id/documents`). The tab's rights are unchanged: "edit this person's documents" sees everything; the person sees only files visible to them (T18).

## Layout
The parts, top to bottom:

1. **Toolbar.**
   - Left: Search, 260 wide (§ 13.3).
   - Right: **Trash**, a secondary button with a label, then **Add**, the accent button.
   - Add opens: Upload files · New folder.
2. **Folders.**
   - A label: "Folders 4".
   - A row of folder tiles, Drive-style, above the files, never as rows in the list. Each tile has its icon in the folder's colour (tag palette, § 4.7), the name, "N files", and ⋯.
3. **View switch.**
   - `SegmentedControl`: Not in a folder · All documents · Starred (★). The Expiring view comes from `documents-expiry`.
   - Each segment carries a count. "Not in a folder" is the default.
4. **The list.** A table with no frame (product rule): only the header row and hairlines, § 13.5.
   - Columns: checkbox · Name (file-type tile 28 + name; the star after the name when starred) · Category (`TagChip`) · Who can see ("Visible" with an eye / "Hidden" with a crossed eye) · Uploaded · quick actions on hover (Download, Star, ⋯).
   - Every column sorts (T19–T21). A column shows its arrow on hover.
5. **Column picker (T22–T23).** A columns icon at the end of the header row. Name always stays. The icon is tinted while a column is hidden. The choice is remembered per person.
6. **Selection bar (T05b).** It sits right above the list, under the folders: white, 48 high, radius 10, hairline, shadow and border tinted with the company colour (Changes to SPEC).
   - Content: checkbox · "3 selected" · divider · "Select all 7" … Download · Move to… · Who can see · Star · divider · Move to trash · ×.
7. **Preview (V2-Preview, T25–T26).** A dialog, 960 wide.
   - Header: tile, name, star, and a meta line (category · who can see).
   - The PDF stage.
   - Footer: Move to trash on the left, apart; Download on the right.
   - One click on the name turns it into a field: Enter saves, Esc or a click outside cancels. On hover the name gets a soft background.
8. **Upload (M3).** A dialog, 800 wide.
   - Left: drop zone and file list with progress.
   - Right: Folder · Category · Who can see (`SegmentedControl`).
   - Footer: Cancel · Upload.

## States
| State | What the reader sees | Image |
|---|---|---|
| Loading | Skeleton in the real shape: folder tiles and the table rows, with shimmer (§ 12) | T16-Loading |
| Empty (nothing yet) | `EmptyState` "documents" in the vertical centre: "No documents yet" + Upload files / New folder; the whole tab takes a drop | T12-Empty; T13-FolderEmpty for an empty folder |
| No results | `EmptyState` "no-results": "Nothing called “contrakt”" / "Try a different word." / "Search looks in every folder." Folders hide while searching | T14-Search, T15-NoResults |
| Error | `ErrorState` "something-broke": "We couldn’t load the documents" / "Nothing is lost. Try again in a moment." + Try again | T17-Error |
| No permission | The tab isn't shown to someone without rights; the person on their own tab sees no hidden files and no Who can see column | T18-OwnView |
| Normal | V2-List, V2-Starred, T01-Folder, T19–T21 sorted | V2-*, T01, T19–T21 |
| Long content | A long name ends in … and keeps its star (V2-PreviewLong); a 90-character name in the list (V2-List row 6); 28 files in a folder | V2-PreviewLong, V2-List |
| Dragging | The tab becomes a drop zone; letting go opens Upload with the files in it | T07-Drop |
| Uploading | Per-file progress; a refused file says why and stays out ("Uploaded file type is not allowed") | T08-Uploading, M3-ManyFiles |
| Trash | Opens like a folder: Documents › Trash; Restore on hover, Delete forever in ⋯ (confirms); no Add | T10-Trash, T11-TrashEmpty |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Upload files | Add menu / drop | M3 opens with the files | no |
| New folder | Add menu | T03: name, one of eight colours, an icon | no |
| Folder ⋯ | tile | Upload here · Rename · Icon and color · — Delete folder | Delete folder confirms; its files go to the trash (T04) |
| Move to… | row ⋯ / selection bar | T06: the folders with icons; New folder right there | no |
| Who can see | row ⋯ / bar | Visible / Hidden | no |
| Move to trash | row ⋯ / bar / preview | Trashed at once; toast with Undo (T09) | no (Undo) |
| Delete forever | Trash ⋯ | Erased | yes (`destructive-confirm`) |
| Restore | Trash row hover | Back where it was | no |
| Rename | ⋯ (T24) or the name in the preview (T26) | Dialog: the name selected, the extension outside the field | no |
| Hide columns | header columns icon | Toggle per column; remembered per person | no |
| Sort | header | Toggles direction; files with no category go last | no |

## Words
Every string: `words.md`. The key ones:
- **Views:** "Not in a folder", "All documents", "Starred".
- **Toolbar and empty state:** "Trash", "Add", "Upload files", "New folder", "No documents yet", "Contracts, IDs and certificates live here.", "Drop files here or upload them."
- **Visibility and selection:** "Visible", "Hidden", "3 selected", "Select all 7".
- **Rename and trash:** "Rename", "Move to trash", "Delete forever", "Restore", "Nothing in the trash", "Deleted files wait here." "You can restore them any time."

## Values
- Folder tile: radius card (§ 8), Mist fill, icon tile 40 white.
- Row: 48 high, header 40 (§ 13.5).
- File-type tiles: 28, radius control, tag-palette bg/bar per type (§ 4.7).
- Preview dialog: 960; Upload dialog: 800 (§ 13.7, DESIGN_SYSTEM § 7 "Dialogs are white").

## Changes to SPEC
- **The selection bar** sits above the list it acts on, white, 48 high, radius 10, a hairline, and its border and shadow are tinted with the company colour. This contradicts DESIGN_SYSTEM § 7 (Mist, in the toolbar's place) and SPEC § 7 ("shadows are never tinted"). Owner's decision, 17 Nov 2026 (product-wide rule).
- **Lists of records have no frame** (product rule, Documents first).
- **Folder colours** use the tag palette with eight colours; folder icons come from Hugeicons.

## New components
- **FolderTile** — icon in colour, name, count, ⋯.
  - States: default, hover, menu open, drop target.
  - Used in Documents. It could be used elsewhere where folders appear.
- **ColumnPicker** — a header icon and a menu of checkboxes. Could be used for any table.
- **InlineRename** — the editable title in the preview. Could be used for any preview title.

## Open questions
None blocks this.

## Built
*Filled by the code side when the screen is built.*

- **Where to see it:** a person's profile → Documents —
  `components/modules/organization/modules/profile/modules/personalDocuments` (`PersonalDocumentsContainer`,
  `PersonalDocumentsFolderCard` = FolderTile, `FolderLookDialog`, `PersonalDocumentsFilesTable`); the shared pieces
  `components/ui/ColumnPicker`, `components/ui/InlineRename`, `components/ui/SelectionBar`. Built 2026-11-18, walked in the built-in browser the same day (`(claude)/HISTORY.md` § "Documents").
- **Differs from the design:**
  - **The Upload dialog (M3)** is built as drawn (800 wide, two columns, per-file progress, a refused file kept with
    why), and so are dropping onto a folder tile and the tile's drop-target state (`UploadDocumentForm.tsx`,
    `PersonalDocumentsFolderCard.tsx` `onDropFiles`) — documents batch 11, 2026-11-18, not yet seen in a visible window.
  - **Folder icons** are T03's sixteen (R15, 2026-11-23, below); the colours are the package's eight.
  - **All documents** heads a group with the folder its files sit in — the root's, or a nested one under its own name
    (the root listing names every folder a file sits in, `folderNames`; 2026-11-19, not yet seen on screen). A nested
    folder heads its own group, not its root folder's.
  - The Expiring view (`documents-expiry`) is always in the switch, "Expiring 0" included (since 2026-11-20, X2).
- **An empty folder for a reader who may not upload** (2026-11-19, F5.1): one line, no buttons and no "Drop files here or use Add".
- **The selection bar takes the view tabs' row** (2026-11-20, the owner): at the root, while rows are selected, the bar stands where Loose · All · Starred were, so the list does not move under the pointer; clearing brings the tabs back. Inside a folder (no tabs row) it still sits above the list.

- **The designers' package of 2026-11-19, built 2026-11-20** (`(claude)/HISTORY.md` § "Documents"), not yet seen
  in a browser:
  - **No card around the tab** (DT5); the files table is fixed-width as X01-List, the name takes the rest and cuts with
    … with its full name on hover, so it fits a 1440 window (DT30). Size is off by default and stays in the column
    picker (DT10); the columns are Category · Expires · Who can see · Uploaded (DT27); dates in grey, an empty category
    "—"; the star only in the row's end (DT23); Starred has a Folder column (DT22).
  - **One click opens a document** (the owner's A11; DS18, DT29's file half): the double click is gone, Enter still
    opens, the checkbox, Download, the star and ⋯ keep their own clicks; on row hover the name lifts like a person
    chip's (white, level-1 shadow). Shared pieces in `components/modules/signing/components/DocumentPieces.tsx`
    (file-type tile, view label with its count pill, the name, Who can see, the sorted header).
  - The **file-type tile** 28 in the type's tag colour (DT9); the **view switch** with count pills, radius 6, Starred
    and Expiring with their icons (DT8); **"Expiring 0" is always there** (X2) and the switch stays in every view
    while the person has any file (DT31); an empty Starred is V2b, "Nothing starred yet" (DT33).
  - Row ⋯ in S01-Menu's order, 230 wide, Who can see › "Hidden from Reza" / "Visible to Reza" as two plain items with a
    tick, and a toast saying the change (DT11, DT12). **Download stays in ⋯ as well as on hover** (AQ-15, blocked).
  - Empty tab, empty folder, no results and error per T12, T13, T15, T17 — the shared EmptyState centred, no frame,
    the words from words.md; the error hides the toolbar (DT1–DT4, DT25, DT32). Loading per T16 (DT26).
  - The Drive-style folder tile with its tab, the icon in the folder colour's bar shade, the count in secondary (DT7).
  - New folder (T03) and Icon and color are one dialog: a live tile, Name (new folder), eight round colour dots,
    icon tiles in rows of eight (DT6, DT20). **Sixteen icons, built 2026-11-23** (the owner's R15, `(claude)/DECISIONS.md`
    § "Design system and UI consistency"): T03's set in its order — folder, signature, ID card, wallet,
    education, certificate, calendar, person, star, lock, chart, clock, mail, laptop, checklist, hourglass
    (`FOLDER_ICONS` in `PersonalDocumentsFolderCard`). The keys stored before (briefcase, shield, heart, file, book,
    building, people) still draw as they did; they are no longer offered. No data change.
  - Move to… is T06's list with counts, the current one ticked, New folder in the footer (DT21).
  - Inside a folder the trail is 18/26 with the folder's tile and "4 files" (DT29). **The chevron that opens the
    folder's menu from the trail is not built.**
  - Trash per T10/T11: "Documents › Trash" with the count, the hint, a frameless table Name · Was in · Moved to trash
    (`DocumentDTO.deletedAt`, new), Restore on hover, Delete forever in ⋯; searched by the toolbar's field (DT18, DT19).
  - Preview: the file-type tile, a meta line with icons ("In the Identity folder" or the category · "Visible to Reza" ·
    the upload date), the expiry as its own amber or red strip (X7), the stage radius 16 with no border, Move to trash
    in red (DT16). Zoom and page count stay as the shared viewer draws them (AQ-11 for the count).
  - Upload: "Upload documents" / "To Reza Karimi's documents", × to close, Folder · Category (optional) · Valid until
    · Who can see with the person's first name, the hint under Hidden, a required date said under Valid until (X8);
    Cancel stays live while files go up (DT15). The drop zone and file rows are still today's (DT14 was counted
    built; the board's round upload icon and "Drop files here / or choose them" are only in the request's upload).
  - Request in the toolbar has its icon (DT28).
- **Not built this round:** the × inside the search field (DT24 — `SearchBox` has none; the shared field is not
  changed here, so "Clear search" stays as the way out); the selection bar's tint and order (DT13 was already built);
  the menu's accent hover (DT11 — the kit's menu, product-wide); (the toast's place over the content and its accent Undo, DT17, was built product-wide on 2026-11-23 —
  `lib/feedback/undoToast`, `AppShell`'s Toaster); the 24 between the tab row and the toolbar (`ProfileShell` keeps
  its 32, batch 3's T1).

### Built 2026-11-30 (`FIXES_AND_FOUNDATION_PLAN.md` B11) — not walked yet
- **DT11, the menu's accent hover**, in the kit's menu and so product-wide: the item under the pointer or the keys is
  accent-subtle with its label and its icon in the accent; a dangerous item stays red.
- **DT24** was built product-wide on 2026-11-23 (`SearchBox`'s ×; "Clear search" left the empty states, C10).
- **Not built:** DT5's 24 between the tab row and the toolbar — Time off and Notes draw 40 under the same tab row and
  `ProfileShell` keeps one gap (32) for every tab, so the number is a question.

### Built 2026-11-30 (the owner's answer to DT5) — not walked yet
- **DT5: one gap under the profile's tab row, 40, for every tab** — the owner's call between Documents' 24 and Time
  off's and Notes' 40. `ProfileShell` gives it (`pb-10`, the system's 40); Notes' own 8 on top is gone, so it is 40
  there too. No other tab adds space of its own above its content.



---

# Round of 8 Dec 2026 — drag into a folder, a new folder while uploading (D1–D4)


## Documents — drag a file into a folder; a new folder while uploading

Added 2026-12-08 — approved by Ulia (frames D1–D4). Built on the existing documents-tab screens (upload M3, move T06, list V2). Full description: `handoffs/2026-12-08-answers-and-documents/FIXES-documents.md`.

### States
| State | Frame |
|---|---|
| Upload dialog, Folder menu open, ends with "New folder…" | D1 |
| New folder typed in the Folder field | D2 |
| Dragging an uploaded file onto a folder tile | D3 |
| Dropped: toast "Moved to {Folder}" + Undo | D4 |
Empty name / existing name errors are text only (see FIXES); every other state of the tab is as built.

---

### Built
- Drag: a row (or the selection it belongs to) drags onto a folder tile — the row at 40 %, a ghost (file-type tile + name, or "3 files"), the tile in `--accent-subtle` with a 1.5 dashed `--accent-ring` line drawn around the folder and its tab. A drop moves through the batch Move (Move to…'s permission), the toast "Moved to {Folder}" with Undo puts each file back into the folder it came from. Esc or a drop elsewhere cancels; a file already in that folder is left alone. Not offered while searching.
- Upload: the Folder menu ends with "New folder…" (accent, dashed plus tile) past a hairline; the field becomes a focused name field with the folder icon, the hint and "Pick an existing one". On Upload: "Name the folder" / "There’s already a folder called {name}" under the field; the folder is made in the folder open now, then the files go into it; a retry of failed files reuses it. The drop zone is 220 high.
- The new folder takes the plain folder and gray, which is what New folder gives today — "the first unused" look does not exist in the code (open with the designers).

### Icons drawn by hand on the board — use these Hugeicons
- D1 "New folder…" plus in the dashed tile → `PlusSignIcon` 16.
- D2 folder icon in the name field → `Folder01Icon` 16, `--text-tertiary`.
- D4 toast tick → `Tick02Icon` 12 (in the green success circle, as every success toast).
- D3 the dashed outline around the folder shape is an SVG path, not an icon: 1.5 px dashed `--accent-ring` following the tile and its tab.

### Words of this round

### Words — documents-tab

Every visible string per frame, top to bottom, as drawn (the sidebar is left out; in dialog frames the page behind the scrim is listed too, marked as such where it matters). English, sentence case. The spec’s Words rules apply.

#### D1-UploadFolderMenu
_D1 · Upload: the Folder menu ends with “New folder…”_

- MA
- Meryem Alaoui
- Manager
- Team
- With us
- Senior product designer
- Tomas Petrauskas
- TP
- Design
- 2 y 4 m
- Edit
- Public profile
- Personal info
- Documents
- Time off
- Salary
- Attendance
- Forms
- Reviews
- Tasks
- Notes
- Search
- Trash
- Add
- Folders
- 4
- Contracts
- 4 files
- Identity
- 3 files
- Payslips
- 28 files
- Training
- 2 files
- Not in a folder
- 7
- All documents
- 44
- Starred
- Name
- Category
- Who can see
- Uploaded
- Passport.pdf
- Visible
- 3 Feb 2024
- Employment contract.pdf
- 14 Jul 2024
- Offer letter.docx
- 2 Jul 2024
- Equipment handover.xlsx
- —
- Hidden
- 15 Jul 2024
- Photo for the badge.jpg
- 10 Jul 2024
- Confirmation of completed onboarding training — information security and data protection 2026.pdf
- 20 Jul 2024
- Old certificates.zip
- Certificates
- 9 Sep 2025
- Upload documents
- To Meryem Alaoui’s documents
- Drop files here
- or
- choose them
- Visa 2026.pdf
- 1.1 MB
- Residence card — both sides.jpg
- 2.3 MB
- Folder
- New folder…
- (optional)
- No category
- Hidden from Meryem
- Visible to Meryem
- Only people with access to Meryem’s documents see them.
- Cancel
- Upload 2 files

#### D2-UploadNewFolder
_D2 · New folder typed right in the Folder field; created with the upload_

- MA
- Meryem Alaoui
- Manager
- Team
- With us
- Senior product designer
- Tomas Petrauskas
- TP
- Design
- 2 y 4 m
- Edit
- Public profile
- Personal info
- Documents
- Time off
- Salary
- Attendance
- Forms
- Reviews
- Tasks
- Notes
- Search
- Trash
- Add
- Folders
- 4
- Contracts
- 4 files
- Identity
- 3 files
- Payslips
- 28 files
- Training
- 2 files
- Not in a folder
- 7
- All documents
- 44
- Starred
- Name
- Category
- Who can see
- Uploaded
- Passport.pdf
- Visible
- 3 Feb 2024
- Employment contract.pdf
- 14 Jul 2024
- Offer letter.docx
- 2 Jul 2024
- Equipment handover.xlsx
- —
- Hidden
- 15 Jul 2024
- Photo for the badge.jpg
- 10 Jul 2024
- Confirmation of completed onboarding training — information security and data protection 2026.pdf
- 20 Jul 2024
- Old certificates.zip
- Certificates
- 9 Sep 2025
- Upload documents
- To Meryem Alaoui’s documents
- Drop files here
- or
- choose them
- Visa 2026.pdf
- 1.1 MB
- Residence card — both sides.jpg
- 2.3 MB
- Folder
- Salaries
- New folder — it’s created with the upload.
- Pick an existing one
- (optional)
- No category
- Hidden from Meryem
- Visible to Meryem
- Only people with access to Meryem’s documents see them.
- Cancel
- Upload 2 files

#### D3-DragToFolder
_D3 · Drag an uploaded file onto a folder tile: the tile is the drop target_

- MA
- Meryem Alaoui
- Manager
- Team
- With us
- Senior product designer
- Tomas Petrauskas
- TP
- Design
- 2 y 4 m
- Edit
- Public profile
- Personal info
- Documents
- Time off
- Salary
- Attendance
- Forms
- Reviews
- Tasks
- Notes
- Search
- Trash
- Add
- Folders
- 4
- Contracts
- 4 files
- Identity
- 3 files
- Payslips
- 28 files
- Training
- 2 files
- Not in a folder
- 7
- All documents
- 44
- Starred
- Name
- Category
- Who can see
- Uploaded
- Passport.pdf
- Visible
- 3 Feb 2024
- Employment contract.pdf
- 14 Jul 2024
- Offer letter.docx
- 2 Jul 2024
- Equipment handover.xlsx
- —
- Hidden
- 15 Jul 2024
- Photo for the badge.jpg
- 10 Jul 2024
- Confirmation of completed onboarding training — information security and data protection 2026.pdf
- 20 Jul 2024
- Old certificates.zip
- Certificates
- 9 Sep 2025
- PDF

#### D4-Moved
_D4 · Dropped: the file leaves the list, the count grows, toast “Moved to Payslips” with Undo_

- MA
- Meryem Alaoui
- Manager
- Team
- With us
- Senior product designer
- Tomas Petrauskas
- TP
- Design
- 2 y 4 m
- Edit
- Public profile
- Personal info
- Documents
- Time off
- Salary
- Attendance
- Forms
- Reviews
- Tasks
- Notes
- Search
- Trash
- Add
- Folders
- 4
- Contracts
- 4 files
- Identity
- 3 files
- Payslips
- 29 files
- Training
- 2 files
- Not in a folder
- 6
- All documents
- 44
- Starred
- Name
- Category
- Who can see
- Uploaded
- Employment contract.pdf
- Visible
- 14 Jul 2024
- Offer letter.docx
- 2 Jul 2024
- Equipment handover.xlsx
- —
- Hidden
- 15 Jul 2024
- Photo for the badge.jpg
- 10 Jul 2024
- Confirmation of completed onboarding training — information security and data protection 2026.pdf
- 20 Jul 2024
- Old certificates.zip
- Certificates
- 9 Sep 2025
- Moved to Payslips
- Undo
