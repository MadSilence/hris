# Fixes and tasks: 31 Dec 2026, second package

This comes after `noddo-for-petya-2026-12-31.zip` (Document templates), which you already have. It holds four things:
- the close of **module 1 (Access and permissions)** of your `UX_REVIEW_MODULES.md`;
- the answers to the 31 Dec questions;
- noddo AI evals;
- the fixes queued since the morning.

Nothing here was checked live after the audit. The audit itself was done live in local-sandbox on 31 Dec (build of 08:27), at 1710×1112 and 1470×956, as the System Owner and as Anna through Log in as.

## Rules that hold everywhere (new ones in bold)
- Never disabled buttons; an option that doesn't apply is left out.
- Toasts have no period. US English. Sentence case. An approved string is reused word for word.
- **Cancel, × or a click outside a window closes it at once. There is never "Save your changes?" on top of a window (CW-1).**
- **One no-access page everywhere (AC-18).**
- **Window titles are 20/28 600 (AC-42).**
- **One word set for rights everywhere: the role page's words and column names (AC-5).**
- **Required and optional marks: mark the smaller group in each form (§ 208).**
- **Wherever a company's name appears in an email, a mail app must not be able to turn it into a link (§ 198).**

---

## § 0 Fix first
- **AC-18 · severity 3 · one no-access page.**
  - Now there are two. Roles shows "This page is private / Ask an admin for access", centred, with Go to home · Go back. Salary shows its page title, then "Not available to you / Ask an admin of your company for access." near the top, with no buttons.
  - Must be: the Roles page everywhere (guide 6.2, 403), centred, with its two buttons, on every page a person can't open.
  - It also replaces "Not available to you" on Document templates frame 48 (morning package).
- **AC-23 · severity 3 · Profile fields: editing one field hides the others.** See Ulia's screenshot `bugs/AC-23-profile-fields-collapse.png`.
  - Steps: open a role (Team lead) › Profile fields and change the access of one field (Work email → Changes).
  - Why (checked live): in "What {Role} can see", a role that adds no field shows every field with the hint "{Role} adds no fields yet…". The first change makes the role add one field, so the view at once filters to that one field.
  - What happens: every other field and section disappears. Only "Employment · 1 field" with Work email is left, the view jumps to "What Team lead can see" and the line reads "1 of 53 fields. Everything else: what everyone has."
  - What it must do: a change never re-filters or folds the list while editing. The view stays as it was (Every field or What {Role} can see), every row stays where it was, and the changed cell shows its dot. The list is filtered again only when the person switches the view or after Save / Cancel.
  - Check the Access tab too: the same must hold there (including the folded "What everyone has" row of AC-16).
- **CW-1 · Cancel in a window.**
  - Now: Profile › Time off › "Assign yourself a policy", pick something, press Cancel, and "Save your changes?" / "Save the changes before you leave." / Don't save · Keep editing · Save opens on top of the window.
  - Must be: Cancel, × and a click outside close the window at once.
  - "Save your changes?" stays only for leaving a **page** with unsaved changes (Settings pages, profile edit, editors). Build it exactly as SG2a: "Save your changes?" / "You have {n} unsaved changes" / Don't save · Save, with × closing it. Remove "Keep editing" and "Save the changes before you leave." from the built version.

## § A Module 1, Access and permissions: build fixes
Severity: 4 blocks the task · 3 major · 2 delays or confuses · 1 cosmetic. The full audit, with what works well and the score (6/10 before these fixes), is `UX-REVIEW-MODULE-1-ACCESS.md`.

