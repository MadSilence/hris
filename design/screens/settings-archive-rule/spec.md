# Settings — archive is delete with a way back

status: built
answers: O18.9 (23 Dec); replaces the A7/A8 lines of Q-114 shipped 23 Dec (`1-answers/ANSWERS-2026-12-23.md`)
approved by Ulia: 23 Dec 2026
frames: Q114-A7-ArchiveConfirm, Q114-A8-CantDelete, Q114-A7b-MovePeople, Q114-A7c-ArchiveEmpty, Q114-A10-ArchiveRole — drawn at 1710 × 1112

## What it is for
Product-wide rule: archiving anything is deleting it with a way back. Everyone loses it; Unarchive brings it back. Delete can't be undone.

## Where it lives
Settings: departments, teams, offices, legal entities, jobs (anything people belong to) and roles.

## What to build

- Anything people belong to **can't be archived or deleted while people are in it**. Archive → "{name} can’t be archived yet" — "{n} people and {n} departments are in it. Move them to another department first." — Close · **Move people** (A7). Delete with people inside: "{name} can’t be deleted yet", same text, Close · **Move people** (A8). "Archive instead" goes.
- Move people → "Move {n} people out of {name}" — "Then {name} is empty and you can archive it." — "Move them to" (the field is the search) — "Its {n} departments move with their people" — Cancel · Move (A7b).
- Empty → "Archive {name}?" — "It leaves lists and pickers. You can bring it back from Archived." — Cancel · Archive (A7c).
- A role archives at once: "Archive {role}?" — "{n} people lose this role and what it lets them do. You can bring it back from Archived." — Cancel · Archive (A10).
- Time off keeps its own archive rules (approved time off stays, see time-off-fixes).

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `Q114-A7-ArchiveConfirm` — picture `images/Q114-A7-ArchiveConfirm.png`, page `export/Q114-A7-ArchiveConfirm.html`, values `measurements/Q114-A7-ArchiveConfirm.md`.
- `Q114-A8-CantDelete` — picture `images/Q114-A8-CantDelete.png`, page `export/Q114-A8-CantDelete.html`, values `measurements/Q114-A8-CantDelete.md`.
- `Q114-A7b-MovePeople` — picture `images/Q114-A7b-MovePeople.png`, page `export/Q114-A7b-MovePeople.html`, values `measurements/Q114-A7b-MovePeople.md`.
- `Q114-A7c-ArchiveEmpty` — picture `images/Q114-A7c-ArchiveEmpty.png`, page `export/Q114-A7c-ArchiveEmpty.html`, values `measurements/Q114-A7c-ArchiveEmpty.md`.
- `Q114-A10-ArchiveRole` — picture `images/Q114-A10-ArchiveRole.png`, page `export/Q114-A10-ArchiveRole.html`, values `measurements/Q114-A10-ArchiveRole.md`.

The measurements win over the picture; this spec wins over the export. Sidebar, AI tab and page shell are the approved ones (`DESIGN_SYSTEM.md` § 5) and are not part of this change.

## States
Loading, empty, error and no permission are those of the approved screen this changes; they don't change.

## Actions
Move people → the move window; Move → people and sub-departments move, then the archive window. Archive → the item leaves lists.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- {name} can’t be archived yet
- {n} people and {n} departments are in it. Move them to another department first.
- {name} can’t be deleted yet
- Close
- Move people
- Move {n} people out of {name}
- Then {name} is empty and you can archive it.
- Move them to
- Find a department
- Its {n} departments move with their people
- Move
- Archive {name}?
- It leaves lists and pickers. You can bring it back from Archived.
- Archive {role}?
- {n} people lose this role and what it lets them do. You can bring it back from Archived.
- Cancel
- Archive

## Components
Existing: simple window, field picker (DS-1).

## Changes to SPEC
None.

## Needs from the backend
Archive refused while people are inside; a bulk move of people and sub-departments; archiving a role removes it from people.

## Built
- **Where to see it:** Settings › Departments, Teams, Offices, Legal entities, Job catalog (a job and a family): the item's ⋯ › Archive or
  Delete. Roles and access: a role's ⋯ › Archive role.
- **Who is inside:** everybody who is not inactive, people who have not started yet included. A department also counts the people of the
  departments below it; the departments it names are the ones directly inside.
- **Differs from the design:**
  - **The role window** also says who holds the role, who keeps only the default role, that nobody is notified, and the starts it
    cancels.
  - **The list ends with "Leave them without a department"** (an office, a job…), agreed by both owners. The sub-departments then become
    top-level, and the line under the field says so. When the company requires the field, the move is refused in words.
  - **The archive window also says what else happens**, when there is something: automations that pause, planned changes that are called
    off, an office's headquarters and holiday calendar.
  - **Delete, once empty, has no frame**, so its words are ours: "Delete {name}?", that it is for good, and how many inactive people lose it.
  - **Without the right to edit the item** the first window has only Close.
  - Move with nothing picked says "Pick a department" under the field.
  - A job keeps each person's level, or takes the nearest one the new job has; the line under the field says so.
  - While the count is being read the window says it is checking.
  - A role's window adds the planned starts it calls off, only when there are any.
- **Laid over its frames** at 1710 × 1112; 1470 × 956 not compared.
