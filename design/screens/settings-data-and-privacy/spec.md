---
status: built
screen: settings-data-and-privacy
owner: Ulia
updated: 2026-12-31
---

# Settings › Data and privacy

Added 2026-12-31 — approved by Ulia (every frame here has a green Done on board "noddo · Settings").

## What it is for
An admin sets how long the files of people who left are kept, and erases the people who are due.

## Where it lives
Settings › Security › Data and privacy.

## Layout
One sheet: "Keep the files of people who left for N years" (number field, years); "Due for erasure" with See who → the list (DP2): each person, keep one more year or erase; Erase N people? confirm (DP3); after erasing a person is shown as Erased / Kept without a name. Nobody due (DP4). Wrong number of years (DP7).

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
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/settings-data-and-privacy/`, every element measured in `../../measurements/settings-data-and-privacy/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| DP1-Page | Data and privacy — keep the files of people who left for N years | `images/DP1-Page.png` |
| DP2-Due | Due for erasure — the list (See who): keep one more year or erase | `images/DP2-Due.png` |
| DP3-Confirm | Erase 3 people? — the last check | `images/DP3-Confirm.png` |
| DP4-Empty | Due for erasure — nobody is due | `images/DP4-Empty.png` |
| DP5-Loading | Data and privacy — loading | `images/DP5-Loading.png` |
| DP6-Error | Couldn’t load | `images/DP6-Error.png` |
| DP7-Wrong | A wrong number of years | `images/DP7-Wrong.png` |
| DP8-ViewOnly | View only | `images/DP8-ViewOnly.png` |
| DP9-AIPanel | With the AI panel open | `images/DP9-AIPanel.png` |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Save | sheet | saves the years | no |
| See who | Due for erasure | opens the list | no |
| Erase | list | DP3 confirm, then erased | yes |

## Words
Every string: `words.md`. Reuse word for word.

## Values
In `measurements/` with their tokens; spec wins over export, measurements win over pictures. Frames are 1710×1112 (MacBook Air 15); tall frames are whole pages. Check at 1440×932 and 1470×956 too.

## Changes to SPEC
None.

## Open questions
None.

## Note on the sidebar in the pictures
Build with the product's real sidebar and its current order.

---

## Built
- **Where to see it:** Settings › Data and privacy, and *See who* for the people due.
- **Differs from the design:**
  - **The window keeps Cancel**, and the line that documents stay in the trash for 30 days.
  - **It names everything that is kept without a name**: the office and the reason for leaving too.
  - **The count of people due is shown only to those who may erase.**
  - **Search narrows what Erase takes**: a person ticked and then filtered out is not erased.
- Walked in a browser at 1440 wide, not laid over its frames.