| # | Sev | Where | Now | Must be |
|---|---|---|---|---|
| AC-5 | 2 | Compare vs the role page | The role page says Manages / Changes / Sees / Manages + Blocks. Compare says "Company · manages + blocks", "Direct reports · writes", "Direct reports · sees + below", "Led teams · sees", "Own · sees". | One word set: the role page's words and column names everywhere ("Whole company · Manages", "Teams they lead · Sees"). Never "writes" or "+ below". Ulia confirmed on 31 Dec: this replaces the words on Compare board RA4. |
| AC-6 | 1 | Role › Access, the cell menu | Each option repeats its label as a hint: "Changes — Changes them". | Drop the hint, or give one that says something the label doesn't ("Edits pay and adds changes ahead"). |
| AC-8 | 2 | Role › People › × | "Remove person from role" dialog, a grey "Warning" box and a red Remove button. The row's label says "Take Admin from…". | By guide 6.3: taken at once, no question. Toast "Admin taken from Ulia Tykoon" with Undo. |
| AC-9 | 2 | Role › Add people | "Add people" is disabled until somebody is ticked. | Never disabled. Pressed with nobody ticked: "Pick at least one person" under the list. |
| AC-10 | 1 | Add people › Only for a while | "Leave empty to keep it with no end." has a period; Until has the placeholder "Pick a date". | "Leave empty to keep it with no end", without the period. No placeholder. |
| AC-11 | 2 | Add role, empty name | "Please enter a role name." | Goes with the new window (§ C). Where a role name is edited (role page title): "Add a name". |
| AC-12 | 2 | Roles › People › a person's roles | Manager, Team lead and All employees show as disabled checkboxes with "Comes with having reports" and similar. | Nothing disabled. Those rows have no checkbox: only the role, and the grey reason on the right. |
| AC-13 | 2 | Roles › People | A click anywhere on a person opens the roles window, never the profile. | The name opens the profile (rule: every person is clickable to their profile). The rest of the row opens the roles window. |
| AC-14 | 2 | Roles › People, Roles column | "All employees" is plain text and other roles are chips. People with Team lead don't show All employees at all. | Every role is the same chip, All employees included, for everyone. |
| AC-15 | 1 | Role › People | An empty job is shown as the word "None". "Since" shows today's date. | An empty value is "—". Today is "Today". |
| AC-17 | 1 | Role › Access rows | The row "Assistant — Ask noddo in the app". The row "Mute notifications · 4 of 5" doesn't say which 4. | Call it "noddo AI". The mute cell names what can be muted, or "All but security" if that is what the 4 are. |
| AC-21 | 1 | noddo AI panel on Settings | It suggests "What is waiting for me?", "Who’s out next week?", "How does time off work here?" on Roles and access. "New chat" is disabled. | Suggestions that fit the page: "Who can see salaries?", "Why can’t Anna see Reports?". Nothing disabled. |
| AC-22 | 1 | Compare at 1470 | The column headers are cramped: the "5 people" line runs into the header rule. | Check and fix at 1470×956 and 1440×932. |

**Question (AC-20).**
- What happens: logged in as Anna, there is no Chat item and no noddo AI tab, though All employees gives "Assistant: Uses".
- If it is on purpose (the admin must not talk to noddo AI as Anna), keep it and add to the Log in as bar: "noddo AI is off while you view as Anna" *(proposed, not reviewed by Ulia)*.
- If it is not on purpose, it is a bug: fix it.
- Answer in QUESTIONS.md.


## § A2 Module 1: live check for bugs and for the boards (31 Dec, afternoon)
Walked again in local-sandbox, as the System Owner, at 1710×1112 and 1470×956: every control on Roles, Compare, People, the role pages, Add people, Duplicate and the save review.
Every item was compared with the approved frames on "noddo · Settings": RA0, RA0b, RA4, RK01, RK09, RK14, RK15, RK16 and RK17.

