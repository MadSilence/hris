---
status: ready
screen: settings-document-folders
owner: Ulia
updated: 2026-12-31
---

# Settings › Documents › Folders (new page)

Added 2026-12-31 — approved by Ulia (every frame here has a green Done on board "noddo · Settings").

## What it is for
A company sets folders every person gets in Documents; a folder can take a category so files with it land there by themselves.

## Where it lives
Settings › Documents › Folders.

## Layout
List (FD3): folder icon in its colour, name, "Files that land here" ("Category: {name}" or "No category" — FD7); the name column takes the free room, the category column (300) sits on the right (FD8). Hint under the list: "Every person gets these folders, and more can be added in a person’s profile".
- New folder (FD4) = the approved folder window from the Documents board (T03) taken as is — tile with the tab, Name, eight colours, sixteen icons — plus "Files with this category land here"; subtitle "In every person’s documents". × only, no Cancel.
- Edit folder (FD5): same window, "Delete folder" on the left. Delete (FD6): "Delete {name}?" / "The folder goes from every person’s Documents. The files in it stay, out of a folder." + Delete folder.
- Every folder deleted (FD9, FD10): starter set with checkboxes (Contracts, Personal documents, Payslips, Sick notes), "Add all 4" / "Add 3".
- Nothing found (FD15), loading, couldn't load, view only, AI panel.

Rules for every Settings page (Ulia, 17–31 Dec):
- Settings pages never autosave. Save is always shown and just says "Save"; saving shows the nodding ring inside the button, then "All changes are saved." beside it.
- Top-left is the nested trail of the whole path (Settings › …); Settings titles keep their own big custom size in the accent colour — never resize them.
- Every button that creates something starts with the plus icon (add-01). Every dropdown field is its own search.
- Windows open centred and close with the × only — no Cancel button (WX-1 in FIXES.md); × / Esc / a click outside closes at once, no "Save your changes?" on top of a window.
- Success toasts: green check, no period.
- Empty, nothing-found and error states sit in the centre of the free area (of the page or of the sheet, as drawn). "Couldn't load": only the message, and Try again is the primary (accent) button.
- View only: the page as is without the actions the person can't do (never a disabled button); values as text, field names lighter (tertiary) than values.
- With the AI panel open the content re-centres in the space left; widgets never stretch.
- Lists: one header row with column names written once; hairline rows, no line above the first row or under the last.

## States
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/settings-document-folders/`, every element measured in `../../measurements/settings-document-folders/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| FD3-FoldersSort | Document folders — the folders every person gets; each takes a category | `images/FD3-FoldersSort.png` |
| FD4-NewFolderSort | New folder — the approved folder window from a profile plus the category that lands here | `images/FD4-NewFolderSort.png` |
| FD5-Edit | Edit folder — the same window; Delete folder on the left | `images/FD5-Edit.png` |
| FD6-Delete | Delete folder — it goes from everyone’s Documents; the files stay | `images/FD6-Delete.png` |
| FD7-NoCategory | A folder without a category — files go there only by hand | `images/FD7-NoCategory.png` |
| FD9-Starter | Every folder deleted — the starter set, all ticked | `images/FD9-Starter.png` |
| FD10-StarterThree | One unticked — the button counts what is left | `images/FD10-StarterThree.png` |
| FD11-Loading | Loading | `images/FD11-Loading.png` |
| FD12-Error | Couldn’t load | `images/FD12-Error.png` |
| FD13-ViewOnly | View only — no Add folder, rows don’t open | `images/FD13-ViewOnly.png` |
| FD8-LongName | A long name — the name column takes the room, the category column on the right | `images/FD8-LongName.png` |
| FD14-AIPanel | Document folders — AI panel open | `images/FD14-AIPanel.png` |
| FD15-NothingFound | Document folders — nothing found | `images/FD15-NothingFound.png` |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Add folder | header | New folder window | no |
| Row | list | Edit folder | no |
| Delete folder | Edit window | FD6 | yes |

## Words
Every string: `words.md`. Reuse word for word.

## Values
In `measurements/` with their tokens; spec wins over export, measurements win over pictures. Frames are 1710×1112 (MacBook Air 15); tall frames are whole pages. Check at 1440×932 and 1470×956 too.

## Changes to SPEC
New function — task for Petya: company folders added to every person's Documents (new and existing people); a folder's category routes new files with that category into it; deleting a company folder removes it from everyone and leaves the files out of a folder.

## Open questions
None.

## Note on the sidebar in the pictures
Build with the product's real sidebar and its current order.

---

## Built
*Filled by the code side when the screen is built.*
