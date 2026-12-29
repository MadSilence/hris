---
status: built
screen: settings-roles
owner: Ulia
updated: 2026-12-22
---

# Settings › Roles and access

Added 2026-12-22 — approved by Ulia (every frame here has a green Done on board "noddo · Settings").

## What it is for
An admin sees what each role can do and changes it in one grid, without losing any of the product's granular access.

## Where it lives
Settings › Security › Roles and access. Tabs on the list page: Roles · Compare · People. A role page has tabs Access · Profile fields · People.

## Layout
- Roles list (RA0): what each role is for, who has it; People tab (RA0b) — click a person to change their roles in a window listing every role.
- Role page (RK01): opens on **"What {role} can do"** — only granted rows + "{n} of 37 things. Everything else: no access." Switch to **Everything** (RK02, RK03 folded).
- Grid: one row per thing, **37 rows in 8 groups** (People, Time, Lifecycle, Reviews, Forms, Company hub, Company, Admin). Columns "whose": Own · Direct reports · Same team · Same department · Whole company · Other. Company-wide rows have only the Whole company box. Grey box = everyone has it.
- **4d (RK02d) is the reference of every row and its levels** — build the menus from it.
- Box menu (RK04): levels from least to most; extras: Profiles "Blocks and resets passwords" checkbox (RK05); Same team/department "Include sub-teams" (RK06); Direct reports "Include everyone below" (RK06b); Mute notifications = six checkboxes (RK05c).
- Other people window (RK07e/c/d): every level is the product's condition builder; "Their office" / "Their legal entity" are the first values of the Office / Legal entity field; "{n} people · See who".
- Changes: a dot before the changed word (RK08); floating save bar "Cancel · {n} changes · Save" (RK08c, RK02b); Save opens a plain-words review of gains (+) and losses (−) (RK09).
- New role (RK10), loading RK11, error RK12, long name RK13, AI panel RK14, long box RK19, People RK15, Add people RK16 (optional dates), Profile fields tab RK17/RK18, Compare RA4.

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
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/settings-roles/`, every element measured in `../../measurements/settings-roles/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| RA0-Roles | 1 · Roles list: what each role is for, who has it (tabs Roles · Compare · People) | `images/RA0-Roles.png` |
| RA0b-People | 2 · People: click a person to change their roles right here | `images/RA0b-People.png` |
| RK01-Role | 3 · A role opens on what it can do | `images/RK01-Role.png` |
| RK02-Everything | 4 · Everything: all 37 rows, grouped by feature (People, Time, Lifecycle, Reviews, Forms, Company hub, Company, Admin) | `images/RK02-Everything.png` |
| RK02b-EverythingScroll | 4b · Everything, scrolled, with changes: Cancel on the left, the count next to Save; the page blurs under the bar | `images/RK02b-EverythingScroll.png` |
| RK03-Folded | 5 · Everything, groups folded | `images/RK03-Folded.png` |
| RK04-Levels | 6 · The open box has a ring; the menu opens right under it | `images/RK04-Levels.png` |
| RK05-Extra | 7 · Extra action: a short checkbox row | `images/RK05-Extra.png` |
| RK06-SubTeams | 8 · Same team / department: include sub-teams | `images/RK06-SubTeams.png` |
| RK06b-Below | 8b · Direct reports: include everyone below | `images/RK06b-Below.png` |
| RK07e-TwoLines | 9 · Other people: every level looks the same — the product’s conditions, Add a condition, the count; “Their office” is a value of the Office field | `images/RK07e-TwoLines.png` |
| RK07c-FilterMenu | 9c · The Office value opened: “Their office” on top, then the offices (the same for Legal entity); the field itself is the search | `images/RK07c-FilterMenu.png` |
| RK07d-SeeWho | 9d · See who: the people it reaches, with a search — as everywhere in the product | `images/RK07d-SeeWho.png` |
| RK08-Changed | 10 · A changed box: a dot before the word (chosen) | `images/RK08-Changed.png` |
| RK08c-SavePillCentre | 10 · C · the save bar: a centred rectangle, the page blurs under its lower half | `images/RK08c-SavePillCentre.png` |
| RK09-Review | 11 · Save says what people gain and lose | `images/RK09-Review.png` |
| RK10-NewRole | 12 · A new role: it already has what everyone has (grey), adds nothing yet | `images/RK10-NewRole.png` |
| RK11-Loading | 13 · Loading | `images/RK11-Loading.png` |
| RK12-Error | 14 · Couldn’t load: only the message | `images/RK12-Error.png` |
| RK13-LongName | 15 · A long role name: actions level with the first line | `images/RK13-LongName.png` |
| RK14-AIPanel | 16 · With the AI panel: room after Whole company | `images/RK14-AIPanel.png` |
| RK19-LongBox | 16b · A long box: cut with …, whole text in a tooltip under it | `images/RK19-LongBox.png` |
| RK15-People | 17 · People: who has the role, A–Z | `images/RK15-People.png` |
| RK16-AddPeople | 18 · Add people: A–Z; “Only for a while: set dates” | `images/RK16-AddPeople.png` |
| RK17-Fields | 19 · Profile fields: closer; hovered row lights up; icons in the boxes | `images/RK17-Fields.png` |
| RK18-FieldMenu | 20 · A field’s box with icons: No access, Sees, Changes, Manages | `images/RK18-FieldMenu.png` |
| RA4-SideBySide | 21 · Compare: up to 4 roles, drag order, edit here, “Only differences” | `images/RA4-SideBySide.png` |
| RK05c-Mute | 4c · Mute notifications: the box opens the six kinds a role may turn off for themselves; Approvals and System messages are off by default | `images/RK05c-Mute.png` |
| RK02d-WhatEachBoxOffers | 4d · What each box offers (agreed 22 Dec): grouped by feature, whoever makes something can delete it, Own shows only what makes sense | `images/RK02d-WhatEachBoxOffers.png` |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Click a box | grid | opens its menu under it | no |
| Save | save bar | opens the review (RK09); Save there applies | yes (review) |
| Cancel | save bar | drops all changes | no |