| # | Sev | Where | Now | Must be |
|---|---|---|---|---|
| AC-24 | 3 | Role › Duplicate | The window "Duplicate role" (not on a board) has the button "Create duplicate". Pressing it opens a second window on top, "Confirm it is you", which asks for the password. Cancelling that shows a red banner: "Confirm it is you to continue." | **Ulia, 31 Dec:** the button is "Duplicate", with no password. **Product-wide rule: noddo never stops a person in the app to ask for the password again.** Remove the step-up from every action in the app. Also remove "You can edit permissions later." Ulia's screenshot: `bugs/AC-24-duplicate.png`. |
| AC-25 | 3 | Add people › "Give it by a rule" | It opens an old window that is not on any board: "Add People to Admin", "This only adds the role — nobody is removed.", "Effective from *", "Effective to", a User column with emails, Filter, "Search in people", "Review 0 people". | Not on the board (RK16 has only "Only for a while: set dates"). Remove the link (Ulia, 31 Dec). If she wants rules, she draws them first. |
| AC-26 | 2 | Add people › Only for a while | Once opened, From / Until can't be closed, and "Give it by a rule" disappears. The From date shows "31 Dec 2026". | A way back to no dates. Show today as "Today" (AC-15). |
| AC-27 | 2 | The save review "Save changes to {Role}?" | While saving, "Keep editing" is disabled. There is no ×. A right that is lost shows a grey dash. | As RK09: nothing disabled, × in the corner, a red minus for a right that is lost and a green plus for one that is gained. |
| AC-28 | 2 | Compare | It opens on Admin, Manager, Team lead, System Owner. After a reload the chosen roles and "Only differences" are reset. | As RA4: it opens on Manager, Admin, All employees, System owner. A reload keeps what was chosen. |
| AC-29 | 1 | Role name everywhere | "System Owner". | "System owner", as on every board and in "Only the System owner". |
| AC-30 | 2 | Roles › People › a person's roles | The order is System Owner, Admin, Manager, Team lead, All employees. All employees, Manager and Team lead are disabled checkboxes. | As RA0b: All employees first, as a grey ticked box with "Everyone has it", then Manager, Admin, System owner. Nothing disabled (AC-12). |
| AC-31 | 3 | Role page at 1470×956 with noddo AI open | The grid is cut: Whole company and Other go behind the panel, and the grid scrolls sideways. | As RK14: the whole grid fits, with room after Whole company. Check at 1440×932 too. |
| AC-32 | 2 | All employees › Access | The role's own rights are shown in two colours. Profiles, Documents and Company calendar are wine. Salary, Review results and Form answers (Own) are grey. | On the All employees page everything is what this role gives: one look for all of it. |
| AC-33 | 1 | Compare, Mute notifications | The screen-reader labels don't match the cells: "Admin … 1 of 5" for a cell that shows 5 of 5; "No access" for 4 of 5. | Labels say what the cell shows. |
| AC-34 | 1 | System owner › Access | "The System owner can do everything. That can't be changed." sits above a grid of boxes that look editable, with empty Other boxes. | Plain values, no boxes to click, no Other column on this page. |
| AC-35 | 1 | Profile fields › Copy to the whole section | Seen once: the first click did nothing and the second worked ("Copied to 4 more fields · Undo"). | One click works. Check it. |
| AC-36 | 1 | Role › People › History | "No history yet" though 5 people have Admin. | Check that every assignment, the seeded ones included, is written to history. |

Decided as built (Ulia, 31 Dec): Profile fields list each field on its own row (Job, Level, Department, Team…), not "Job, level, department, team" as one row as on RK17.

Checked and working: changing a box, then Cancel (reverted) or Save ("Role saved", the review lists the gain or loss); Every field keeps every row while editing; search with no results on Roles, People, Add people; "Already has it" in Add people; Save in a person's roles window with nothing changed closes quietly.

## § A3 Module 1: numbers against the boards (31 Dec, evening)
Measured in the build: computed styles in Ulia's Chrome, layout set to 1710 wide. Compared with the same values measured on the approved frames RA0, RA0b, RA4, RK01, RK02, RK04, RK07e, RK08c, RK09, RK15, RK16 and RK17. Values are board → build, in px.

**Matches:** access boxes 96×38, radius 10, row height 56. Group headings 18/26 600. The Everything view group by group. Add people rows (52 apart). Role page title 40/48 600.

