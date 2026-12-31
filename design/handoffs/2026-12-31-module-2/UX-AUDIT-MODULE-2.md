# Deletion and archive: UX audit, module 2

**Checked on:** 31 Dec 2026, local-sandbox (build of 31 Dec 08:27), in Chrome at 1900×1056 CSS px, as System owner, and through Log in as an employee (Anna) and a manager (Phil Weber).

**Checked against:** Nielsen's 10 heuristics, Krug, `design/rules/ACTIONS_AND_MENUS.md`, `NAMING.md`, `STATUS_AND_BADGES.md`, SPEC, the approved boards.

**Score: 6 / 10.** No severity 4. Three severity 3 problems, all about the trash and all now drawn: people aren't told when files go, or can't find what they deleted.

**Status:** § 1 is decided (Ulia, 31 Dec, board "noddo · UX audit", page "2 · Deletion and archive"). § 2 and § 3 are bugs and differences from the boards or the existing rules. Nothing is open.

Severity: 1 cosmetic · 2 minor · 3 major · 4 catastrophic.

---

## 1. Decided and drawn

| # | Sev | Where | What happens now | Decided | Frames |
|---|---|---|---|---|---|
| DA-U1 | 3 | Profile › Documents › Trash | Files are erased after 30 days (`app.documents.trash-retention-days: 30`), but the page never says so. The empty state says "You can restore them any time", which is false. | A "Days left" column. The empty trash says the 30 days and has a primary "Back to Documents" button. | TR1, TR3 |
| DA-U2 | 3 | Delete profile | The window says documents "go to the trash for 30 days", and nothing opens that trash: the only list in the API is per person (`GET /documents/users/{userId}/trash`), and the person's row is gone. The files stay unseen until they are erased. | One trash for the whole company on the Documents page. | DP0, DP1, DP3–DP9 |
| DA-U3 | 3 | Manage hub › Posts | A deleted post goes to a trash that opens only from the Handbook page. | "Trash {n}" beside the search. Opens the hub trash window that is already built. | PT1 |
| DA-U4 | 2 | Settings › Roles and access › Delete role | Six lines, some of them empty facts ("0 people hold this role."), and a long paragraph about archiving instead. | The approved archive-role window, adapted. | RL1 |
| DA-U5 | 2 | Settings › Move people | People are moved with no word that it happened. | A toast, bottom left. | MV1 |
| DA-U6 | 2 | Every delete and archive question | Names are in quotes in some places and not in others. | Never in quotes. | NM1 |

Ulia chose DA-U1, U2 and U6 herself, and left DA-U3, U4 and U5 to her Claude ("if you think it should be done, do it").

## 2. Fixes for the build

| # | Sev | Where | What happens now | What it must be |
|---|---|---|---|---|
| DA-1 | 2 | Settings › Delete department | "3 assignment rules will be removed." These rules were made by the product itself when people were moved (`AssignmentTargetDeletion.countRules`), so the line is a false alarm in internal words | Don't count rules the product made. No "assignment rules" on the screen |
| DA-2 | 2 | Delete window of a role that is already archived | Advises "archive it instead" | No such advice on an archived role |
| DA-3 | 2 | Archive role | The window says people "lose this role". The archived list says "Their people keep them without the access" | The window stays as approved. The list’s line goes with the old window: the new archive list (AL7) has no such line. An archived role keeps its People count: these are the people who get it back on Unarchive |
| DA-4 | 2 | Document templates, everything archived | An empty table header and nothing else | The empty state Agents & flows has: "No active templates" / "All of them are archived" |
| DA-5 | 2 | Documents trash › Delete | The button reads "Delete Audit test one.pdf?", the whole title with its question mark. Text: "There is no trash after this", "once the retention period ends" | Button "Delete". Text "It's deleted and can't be undone" |
| DA-6 | 2 | Documents trash | No toast after Restore or Delete | "{name} restored", "{name} deleted" |
| DA-7 | 2 | Hub, page with no title | Window title "Delete “”?"; the menu's label is "Actions for " | "Delete Untitled?", "Actions for Untitled" (`hub.json` already has "Untitled") |
| DA-8 | 2 | Hub, Delete section when it is the only one | "It has 1 page." and nothing about where the page goes; "pages" for one page | "It has 1 page." and under it "The page goes to the trash for 30 days". For several: "It has 3 pages." / "The pages go to the trash for 30 days" (approved) |
| DA-9 | 2 | Toasts | "Form unarchived", "Flow unarchived", "Flow deleted", "Report deleted" name the kind, not the thing. Two identical ones stack. A long name cuts off the verb: "A task for the manager on the first day archi…" | "{name} unarchived", "{name} deleted". Keys: `forms.page.archive.unarchived`, `forms.page.delete.done`, `automationsList.toast.unarchived`, `automationsList.toast.deleted`, `reports.mine.delete.done`. Shorten the name, never the verb |
| DA-10 | 2 | Unarchive | Undo exists only for document templates | Undo everywhere (`ACTIONS_AND_MENUS.md` § 8; board AL8) |
| DA-11 | 1 | Documents, one selected file moved to trash | "1 document moved to trash" | "{name} moved to trash" (`organization.documents.trash.movedToTrash`) |
| DA-12 | 1 | Hub section menu | "Change icon and colour" | "Change icon and color" |
| DA-13 | 1 | Forms › Delete | "Keep it" | "Cancel", as in the later product-wide footer rule |
| DA-14 | 1 | One-sentence texts in windows | One-sentence lines end with a period: `organization.documents.purge.description`, `organization.profile.avatar.warningText`, `organization.profile.delete.leadAlone`, `reports.mine.delete.lineUnshared`, `settings.profileFields.delete.part`, `structure.shared.ending.deleteText`, `structure.shared.ending.deleteJobText` | No period. Two sentences together keep theirs |
| DA-15 | 1 | Settings › Data and privacy | "Due for erasure", "erase"; straight apostrophes | Board words: "Due for deletion", "Delete"; curly apostrophes |
| DA-16 | 2 | Lifecycle, canceled process | Shows "6 of 6 done"; it was 6 of 9 when canceled | Keep "6 of 9 done" |
| DA-17 | 2 | Documents › Delete folder | The window is titled "Delete folder" and offers a choice nobody drew: "Keep the contents" / "Delete the contents too", with the browser's blue radio buttons. Words: "1 document move one level up and stay where they can be found", "1 document go to the trash… until the retention period ends". | Board T04: "Delete {folder}?" / "Its 4 files go to the trash. You can restore them from there." / Cancel · Delete folder. No choice. As drawn: 400 wide, radius 20, padding 24, text 14/20; the title 20/28 by the rule of 31 Dec. Picture `live-pictures/DA-17-board-T04.png`. One file: "Its 1 file goes to the trash. You can restore it from there." Empty folder: "It’s deleted and can’t be undone" |
| DA-18 | 1 | Settings › Archive office | "Its holiday calendar does not come back with it; assign it again then." shows for an office that has no calendar | Only when the office has one |
| DA-19 | 2 | No toast after: deleting a team or an office, deleting a document folder, deleting a file from the trash | The page changes and nothing says what happened | "{name} deleted", as saved views, profiles and holiday calendars already do |
| DA-20 | 1 | Chat › Delete chat | "“{title}” and everything said in it will be gone." | "{title} and everything said in it will be gone": no quotes (DA-U6), no period |
| DA-21 | 1 | `notifications.inbox.testItems.confirmLine` | "…will be deleted for good." | "{n} items from the test run will be deleted". "for good" is banned |
| DA-22 | 2 | Quotes in questions (DA-U6), every key | `forms.page.delete.title`, `hub.manage.confirm.archiveTitle`, `hub.manage.confirm.deleteTitle`, `reports.mine.delete.title`, `settings.documentCategories.deleteTitle` | No quotes in any of them |

