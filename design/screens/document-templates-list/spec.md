---
status: built
screen: document-templates-list
owner: Ulia
updated: 2026-12-31
---

# Document templates: the list

## What it is for
An admin opens it to see which documents noddo can make for people, to open one, or to add one.

## Where it lives
Settings › Document templates. `SettingsTrail` on top. For the right *Document templates — manage* (`PEOPLE.DOCUMENT_TEMPLATES` MANAGE). Without the right the page shows frame 48.

## Layout
The same shell as every list in the new Settings (`settings-home`): trail, title in the center, **Add template** top right, one white card 1100 wide with search and rows.
- **Search row:** "Find a template"; on the right the chip **Archived {n}**. No archived templates: no chip.
- **Columns:** Name · Category · Who signs · Published, and a chevron. Rows are hairlines. Sorted by name.
- **Name** is 14/20 **600** (see Changes to SPEC). Beside it at most one chip:

| Chip | When |
|---|---|
| Changes not published | published before, the draft differs |
| Draft | never published |
| Draft · {n} blanks | imported, blanks not filled yet |
| {n} problem(s) (warning colors) | the published text uses a field that no longer exists. Opening the template goes to it |

- **Who signs** is a sentence: "The person", "The person, then their manager", "The person, then Kate Taylor". Signing together is joined with "and". Nobody: "Nobody signs". Sign on paper is on: "On paper".
- **Published:** the date of the live version, "—" for a draft. No version numbers anywhere, a version is its date.
- The whole row opens the editor.

## States
| State | What the reader sees | Image |
|---|---|---|
| Normal | seven templates, all chips | 01 |
| Empty | says there are none yet, then the ready templates and three ways to make one | 02 |
| Loading | skeleton rows, the header stays | 45 |
| No results | "No templates found" in the center of the card | 46 |
| Error | "We couldn't load the list", Try again | 47 |
| No permission | "Not available to you" | 48 |
| Archived | the same list, only archived ones | 52 |
| Long name | one line, cut with …, the full name in the light tooltip (`TruncatedText`) | 58 in the editor |
| Import in progress | a row with a progress line | 26, 28 in document-templates-import |

### 02 · No templates yet
Title and line first, then **Ready to use**: six cards (category, name, fields, who signs), then **Make your own**: Draft with AI, Import a document, Start from scratch. A card opens the editor with that template as a draft, nothing is published by itself. The number of fields on a card is counted from the template. The texts of the six ready templates come separately from Ulia; until then build the cards from whatever ready templates exist and leave the block out if there are none.

### 03 · Add template (window, 960 wide)
- **Describe the document**: a text field with + (attach), voice and **Draft with AI**. Under it "You check the text before publishing it".
- **Or start from a noddo template**: category chips (All first), the same cards.
- Bottom left **Import a document**, bottom right **Start from scratch**.
- **Draft with AI** pressed with an empty field: the field gets the error "Describe the document first" (proposed).

### 52 · Archived
The chip is on (`--accent-muted`, accent text, × at the end) and the list holds only archived templates: Name · Category · Archived by · Archived, and **Unarchive** in the row. × or a second click goes back. Unarchive works at once, with a toast that has Undo.

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Add template | page header | window 03 | no |
| Open | row | the editor | no |
| Archived | search row | switches the list | no |
| Unarchive | row in 52 | back in the list | no, Undo |
| Use a ready template | 02, 03 | a new draft in the editor | no |

## Words
All of them: `words.md`. With values: "Archived {n}", "{n} fields", "{n} problem / {n} problems", "Draft · {n} blank / {n} blanks", "{name} unarchived" (toast).

## Values
The list card has radius 24, as in `settings-home`; template cards 16, the window 20 (SPEC § 8). Type: card title 15/22 600, body 14/20, hint 13/18 (§ 5). The rest: `measurements/document-templates-list/`.

## Changes to SPEC
- **The name in the first column is 600**, in this list and in every table of the product (Ulia, 30 Dec). SPEC § 13.5 has 500. The other lists: BN-1 in `2-fixes/FIXES.md`.

## New components
None. The ready template card is the card of `forms-page` with two lines.

## Open questions
None.

## Built
- **Where to see it:** Settings › Documents › Templates.
- **Differs from the design:**
  - While noddo writes a template its row has no “⋯”.
  - The ready templates are not there: their texts are missing.
  - Archiving counts the flows it pauses and does not name them.
  - The tile takes the tint of the company’s accent.
- **Images of the real screen:** none yet.
