---
status: built
screen: settings-overtime
owner: Ulia
updated: 2026-12-31
---

# Settings › Attendance › Overtime (new page)

Added 2026-12-31 — approved by Ulia (every frame here has a green Done on board "noddo · Settings").

## What it is for
An admin sets the company's overtime rule; one person's own rule stays in their profile under Payroll.

## Where it lives
Settings › Attendance › Overtime.

## Layout
People can work overtime (switch) · Overtime needs approval (switch) · Given back as: Paid / Time off / Not paid (cards).
- Paid: Multiplier ("An hour of overtime pays {1.5} × the hourly rate") or Fixed amount ("in total" for the hour). Percent is not offered.
- Time off: hours off for an hour of overtime, and the time off policy it goes to (shown with its colour dot). When that policy counts in days, a day = the person's own working day length (their personal schedule, else the company's working day), not a fixed 8 hours (Ulia, 31 Dec).
- Off (OV4): nothing else is shown. Hint: "For one person, change it in their profile, under Payroll".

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
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/settings-overtime/`, every element measured in `../../measurements/settings-overtime/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| OV1-Paid | Overtime — paid, with a multiplier | `images/OV1-Paid.png` |
| OV2-Fixed | Overtime — paid as a fixed amount for each hour | `images/OV2-Fixed.png` |
| OV3-TimeOff | Overtime — given back as time off: how much, and to which policy | `images/OV3-TimeOff.png` |
| OV4-Off | Overtime turned off: nothing else is shown | `images/OV4-Off.png` |
| OVL-Loading | Overtime — loading | `images/OVL-Loading.png` |
| OVE-Error | Overtime — couldn’t load | `images/OVE-Error.png` |
| OVV-ViewOnly | Overtime — view only: no switches, fields or Save | `images/OVV-ViewOnly.png` |
| OVA-AIPanel | Overtime — AI panel open | `images/OVA-AIPanel.png` |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Switches / cards | sheet | show the matching fields | no |
| Save | sheet | saves | no |

## Words
Every string: `words.md`. Reuse word for word.

## Values
In `measurements/` with their tokens; spec wins over export, measurements win over pictures. Frames are 1710×1112 (MacBook Air 15); tall frames are whole pages. Check at 1440×932 and 1470×956 too.

## Changes to SPEC
New page and new data — task for Petya (company overtime rule; the profile Payroll rule already exists).

## Open questions
None.

## Note on the sidebar in the pictures
Build with the product's real sidebar and its current order.

## Built
Settings › Time › Overtime, `/settings/time/overtime`. Walked in a browser at 1440 wide, not laid over its frames.

Differs from the frames:
- no switch for approval: approval belongs to a leave type;
- a rate is shown as a multiplier, the way the rule keeps it;
- when a change is already planned, the page edits that change and says when it starts;
- leave types have no colour dot.
