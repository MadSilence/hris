---
status: built
screen: documents-section
owner: Ulia
updated: 2026-11-17
---

# Documents in the sidebar (D01–D06, D09–D12)

## What it is for
People who manage other people's documents get one place for everyone's documents. In it they can:
- find any file;
- see what is expiring;
- see what is out for signature and whose turn it is;
- see which requests are open.

## Where it lives
A new main-navigation item, **Documents**, under Organization (file icon).
- **Only for managerial roles:** anyone who may see or edit other people's documents. An employee has no Documents item; their own documents are on their profile (owner, 17 Nov).
- Route `/documents`, with the views as `?view=all|expiring|signing|requests`.

## Layout
1. **Page title** "Documents" + "Everything you can see, from every profile."
2. **Views** (`SegmentedControl`, with counts):
   - All documents 1,284
   - Expiring 12 (hourglass)
   - Out for signature 5 (signature icon)
   - Requests 8 (request icon)
3. **Toolbar:** Search "Search documents or people" · **Person** · **Category** (`FilterChip`s) · Clear all (when something is picked) · on the right a **Request** button (secondary).
   - **Only these two filters** (owner). Each opens a menu with ticks and counts. The menu has no separate search row.
   - With several values picked, the pill keeps one line: "Category: Identity +3".
4. **The list** — no frame (product rule). It depends on the view:
   - **All documents (D01).**
     - Columns: checkbox · Name (the file tile; a signed file has the green signature mark) · Person (avatar 22 + name) · Category · Expires · Who can see · Uploaded ↓ · quick actions on hover (Download, Star, ⋯).
     - A row opens the preview.
   - **Expiring (D02).** Columns: Name · Person · Category · Expires ↑ · Uploaded · an action.
     - Expired come first (red), then soonest (amber). There are no group rows.
     - Hover shows **Request the new one**. Once asked, the row says "Asked on 17 Nov" with a check.
   - **Out for signature (D03).**
     - Columns: Document · About (the person) · Waiting for (avatar + name + "Step 2 of 2", or a guest icon + "Guest · step 1 of 1") · Due ↑ (date + "in 30 days", amber when ≤ 3 days, red when past) · Status pill (Out for signature / Expired / Declined) · ⋯.
     - Declined and expired stay until someone sends again or deletes.
     - A row opens the preview with the Signing panel (`documents-send-for-signature` S07).
   - **Requests (D04).**
     - Columns: What ("Upload: Passport") · Who uploads · Asked by · Due ↑ · Status (Overdue amber / Waiting grey / Uploaded green) · ⋯.
     - Uploaded requests stay for 30 days, then drop off.
5. **One person picked (D06).** A strip above the list: avatar, name, "Senior product designer · Design", and **Open profile** →, which leads to their Documents tab with folders.

## States
| State | What the reader sees | Image |
|---|---|---|
| Loading | Title, views and filters at once; rows as skeleton with shimmer | D11 |
| Empty | Expiring with none: `EmptyState` "documents", "Nothing is expiring" / "Every document with a date is valid for at least 30 more days." (a good state) | D09 |
| No results | `EmptyState` "no-results", "No documents match" / "Try fewer filters." + Clear all | D10 |
| Error | `ErrorState`, "We couldn’t load the documents" / "Nothing is lost. Try again in a moment." + Try again | D12 |
| No permission | The item isn't in the sidebar for someone with no rights over others; a direct link shows `ErrorPage` 403 | — |
| Normal | D01–D04 | D01–D04 |
| Filters | D05 (Category open, four picked), D06 (one person) | D05, D06 |
| Long content | A 90-character name cuts with … and a tooltip; 1,284 rows scroll endlessly (product rule) | D01 |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Open a row | any view | Preview (with the Signing panel on D03) | no |
| Request the new one | D02 hover | `documents-requests` R02 | no |
| Request | toolbar | R06 for a picked person, or a person picker first | no |
| Open profile | D06 | Profile → Documents | no |
| Filter / Clear all | toolbar | The list follows at once | no |

