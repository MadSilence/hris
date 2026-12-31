---
status: built
screen: settings-archive-list
owner: Ulia
updated: 2026-12-31
---

# Settings — archived items as a list, not a window

**Added 31 Dec 2026 — approved by Ulia (Done).** Board "noddo · Settings" › ★ New · for review, frames 18–25. This replaces the "Archived {items}" window of `settings-archive-delete` (Q114-E, approved 23 Dec) on every Settings list:
- offices;
- legal entities;
- departments;
- teams;
- jobs;
- roles.

The pattern is the same as Document templates (frame 52, DT67-Archived), Forms and Agents & flows.

| Frame | What | Size |
|---|---|---|
| AL1-OfficesChip (18) | Offices: "Archived 2" on the right of the search row | 1710×1112 |
| AL2-Offices (19) | Archived on: only archived offices; × goes back | 1710×1112 |
| AL3-LegalEntities (20) | Legal entities | 1710×1112 |
| AL4-Departments (21) | Departments: where each one was | 1710×1112 |
| AL5-Teams (22) | Teams | 1710×1112 |
| AL6-Jobs (23) | Job catalog: archived roles and whole families | 1710×1112 |
| AL7-Roles (24) | Roles | 1710×1112 |
| AL8-Unarchived (25) | Unarchive pressed: the office is back, Undo | 1710×1112 |

## The chip
- "Archived {n}" sits on the right of the search row. It shows only when something is archived.
- A click turns the same list into archived items only:
  - the chip: `--accent-muted` fill, accent text, × at the end;
  - × or a second click goes back.
- While it is on, Edit and Edit levels are left out of the page header.

## The archived list
- **Columns:** name · one more where it helps · Archived by (avatar + name) · Archived (date) · Unarchive on the right.
- **The extra column, per list:**

| List | Extra column |
|---|---|
| Offices, legal entities | Country |
| Departments | Was in (flat list) |
| Job catalog | Family. A whole archived family is one row with a folder and "{n} roles". |
| Teams | none |
| Roles | the description under the name |

- **Names** in the first column are 600 (BN-1, shipped).
- **Dates** follow the date rules: "19 Nov" in the current year, "19 Nov 2025" otherwise.

## Unarchive
- **At once.** It works without a question. The toast reads "{name} unarchived", with Undo, bottom left, for 5 seconds.
- **The last one.** When the last archived item is unarchived, the normal list comes back with no chip.

## Every state
- **Loading:** the skeleton rows of the normal list.
- **Error:** the standard line for a failed read.
- **A long name:** cut with "…", full on hover.
- **No permission:** the page is not reachable (the "This page is private" page, AC-18).

## Words
In `words.md`. Added: "{name} unarchived", "Undo".

## Changes to SPEC
None.

---

## Built
- **Where to see it:** Settings › Offices, Legal entities, Departments, Teams, Job catalog; Roles and access. Archive something, then press "Archived 1".
- **Differs from the design:** none known. Unarchive in the list brings the item back where it was, a job family with the jobs archived along with it; another choice is made on the item's page.
- **Seen running** in Departments, Teams and the Job catalog; not yet in Offices, Legal entities and Roles.
