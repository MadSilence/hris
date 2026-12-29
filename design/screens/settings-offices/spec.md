---
status: built
screen: settings-offices
owner: Ulia
updated: 2026-12-22
---

# Settings › Offices and legal entities

Added 2026-12-22 — approved by Ulia (every frame here has a green Done on board "noddo · Settings").

## What it is for
An admin keeps the list of offices and legal entities, marks the headquarters and attaches holiday calendars, office managers and contract defaults.

## Where it lives
Settings › Company › Offices and legal entities; tabs Offices · Legal entities. Office and legal entity pages open from a row.

## Layout
- List (O01): header "Offices and legal entities" + **Add office** (plus icon) top-right; the tab track; search row; frameless list (hairline rows): name, address, people count. **Headquarters is always first**, a house icon after its name with a "Headquarters" tooltip (no word written).
- Legal entities tab (O02): same list for entities.
- Office page (O03, O04): trail Settings › Offices and legal entities › {office}; sections Details (name, address optional, Headquarters switch, office manager optional, holiday calendar with flag) and People who work there. **No description, no Remote.**
- Legal entity page (O06): name, registration number, registration date, address optional; Contract defaults — default signer and default contract template, shown as defaults that can be changed on any contract.
- Add office / Add legal entity dialogs (O05, O07): only the name is required.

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
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/settings-offices/`, every element measured in `../../measurements/settings-offices/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| O01-Offices | 1 · Offices — the headquarters first, a house after its name, “Headquarters” on hover | `images/O01-Offices.png` |
| O02-LegalEntities | 2 · Legal entities tab | `images/O02-LegalEntities.png` |
| O03-OfficePage | 3 · An office — no description, no Remote; Headquarters switch; holiday calendar | `images/O03-OfficePage.png` |
| O04-OfficePeople | 4 · An office — People who work there | `images/O04-OfficePeople.png` |
| O05-AddOffice | 5 · Add office — without description and Remote | `images/O05-AddOffice.png` |
| O06-LegalEntityPage | 6 · A legal entity — Details | `images/O06-LegalEntityPage.png` |
| O07-AddLegalEntity | 7 · Add legal entity | `images/O07-AddLegalEntity.png` |
| O08-NoOffices | 8 · No offices yet | `images/O08-NoOffices.png` |
| O09-NothingFound | 9 · Search found nothing | `images/O09-NothingFound.png` |
| O10-Loading | 10 · Loading | `images/O10-Loading.png` |
| O11-Error | 11 · Could not load | `images/O11-Error.png` |
| O12-ViewOnly | 12 · Someone who can see an office but not change it | `images/O12-ViewOnly.png` |
| O13-AIPanel | 13 · With the AI panel open | `images/O13-AIPanel.png` |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Add office / Add legal entity | header, empty state | opens the dialog; Add creates it and opens its page | no |
| Row | list | opens the page | no |
| Headquarters switch | office page | moves the house mark to this office; the list re-orders | no |

## Words
Every string of every frame: `words.md` (English, sentence case, as drawn). Reuse them word for word.

## Values
All values are in `measurements/` with their tokens; the spec wins over the export, measurements win over pictures. Frames are drawn at 1710×1112 (MacBook Air 15); tall frames are whole pages.

## Changes to SPEC
- A person need not belong to an office or a legal entity (both optional).
- Holiday calendar: a person's own → their office's → the company default (Settings › Company). Legal entities have no calendar.

## Open questions
None.

## Note on the sidebar in the pictures
The sidebar in these frames is a stand-in: build with the product's real sidebar and its current order (Organization · Calendar · Attendance · Company hub · Documents · Lifecycle · Salary · Reviews · Forms · Reports · Agents & flows).

---

## Built
Laid over the frames at 1710 × 1112 in the main states and windows; 1470 × 956, loading, error and the AI panel not compared. Differences from the frames:
- A window with Cancel has no ✕.
- The Headquarters switch stands at the right end of its row.
- Archive, Delete, Export and the archived list are drawn in `settings-archive-delete`: ⋯ on the page and on the list. An office's people have no *History*.
- The count of people who will inherit another calendar is not shown before Save.
- A legal entity's default signer and contract template are stored; nothing offers them on a new contract by itself yet.
- **26 Dec, not found (ONF2):** `SettingsNotFound` for an office, legal entity, department, team, role, holiday calendar and, the same way, a job (*Role not found* · *Open job catalog*).
