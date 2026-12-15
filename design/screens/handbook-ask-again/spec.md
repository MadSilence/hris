---
status: built
screen: handbook-ask-again
owner: Ulia
updated: 2026-12-15
---

# Company hub page editor — Publish changes on a Must read page

answers: A1 (`1-answers/ANSWERS-2026-12-15.md`)
approved by Ulia: 15 Dec 2026
frames: A1-PublishChanges — drawn at 1710 × 1112

## What it is for
There are no versions. When an editor publishes changes to a Must read page that people have already agreed to, noddo asks once whether those agreements stand or everyone must agree again.

## Where it lives
Company hub › a page in the editor › Publish changes (top right). Centred dialog, the simple-window rule (520, padding 24).

## What to build

- Publish changes on a Must read page with at least one agreement opens "Publish changes?". On any other page Publish changes publishes at once, as built.
- Two radio cards, one picked by default: "Keep their agreements" (default). The picked card: accent-subtle background with accent-ring border; the other one is white with a hairline border.
- "Keep their agreements": the page is published and every agreement stays.
- "Ask everyone to agree again": the page is published, all agreements are cleared, and everyone who sees the page gets an Inbox task to agree again (and the email, as for a new Must read page).
- Footer right: Cancel (secondary) · Publish (primary). × closes like Cancel.
- Under Must read in the editor the line "{n} of {total} agreed" stays (no link, no checkbox).
- Readers and Who agreed no longer show "version N" anywhere.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `A1-PublishChanges` — picture `images/A1-PublishChanges.png` (2×: `../../handoffs/2026-12-15-answers-from-design/renders-2x/handbook-ask-again/A1-PublishChanges@2x.png`), page `export/A1-PublishChanges.html`, values `measurements/A1-PublishChanges.md`.

The measurements win over the picture; this spec wins over the export.

## States
Loading, empty, error and no permission are those of the approved screen this changes; they don't change. Long page names wrap in the text line. 0 agreements: no dialog.

## Actions
Publish → toast "Published" (existing). Cancel / × → back to the editor, nothing published.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- Publish changes?
- {n} people have agreed to {page name}.
- Keep their agreements
- A small fix, like a typo. Nobody is asked again.
- Ask everyone to agree again
- The rule changed. Everyone gets it in their Inbox.
- Cancel
- Publish

## Components
Existing: simple window, radio card (as in the Settings radio cards).

## Changes to SPEC
None.

## Needs from the backend
Publish with a flag `reset_agreements`; when true, clear agreements and create the agree tasks for everyone who sees the page.

## Built
Built 15 Dec, not yet seen live. **Where to see it:** Company hub › Handbook › a published must-read page somebody agreed to › edit › Publish changes. Code: `components/modules/hub/manage/editor/PublishPageDialog.tsx`.
- **Differs from the design:** the window opens only when it has a choice to offer — a published must-read page somebody agreed to; any other page publishes in one click. "Ask everyone to agree again" gives people a fresh 14 days to agree; "Keep their agreements" keeps the page's own date. No reader sees a version number anywhere now (the reader's page, Who agreed, To agree, notifications and emails).
- **Images of the real screen:** owed after the walk.