## Words
Every string of every frame: `words.md` (English, sentence case, as drawn). Reuse them word for word.

## Values
All values are in `measurements/` with their tokens; the spec wins over the export, measurements win over pictures. Frames are drawn at 1710×1112 (MacBook Air 15); tall frames are whole pages.

## Changes to SPEC
- The access model changes — see `ROLE-RULES.md` and `HUB-RIGHTS.md` in this folder (tasks for Petya).

## Open questions
None blocking. Open for Petya to answer: does any meaningful combination break if the screen always sends the lower actions with the higher one?

## Note on the sidebar in the pictures
The sidebar in these frames is a stand-in: build with the product's real sidebar and its current order (Organization · Calendar · Attendance · Company hub · Documents · Lifecycle · Salary · Reviews · Forms · Reports · Agents & flows).

---

## Built
Laid over the frames at 1710 × 1112 in the main states and windows; 1470 × 956, loading, error and the AI panel not compared. Differences from the frames:
- *People* picked by a rule: "is" takes one value; nothing stands under "Their office"; *See who* names nobody’s job.
- *Add people* is absent on a role given by a rule and has no ✕; the People tab has History and Export.
- Built so: Billing says "Only the System owner" in place of a box; nobody is added to Manager by hand.
- All six kinds to mute are there, but *System messages* always arrive, so its checkbox changes nothing (Q-115).
- **Impersonation has the ceiling of giving a role:** every right of the person entered must be inside the actor's own.
- Rename, Duplicate, Archive, Restore and Delete are kept though not drawn; *Give it by a rule* too.
- "Include sub-teams" is offered for departments alone: teams are flat.
- Job, level, department and team are separate rows on Profile fields: each is granted on its own.
- The person's own tab of "what they can see" is gone; the window lists their roles.
- Time off · Manages also decides a request over the chain, and its line says so (`(claude)/NEED_TO_DISCUSS.md` § 122).
- Somebody else’s save in between: the banner "Somebody else saved this page. Your changes are kept below." above the card, the fields left alone take their values, and the next *Save* goes over theirs. Leaving with changes asks *Save your changes?* · "You have {n} unsaved changes" · Don’t save · Save.
