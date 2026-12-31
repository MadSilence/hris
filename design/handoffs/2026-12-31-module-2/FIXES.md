# Fixes: module 2, Deletion and archive

**Checked:** 31 Dec 2026, local-sandbox (build of 31 Dec 08:27), live in Chrome, as System owner, as an employee and as a manager. Sizes were measured in the live page and on the board frames.

Severity: 1 cosmetic · 2 minor · 3 major · 4 catastrophic. Details and what works well: `UX-AUDIT-MODULE-2.md`.

## Rules for the whole product
- **A name in a question is never in quotes**: "Delete {name}?". The keys to change are in DA-22.
- A toast after something is deleted, archived, unarchived or restored names the thing: "{name} deleted". No period.
- One sentence has no period; several sentences keep theirs.
- Window titles are 20/28.
- **"Try again" on a page that couldn't load is the primary button.** Change it in `components/feedback/ErrorState.tsx`, Calendar, the handbook post window and the Settings pages. An error inside the AI draft window keeps its secondary button.

## § 0 Fix first
| # | Sev | Where | Now | Must be |
|---|---|---|---|---|
| DA-17 | 2 | Documents › Delete folder | The window is titled "Delete folder" and offers a choice nobody drew: "Keep the contents" / "Delete the contents too", with the browser's blue radio buttons. Words: "1 document move one level up and stay where they can be found", "1 document go to the trash… until the retention period ends". | Board T04: "Delete {folder}?" / "Its 4 files go to the trash. You can restore them from there." / Cancel · Delete folder. No choice. As drawn: 400 wide, radius 20, padding 24, text 14/20; the title 20/28 by the rule of 31 Dec. Picture `live-pictures/DA-17-board-T04.png`. One file: "Its 1 file goes to the trash. You can restore it from there." Empty folder: "It’s deleted and can’t be undone" |
| DA-1 | 2 | Settings › Delete department | "3 assignment rules will be removed." These rules were made by the product itself when people were moved (`AssignmentTargetDeletion.countRules`), so the line is a false alarm in internal words | Don't count rules the product made. No "assignment rules" on the screen |
| DA-16 | 2 | Lifecycle, canceled process | Shows "6 of 6 done"; it was 6 of 9 when canceled | Keep "6 of 9 done" |
| DA-7 | 2 | Hub, page with no title | Window title "Delete “”?"; the menu's label is "Actions for " | "Delete Untitled?", "Actions for Untitled" (`hub.json` already has "Untitled") |
| DA-5 | 2 | Documents trash › Delete | The button reads "Delete Audit test one.pdf?", the whole title with its question mark. Text: "There is no trash after this", "once the retention period ends" | Button "Delete". Text "It's deleted and can't be undone" |

DA-17 as built: `live-pictures/DA-17-delete-folder.jpg`. As approved: `live-pictures/DA-17-board-T04.png`.