## Words
`words.md`. Key strings:
- **Page and views:** "Documents", "Everything you can see, from every profile.", "All documents", "Expiring", "Out for signature", "Requests".
- **Toolbar:** "Search documents or people", "Person", "Category", "Clear all", "Request".
- **Rows:** "Request the new one", "Asked on 17 Nov", "Waiting for", "About", "Step 2 of 2", "Guest · step 1 of 1", "Overdue", "Waiting", "Uploaded", "Open profile".
- **Empty and error states:** "Nothing is expiring", "No documents match", "Try fewer filters.".

## Values
- Page as the app's list pages: title in § 5 page style, with a 4 px gap to the subtitle.
- Table per § 13.5.
- `FilterChip` per § 13.4, with the product rule's picked state: accent-subtle + accent-ring + "|×".
- Person avatars 22 (§ 13.6).

## Changes to SPEC
None beyond `documents-tab` (no frame on lists).

## New components
None. These are the existing table, `FilterChip`, `SegmentedControl`, `EmptyState` and `ErrorState`.

## Open questions
Q-41 — the API for the company-wide lists and who gets the Documents item. Blocks nothing in the design; the code side says what the API needs.

## Added 19 Nov 2026 — approved by Ulia (D09b, D09c, D14, D14b)

### D09b · Out for signature, nothing there
- Same frame as D09: toolbar stays; the view's count pill shows 0; EmptyState centred in the free area (min-height 560): illustration `signing` 200×125 (accent ring), title 18/26 600 Ink, line 14/20 400 #45454A, buttons 20 below.
- Button: **secondary 36** "Send for signature" with the signature icon 16 (same icon as the view segment). It opens the document picker D14.

### D09c · Requests, none open
- Same frame. Illustration: the NEW scene `requests` (`illustrations/requests.svg`, add to SPEC § 10 scene index: "document requests, nothing to upload").
- Button: **secondary 36** "Request" with the request icon 16 — the same flow as the toolbar Request.

