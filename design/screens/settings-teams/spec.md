---
status: built
screen: settings-teams
owner: Ulia
updated: 2026-12-22
---

# Settings › Teams

Added 2026-12-22 — approved by Ulia (every frame here has a green Done on board "noddo · Settings").

## What it is for
An admin keeps the teams (a matrix next to departments): who leads each and who is in it.

## Where it lives
Settings › Organization › Teams; a team opens its page.

## Layout
- List (TA4): one line per team — name, up to four faces + "+N", then "N people" in a straight column, the lead. Nothing under the name, no descriptions, no kind/type.
- Team page (TE): General (Name, Lead) then Members (job title and department). No "what it's for", no end date.
- Add team (TF1): name, lead, members; people can be in more than one team. Add people (TF2): people already in it are shown but can't be picked.
- Search by a person (TF3) shows the teams they are in, their face first. Nothing found TF4, empty TF5 (the table stays, Add team only inside it), loading TF6, error TF7, view only TF8, AI panel TF9.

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
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/settings-teams/`, every element measured in `../../measurements/settings-teams/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| TA4-CountBeside | A4 · One line: name, up to four faces and +N, the count in a straight line, lead | `images/TA4-CountBeside.png` |
| TE-TeamPage | E · A team’s page — General (name, lead), then Members with job title and department | `images/TE-TeamPage.png` |
| TF1-AddTeam | Add team — name, lead, members; people can be in more than one team | `images/TF1-AddTeam.png` |
| TF2-AddPeople | Add people to a team — people already in it are shown but can’t be picked | `images/TF2-AddPeople.png` |
| TF3-SearchPerson | Search by a person — the teams they are in, their face first | `images/TF3-SearchPerson.png` |
| TF4-NothingFound | Nothing found | `images/TF4-NothingFound.png` |
| TF5-Empty | No teams yet — the table stays, Add team only inside it | `images/TF5-Empty.png` |
| TF6-Loading | Loading | `images/TF6-Loading.png` |
| TF7-Error | Could not load | `images/TF7-Error.png` |
| TF8-ViewOnly | Can see, can’t change — no Add team | `images/TF8-ViewOnly.png` |
| TF9-AIPanel | With the AI panel | `images/TF9-AIPanel.png` |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Add team | header / empty | dialog (TF1) | no |
| Add people | team page | dialog (TF2) | no |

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
- A window with Cancel has no ✕.
- Archive, Delete, Export and the archived list are drawn in `settings-archive-delete`. A member's ✕ on the team page too.
- *Add people* no longer offers rules and dates. The people have no *History*.
