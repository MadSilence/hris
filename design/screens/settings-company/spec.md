---
status: built
screen: settings-company
owner: Ulia
updated: 2026-12-22
---

# Settings › Company

Added 2026-12-22 — approved by Ulia (every frame here has a green Done on board "noddo · Settings").

## What it is for
An admin sets the company's identity, language and time, and the default public holiday calendar.

## Where it lives
Settings › Company › Company. Edit needs General settings · Manages; View only shows the page without Save (C08).

## Layout
One sheet, three sections; each section = round icon + name on the left, its fields on the right (the Settings page layout):
1. Company identity — Company name (required), Website, Login address (read-only with Copy).
2. Language and time — Language (+ hint), Timezone, Week starts on, Working days (day pills, at least one).
3. Public holidays — Holiday calendar with the round country flag + hint "Everyone gets these, unless their office or they have another calendar."
Save row inside the sheet: status line left ("All changes are saved." / changes), Save right (primary).

Rules for every Settings page (Ulia, 17–22 Dec):
- Settings pages **never autosave**. Changes are kept only by **Save**, which is always shown on the page and just says "Save" (people may press it again to be sure).
- Saving shows noddo's **nodding ring** inside the Save button (never a spinner); then the line beside it says "All changes are saved."
- Ordinary pages keep the Save row **inside the card** (bottom of the sheet). Only long pages (Profile fields, Roles and access) use the floating save bar — see `FIXES.md` SB-1.
- The top-left of a Settings page is a **nested trail** of the whole path (Settings › Offices and legal entities › Vilnius office) — only in Settings; the rest of the product keeps "‹ back".
- Every button that **creates** something starts with the plus icon (`add-01`, 18): Add office, Add team, Add department, Add family… Buttons that don't create (Save, Try again) have none (AP-1).
- Every dropdown field is its own search (DS-1): click → cursor in the field, type to filter, never a search row inside the list.
- Dialogs open centred; the sidebar is dimmed under them too. Only a ✕ when there is no Cancel; a click outside closes a dialog with no unsaved input.
- Success toasts: green check, no period at the end.
- Empty, nothing-found and error states sit in the centre of the free area.
- Could not load: only the message (illustration, title, line, Try again) — no tabs or toolbar.
- View only: the page as is, without the actions the person can't do (no disabled buttons — the action is left out).
- With the AI panel open the content re-centres in the space left; widgets never stretch.

## States
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/settings-company/`, every element measured in `../../measurements/settings-company/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| C01-Company | 1 · Company — as it opens, nothing changed | `images/C01-Company.png` |
| C02-Changed | 2 · Something changed — Save changes appears | `images/C02-Changed.png` |
| C03-Saving | 3 · Saving — the nodding ring in the button, no line beside it | `images/C03-Saving.png` |
| C04-Saved | 4 · Saved | `images/C04-Saved.png` |
| C05-Errors | 5 · Something is missing — company name, working days | `images/C05-Errors.png` |
| C06-Loading | 6 · Loading | `images/C06-Loading.png` |
| C07-Error | 7 · Could not load | `images/C07-Error.png` |
| C08-ViewOnly | 8 · Someone who can see the page but not change it | `images/C08-ViewOnly.png` |
| C09-AIPanel | 9 · With the AI panel open | `images/C09-AIPanel.png` |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Change a field | form | status becomes the unsaved line (C02) | no |
| Save | bottom of the sheet | nodding ring in the button, no line beside it (C03); then "All changes are saved." (C04) | no |
| Save with a missing required field | — | the fields get their errors (C05) | no |
| Copy | Login address | copies the address | no |

## Words
Every string of every frame: `words.md` (English, sentence case, as drawn). Reuse them word for word.

## Values
All values are in `measurements/` with their tokens; the spec wins over the export, measurements win over pictures. Frames are drawn at 1710×1112 (MacBook Air 15); tall frames are whole pages.

## Changes to SPEC
None.

## Open questions
None.

## Note on the sidebar in the pictures
The sidebar in these frames is a stand-in: build with the product's real sidebar and its current order (Organization · Calendar · Attendance · Company hub · Documents · Lifecycle · Salary · Reviews · Forms · Reports · Agents & flows).

---

## Built
Laid over the frames at 1710 × 1112 in the main states and windows; 1470 × 956, loading, error and the AI panel not compared. Differences from the frames:
- The time zone reads "Berlin, UTC+01:00".
- The company's description leaves the page.
- The default holiday calendar can be read, not changed, by somebody without the right to change calendars.
- Somebody else’s save in between: the banner "Somebody else saved this page. Your changes are kept below." above the card, the fields left alone take their values, and the next *Save* goes over theirs. Leaving with changes asks *Save your changes?* · "You have {n} unsaved changes" · Don’t save · Save.