| # | Where | Board → build | Must be |
|---|---|---|---|
| AC-37 | Roles list (RA0) | Card width 1000 → 1099. Text starts at x 510 → 460. Row height 76 → 67. Description colour `--text-tertiary` #6b6b70 → #45454a. Chips System / Required / Default: pill (radius 999, height 22) → radius 6, height 24. | As RA0. |
| AC-38 | Every two-way switch: "What {Role} can do · Everything", "What {Role} can see · Every field", "All · Only differences" | Track 36 high, radius 999, the chosen part 30 high, radius 999 → track 32, radius 8, chosen part 28, radius 8. On Compare, the switch sits right after the search, on the left (x 613) → on the right (x 1269). | As RK01 / RK17 / RA4. |
| AC-39 | Tabs row on every Roles page | y 134 → 130. | As the boards. |
| AC-40 | Role › Access, the grey line under a row name | Line height 16 → 18. | 13/16. |
| AC-41 | Role › People (RK15) | Columns Person 348 · Job 268 · Since 130 → 298 · 298 · 174. Name 15 → 14 (weight 600 per BN-1). Job colour `--text-secondary` #45454a → #0b0b0c. A "History" button sits in the search row; it is not on the board. | As RK15, names 15/600. Remove History. It is not on the board, and who got or lost a role and when belongs in Settings › Logs. |
| AC-42 | Windows: a person's roles, Add people, Save changes to {Role}?, Time off: chosen people | Title 20/28 600 → 18/26 600. | **Ulia, 31 Dec: 20/28 600, product-wide.** Change the shared window component, so every window gets it. |
| AC-43 | Save changes to {Role}? (RK09) | The bold words: weight 700 → 600. Space between the line "6 people have this role…" and the first change: 54 → 58. | As RK09. |
| AC-44 | The menu of an access box (RK04) | Width 260 → 280. | 260. |
| AC-45 | The save bar (RK08c) | 28 from the bottom → 23. The Save button's radius: `--radius-control` 10 → 8. | As RK08c. |
| AC-46 | "Time off: chosen people" window (RK07e) | "Add a condition" is a 14/20 500 accent text button, 36 high, with a + icon → a 13/18 link with no icon. | As RK07e. |
| AC-47 | Compare (RA4), the column heads | Role name and "{n} people" are centred over the column → left-aligned. "{n} people" colour #6b6b70 → #45454a. | As RA4. |
| AC-30 (add) | A person's roles (RA0b) | Description colour #6b6b70 → #45454a. Title 20 → 18 (see AC-42). | As RA0b. |

**Not measured, and why:**
- Loading, error and long name (RK11–RK13): the sandbox can't be put in those states.
- The AI panel (RK14): it docks to the real window, so it can't be checked at 1710. At 1470 it cuts the grid (AC-31).
- The field menu and the Mute menu (RK18, RK05c).

## § B Module 1: the four drawings
See `1-roles-and-access/screens/spec.md`. In short:
- **AC-2 · the key (frame 27).** The key sits at the bottom of the role sheet: What everyone has · What {Role} adds · Click to give more · Chosen people. The count is on the right.
- **AC-4 · Chosen people (frame 30).** The last column is called "Chosen people" everywhere.
- **AC-16 · a role shows what it adds (frame 32).** What everyone has is folded at the bottom: "What everyone has · 8".
- **AC-19 · demo card (frame 35).** An employee sees only "This is a demo company with sample people.": no trial days, no Go live.
- **AC-3 · no change.** Whole-company rows stay as built.
- **AC-7 · no change.** Profile fields stay as approved.

## § C New role window (AC-1, frame 34)
The Add role dialog is replaced by "New role", built like New agent or flow:
- the noddo AI field;
- the company's own roles first, then templates by kind;
- Start from scratch.

The spec is `1-roles-and-access/screens/spec.md`. Role templates stay; Ulia writes their real content later, together with noddo's other templates.

## § D Queued fixes
- **AL · Settings archive as a list (frames 18–25).**
  - On offices, legal entities, departments, teams, jobs and roles, "Archived {n}" switches the same list to archived items. There is no window.
  - Unarchive works at once, with Undo.
  - It replaces the window of Q114-E. Spec: `2-settings-archive-list/screens/spec.md`.
