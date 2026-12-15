---
status: built
screen: hub-page-editor
owner: Ulia
updated: 2026-12-11
---

# Company hub — page editor without versions

## What it is for
Publishing a page is one click: no "Publish version 1?" window and no version words. Approved 11 Dec.

## Where it lives
Company hub page editor (from the Handbook or Manage hub).

## Frames
| Frame | Size | What it shows (board title, word for word) |
|---|---|---|
| `E1-NewPage` — `export/E1-NewPage.html`, `images/E1-NewPage.png` | 1710×1112 | Page editor (all variants): the layout as it is today — icon, title, then Section · Owner · Who sees it · Must read on top; only the text gets a hint, and the cursor starts in the title |
| `E2-Published` — `export/E2-Published.html`, `images/E2-Published.png` | 1710×1112 | Page editor (all variants): Publish goes live at once — no “Publish version 1?” window; the toast has View page and Undo, the top says “Published” |
| `E3-EditPublished` — `export/E3-EditPublished.html`, `images/E3-EditPublished.png` | 1710×1112 | Page editor (all variants): changes to a published page — “Changes not published”, “Publish changes” (no version numbers in the words) |

## Layout
- E1 new page: the layout as built — icon, title, then Section · Owner · Who sees it · Must read; only the text gets a hint (placeholder); the cursor starts in the title.
- E2 after Publish: live at once; the top says "Published"; toast with "View page" and Undo.
- E3 editing a published page: "Changes not published" at the top; the button "Publish changes"; no version numbers anywhere.

## States
States this change does not touch stay exactly as the built screen and its approved spec.

| State | What the reader sees | Image |
|---|---|---|
| New | E1 | E1-NewPage |
| Published | E2 | E2-Published |
| Unpublished changes | E3 | E3-EditPublished |
| Loading / Error | As built. | — |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Publish | Header | Live at once; toast View page · Undo | No |
| Publish changes | Header | Replaces the live page (feedback as E2) | No |

## Words
Every string is in `words.md` next to this spec (word for word from the frames). Sample names and dates are sample data.

## Values
See measurements. Exact values of every element (position, size, font, colour with its token, border, radius, padding, gap, shadow, icon by Hugeicons name): `measurements/hub-page-editor/<frame>.md`.

## Changes to SPEC
None.

## New components
None.

## Open questions
None.

---

## Built
*Filled by the code side when the screen is built.*

- **Where to see it:**
- **Differs from the design:**
- **Images of the real screen:**

## Built
Built 15 Dec with the 15 Dec answer A1 (`handbook-ask-again`), not yet seen live. Code: `components/modules/hub/manage/editor/`.
- **Differs from the design:** the success toast has no "View page" link (the undo toast takes one action only); the editor's "Published · audience" line was not checked against the frame.
