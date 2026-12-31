---
status: built
screen: document-templates-editor
owner: Ulia
updated: 2026-12-31
---

# Document templates: the editor

## What it is for
An admin writes a document once, with fields noddo fills in for each person, says who signs it, and publishes it.

## Where it lives
Settings › Document templates › the template. The same right as the list.

## Layout
1. **Trail and header.** The template's name (a click edits it), ⋯, then on the right the state in words, **Preview**, **Publish** (never published) or **Publish changes**. Nothing to publish: the button is not there.
2. **The area**, a gray panel with round top corners. Always gray, never the company color.
3. **Text tools**, 48 high, over the page: undo, redo · style · bold, italic, underline, highlight · bulleted list, numbered list, table, divider · New page. No strikethrough.
4. **The page**, 794 wide, padding 52 × 76, white, with the company logo on top as in the PDF, the page number at the bottom. A long document is several pages one under another (58).
5. **The block on the right**, 348 wide: **Insert · Settings · Versions**.

The state in words: "Draft · Saved", "Changes not published · Saved", "Published today", "Published 3 Dec 2026". While saving: "Saving…". Not saved: "Not saved. Trying again…" (proposed).

### Three things in the text that are not text
| Thing | Look | In the PDF |
|---|---|---|
| A profile field | a filled chip in the accent, `field-chip` | the person's value |
| To fill in | a dashed chip with a pencil, `to-fill-in-chip` | what the signer typed |
| A signature | a gray place with a line, the label and who signs, `signature-place` | the signature |

## Editing
- **05 Text style:** Title, Heading, Small heading, Text.
- **06 "/"** in the text opens a list of fields (each with a sample value of the person in Preview) and Signing: Signature, To fill in. No text blocks in it. Typing filters it.
- **07 Insert:** a click on a field puts it where the cursor is. No cursor in the text: at the end. Fields are not dragged. Groups: The person, Their job, Their dates, Their salary, Company and document, Your own fields.
- **11a, 11b Moving a paragraph:** the hovered block gets a grip on its left. Dragged, it lifts, tilted 1.5°, with the drag shadow; an accent line shows where it lands. Any block: paragraph, heading, list, table, signatures, divider. By keyboard: the grip in focus, arrows up and down.
- **12 A blank template:** "New template" as the name, a place for the title and "Write here, or type / for a field or a signature".

### 08, 14 · A signature
A click opens a window with a pointer to the place.
- **Who signs here:** a role (The person, Their manager), anybody in the company by name, or **Someone outside the company** (their name and email are asked when sending).
- **Shown under the line:** the label, "Employee" by default for the person, "Employer" for the second one.
- **When:** Together or After {the label before it}. Only with two signatures or more.
- The bin takes the place out of the text and the signer out of Settings. Undo brings both back.
- **One signature is enough, and so is none.** noddo never asks for a second one.

### 13 · To fill in
What to fill in, Kind (Text, Email, Phone, Date, Address), Who fills it in (one of the signers). Always required, so there is no switch. What the signer sees: `document-signing-details`.

### 09 · Settings
Category · Who signs · Time to sign ({n} days, 1–365, 30 at first) · Sign on paper.
- **Who signs** is the built `SignerSteps`: Add co-signer signs together with that step, Add next signer after it. Adding one here also puts their place at the end of the text; the text scrolls to it. So a signer without a place cannot happen.
- **Sign on paper** on: the text keeps its lines, Time to sign is hidden, the document can only be saved, not sent for signature.

### 15 · A field that no longer exists
The chip is in the declined colors with a border. A click opens a window at the chip: **Remove** or **Replace** (opens the field list).

### 58 · Long
The name is cut in the trail and wraps to nothing in the title (one line, …). A table in the text has hairline rows, as everywhere.

