---
status: built
screen: personal-info-sections
owner: Ulia
updated: 2026-12-16
---

# Profile › Personal info — the sections, view and edit

Added 16 Dec 2026 — approved by Ulia (board "noddo · Profile", page "Personal info", rows 1–2, every frame with a green "Done"). It replaces the built Personal info tab completely (13 sections on one scroll, "Not set" everywhere, a pencil per section, the Public profile / Automation runs / Position history blocks — all gone from this tab).

## What it is for
Everything a company keeps about a person, in one calm list. An admin (or anyone the access settings allow) reads it, presses one Edit, changes any field of any section and saves once.

## Where it lives
Profile › tab **Personal info** (second tab, after Public profile). A person who may not see the tab does not get it (as Salary, SK24). A section the reader may not see is not drawn and is not in the contents. Who may edit which field is decided in the access settings — not in this design.

## Layout (frames QA01–QB07)
1. Profile header and the tab track — the built components, unchanged (the "Teams" fact changes product-wide: `../../../2-public-profile/screens/profile-header-teams/spec.md`). No Edit button in the header.
2. **Section cards** — one per section, in this order: Employment · Personal · Emergency contacts · Payroll · Bank details · Qualifications · Account (+ the sections a company adds itself, after Account). The column is centred with the contents.
   - Card 740 wide, white, 1 px `--border-divider`, radius 24, level-1 shadow. 24 between cards.
   - Header band 68 high, padding 16 28, fill = the company accent at 4 % on white (`color-mix(in srgb, var(--accent) 4%, #fff)`), icon tile 36 (white, radius 12, level-0 shadow, Hugeicons 18 in `--accent`), section name Inter Tight 20/26 600.
   - Body padding 12 28 14. Rows 44 high: label column 210 (`--text-secondary`, 15/22 400), 16 gap, value 15/22 500 `--text-primary`. **No line under every row**; a 1 px `--border-divider` line only between the groups of a noddo section (Employment: who/where · team · dates and type · status; Personal: who · how to reach · right to work · the small things). Sections a company adds have no groups.
   - Section icons (Hugeicons): Employment `Briefcase`, Personal `User`, Emergency contacts `FirstAidKit`, Payroll `Wallet`, Bank details `Bank`, Qualifications `Mortarboard`, Account `Key` (exact Hugeicons names per element in the measurements).
3. **Contents** on the right, 200 wide, 64 from the cards, sticky: one link per section (14/20 500 `--text-secondary`, 38 high, 16 in from a 2 px line on the left), the section in view in `--accent` 600 with the line accent. No caption.
4. **Edit** — a white pill fixed 40 from the right and 28 from the bottom: 48 high, padding 0 22 0 18, 1 px `--border-field`, level-3 shadow, `PencilEdit02` 18 + "Edit" 15/22 500.

### Values, field by field (QA01–QB07)
- **Employment:** Employee ID · Job · Level · Department · Team · Manager · Office · Legal entity | Start date "12 Jun 2023 (3y 5m)" · Employment type · Contract end · Work schedule | Status · Probation end · Probation status · Notice period · (Work email under Account). The header right shows "Since 12 Jun 2023" (see employment spec).
  - **Level** comes from the Job (a job carries its level in company settings): plain text, never a field; change the job and the level follows. When the job has no level the Level row is not shown.
  - **Team** holds several teams: tags (26 high, pill, 1 px `--border-field`, 13/18 500, 6 apart).
  - **Employment type** = the code's values: Full-time · Part-time · Contractor · Intern · Temporary. **Contract end** = date, optional.
  - **Work schedule** = the person's current hours pattern as plain text ("Mon–Fri, 40 h a week"), read-only here — it comes from the schedule set in Attendance › Change schedule.
  - **Probation status** is a chip set by noddo (24, pill, status colours: Passed = approved green with `Tick02` 12).
  - Durations in brackets: years and months, only months under a year ("5m"), the format of the header's "With us".
