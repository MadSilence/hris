---
status: ready
screen: settings-pay-periods
owner: Ulia
updated: 2026-12-31
---

# Settings › Salary › Pay periods

Added 2026-12-31 — approved by Ulia (every frame here has a green Done on board "noddo · Settings").

## What it is for
An admin sets what a pay period is and when it starts.

## Where it lives
Settings › Salary › Pay periods.

## Layout
How often as wide rows, each with a line of what it means and a strip of the month cut into periods: Every week · Every 2 weeks · Twice a month · Every month.
- Every month: the start day on a grid 1–31; hint "A shorter month uses its last day" only when 29, 30 or 31 is picked (PP5).
- Twice a month: two days on the same grid, hint "Pick two days" (PP3).
- Every 2 weeks: day of the week (Mon–Sun) + "First period": "This week, from {date}" / "Next week, from {date}" (PP2). Every week: day of the week only (PP6).
- Under the choice an example block: Now {period}, Next {period}.
Not added: quarter / half-year, pay day, closing a period for edits.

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
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/settings-pay-periods/`, every element measured in `../../measurements/settings-pay-periods/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| OS2-PayPeriods | Every month, from the 1st | `images/OS2-PayPeriods.png` |
| PP5-Day31 | Every month, from the 31st — a shorter month uses its last day | `images/PP5-Day31.png` |
| PP3-Wrong | Twice a month — two days picked on the same grid | `images/PP3-Wrong.png` |
| PP2-Changed | Every 2 weeks — day of the week and which week to start from | `images/PP2-Changed.png` |
| PP6-Weekly | Every week — only the day of the week | `images/PP6-Weekly.png` |
| PPE-Error | Pay periods — couldn’t load | `images/PPE-Error.png` |
| PPL-Loading | Pay periods — loading | `images/PPL-Loading.png` |
| PPV-ViewOnly | Pay periods — view only: no choices or Save | `images/PPV-ViewOnly.png` |
| PPA-AIPanel | Pay periods — AI panel open | `images/PPA-AIPanel.png` |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| How often row | sheet | shows its start fields | no |
| Save | sheet | saves | no |

## Words
Every string: `words.md`. Reuse word for word.

## Values
In `measurements/` with their tokens; spec wins over export, measurements win over pictures. Frames are 1710×1112 (MacBook Air 15); tall frames are whole pages. Check at 1440×932 and 1470×956 too.

## Changes to SPEC
Today the product has only a monthly period with a start day 1–28 — task for Petya: the four frequencies, days 29–31 with the last-day rule, two days for twice a month, week day + first period.

## Open questions
None.

## Note on the sidebar in the pictures
Build with the product's real sidebar and its current order.

---

## Built
*Filled by the code side when the screen is built.*
