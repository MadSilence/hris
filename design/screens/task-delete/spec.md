---
status: built
screen: task-delete
owner: Ulia (design) · drawn with Claude
updated: 2026-12-31
---

# Deleting a task

## What it is for
A task somebody added by mistake, or that isn't needed any more, can be taken away. Today it can only be marked done.

## Where it lives
The task window, everywhere it opens: Tasks, Profile › Tasks, Home.

**Which tasks:** only one added by hand: a to-do with no process (`TaskKind.TODO`, `processId` null), and only while it is open. A task of a process, a form, a signature or a document request has no Delete: it goes with its process or its request.

**Who sees Delete:** whoever added the task, and whoever may manage the tasks of the person it is about (the same people who may move its date, `TaskAccess.canMoveDue`). Somebody who only does the task doesn't see it.

## Layout
The task window as built (`task-window`), with one thing added: **Delete** at the left of the footer. Text button, `delete-02` icon 16, 14/20 500, `--danger-text`, 36 high, its icon in line with the text above. Mark done stays on the right.

A task with no process has no label on top: the title and × share the first line, as in `task-window`.

Components: `TaskDialog`, `Button`, `UndoCard`, all existing.

## States
| State | What the reader sees | Image |
|---|---|---|
| Their own task | Delete left, Mark done right | TD1 |
| Somebody else does it | Delete alone, on the left. Whoever may mark it done also has Mark done on the right | TD2 |
| Deleted | the window closes, the card or row is gone, every count drops by one, toast | TD3 |
| Undo | the task is back in its place with the same date, person and description; counts go back | — |
| Couldn't delete | the window stays, the line the window already has: "We couldn’t delete it. Nothing is lost. Try again." | — |
| Somebody already deleted it | as a task that is gone today | — |
| No permission | no Delete | — |
| Loading, long title | as in `task-window` | — |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Delete | task window | deleted at once, toast "Task deleted" with Undo, 5 seconds | no, Undo |
| Undo | toast | brings the task back | no |

## Words
| Where | Text |
|---|---|
| Button | Delete |
| Toast | Task deleted · Undo |
| Error | We couldn’t delete it. Nothing is lost. Try again. |

## Values
In `measurements/task-delete/`. The window is the approved one: nothing in it changes size.

## Changes to SPEC
None. One exception in `rules/ACTIONS_AND_MENUS.md` § 7: Delete of a record confirms. A task added by hand doesn't: it has Undo instead (Ulia, 31 Dec 2026). Add it to § 8.

## New components
None.

## Needs from the backend
- `DELETE /{id}` and its inverse, for a hand-made open task, with the check above. Undo is a **reversal** (`DECISIONS.md` § Undo): the delete is sent at once and Undo calls the inverse.
- Nobody is told. The due and overdue steps of the task are canceled, and notifications about it leave the inbox. Undo brings them back.
- The log keeps "deleted a task" with who and when, and the return.
- A task made from a note: the note loses its task link, and Undo returns it.
- Not in any trash: after the 5 seconds it is gone.

## Frames
Drawn at 1710 × 1112. Every element is measured. Measurements win over the picture; this spec wins over the export. The sidebar, the AI tab and the page around the change are the approved ones and are not part of it.

- `TD1-DeleteTask`: picture `images/TD1-DeleteTask.png` (2×: `../../renders-2x/task-delete/TD1-DeleteTask@2x.png`), page `export/TD1-DeleteTask.html`, values `../../measurements/task-delete/TD1-DeleteTask.md`.
- `TD2-DeleteTheirs`: picture `images/TD2-DeleteTheirs.png` (2×: `../../renders-2x/task-delete/TD2-DeleteTheirs@2x.png`), page `export/TD2-DeleteTheirs.html`, values `../../measurements/task-delete/TD2-DeleteTheirs.md`.
- `TD3-Deleted`: picture `images/TD3-Deleted.png` (2×: `../../renders-2x/task-delete/TD3-Deleted@2x.png`), page `export/TD3-Deleted.html`, values `../../measurements/task-delete/TD3-Deleted.md`.

## Built
- **Where to see it:** Tasks or Profile › Tasks › a task added by hand. Code: `components/modules/tasks/components/TaskDialog.tsx`; the server's `TaskDeleteHandler`.
- **Differs from the design:** the delete is held for the 5 seconds instead of being sent and reversed: the task leaves every list and count at once, and reminders, notifications and the note's link go when the time is up. So the log has one line, "deleted a task", and Undo leaves none.
- Home's own task window shows only tasks of a process, which have no Delete.
- **Images of the real screen:** none yet.
