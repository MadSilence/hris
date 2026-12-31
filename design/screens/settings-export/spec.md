---
status: built
screen: settings-export
owner: Ulia
updated: 2026-12-31
---

# Settings › Import and export — Export tab

Added 2026-12-31 — approved by Ulia (every frame here has a green Done on board "noddo · Settings").

## What it is for
An admin exports what is needed, for whom and for which period, and finds earlier exports.

## Where it lives
Settings › Data › Import and export, tab Export.

## Layout
List of earlier exports with **New export** on top (EXA). New export window (EXB): what (checkboxes), who (the product's own people filter, EXC/EXD with chips and how many people), period, format Excel / CSV. Export closes the window and the export gets ready in the list (EXE). Empty (EXF), loading, failed + long names (EXH), couldn't load, AI panel. In the list: no line above the first row or under the last; rows with more air; "Couldn’t export" and "Try again" at one height.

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
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/settings-export/`, every element measured in `../../measurements/settings-export/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| EXA-List | Export tab: earlier exports, New export on top | `images/EXA-List.png` |
| EXB-New | New export pressed: what, who, period, format | `images/EXB-New.png` |
| EXC-Filter | Filter pressed: the product’s own filter | `images/EXC-Filter.png` |
| EXD-Filtered | Filter applied: chips and how many people | `images/EXD-Filtered.png` |
| EXE-Exporting | Export pressed: the window closes, the export gets ready in the list | `images/EXE-Exporting.png` |
| EXF-Empty | No exports yet | `images/EXF-Empty.png` |
| EXG-Loading | Loading | `images/EXG-Loading.png` |
| EXH-FailedLong | An export that failed, and long names | `images/EXH-FailedLong.png` |
| EXI-Error | Couldn’t load | `images/EXI-Error.png` |
| EXJ-AIPanel | With the AI panel open | `images/EXJ-AIPanel.png` |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| New export | header | opens the window | no |
| Export | window | closes; the row gets ready; Download when done | no |
| Try again | failed row | re-runs | no |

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
Where to see it: Settings › Import and export › Export.

What differs from the frames:
- The window keeps its Cancel button, as every other window does now.
- "Couldn't load" uses the shared error block, whose Try again is a secondary button.
- What can be exported depends on the reader's rights; a part they may not export is not offered.
- Somebody else's export has no Download: only its maker takes the file, for seven days, then the row says it is gone.
