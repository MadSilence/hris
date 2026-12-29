# Profile fields — the Document field type

status: built
answers: Q-117.1 (`1-answers/ANSWERS-2026-12-22.md`)
approved by Ulia: 23 Dec 2026
frames: D1-TypeGrid, D2-FieldOpened, D3-ProfilePick, D4-ProfilePickFile — drawn at 1710 × 1112

## What it is for
Instead of a File type: a Document field links a file from the person's Documents. "Right to work document" is one.

## Where it lives
Settings › Profile fields (the type grid and the opened field) and Person profile › Edit.

## What to build

- Type grid: **Document** is a type (D1). Its icon as drawn.
- An opened Document field has **no folder setting**; its hint: "People attach any file from their Documents, or upload a new one" (D2).
- In the profile (Edit) the field opens the person's Documents: folders first, the field itself is the search; then the files inside the chosen folder (‹ back to folders); loose files listed directly; "Upload a new one" last (D3, D4).
- Picked: the file name and size, as Right to work document shows in view.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `D1-TypeGrid` — picture `images/D1-TypeGrid.png` (2×: `../../renders-2x/document-field/D1-TypeGrid@2x.png`), page `export/D1-TypeGrid.html`, values `../../measurements/document-field/D1-TypeGrid.md`.
- `D2-FieldOpened` — picture `images/D2-FieldOpened.png` (2×: `../../renders-2x/document-field/D2-FieldOpened@2x.png`), page `export/D2-FieldOpened.html`, values `../../measurements/document-field/D2-FieldOpened.md`.
- `D3-ProfilePick` — picture `images/D3-ProfilePick.png` (2×: `../../renders-2x/document-field/D3-ProfilePick@2x.png`), page `export/D3-ProfilePick.html`, values `../../measurements/document-field/D3-ProfilePick.md`.
- `D4-ProfilePickFile` — picture `images/D4-ProfilePickFile.png` (2×: `../../renders-2x/document-field/D4-ProfilePickFile@2x.png`), page `export/D4-ProfilePickFile.html`, values `../../measurements/document-field/D4-ProfilePickFile.md`.

The measurements win over the picture; this spec wins over the export. Sidebar, AI tab and page shell are the approved ones (`DESIGN_SYSTEM.md` § 5) and are not part of this change.

## States
Loading, empty, error and no permission are those of the approved screen this changes; they don't change. No results for the search: as in every other picker (DS-1).

## Actions
Pick a folder → its files. ‹ → back to folders. Pick a file → set. Upload a new one → the upload window of Documents.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- Document
- People attach any file from their Documents, or upload a new one
- Find a document
- {First name}’s Documents
- {n} files
- Uploaded {date} · {size}
- Upload a new one

## Components
Existing: field picker (the field is the search, DS-1).

## Changes to SPEC
None.

## Needs from the backend
A Document field type that keeps a link to a document of the person.

## Built
- **Where:** Settings › Profile fields, the type "Document"; the field on a profile (`components/modules/attributeField`).
  "Right to work document" is there from the start for a new company, after "Visa expiry date".
- **Differs from the design:** folders with no files are not listed; typing searches every folder; a filled field that is not
  required has a ✕. "Upload a new one" shows only to who may add to that person's documents; of several files uploaded
  the first is taken. A document the reader may not open, or in the trash, reads as empty.
- Not offered in import, bulk edit, reports, filters and link pages: a document is one person's file.
- **Laid over its frames** at 1710 × 1112; 1470 × 956 not compared.
- **Also differs:** a hint under *Group of fields* in the type menu; the type of a saved field is text.
