---
status: built
screen: settings-working-hours
owner: Ulia
updated: 2026-12-31
---

# Settings › Attendance › Working hours

Added 2026-12-31 — approved by Ulia (every frame here has a green Done on board "noddo · Settings").

## What it is for
An admin turns Attendance on, sets the company's working day, and lists people with their own schedule or who don't log hours.

## Where it lives
Settings › Attendance › Working hours.

## Layout
One sheet: Attendance switch ("People log the hours they work"); Working day — Workday starts at, Length (hint "Time logged beyond a day’s hours is overtime"); Personal schedules (Add a schedule); People who don't log hours (Add people). Attendance off (WH3): nothing else is shown. A person's own schedule can differ from the company's day.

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
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/settings-working-hours/`, every element measured in `../../measurements/settings-working-hours/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| OS1-WorkingHours | Working hours — as it opens in a new company | `images/OS1-WorkingHours.png` |
| WH2-Filled | Working hours — people with their own schedule, people who don’t log hours | `images/WH2-Filled.png` |
| WH3-Off | Attendance turned off: nothing else is shown | `images/WH3-Off.png` |
| WHL-Loading | Working hours — loading | `images/WHL-Loading.png` |
| WHE-Error | Working hours — couldn’t load | `images/WHE-Error.png` |
| WHV-ViewOnly | Working hours — view only: no switches, fields or Save | `images/WHV-ViewOnly.png` |
| WHA-AIPanel | Working hours — AI panel open | `images/WHA-AIPanel.png` |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Attendance switch | sheet | off hides the rest | no |
| Add a schedule / Add people | sheet | as drawn | no |
| Save | sheet | saves | no |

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

## Built
Settings › Time › Working hours, `/settings/time/attendance`. Walked in a browser at 1440 wide, not laid over its frames.

Differs from the frames:
- the company's day, the switch and the people who don't log hours are saved by one Save; a person's schedule is saved by its own window;
- × is only on a schedule that has not started: one that has is part of the record;
- the two disputed sentences are not written; the empty lists have neutral words;
- windows keep Cancel; the sheet's side padding is the shared 28, not 32.