- **SH · Settings home (frame SH2, approved 31 Dec).**
  - 28 px above the headings of the lower groups.
  - The What’s new line in `--accent-ring`, fading out on the right.
  - The dates under the dots are back (the build leaves them out).
  - Spec: `5-settings-home/screens/spec.md`.
- **MO · motion (frames MO-1 … MO-9, approved 31 Dec).** Seven moments move once, for a reason: Approve on Home, task done, onboarding progress, a row leaving with Undo, a new row, Save → bar leaves → toast "Changes saved", the first-time hint. Spec: `6-motion/screens/spec.md`. Also: Settings › Profile fields shows no toast after Save — add it.
- **TP · no Templates page in Settings (TP1, TP2, approved 31 Dec).** Remove Settings › General › Templates. Templates live inside their feature. No versions in the interface. No "Name taken" screen. Spec: `7-no-templates-page/screens/spec.md`.
- **SB · the People selection bar (frames 1, 2 on "noddo · People").**
  - The bar has only Ask noddo and Edit, and × is the one way to clear.
  - It replaces H07. Spec: `3-people-selection-bar/screens/spec.md`.

## § E Answers to the 31 Dec questions
All are decided. The full text is `ANSWERS-2026-12-31.md`. What changes in the build:
- **Q-149.2.** The balance note under a waiting request reads "Waiting for approval".
- **Q-149.3.**
  - A colleague's profile has the person's full name in the phone bar, cut with "…". Frames: `4-answers-31-dec`.
  - Your own profile and My preferences stay as built.
- **Q-159.4.** "Already used by someone else here".
- **Q-159.5.** The hint under Preferred name is "Your first name only, the way you want colleagues to see it".
- **§ 204.** The IBAN check digits are checked too. The error: "This IBAN doesn’t look right. Check the number".
- **Q-160.** A blocked owner gets a second line: "{name}’s account is blocked, so it can’t run".
- **Q-162.5.** The archive window names up to three flows.
- **Q-162.7.** The import error is two sentences: "Use a Word file (.docx)" · "This file is empty".
- **Q-162.9.** A "To fill in" before any signature asks at once who fills it in.
- **Q-162.10.** Draft with AI stays active. Pressed with nothing written, "Write a few words first" shows under the field.
- **Q-161.1.** Tasks are their own tab. The inbox number counts inbox items only.
- **Q-161.2.** Leave out the payslip and finished-task updates for now.
- **Q-161.4.** The daily email's areas, in this order:
  - Needs action, with everything waiting for the person, tasks included;
  - Roles and access;
  - Agents & flows;
  - Reports;
  - Other.
- **Q-161.6.** Test items are deleted at once, with Undo.
- **§ 121.** One notification per page.
- **§ 198.**
  - Allow every company name (monday.com, Booking.com…).
  - In every email, write the company's name so mail apps don't turn it into a link: for example, a zero-width space after each dot.
  - Never put the company's name inside a link.
- **§ 207.** Say it at the top of the signing page, without the sign button.
- **§ 208, product-wide.** In each form, mark the smaller group:
  - fewer (or as many) required fields than optional: a wine star on each required field;
  - fewer optional fields: "Optional" on each optional field;
  - never both marks in one form;
  - every field required, or every field optional: no marks at all.
- **Words to change.** Copy the table in `ANSWERS-2026-12-31.md` word for word: fieldChange.dropped (subject and body), templateChanged, linkPlaceholder (removed), linkClosed (the last period).
- **§ 209.** For time off in the person's own calendar, a subscription link is not enough: events from a subscription can't be changed in Google or Outlook.
  - Needed: a real calendar integration that writes the person's own time off into their Google or Outlook calendar as real events.
  - **This is a task for the Integrations work, not for now.** It is not drawn yet.
- **As built:** Q-149.1, Q-158, Q-159.1, Q-159.3, Q-163.1…Q-163.8, Q-162.3, .4, .6, .8, Q-161.3, Q-161.7, Q-164.2, Q-119, § 203, § 42.

