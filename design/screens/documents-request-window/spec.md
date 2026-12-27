---
status: built
screen: documents-request-window
owner: Ulia
updated: 2026-12-21
package: Ulia's package of 21 Dec, not kept
---

# Request documents: one window, one or several people

Board: "noddo · Documents" › page "★ New — for review". All three frames have a green Done sticky. Frames 1440×932 (the Documents board size).
Sidebar in the pictures may be an older copy: build the sidebar as shipped.
The product-wide rules R-1 … R-7 are in `../../rules/`. The frames below were removed once built; they are in Ulia's archive of 21 Dec.

## Frames
- `R06c-FromDocuments` — `images/R06c-FromDocuments.png`, 2× `renders-2x/R06c-FromDocuments@2x.png`, page `export/R06c-FromDocuments.html`, values `measurements/R06c-FromDocuments.md`
- `R06d-SeveralPeople` — `images/R06d-SeveralPeople.png`, 2× `renders-2x/R06d-SeveralPeople@2x.png`, page `export/R06d-SeveralPeople.html`, values `measurements/R06d-SeveralPeople.md`

The measurements win over the picture; this spec wins over the export.

## R06c · Request from the Documents page — one window — status: ready
Decided 21 Dec (DR-1). Replaces the live two-step flow ("Whom to ask first" then "Who should upload it" again).
- Documents page › Request opens **one** window (600): title "Request documents".
- 1st field **Who should upload it** — the people chip field; **the field itself is the search** (no second search box inside the list).
- Once one person is picked: "What should {first name} upload" — the approved R06 list of their documents to replace (tick, file, Expires), and "Something else · Anything new" last.
- Ticking **Something else** opens the field **What do you need** in that row, placeholder "What do you need, e.g. Medical certificate" (R06b behaviour; live there is no field for the name).
- Due by (optional) · **Note (optional)** — **empty** with the placeholder "Add anything {first name} should know". The note is written from the ticked documents only when documents are ticked (R06 spec); with nothing ticked it stays empty (live it comes prefilled with "Please upload the new one.").
- Footer hint "{First name} gets a task and a notification. The task closes by itself when she uploads the file." · Cancel · Send request.
- Opened from a person's profile (R06), the person is already in the field.

## R06d · Request from several people — status: ready
- Two or more people in **Who should upload it** → the list of files goes (each person's files differ); in its place one field **What should they upload** (e.g. "Signed NDA").
- Due by (optional) · Note (optional), placeholder "Add anything they should know".
- Footer hint "Each of them gets a task. It closes when they upload the file." · Cancel · **Send {n} requests**.
- Each person gets their own task and request row.

## Words (new or changed, for the whole area)
"Visible to {first name}" · "What do you need, e.g. Medical certificate" · "Add anything {first name} should know" · "What should they upload" · "Add anything they should know" · "Each of them gets a task. It closes when they upload the file." · "Send {n} requests" · "{n} files uploaded".
Removed: "Who can see" (upload window), "Hidden from {name}", "Visible to {name}" segments and their hint; the prefilled note "Please upload the new one."

## Changes to SPEC
None.

## Built
- **Where to see it:** Documents page › Request documents.
- The note takes profile fields after "/" when several people are asked.
- **Differs from the design:** None known. The note starts empty with its placeholder; the step that asked whom to ask first is gone.
- **Images of the real screen:** none yet.