### D14 · Send for signature — pick the document
- Opens from the D09b button (and from any "Send for signature" on this page that has no file yet). Next opens the usual Send dialog (S02) with the picked file.
- Dialog `.dlg.sgd`, **560** wide, padding 24, gap 20, radius panel, shadow-3, on the scrim. Header like S02: icon tile 40 (accent-subtle, signature icon in accent-text) · h2 "Send for signature" · sub "Pick the document" · × on the right.
- Search field full width (`.search2`, 36 high, radius control): the field itself is the search (product rule). Placeholder = the toolbar's string, word for word.
- List (`.mvl`: 1 px divider border, radius card, rows 48, padding 0 14, gap 12): **checkbox 16 on the left** (`.cbx`; picked = accent fill + white tick, the product's normal selection) · file-type tile 28 (pdf = Berry) · file name 14/20 500, one line, cut with … · on the right "Person · Category" 12/16 #6B6B70 (`.k`), never wraps. Picked row: bg accent-subtle, name in accent-text. One file at a time (picking another moves the tick). Only PDFs are listed.
- Footer `.ftr`: hint "Only PDFs can be sent for signature." 12/16 #6B6B70 on the left (`.exp`), Cancel (secondary) · Next (primary) on the right.

### D14b · Searching
- Field in focus (accent border + 3 px accent-muted ring) with the typed text in Ink. The list narrows at once; the matching part of each name is **600**, the rest of the name 400.

Exact values for all four: `measurements/documents-section/D09b-SigningNone.md` … `D14b-PickTyping.md`.
The list shows 6 rows, then scrolls inside. Next with nothing picked is never disabled (product rule).

### D14c · Next pressed with nothing picked (approved 19 Nov)
- The list border turns danger (#C42B1C); 8 under the list the FieldError (`.ferr`): warning icon 14 (danger) + "Pick a document." 12/16 danger-text. It goes away as soon as a file is picked. Values: `measurements/documents-section/D14c-PickNone.md`.

## Built
*Filled by the code side when the screen is built.*

- **Where to see it:** the sidebar's Documents → `/documents` (`components/modules/signing/components/
  DocumentsSection.tsx`). Built 2026-11-18, **not yet looked at in a browser**.
- **Differs from the design:** the Person filter is the people picker without counts per person (the backend gives no
  counts per person or category yet).

- **The designers' package of 2026-11-19, built 2026-11-20**, not yet seen in a browser:
  - **The view follows the address** (DS4): the switch pushes `?view=`, so Back, Forward and a link land on it.
  - **Every count follows the filters** (DS5): `/documents/section/counts`, `/requests` and the new
    `/documents/section/expiring` take `q`, `personIds`, `categoryIds` like the lists (`DocumentsSectionService.Filters`).
    The counts stay while a list loads or fails.
  - Switch as wide as its labels, radius 6, icons on three views, every count in a pill (DS1). Search
    "Search documents or people" 260 (a `placeholder` prop added to `SearchBox`); Person and Category are
    `FilterChip`s whose menus tick and count, from the new `/documents/section/facets` (each counted under the other's
    pick), with no search row; Category hides in a company with none (DS2, DS7, DS8, DS15); Request on the right —
    for the one person picked, or a person first (DS2).
  - All documents per D01: checkbox (Download as the selection's action), file tile, the green signature mark,
    Person with avatar 22, Category chip, ExpiryCell, Who can see with its icon, Uploaded sorted in Ink with its
    chevron, Download · Star · ⋯ on hover; rows 48; a fixed-width table where the name cuts with … (DS3, DS10, DS10b).
  - Expiring per D02: a secondary 32 "Request the new one" on hover; once asked, "Asked on 19 Nov" with a green tick
    (DS16 — a request now records the file it replaces, `TaskConfig.replacesDocumentId`, and the row reads the open
    one's day); Expires drawn sorted.
  - Requests per D04: the request tile, "Upload: Passport" without the extension, avatars, the due date with "in 6
    days" / "2 days ago" amber (DS17). Out for signature: avatars, a guest's icon in a Mist circle.
  - One person picked: the quiet strip with Open profile right after the name (DS9).
  - Empty, no results, error and loading per D09–D12 — the shared EmptyState and ErrorState; the header row stays while
    loading (DS6, DS11–DS13). D09b and D09c with their buttons (DS14); `requests` is a new scene, copied from the
    package into `styles/noddo/assets/illustrations/` and generated into `components/illustrations/scenes.tsx`.
  - **D14, D14b, D14c** — `PickDocumentDialog`: PDFs only (`pdfOnly` on the paged list, DS19), the field is the
    search, the typed part in 600, one file, Next never greyed and "Pick a document." under a red list; Next opens
    the Send dialog (S02) with the file.
- **Not built this round:** the strip's "Senior product designer · Design" (the section has no job or department per
  person); a person's photo in the rows (the rows carry the name only — initials on their colour); the Requests row's
  ⋯ (D04 draws one, its items are not designed); the hover-only Download also sits in ⋯ (AQ-15).

### Built from the designers' answers of 2026-11-20 (2026-11-23)
- AQ-18 accepted as built: Expiring is always in the switch, "0" included, for every reader (a person on their own
  documents too, `documents-tab`), and with none it shows D09's empty state — nothing changed in code.

### Built 2026-11-30 (`FIXES_AND_FOUNDATION_PLAN.md` B8) — not walked yet
- **The strip's second line** (D06): "Senior product designer · Design" after the name, 14/20 tertiary — the picked
  person's job and department come with the Person menu (`/documents/section/facets`, `jobName` and `departmentName`
  on the picked person only), each **left out** for a reader who may not see `sys:job` / `sys:department` (the People
  table's rule). With neither, the strip shows the name alone.
- **Photos in the rows:** every person in the four views is their photo, or initials on their colour without one —
  All documents and Expiring (`personAvatarUrl`), Out for signature's About and the signer whose turn it is
  (`personAvatarUrl`, the signer's `avatarUrl`), Requests' uploader and Asked by (`uploaderAvatarUrl`,
  `askedByAvatarUrl`). The Person menu's people carry `avatarUrl` too; the menu itself still draws no avatars.
