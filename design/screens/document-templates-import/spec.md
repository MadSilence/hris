---
status: built
screen: document-templates-import
owner: Ulia
updated: 2026-12-31
---

# Document templates: import a document

## What it is for
A company brings the contracts it already has. noddo reads them and helps to put fields where the blanks were.

## Where it lives
**Import a document** in the Add template window and on the empty list.

## Layout and flow
1. **23 The window** (simple, 520): a **Google Docs link** with Import, "or", a place to drop files. `.docx`, up to 20 MB each, several at once. No PDF.
2. **The window closes at once.** Each document is a row of the list with a progress line and "Reading…" (26, 28). The person can go anywhere; reading goes on. Toast: "Importing {name}…" or "Importing {n} documents…".
3. **29 Read:** the row becomes "Draft · {n} blanks", or "Draft" when there are none. No window opens by itself.
4. **27 The row opened:** the editor with the block **{n} blanks to fill**: each blank with the words around it and the field noddo AI suggests. Choosing a row marks its place in the text. × leaves that one as it is. **Fill in** puts all chosen fields, **Skip** leaves the text as it was; the block goes away. "Choose what goes here" has the same list as Insert, with To fill in.
5. Under the blanks: what could not be carried over ("Left out: 2 images and the page header. noddo puts your logo there"). Never dropped silently.

Blanks are lines, dots, empty brackets and placeholders like `{{name}}`. Known placeholders become fields by themselves, `{{sign:…}}` becomes a signature.

## States
| State | What the reader sees | Image |
|---|---|---|
| Normal | the window | 23 |
| The Google document is closed to others | the error under the field, how to open it | 24 |
| A file that can't be imported | the error under the drop place, with the file's name | 25 |
| One is being read | a row | 26 |
| Several | a row each; one that failed says "Couldn't read it" with Try again | 28 |
| All read | drafts | 29 |
| Too big | "{file} is over 20 MB" in the place of the error of 25 | 25 |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Import | the link | closes the window, starts reading | no |
| Drop or choose files | the window | the same | no |
| Try again | a failed row | reads it again | no |
| Fill in / Skip | 27 | puts the fields / leaves the text | no |

## Words
`words.md`.

## Values
The progress line 72 × 4, radius 2, `--accent` on `--border-divider`, beside 13/18 text. The rest: `measurements/document-templates-import/`.

## Changes to SPEC
None.

## New components
**Row in progress:** a progress line and one word in a list row. The same in `document-for-many-people` (40).

## Open questions
None.

## Built
- **Where to see it:** Settings › Documents › Templates › Import.
- **Differs from the design:**
  - Struck-out words stay as plain words, named under “Left out”.
  - A file that is not a Word document and an empty one share one sentence.
  - A failed import goes by itself after 7 days.
- **Images of the real screen:** none yet.
