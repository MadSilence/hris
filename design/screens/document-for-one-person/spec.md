---
status: built
screen: document-for-one-person
owner: Ulia
updated: 2026-12-31
---

# A document from a template for one person

## What it is for
Somebody who works with a person's documents makes a contract or a letter for them, already filled in.

## Where it lives
A person's profile › Documents › **Add** › **Make from a template**. For whoever may add documents to this person. No published templates: the item is left out.

## Layout
**30** The menu. **31** The window, 1120 wide: templates on the left with search and who signs, the document on the right, filled in for this person. Bottom right: **Save to Documents**, **Send for signature**.
- Only published templates. The first one is chosen.
- **Save to Documents** makes the PDF in the template's category, hidden from the person unless the category opens it. Toast "Saved to Documents".
- **Send for signature** makes the PDF and sends it to the template's signers in one step (**32**): the row says "Signing · 0 of 2", toast "Sent for signature. Anna signs first". A signer outside the company: their name and email are asked first, with the fields of `documents-send-for-signature` S05.
- **33** Nobody signs it, or Sign on paper is on: only **Save to Documents**.

## States
| State | What the reader sees | Image |
|---|---|---|
| Normal | the document for this person | 31 |
| A field is empty | a line on top, the place is marked; a click on it, or on Save or Send, opens a small window to fill it in. "It's saved to {first name}'s profile too" | 34 |
| The same, and you may not edit that field | the line says "{Field} is empty. Ask someone who can fill it in", no window (proposed) | 34 |
| A field you can't see | the line on top, the place is marked, only Close | 35 |
| The PDF couldn't be made | the line on top, nothing is lost | 36 |
| Loading the document | skeleton lines on the page, as in 59 of the editor | — |
| No templates found | "No templates found" under the search | — |
| Long name | one line, … and the tooltip | — |

The value goes to the profile by the usual rights. When changes to that field need approval, the document still takes the typed value and the request goes to the approver (proposed).

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Save to Documents | 31, 33 | a PDF in the person's Documents | no |
| Send for signature | 31 | the PDF, sent to the signers | no |
| Save | 34 | the value in the document and in the profile | no |

## Words
`words.md`. Names in sentences are first names.

## Values
Window 1120, radius 24, padding 32. The page inside is the editor's, 700 wide, the same type and padding. The rest: `measurements/document-for-one-person/`.

## Changes to SPEC
None beyond the document’s type, see `document-templates-editor`.

## New components
None.

## Open questions
None.

---

## Built
- **Where to see it:** a person’s profile › Documents › Add › Make from a template.
- **Differs from the design:**
  - A value typed in the small window shows in the document at once and goes to the profile when the document is saved or sent, not on the window’s own *Save*.
  - The PDF that could not be made says "Couldn’t make the PDF. Try again in a minute."
  - The document is made from the published version of the template.
  - The Documents tab with nothing in it has *Make from a template* too.
  - The window for guests says “They sign from a link we email”; “Signs every copy” is for many people.
- **Images of the real screen:** none yet.
