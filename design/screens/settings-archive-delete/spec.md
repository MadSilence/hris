# Settings — archive and delete offices, legal entities, departments, teams, jobs, roles

status: built
answers: Q-114 (`1-answers/ANSWERS-2026-12-22.md`)
approved by Ulia: 23 Dec 2026
frames: Q114-A-MoreMenu, Q114-A1-Team, Q114-A2-Office, Q114-A3-LegalEntity, Q114-A4-Job, Q114-A5-Role, Q114-A6-RoleEdit, Q114-A7-ArchiveConfirm, Q114-A8-CantDelete, Q114-D-ArchivedLink, Q114-E-ArchivedWindow, Q114-A9-ArchivedPage — drawn at 1710 × 1112

## What it is for
All these items work the same way: Archive / Delete in one ⋯ menu, archived items stay findable and can come back.

## Where it lives
Settings › Organization (departments, teams), Offices and legal entities, Jobs, Roles and access.

## What to build

- **⋯** button (36×36, secondary) to the left of the page's main action. Menu: "Archive {item}" and "Delete {item}" (declined colour), e.g. "Archive department" (Q114-A, A1–A4). Rename is the Name field in General, as built.
- A custom role shows its description under the title. Its ⋯: "Edit name and description", "Duplicate" (no longer a separate button), "Archive role", "Delete role" (A5). Built-in roles have no Archive/Delete.
- "Edit name and description" → small window "Edit role": Name, Description, ✕, Cancel · Save (A6).
- Archive → "Archive {name}?" — "It leaves lists and pickers. Its {n} people keep it on their profile until you move them. You can bring it back from Archived." — Cancel · Archive (A7).
- Delete while people or items are inside → "{name} can’t be deleted yet" — "{n} people and {n} departments are in it. Move them first, or archive it instead." — Close · **Archive instead** (A8).
- Every settings list: "Archived {n}" on the right of its search row (archive-02 icon, count in tertiary) (Q114-D). It opens "Archived {items}" — "They keep their people’s history. Bring one back to use it again." — rows with name, "{country} · archived {date} by {name}", **Unarchive**; ✕, no Close (Q114-E).
- An archived item's page: grey pill under the title "Archived {date} by {name}" (archive-02 icon), **Unarchive** as the main action (A9).

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `Q114-A-MoreMenu` — picture `images/Q114-A-MoreMenu.png` (2×: `../../renders-2x/settings-archive-delete/Q114-A-MoreMenu@2x.png`), page `export/Q114-A-MoreMenu.html`, values `../../measurements/settings-archive-delete/Q114-A-MoreMenu.md`.
- `Q114-A1-Team` — picture `images/Q114-A1-Team.png` (2×: `../../renders-2x/settings-archive-delete/Q114-A1-Team@2x.png`), page `export/Q114-A1-Team.html`, values `../../measurements/settings-archive-delete/Q114-A1-Team.md`.
- `Q114-A2-Office` — picture `images/Q114-A2-Office.png` (2×: `../../renders-2x/settings-archive-delete/Q114-A2-Office@2x.png`), page `export/Q114-A2-Office.html`, values `../../measurements/settings-archive-delete/Q114-A2-Office.md`.
- `Q114-A3-LegalEntity` — picture `images/Q114-A3-LegalEntity.png` (2×: `../../renders-2x/settings-archive-delete/Q114-A3-LegalEntity@2x.png`), page `export/Q114-A3-LegalEntity.html`, values `../../measurements/settings-archive-delete/Q114-A3-LegalEntity.md`.
- `Q114-A4-Job` — picture `images/Q114-A4-Job.png` (2×: `../../renders-2x/settings-archive-delete/Q114-A4-Job@2x.png`), page `export/Q114-A4-Job.html`, values `../../measurements/settings-archive-delete/Q114-A4-Job.md`.
- `Q114-A5-Role` — picture `images/Q114-A5-Role.png` (2×: `../../renders-2x/settings-archive-delete/Q114-A5-Role@2x.png`), page `export/Q114-A5-Role.html`, values `../../measurements/settings-archive-delete/Q114-A5-Role.md`.
- `Q114-A6-RoleEdit` — picture `images/Q114-A6-RoleEdit.png` (2×: `../../renders-2x/settings-archive-delete/Q114-A6-RoleEdit@2x.png`), page `export/Q114-A6-RoleEdit.html`, values `../../measurements/settings-archive-delete/Q114-A6-RoleEdit.md`.
- `Q114-A7-ArchiveConfirm` — picture `images/Q114-A7-ArchiveConfirm.png` (2×: `../../renders-2x/settings-archive-delete/Q114-A7-ArchiveConfirm@2x.png`), page `export/Q114-A7-ArchiveConfirm.html`, values `../../measurements/settings-archive-delete/Q114-A7-ArchiveConfirm.md`.
- `Q114-A8-CantDelete` — picture `images/Q114-A8-CantDelete.png` (2×: `../../renders-2x/settings-archive-delete/Q114-A8-CantDelete@2x.png`), page `export/Q114-A8-CantDelete.html`, values `../../measurements/settings-archive-delete/Q114-A8-CantDelete.md`.
- `Q114-D-ArchivedLink` — picture `images/Q114-D-ArchivedLink.png` (2×: `../../renders-2x/settings-archive-delete/Q114-D-ArchivedLink@2x.png`), page `export/Q114-D-ArchivedLink.html`, values `../../measurements/settings-archive-delete/Q114-D-ArchivedLink.md`.
- `Q114-E-ArchivedWindow` — picture `images/Q114-E-ArchivedWindow.png` (2×: `../../renders-2x/settings-archive-delete/Q114-E-ArchivedWindow@2x.png`), page `export/Q114-E-ArchivedWindow.html`, values `../../measurements/settings-archive-delete/Q114-E-ArchivedWindow.md`.
- `Q114-A9-ArchivedPage` — picture `images/Q114-A9-ArchivedPage.png` (2×: `../../renders-2x/settings-archive-delete/Q114-A9-ArchivedPage@2x.png`), page `export/Q114-A9-ArchivedPage.html`, values `../../measurements/settings-archive-delete/Q114-A9-ArchivedPage.md`.

