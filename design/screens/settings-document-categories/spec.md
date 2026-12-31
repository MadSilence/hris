---
status: built
screen: settings-document-categories
owner: Ulia
updated: 2026-12-31
---

# Settings › Documents › Categories

Added 2026-12-31 — approved by Ulia (every frame here has a green Done on board "noddo · Settings").

## What it is for
An admin keeps the document categories: expiry date, reminder, who sees new files.

## Where it lives
Settings › Documents › Categories.

## Layout
List (DCE): round icon + name; one header row Name / Expiry date / Reminder / New files; a row opens the category. System category with a lock, reason on hover (DC2). Long name cut with … (DC9).
- New / Edit category window (DC3–DC5): Name · Expiry date None / Optional / Required · "Remind {n} days before" switch, only when there is an expiry date · "For the person, new files are" Hidden / Visible / Uploader decides, each with its icon; no hint texts. Edit has Delete on the left.
- Delete (DC6–DC8): no documents have it / documents have it: keep or move to another category.
- A new company starts with Contract, ID, Payslip, Sick note, Other (DC10). Every category deleted (DC14–DC16): the starter set with a checkbox on each row, all ticked; button "Add all 5", then "Add 4"…; no button when nothing is ticked. Offered only while the company has no categories at all.
- Nothing found (DC18), loading, couldn't load, view only (no Add category, rows don't open), AI panel.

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
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/settings-document-categories/`, every element measured in `../../measurements/settings-document-categories/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| DCE-Sheet | Document categories — the list; a row opens the category | `images/DCE-Sheet.png` |
| DC2-System | A system category — locked, the reason on hover | `images/DC2-System.png` |
| DC6-DeleteEmpty | Delete — no documents have it | `images/DC6-DeleteEmpty.png` |
| DC7-DeleteUsed | Delete — documents have it: keep or move | `images/DC7-DeleteUsed.png` |
| DC8-DeleteMove | Delete — move chosen, no category picked yet | `images/DC8-DeleteMove.png` |
| DC9-LongName | A long name is cut with … | `images/DC9-LongName.png` |
| DC11-Loading | Loading | `images/DC11-Loading.png` |
| DC12-Error | Couldn’t load | `images/DC12-Error.png` |
| DC3-New | New category | `images/DC3-New.png` |
| DC4-NewWrong | New category — no name and a wrong number of days | `images/DC4-NewWrong.png` |
| DC5-Edit | Edit category — the reminder row shows when there is an expiry date; Delete on the left | `images/DC5-Edit.png` |
| DC10-Empty | A new company — the starter categories are already there | `images/DC10-Empty.png` |
| DC13-ViewOnly | View only — no Add category, rows don’t open | `images/DC13-ViewOnly.png` |
| DC14-AllDeleted | Every category deleted — the starter set, all ticked | `images/DC14-AllDeleted.png` |
| DC15-AddFour | One unticked — the button counts what is left | `images/DC15-AddFour.png` |
| DC16-NoneTicked | Nothing ticked — no button; Add category at the top still works | `images/DC16-NoneTicked.png` |
| DC17-AIPanel | Document categories — AI panel open | `images/DC17-AIPanel.png` |
| DC18-NothingFound | Document categories — nothing found | `images/DC18-NothingFound.png` |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Add category | header | opens New category | no |
| Row | list | opens Edit category | no |
| Delete | Edit window | DC6–DC8 | yes |

## Words
Every string: `words.md`. Reuse word for word.

## Values
In `measurements/` with their tokens; spec wins over export, measurements win over pictures. Frames are 1710×1112 (MacBook Air 15); tall frames are whole pages. Check at 1440×932 and 1470×956 too.

## Changes to SPEC
Starter set Contract, ID, Payslip, Sick note, Other (sick notes instead of certificates) — task for Petya. The system category's name on the frames is a placeholder — use the real one.

## Open questions
None.

## Note on the sidebar in the pictures
Build with the product's real sidebar and its current order.

## Built
Settings › Documents › Document categories (`/settings/people/documents`), for whoever manages document categories.

- The expiry date of a category is None, Optional or Required, stored; None clears its reminder. Search, a row that opens the window, Delete in the window, and the five usual categories offered to a company with none.
- A new company starts with the five usual ones.
- Not built: the category that cannot be changed (nothing in the product makes one) and a view without changes (the page has one right, and it is to manage).
- The window keeps Cancel, and the choice of an expiry date does not change the upload windows: a file of a category with None may still be given a date.