Not repeated here: Cancel in Add a task still asks "Save your changes?". It is CW-1 of the last package.

For the Automations module, not this one: a scheduled flow counts "2 runs / Last run Today" right after it is turned on.

## 3. Sizes, board against build

| Window | Board | Built |
|---|---|---|
| Archive department, team, role (Q114 A7, A7b, A7c, A8, A10) | 480 wide, radius 24, padding 32, title 20/28 600, body 15/22 | 400, radius 20, padding 24, title 18/26, body 14/20 |
| A7b field label | #45454A | #0B0B0C |
| Delete form (FR-8c) | 440, radius 24, padding 32, title 22/30, body 15/22 | 400, radius 20, padding 24, title 18/26, body 14/20 |
| Delete profile field (PS4) | 480, radius 20, title 20/28, body 15/22, wine Delete | 400, red Delete |
| Hub trash (Q22-T3) | 560, radius 20, padding 28/32/24, title 20/28 | 560, radius 24, padding 32, title 22/30 |
| Delete section (Q22-H1) | 520, radius 20, padding 28/32/24, title 20/28, hints 13/18 | 520, radius 24, padding 32, title 22/30, hints 12/16 |
| Delete profile (B4-01) | 520, radius 24, padding 32, title 22/30 | the same |

- Titles: Ulia decided on 31 Dec that window titles are 20 px everywhere. That replaces the 22 px on the older boards, and the build's 18 and 22.
- PS4: the board's wine Delete contradicts SPEC and board DC7, where Delete is red. Keep the red.
- Delete process (PR-A4): words match the board. Its size was not compared.
- Settings "Archived …" is still a window in this build. The approved list (AL1–AL8) is already in package 31 Dec b.

## 4. What works well

- Archive a department with people: asks for a department, has search, "Nothing found" and "Leave them without a department", then goes on to the archive question.
- Undo after archiving a Lifecycle template, deleting a note, deleting a saved view.
- Agents & flows: archive, archived view, unarchive (comes back Off).
- Handbook: delete a section with two choices, trash, restore asks which section.
- Delete profile lists only what exists. Logs keep no personal data of the person.
- Time off policy: archive, turn off, delete a draft. Removing a public holiday calendar.
- Employees and managers see no delete or archive for people. An employee can trash and delete their own upload.
- Pages of a deleted department or person show a proper "not found".
- The AI panel opens beside a question window. Focus starts on Close; windows have a label and a description.

- Teams and offices: create, archive, unarchive, delete. Custom profile section: create, delete on Save. Delete chat, with a toast.

## 5. Not tested

- 1440 and 1470: the browser window can't be resized. Checked instead by zooming the page to those widths: Posts, Forms, Documents, Departments, Agents & flows, People have no sideways scroll and nothing cut. The breakpoints themselves were not triggered.
- As an Admin who isn't the owner: Log in as asks for a password. In the code, deleting a profile is refused for yourself, the last System owner, and anyone who isn't a draft or inactive.
- Review forms (none exist), a hub page with agreements, restoring a hub page when no section exists, Data and privacy with somebody due.

## 6. Deleting a task

A task added by mistake can't be deleted today: `TaskController` has no delete and the task window has no such action, so the only way out is to mark it done. Decided (Ulia, 31 Dec): Delete in the task window, for hand-made tasks only, with Undo and no question first. Frames TD1–TD3, spec `task-delete`.

noddo AI for this module: `claude/ai/EVAL-RUN-MODULE-2-2026-12-31.md`.