## Preview and publishing
- **16 Preview:** the PDF as it will be, for the person in **Shown for**. Opens for the last person picked, the first time for yourself. Values you may not see are shown as in 35 of `document-for-one-person`.
- **17** Something is empty for this person: a line on top with **Open profile**, the place is marked in the document.
- **18 Publish changes?** with **What changed**, optional. The first publishing asks nothing and publishes at once (proposed).
- **19** Toast "Changes published".
- **20** Published with a gone field, or with a word noddo AI left to write: nothing is published, the text scrolls to the first one and its window opens. No list of problems.

## Versions
- **10:** Draft on top, then versions by date with what changed and who; the live one has the chip Live.
- **21** A click on an older one opens it for reading. What differs from the draft is tinted; the text tools give way to a bar with who, when and **Use this version**.
- **22** The question, then its text is in the draft. Nothing is published.
- ⋯ on a version: Use this version, Download (proposed).

## With noddo AI open
- **11:** the block folds into three icons. A change by noddo AI is shown in the text: the old words struck through, the new ones under them, **Undo** and **Keep**. Publish while one is waiting goes to it, as in 20 (proposed).
- **62** (and 55a in `document-templates-ai`): an icon opens its block over the page, beside the icons, and is lit. ×, the same icon or a click in the text closes it. One at a time, noddo AI stays open.

## MacBook Air 13 (61, 62)
The block keeps its 348. The page and the text tools take what is left, 24 on every side: the page is scaled as a whole (0.9 at 1470), line breaks stay as in the PDF. noddo AI is 400 wide here, as built (`ai-panel`: 480 from 1600, 400 from 1360, 360 under it). With it open the page's side padding goes down to 24 first, then it is scaled (0.96 at 1470). Never under 0.84; narrower than that the area scrolls sideways.

## States
| State | Image |
|---|---|
| Normal | 04 |
| Loading | 59 |
| Error | 60, Try again |
| Empty | 12 |
| Long | 58 |
| No permission | 48 of the list |
| Archived template | 53: read only, "Archived 4 Nov 2026 by Emma Brown", Unarchive |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Publish changes | header | the draft becomes the live version | 18 |
| Duplicate | ⋯ (49) | a new draft "{name} (copy)" opens | no |
| Download | ⋯ | the draft as a .docx, fields as {{name}} | no |
| Archive template | ⋯ | out of lists and pickers | 50 |
| Delete template | ⋯ | gone | 51 |
| Use this version | 21 | its text in the draft | 22 |

51 has one more line when flows send this template: "{n} flow that sends it will be paused" / "{n} flows that send it will be paused". The same line in 50.

## Words
`words.md`. After archiving: toast "{name} archived" with Undo. After deleting: the list, toast "{name} deleted".

## Values
Page title 32/40 (DESIGN_SYSTEM § 7). Windows 520, radius 24, title 22/30 (§ 7). Small windows with a pointer: 320 wide, radius 16, padding 18, shadow level 3. Drag: 1.5° and `shadow-drag` (§ 5). The rest: `measurements/document-templates-editor/`.

## Changes to SPEC
- The document's own type, inside the page only: Title 26/32 600 Inter Tight, Heading 18/26 600, Small heading 15/22 600, Text 14/23. It follows the printed page, not the interface scale.
- The block on the right and the area have radius 20 and 24 (SPEC § 8: 20 for panels, 24 is the simple window of § 7).

## New components
- **Pointer window:** a small window tied to a place in the text, with a pointer up or down. Used by 08, 13, 14, 15, 20, 34, 55. Closes with a click outside or Esc and saves what was changed.
- **Field chip, to-fill-in chip, signature place:** the table above.
- **Icon rail:** 52 wide, icons 40, the folded block.

## Open questions
None.

## Built
- **Where to see it:** Settings › Documents › Templates, a template.
- **Differs from the design:**
  - Our words: the menu of a table’s rows and columns, “New page”.
  - The page is drawn by the same stylesheet as the PDF: columns by their content, the logo 24 high (no logo: the company’s first letter on an accent square and its name), a highlight in the accent’s tint.
  - Archiving goes back to the list.
  - Two versions published on one day show their time.
  - A *To fill in* put in before any signature has no signer until one is chosen.
- **Images of the real screen:** none yet.
