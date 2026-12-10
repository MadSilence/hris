---
status: built
screen: reports-share
owner: Ulia (design) · drawn with Claude
updated: 2026-12-10
---

# Share a report

Added 2026-12-10 — approved by Ulia. Board "noddo · Analytics", row 9. Frames: RP10, RP11, RP44, RP45, RP46.
This is the product's **one Share window** (`product-wide/SHARE-WINDOW-PRODUCT-WIDE.md`): the calendar's saved
views and People's views use the same window; only the name in the title and the public-link part differ.

## What it is for
The owner of a report (or someone who may edit it) lets people inside the company see or edit it, and, when
needed, makes a public link for someone outside.

## Where it lives
⋯ → **Share** on a report card or in the report window, and a click on a card's bottom line. A small centred
window (560 wide). Opened from the report window it **takes that window's place**; Close
returns to the report. Only the owner and people with "Can edit" see Share.

## Layout (RP10) — exactly `product-wide/SHARE-WINDOW-PRODUCT-WIDE.md`
A centred dialog, **560 wide**, padding 24. No footer buttons — every change applies at once.
1. **Title** "Share “{report name}”" 18/26 600 · Close ×.
2. **One field**, 36 high: "Add people, teams or roles" with a search icon — the field is its own search. Picking
   someone adds a row to the list with "Can view". There is no separate Share button and no role select beside
   the field.
3. **The list**, rows 52: avatar 32 (a team: its tint with initials), name 14/20 500, one grey line (You / "6
   people" / the job title); on the right the role as a quiet menu — Owner (plain text, no menu) · Can view · Can
   edit.
4. A hairline, then **one row for the outside link**: a grey link tile 32, "Public link" 14/20 600, the line "For
   someone outside Acme. Totals only, no names." and **Create link** (secondary 32).
5. One grey line with a lock: "Everyone sees it with their own access."

**The link is on (RP11):** the tile turns accent-subtle, "Public link is on", "Works until 8 Jan 2027 · 4 views";
**Copy link** (secondary 32, copy icon) and a ⋯. The address itself is never shown; Copy link works at any time
while the link is on. **RP44:** the ⋯ menu — "Change the end date" (opens the product's `DatePicker`; 90 days at
most), a hairline, "Turn off link" in red. The link is a frozen snapshot, works 30 days by default, can be turned
off, and counts its views (REPORTS_BRIEF "Decided").

**A report that is a list of people (RP45):** the line reads "For someone outside Acme. This report shows people’s
names." **RP46:** Create link then asks once, in a 400 dialog that takes Share's place: "Create a link with
names?" / "Anyone with the link will see the names of these 6 people." — **Cancel** (returns to Share) · **Create
link with names** (primary).

## States
| State | What the reader sees | Image |
|---|---|---|
| Loading | The window with the title; rows as three skeleton lines after 2 s. | not drawn — described |
| Empty (shared with nobody) | Only the owner's row. | as RP10 without the other rows |
| No results (the people field found nobody) | The field's own menu says "No one by that name" (the product's people picker). | product picker |
| Error | A change that did not save: the product's error toast; the list shows what is really saved. | not drawn — described |
| No permission | "Can view" people do not see Share at all. | — |
| Normal | RP10; link on RP11; link menu RP44. | — |
| Long content | Many rows: the list scrolls inside the window under a fade (max ~5 rows visible); a long report name in the title cuts with "…". | not drawn — described |
| A list of people | RP45, RP46. | — |

## Added 10 Dec (approved)
- **A person's role** (RP109) — a click on "Can edit" opens a menu 160: Can view · Can edit (ticked) | **Remove**
  in red. Remove takes the row away at once.
