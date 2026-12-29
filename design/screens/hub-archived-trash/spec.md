# Company hub — Archived and Trash on the Handbook page

status: built
answers: Q-120.1, Q-120.3, Q-120.4 (`1-answers/ANSWERS-2026-12-22.md`)
approved by Ulia: 23 Dec 2026
frames: T1-HandbookLinks, T2-Archived, T3-Trash, T4-RestorePick — drawn at 1710 × 1112

## What it is for
Archived pages (people agreed to them) and deleted posts and pages can be found and brought back.

## Where it lives
Company hub › Handbook, next to the search on the right.

## What to build

- **Archived {n}** and **Trash {n}** by the search (archive-02 and delete-02 icons, count in tertiary) (T1).
- Archived window: "Pages people agreed to. They keep who agreed and when." Rows: page, "{section} · archived {date} by {name} · {n} agreed", **Unarchive** (T2).
- Trash window: "Deleted posts and pages stay here for 30 days, then they’re gone". Rows with "{n} days left" and **Restore**. A page deleted with its section says "Its section, {section}, was deleted" (T3).
- Restoring such a page opens "Restore {page}" — "Its section was deleted. Pick where it goes.", a Section field that is the search, Cancel · Restore (T4).
- On a page somebody agreed to, the delete button says Archive (Q-120.1).

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `T1-HandbookLinks` — picture `images/T1-HandbookLinks.png` (2×: `../../renders-2x/hub-archived-trash/T1-HandbookLinks@2x.png`), page `export/T1-HandbookLinks.html`, values `../../measurements/hub-archived-trash/T1-HandbookLinks.md`.
- `T2-Archived` — picture `images/T2-Archived.png` (2×: `../../renders-2x/hub-archived-trash/T2-Archived@2x.png`), page `export/T2-Archived.html`, values `../../measurements/hub-archived-trash/T2-Archived.md`.
- `T3-Trash` — picture `images/T3-Trash.png` (2×: `../../renders-2x/hub-archived-trash/T3-Trash@2x.png`), page `export/T3-Trash.html`, values `../../measurements/hub-archived-trash/T3-Trash.md`.
- `T4-RestorePick` — picture `images/T4-RestorePick.png` (2×: `../../renders-2x/hub-archived-trash/T4-RestorePick@2x.png`), page `export/T4-RestorePick.html`, values `../../measurements/hub-archived-trash/T4-RestorePick.md`.

The measurements win over the picture; this spec wins over the export. Sidebar, AI tab and page shell are the approved ones (`DESIGN_SYSTEM.md` § 5) and are not part of this change.

## States
Loading, empty, error and no permission are those of the approved screen this changes; they don't change.

## Actions
Unarchive / Restore → back in its section. Restore with a deleted section → pick a section first.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- Archived
- Trash
- Pages people agreed to. They keep who agreed and when.
- {section} · archived {date} by {name} · {n} agreed
- Unarchive
- Deleted posts and pages stay here for 30 days, then they’re gone
- Its section, {section}, was deleted
- {n} days left
- Restore
- Restore {page}
- Its section was deleted. Pick where it goes.
- Section
- Find a section
- Cancel

## Components
Existing: simple window, list rows, field picker (DS-1).

## Changes to SPEC
None.

## Needs from the backend
Archived pages list, trash (30 days) for posts and pages, restore to a chosen section.

## Built
- **Where:** Company hub › Handbook, by the search (`hub/reader/RemovedItems`); Archive in the page's menu in Manage › Pages.
- **Differs from the design:** the windows close by ✕, with no Close button, as every window without a Cancel. A link with
  nothing behind it is absent. An archived page whose section was deleted asks for a section too. An author sees
  only what they may change.
- **Laid over its frames** at 1710 × 1112; 1470 × 956 not compared.
- **Also differs:** a must-read page in the Archived window also has *Who agreed*.