## § 1 Everything else
| # | Sev | Where | Now | Must be |
|---|---|---|---|---|
| DA-2 | 2 | Delete window of a role that is already archived | Advises "archive it instead" | No such advice on an archived role |
| DA-3 | 2 | Archive role | The window says people "lose this role". The archived list says "Their people keep them without the access" | The window stays as approved. The list’s line goes with the old window: the new archive list (AL7) has no such line. An archived role keeps its People count: these are the people who get it back on Unarchive |
| DA-4 | 2 | Document templates, everything archived | An empty table header and nothing else | The empty state Agents & flows has: "No active templates" / "All of them are archived" |
| DA-6 | 2 | Documents trash | No toast after Restore or Delete | "{name} restored", "{name} deleted" |
| DA-8 | 2 | Hub, Delete section when it is the only one | "It has 1 page." and nothing about where the page goes; "pages" for one page | "It has 1 page." and under it "The page goes to the trash for 30 days". For several: "It has 3 pages." / "The pages go to the trash for 30 days" (approved) |
| DA-9 | 2 | Toasts | "Form unarchived", "Flow unarchived", "Flow deleted", "Report deleted" name the kind, not the thing. Two identical ones stack. A long name cuts off the verb: "A task for the manager on the first day archi…" | "{name} unarchived", "{name} deleted". Keys: `forms.page.archive.unarchived`, `forms.page.delete.done`, `automationsList.toast.unarchived`, `automationsList.toast.deleted`, `reports.mine.delete.done`. Shorten the name, never the verb |
| DA-10 | 2 | Unarchive | Undo exists only for document templates | Undo everywhere (`ACTIONS_AND_MENUS.md` § 8; board AL8) |
| DA-11 | 1 | Documents, one selected file moved to trash | "1 document moved to trash" | "{name} moved to trash" (`organization.documents.trash.movedToTrash`) |
| DA-12 | 1 | Hub section menu | "Change icon and colour" | "Change icon and color" |
| DA-13 | 1 | Forms › Delete | "Keep it" | "Cancel", as in the later product-wide footer rule |
| DA-14 | 1 | One-sentence texts in windows | One-sentence lines end with a period: `organization.documents.purge.description`, `organization.profile.avatar.warningText`, `organization.profile.delete.leadAlone`, `reports.mine.delete.lineUnshared`, `settings.profileFields.delete.part`, `structure.shared.ending.deleteText`, `structure.shared.ending.deleteJobText` | No period. Two sentences together keep theirs |
| DA-15 | 1 | Settings › Data and privacy | "Due for erasure", "erase"; straight apostrophes | Board words: "Due for deletion", "Delete"; curly apostrophes |
| DA-18 | 1 | Settings › Archive office | "Its holiday calendar does not come back with it; assign it again then." shows for an office that has no calendar | Only when the office has one |
| DA-19 | 2 | No toast after: deleting a team or an office, deleting a document folder, deleting a file from the trash | The page changes and nothing says what happened | "{name} deleted", as saved views, profiles and holiday calendars already do |
| DA-20 | 1 | Chat › Delete chat | "“{title}” and everything said in it will be gone." | "{title} and everything said in it will be gone": no quotes (DA-U6), no period |
| DA-21 | 1 | `notifications.inbox.testItems.confirmLine` | "…will be deleted for good." | "{n} items from the test run will be deleted". "for good" is banned |
| DA-22 | 2 | Quotes in questions (DA-U6), every key | `forms.page.delete.title`, `hub.manage.confirm.archiveTitle`, `hub.manage.confirm.deleteTitle`, `reports.mine.delete.title`, `settings.documentCategories.deleteTitle` | No quotes in any of them |

## § 2 Sizes, board against build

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

## § 3 New and changed screens
| What | Frames | Spec |
|---|---|---|
| Trash on a profile: days left, Back to Documents | TR1, TR3 | `screens/documents-trash-profile/spec.md` |
| One trash for the company on the Documents page | DP0, DP1, DP3–DP9 | `screens/documents-trash-company/spec.md` |
| Trash link on Manage hub › Posts | PT1 | `screens/hub-posts-trash/spec.md` |
| Delete role window | RL1 | `screens/settings-delete-role/spec.md` |
| No quotes in questions | NM1 | `screens/delete-questions-no-quotes/spec.md` |
| Deleting a task, with Undo | TD1–TD3 | `screens/task-delete/spec.md` |
| Forms: Send with an empty question | FX1 | `screens/forms-send-empty-question/spec.md` |
| Toast after people are moved | crop `components/MovedToast@2x.png` | `screens/settings-people-moved/spec.md` |

**Tasks for the backend**, from `documents-trash-company`:
- the company's trash as a list, with days left and search;
- documents of a deleted profile stay in that list: today their owner column clears and nothing returns them;
- download and delete for a document with no owner, checked against the company-wide right.

From `task-delete`: delete a hand-made task and bring it back.

## § 4 Two fixes from other places
Found by Ulia live on 31 Dec, after the last package.

- **HI-1. The first-time hint disappears when the company calendar is scrolled.** Now it shows for a split second and goes as soon as the calendar moves left or right. Must be, for every first-time hint in the product:
  - It closes only with Got it or its own ×. Scrolling, other dates, hovering, a click elsewhere and resizing never close it.
  - It moves with its element. When the element leaves the view the hint hides, and it comes back with the element.
  - It counts as shown only after Got it or ×. If it went for any other reason, it shows again next time.
  - It appears once the page has settled: data loaded, calendar at its start position.
  - Check at 1440, 1470 and 1710: scroll sideways, press ‹ › and Today, open a card. The hint is still there. Got it: never again. Reload before Got it: it shows again.
- **FS-1. Cancel in Forms › Send asks "Discard changes?".** It closes at once, as CW-1 of the last package says.
- **FS-2. Send with an empty question** opens a window with a red banner and no way to the question. Must be: the editor shows the question. `screens/forms-send-empty-question/spec.md`, frame FX1.

## § 5 noddo AI
`EVAL-RUN-MODULE-2.md`: 26 questions asked live, 1 pass, 8 partly, 17 fails. Fixes AI-16 to AI-23, with AI-7 and AI-12 again. The cases DA-01b to DA-26 and the new grader rules are in `NODDO-AI-EVALS-MODULE-2.md`.