- **Personal:** First name · Last name · Date of birth | Personal email · Mobile phone · Home address (Street and house, City, Postal code, Country — one value on two lines in view) | Nationality (with the country flag) · Work permit / visa (status) · Visa expiry date · Right to work document (file) | T-shirt size · Dietary needs · Hobbies (tags).
- **Emergency contacts:** each contact = name, relationship under it in `--text-tertiary`, then Phone · Email · Comment.
- **Payroll:** Pay schedule · Overtime eligible · Paid as · Overtime pay (details and every state: `../personal-info-overtime/spec.md`) · Last salary review. Plain text, never hidden. **Last salary review is never a field** — even in Edit it is plain text: the date of the person's last salary change, taken from Salary.
- **Bank details:** opens hidden — every value is dots ("•••• ••••", `--text-tertiary`); an eye button (`View` 18 in a 36 white tile, radius 12) in the header's top right shows every value, the IBAN in full; pressing again hides (`ViewOffSlash`). Hidden values stay dots (no blur — tried and rejected).
- **Qualifications:** Education and Certificates as entries (name 15/22 500, a details line under it 13/18 `--text-secondary`, a line between the parts), Training completed as tags; certificates show "Valid until {date}" or "No end date".
- **Account:** Account status (chip) · Roles (tags) · Login method (Google / Password) · Two-step login · Last login ("Today, 09:12"). Work email sits in Employment.