The measurements win over the picture; this spec wins over the export. Sidebar, AI tab and page shell are the approved ones (`DESIGN_SYSTEM.md` § 5) and are not part of this change.

## States
Loading, empty, error and no permission are those of the approved screen this changes; they don't change.

## Actions
Archive → the item leaves lists and pickers. Unarchive → back. Archive instead → the archive window.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- Archive {item}
- Delete {item}
- Edit name and description
- Duplicate
- Archive role
- Delete role
- Edit role
- Name
- Description
- Archive {name}?
- It leaves lists and pickers. Its {n} people keep it on their profile until you move them. You can bring it back from Archived.
- {name} can’t be deleted yet
- {n} people and {n} departments are in it. Move them first, or archive it instead.
- Archive instead
- Archived
- Archived {items}
- They keep their people’s history. Bring one back to use it again.
- {country} · archived {date} by {name}
- Unarchive
- Archived {date} by {name}
- Cancel
- Save
- Close

## Components
Existing: secondary icon button, menu, simple window, status pill.

## Changes to SPEC
None.

## Needs from the backend
Archived state with date and who, for offices, legal entities, departments, teams, jobs and custom roles.

## Built
- **Where to see it:** Settings › Departments, Teams, Offices and legal entities, Job catalog, Roles and access: the list, an item's page and its ⋯.
- **Differs from the design:**
  - **A7 and A8 are replaced by `settings-archive-rule`**: nothing is archived or deleted while people are in it. Its "Built" says how.
  - **The Archived window's second line** is its own for roles ("Their people keep them without the access…").
  - **Export stays in the ⋯** of departments, teams, offices and legal entities.
  - **An archived page keeps its ⋯** beside Unarchive, with Delete and Export: nothing else deletes an archived item.
  - **Edit role has no ✕**: it has Cancel, and the product shows one or the other. Description is a field of several lines.
  - A role every company has, and one the reader may not change, keeps a ⋯ with Duplicate alone.
  - A name in the Archived window opens its page. A job family has no page, so its row has a ⋯ with *Delete family*.
  - The line leaves out "by {name}" when that person was erased or deleted, and shows the year when it is not this one.
- **Laid over its frames** at 1710 × 1112; 1470 × 956 not compared.
