---
status: built
screen: settings-logs
owner: Ulia
updated: 2026-12-31
---

# Settings › Logs

Added 2026-12-31 — approved by Ulia (every frame here has a green Done on board "noddo · Settings").

## What it is for
An admin finds who changed what and when.

## Where it lives
Settings › Security › Logs.

## Layout
Direction C: lines grouped by day (Today, Yesterday, dates), only the time on each line; columns Time · Who · What · About. A line opens in place: what it was → what it is now (LG5), Details under the change (LG6). Filter opens every filter the log has (LG7); active filter chips go **above** the column names, never under them; filtered list has no lines between rows (LG8). Logins and sessions shown in grey (LG9). Nothing found, nothing recorded yet, loading, couldn't load, AI panel.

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
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/settings-logs/`, every element measured in `../../measurements/settings-logs/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| LG3-ByDay | Logs — grouped by day, one line per action | `images/LG3-ByDay.png` |
| LG5-Opened | A line opened: what it was, what it is now | `images/LG5-Opened.png` |
| LG6-Details | Details shown under the change | `images/LG6-Details.png` |
| LG7-Filter | Filter open: every filter the log has | `images/LG7-Filter.png` |
| LG8-Filtered | Filtered: chips above the column names, no lines between rows | `images/LG8-Filtered.png` |
| LG9-Logins | Logins and sessions shown, in grey | `images/LG9-Logins.png` |
| LG10-NothingFound | Nothing found | `images/LG10-NothingFound.png` |
| LG11-Empty | Nothing recorded yet | `images/LG11-Empty.png` |
| LG12-Loading | Loading | `images/LG12-Loading.png` |
| LG13-Error | Couldn’t load | `images/LG13-Error.png` |
| LG14-AIPanel | With the AI panel open | `images/LG14-AIPanel.png` |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| A line | list | opens before → after in place | no |
| Filter | search row | opens the filter panel; chips above the column names | no |
| Export | header | exports the log as built | no |

## Words
Every string: `words.md`. Reuse word for word.

## Values
In `measurements/` with their tokens; spec wins over export, measurements win over pictures. Frames are 1710×1112 (MacBook Air 15); tall frames are whole pages. Check at 1440×932 and 1470×956 too.

## Changes to SPEC
The filter panel here is not the product's shared filter — Ulia accepted it for now (30 Dec).

## Open questions
None.

## Note on the sidebar in the pictures
Build with the product's real sidebar and its current order.

---

## Built
- **Where to see it:** Settings › Logs.
- **Differs from the design:**
  - **Hidden until asked for are ordinary logins only.** A refused login, a lockout and everything support did are always shown. Export follows the screen.
  - **Device** shows the browser's own line, not "Chrome 131 · macOS 15".
  - **Details** keeps what support needs: the action, who did it and to what, with their ids.
  - **"Done by"** also has the system and integrations.
  - **The second line of a name** stays where something acted for the person: the assistant, an integration, support.
  - Names in the lines are not links.
- Walked in a browser at 1440 wide, not laid over its frames.
