---
status: built
screen: profile-edit-and-save
owner: Ulia
updated: 2026-12-22
---

# Profile — Edit button and save bar

Added 2026-12-22 — approved by Ulia (every frame here has a green Done on board "noddo · Profile").

## What it is for
The profile's floating Edit button and its edit-mode save bar take the same shape as the Settings save bar.

## Where it lives
Every profile tab that can be edited (Personal info, Employment, Bank details, Payroll…).

## Layout
- **Edit** (QA02b): a rectangle, radius 14 (`--radius-canvas-bar`), white, 1 px border, shadow-3, 48 high, in its place bottom right (right 40, bottom 28). Not round any more.
- Edit mode (QA04, QA05, QE1b): the floating bar centred under the card: **Cancel** (ghost, left) · **"{n} changes"** · **Save** (primary). From the moment Edit is pressed the bar shows (Cancel leaves edit mode); "{n} changes" appears after the first change. The page blurs under the bar's lower half (see FIXES SB-1).



## States
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/profile-edit-and-save/`, every element measured in `../../measurements/profile-edit-and-save/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| QA02b-EditRect | Edit button: a rectangle (radius 14), same place on the right — used on every profile tab | `images/QA02b-EditRect.png` |
| QA04-Edit | 8 · Edit pressed: every field of every section opens at once, in the same places. Where Edit was — Cancel and Save. Empl | `images/QA04-Edit.png` |
| QA05-Changed | 9 · Two fields changed (Job and Office): under each changed field a quiet line with the old value crossed out and Undo. | `images/QA05-Changed.png` |
| QE1b-EditActions | 2 · Edit pressed (the page is scrolled to the end of the card): at the bottom of Employment two actions appear — Add new | `images/QE1b-EditActions.png` |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Edit | bottom right | edit mode | no |
| Cancel with changes | bar | asks (existing discard dialog) | yes |
| Save | bar | saves; toast | no |

## Words
Every string of every frame: `words.md` (English, sentence case, as drawn). Reuse them word for word.

## Values
All values are in `measurements/` with their tokens; the spec wins over the export, measurements win over pictures. Frames are drawn at 1710×1112 (MacBook Air 15); tall frames are whole pages.

## Changes to SPEC
- Same as SB-1.

## Open questions
None.

## Note on the sidebar in the pictures
The sidebar in these frames is a stand-in: build with the product's real sidebar and its current order (Organization · Calendar · Attendance · Company hub · Documents · Lifecycle · Salary · Reviews · Forms · Reports · Agents & flows).

---

## Built
Laid over the frames at 1710 × 1112 in the main states and windows; 1470 × 956, loading, error and the AI panel not compared. Differences from the frames:
- The bar has a place for a refusal from the server, which is not drawn.