## Edit mode (QA04–QA10, QC15)
- **One Edit for the whole tab** (never per section, never always-editable). Every field of every section opens at once, in place; the cards keep their size and order.
- Fields: the product field (`desact/input`), 40 high, radius 8, rest border `--border-strong` (DESIGN_SYSTEM § 7), no colour fill. Selects show `ArrowDown` 16, dates `Calendar03` 16 and open the product date picker. Single choice with ≤ 3 options = the segmented control; multiple choice = removable chips in a menu; Team = removable chips; address = its parts in small labels above the fields; files = `File` + name + size + `Cancel` (×).
- **Required** fields carry the Wine star (#6E1630, 600, after the label, never red) — Employment type, Job, Department, Team, Office, Manager, Start date, Work email, First name, Last name, Date of birth. Optional fields carry nothing (no "Optional").
- Fields noddo sets itself stay plain text in edit (Employee ID, Level, Probation status, Status, Last login, Last salary review).
- **Lists** (Emergency contacts, Education, Certificates): each item is a group of fields with a remove control on the right (`Delete02`; for a contact the words "Remove contact"); "Add contact" / "Add education" / "Add certificate" (accent text, `Add`) under the list; a line between items.
- **Changed field** (QA05): under it one line 13/18 — "Was ~~old value~~ · Undo" (`--text-tertiary`, the old value struck through; Undo = `ArrowTurnBackward` 14 + "Undo", `--text-secondary`). No dot, no coloured outline.
- **The bottom-right pill** becomes "N changes · Cancel · Save": 56 high, pill, 1 px `--border-divider`, level-3 shadow, padding 0 10 0 22; "2 changes" 14/20 500; Cancel = ghost; Save = primary. With no change yet: "Cancel · Save" (Save with nothing changed just leaves edit mode).
- **Save with a mistake** (QA08): the page scrolls to the first wrong field; it gets the error border and a line under it in `--danger` 13/18 ("Enter an email like name@example.com"); nothing is saved.
- **Cancel with changes** (QA09): the confirm window 400 — "Discard 2 changes?" / "They won’t be saved." / Keep editing · Discard (primary). Cancel with no changes leaves at once.
- **Saved** (QA10): back to view with the new values; toast bottom left (24 from the sidebar's edge and the bottom), `CheckmarkCircle02` in the success colour + "Changes saved".

## Field kinds (QK16–QK19)
The four sheets show every kind a company can add: Text · Long text · Number · Date · Date and time · Single choice · Multiple choice · Yes / No · Status | Person · Country (with flag) · Currency · Phone · Email · Link · Address · File · Hidden value.
- QK16 as people see them · QK17 after Edit · QK18 empty, for someone who **may edit**: the value is "Add" (15/22 500 `--accent-text`; click opens Edit and focuses that field) · QK18b empty, for someone who **may only look**: no value, the field's name in `--text-tertiary`, the row 30 high · QK19 empty after Edit: text fields simply empty (no placeholder text — FORMS_AND_FIELDS § 2), selects "Pick one" / "Pick a person" / "Pick any", dates "Pick a date", files "Upload a file".
- Fields noddo sets itself (Date and time, Status, Probation status) never say "Add": always the pale-name row.

## States
| State | What the reader sees | Image |
|---|---|---|
| Loading | `../personal-info-states` QF01 | |
| Empty (just added) | QF04 / QF05 / QF20 | |
| No results | — (no search on this tab) | |
| Error | QF02 | |
| No permission | the tab is not shown; a section one may not see is not drawn | |
| Normal | QA01–QB07 | images/QA01-Opens.png … |
| Edit | QA04–QA10, QC15 | |
| Long content | QF06, QF07 (13 sections) | |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Click a contents link | right column | scrolls to that section, the link turns accent | no |
| Edit | bottom-right pill | the whole tab turns into fields | no |
| "Add" on an empty value | the value | opens Edit, focuses that field | no |
| Undo | under a changed field | puts the old value back | no |
| Save | pill | saves every change; toast "Changes saved" | no |
| Cancel | pill | leaves edit mode; with changes asks "Discard N changes?" | yes, with changes |
| Eye | Bank details header | shows / hides every value of the section | no |

## Words
Every string, frame by frame: `words.md`. Fixed copy: Personal info · Employment · Personal · Emergency contacts · Payroll · Bank details · Qualifications · Account · Edit · Add · Was {old value} · Undo · {n} change / {n} changes · Cancel · Save · Discard {n} change? / Discard {n} changes? · They won’t be saved. · Keep editing · Discard · Changes saved · Enter an email like name@example.com · Add contact · Add education · Add certificate · Remove contact · Name · Relationship · Pick a size · Pick one · Pick a person · Pick any · Pick a date · Upload a file. Field names as listed under "Values".

## Values
Measured, every element: `../../measurements/personal-info-sections/*.md`. Components with their final CSS: `../../components/` (section-card, contents, edit-pill, changes-pill, changed-field, edit-field, field-error, discard-window, toast, bank-hidden, team-tags, add-empty, status-chip, kinds-view, kinds-edit, kinds-empty-edit, skeleton).
Type: section name = SPEC § 5 Section title family at 20/26 (see Changes); labels and values 15/22 (Card title size, 400 / 500); contents 14/20 (Body). Colours: SPEC § 4.2 grays, § 4.4 accent roles, § 4.5 status. Spacing: SPEC § 6 scale (12, 16, 24, 28 is not on it — see Changes).

## Changes to SPEC (all as drawn, approved by Ulia 14–16 Dec)
- Section card radius **24** (SPEC § 8 card 16) and the header band in the company tint at **4 %** (no token) — Ulia picked both after several rounds.
- Card body padding **28** sideways (not on the § 6 scale).
- Section name **20/26** Inter Tight 600 (between § 5 Section title 18/26 and Page title).
- Rows 15/22 instead of Body 14/20.
- **Edit / changes pills are pill-shaped** (SPEC § 8 "no pill buttons in the product") — the same exception family as the Filter pill in DESIGN_SYSTEM § 7.
- Edit fields **40** high (SPEC § 6 default 36).
- **Required star** (Wine #6E1630, fixed) instead of "Optional" on optional fields — Ulia's product-wide rule of 14 Dec (REQUIRED-STAR-PRODUCT-WIDE): a change to FORMS_AND_FIELDS § 1.
- **"Add" on an empty value** for an editor — an exception to FORMS_AND_FIELDS § 4 ("an empty value is an empty cell"); for a reader it stays close to § 4 (empty value, the name pale).

## New components
- **SectionCard** (`profile/SectionCard`): header band + rows + group lines; view / edit / empty (editor) / empty (reader). Used by Personal info and, later, every record page with sections.
- **SectionContents**: the quiet outline on the right.
- **EditPill / ChangesPill**: the one-edit-mode control, bottom right. Also on Public profile.
- **ChangedFieldNote**: "Was … · Undo".

## Open questions
None blocking. Kept open by Ulia, not for this build: where Edit sits once in-product support (Intercom) takes the bottom-right corner.

## Tasks for the code (data)
- Country flags: an icon set for the Country / Nationality kinds (24 × 18 flag in a 18 circle, as drawn).
- "Work permit / visa" (status) and "Visa expiry date" (date) are two fields; "Probation end" (date) and "Probation status" (set by noddo) are two rows.

## Built
At `/organization/people/[id]/personal`, laid over the frames at 1710 and 1440. What differs:

- The side margin is the app's 48, not 32, so the tabs start 16 further in and the pill sits higher and further left; field borders, the status badge's icon and weight, and the date icon on the left are the kit's.
- **Two fields no frame draws:** Tax ID ends Payroll, Years of experience ends Qualifications. Education's degree and field of study are two stored fields shown as one line.
- **No Account currency** in Bank details and no file field for the right-to-work document: the product has neither kind of field.
- **The discard button is the kit's red**, not the accent; one change reads “It won’t be saved.”
- **A flag is the kit's rectangle**, not an 18 circle.
- Cancel with changes: Leaving with changes asks *Save your changes?* · "You have {n} unsaved changes" · Don’t save · Save. It replaces "Discard {n} changes?".