- **Toasts** — "Link copied" (RP110), "Public link turned off" + Undo (RP111).
- **The public page** (RP132–RP135) — what a person outside sees by the link, signed out. **The same shell as the
  documents signing guest pages** (`design/screens/documents-signing` G09–G12): the company's accent bar 64 (52 on a
  phone) with its mark and name; footer "Made with" + the grey noddo wordmark (15 high) — always the logo, never
  the word. Content 960 centred: the report's name 28/36, its finding, a hint row "Numbers as of 10 Dec 2026 ·
  Link works until 8 Jan 2027", the chart, the table (numbers are not links), "Groups of fewer than 5 people are
  not shown." The numbers are a snapshot of the day the link was made.
  - Expired (RP133): grey circle 56 with the broken-link icon, "This link has expired" / "Ask the person who sent
    it for a new link."
  - Turned off, or never existed (RP134): one page for both, "This link doesn’t work" / "It may be out of date or
    turned off. Ask the person who sent it for a new link."
  - Phone 390 (RP135): the same, one column; the meta lines stack.
  - **Rule (Ulia):** every public link page in the product looks like the signing link pages.

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Pick a person, team or role | the field | Adds the row with "Can view", at once. | no |
| Change a role | a row | At once. | no |
| Create link | public link | Makes the link in one click, switches to RP11. For a list of people: RP46 first. | only for names |
| Copy link | RP11 | Copies it. | no |
| Change the end date | ⋯ | The date picker; 90 days at most. | no |
| Turn off link | ⋯ | The link stops working at once. | no |
| Close | title | Back to the report window, or the page. | no |

How a person is **removed** from the list, and what confirms each change (a toast or nothing), is not on a board —
drawn on RP109 (Can view · Can edit · Remove in red under a line; removing needs no confirm — Undo toast).

## Words
| Where | Text |
|---|---|
| Title | Share “{report name}” |
| Field | Add people, teams or roles |
| Rows | You / Owner / {n} people / Can view / Can edit |
| Note | Everyone sees it with their own access. |
| Public link, off | Public link / For someone outside Acme. Totals only, no names. / For someone outside Acme. This report shows people’s names. / Create link |
| Public link, on | Public link is on / Works until 8 Jan 2027 · 1 view / … · {n} views / Copy link |
| Link menu | Change the end date / Turn off link |
| Names confirm | Create a link with names? / Anyone with the link will see the names of these {n} people. / Cancel / Create link with names |

| Role menu | Can view / Can edit / Remove |
| Toasts | Link copied / Public link turned off / Undo |
| Public page | Numbers as of {date} / Link works until {date} / Groups of fewer than 5 people are not shown. / Made with [noddo] / This link has expired / Ask the person who sent it for a new link. / This link doesn’t work / It may be out of date or turned off. Ask the person who sent it for a new link. |

## Values
`measurements/reports-share/*.md`.

## Changes to SPEC
None — it is the shared window.

## New components
**ShareDialog** — if not built yet for the calendar's and People's views, it is built once and used by all three.

## Decided with the owners

The package's tasks and questions are in `design/handoffs/2026-12-10-reports/` (`TASKS-reports.md`, `QUESTIONS-reports.md`, `product-wide/`). These answers win over the frames.

- **Create link** shows only to people with `REPORTS.REPORT` MANAGE. **Copy link** works at any time (the token can be rebuilt).
- **The second yes** before publishing is asked for names, **money and sensitive fields**, not only names.
- **This window is the product's one Share window**: it replaces the saved views' and the calendar's share. **Remove** is undone from its toast, no confirm.

---

## Open questions
None.

---

## Built
- **Where to see it:** Share on a report card or window; the public page at `/report-link/<token>`. Code: `components/ui/ShareDialog/` (the product's one window), `components/modules/reports/components/ReportShare/`, `…/PublicReport/`. Saved views and the calendar use the same window.
- **Differs from the design:** Create link only with `REPORTS.REPORT` MANAGE; the second yes covers names, money and sensitive fields. Remove and Turn off link are undone from their toast. The public page title is 24/32 (no 28/36 role). The sharing warning is a note line (DR-3). A saved view's window has no people (views are not granted to people) and its link row says "Link to this view".
- **Images of the real screen:** owed after the walk (`(claude)/testing/REPORTS_AND_ORG_CHART_SMOKE_TESTS.md`).