## § F noddo AI: the prompt and evals
`NODDO-AI-EVALS.md` has two parts:
- **Part 1, the prompt.**
  - Put back the rules that `prompt.ts` dropped from Ulia's AI voice file: the Do / Don't examples, the error line, person links, money, contractions, and no serial comma.
  - Date ranges: with spaces across months ("28 Nov – 3 Dec"), without spaces within one month ("12–14 Nov").
  - Your eval case expects "2700 EUR". That is wrong: the case must expect "€2,700".
- **Part 2, full evals.**
  - noddo AI is tested with evals only, on the live model. The stub is for unit tests.
  - Graders: rules, facts, and a voice judge with a rubric.
  - The pass bar and the seed company are defined there.
  - About 70 cases per module, including AC-01…AC-09 for this module.
  - The live run is a merge gate for anything that touches the assistant.

## § F2 noddo AI: live eval run, module 1
Results are in `EVAL-RUN-MODULE-1.md`; the new cases are in `NODDO-AI-EVALS.md` § 2.5. In short:
- Run 1 (questions): AC-04 passes; AC-06, AC-07 fail; the admin variants of AC-08 and AC-09 pass only in part.
- Run 2 (go to a page, do it for me): noddo AI never links to a page (AC-NAV-1, 2, 4), can't draft a role or a change to one (AC-DO-1, 4), and gives two wrong facts (AC-DO-4, 5).
- Fixes AI-1 … AI-15:
  - AI-1: Compare link, no "holders";
  - AI-2: no "confirm it is you" in the text or on the card;
  - AI-3: a role for a while is set on the role's People tab;
  - AI-4: include a person's own access;
  - AI-5: the company Salary page vs one's own pay;
  - AI-6: "System owner";
  - AI-7: every "where / how / open / take me" answer ends with the page link; never "can’t take you";
  - AI-8 (task): a tool that opens the New role window prefilled;
  - AI-9: never show codes ("PEOPLE.SALARY") or talk about tools;
  - AI-10 (task): a tool that drafts a change to a role's rights as a card;
  - AI-11: a role can start on a date: offer the card, don't say it can't;
  - **AI-12 (high): answers are too long.** One line that answers, then steps or a block, then a link. At most 3 short sentences before a list/block/link. No lists of rights nobody asked for. The voice judge fails anything longer;
  - AI-13: cards in answers get a 1 px `--gray-100` border + `--shadow-1` (folder 8);
  - AI-14: "From the handbook" shows only the articles used;
  - AI-15: answer text: Chat 16/26, AI panel 15/24 (folder 8).
- 20 new cases (AC-NAV, AC-DO, AC-Q, AC-G) and the grader rules: put them into the eval set and run them on every change to the assistant. Ten of them weren't run by hand (hourly limit): your runner covers them.
- Six cases couldn't be run by hand, because Log in as has no noddo AI. The runner must use the seed users.

## § G New screens

| Folder | Frames | Spec |
|---|---|---|
| 1-roles-and-access | AU2-LegendFoot, AU5-ChosenPeople, AU7-EveryoneFolded, NR1-NewRoleLikeFlows, DM1-EmployeeCard | screens/spec.md |
| 2-settings-archive-list | AL1 … AL8 | screens/spec.md |
| 3-people-selection-bar | SB1-Two, SB3-All | screens/spec.md |
| 4-answers-31-dec | Q31-PB1, Q31-PB2, Q31-PB4 | screens/spec.md |
| 5-settings-home | SH2-SettingsHomeAir | screens/spec.md |
| 6-motion | MO-1, 2, 3, 4, 5, 7, 9 | screens/spec.md |
| 7-no-templates-page | TP1-FieldsAdded, TP2-RoleAlreadyYours | screens/spec.md |
| 8-ai-answers | TY2-ChatAnswerType, TY5-PanelAnswerType, TY7-AnswerCardEdge | screens/spec.md |

## § H Not in this package
- Module 2 (Deletion and archive) onwards: reviewed next, one module at a time.
- The real texts of role templates and document templates come later, with noddo's other templates.
- The calendar integration (§ 209).
