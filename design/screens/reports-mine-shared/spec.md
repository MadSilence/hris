---
status: built
screen: reports-mine-shared
owner: Ulia (design) · drawn with Claude
updated: 2026-12-10
---

# Reports › Mine and Shared with me

Added 2026-12-10 — approved by Ulia. Board "noddo · Analytics", rows 10 and 11. Frames: RP12, RP13, RP14, RP15,
RP16, RP17.

## What it is for
**Mine** — the reports the person made or saved as a copy. **Shared with me** — the reports other people shared
with them. Both are plain lists of report cards.

## Where it lives
Reports (`/reports`), the second and third tabs. The tab shows its count ("Mine 4", "Shared with me 2").

## Layout (RP12, RP14)
The Reports title row and the tabs row as on Overview — **without the numbers plaque and without the category
chips** (the plaque belongs to Overview only; the tabs row never moves between tabs). 24 under the tabs: the
person's reports as `ReportCard`, two per row, gap 20, newest change first.

- **Mine (RP12):** each card's bottom line says who sees it — "Only you", "Shared with the People team", "Shared
  with 2 people", "Public link · ends 12 Dec" with "4 views" on the left. A pinned report carries the pin.
- **Shared with me (RP14):** each card's bottom line — left: avatar 20 + "Shared by Anna Lee"; right: "You can
  view" or "You can edit".

With the AI panel open: RP13, RP15 — the narrow layout, two cards per row stay.

## States
| State | What the reader sees | Image |
|---|---|---|
| Loading | Title and tabs at once; cards as skeletons after 2 s. | as RP19 (reports-overview) |
| Empty — Mine | `EmptyState` centred in the free area: the **analytics** scene, "No reports of your own yet" / "Save a copy of any report." / "Or make a new one." + **New report** (primary, plus glyph). | RP16-MineEmpty |
| Empty — Shared with me | `EmptyState` centred: "Nothing shared with you yet" / "Reports shared with you show up here." No button. | RP17-SharedEmpty |
| No results | Search: as on Overview (RP18). | RP18 (reports-overview) |
| Error | The whole list failed: `ErrorState` centred, the product's words; one card failed: the card says so (RP20). | RP20 (reports-overview) |
| No permission | RP21. | RP21 (reports-overview) |
| Normal | RP12, RP14. | — |
| Long content | RP22 — long names two lines then "…". Many reports: the page scrolls; nothing is paged. | RP22 (reports-overview) |
| With the AI panel | RP13, RP15. | — |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| A card | list | Opens the report window. In Shared with me, a "You can view" report opens with Save a copy instead of Edit (RP108). | no |
| ⋯ on a card (Mine) | card | Pin to the top · Save a copy · Share · Download ›, and **Delete** in red under a hairline (the person's own reports only). | Delete: yes |
| ⋯ on a card (Shared with me) | card | Pin to the top · Save a copy · Download ›; Share only with "Can edit". | no |
| Delete | ⋯ | The product's delete confirm: "Delete “{name}”?" / "People it is shared with lose it too. This can’t be undone." / Keep it · Delete report (red). | **yes** |
| New report | empty Mine | The New report start. | no |

**Delete** (RP112–RP114, approved 10 Dec): the card menu of your own report ends with **Delete** in red under a
line. It asks first (RP113, 400 wide): "Delete “{report name}”?" / "People it is shared with lose it too. This
can’t be undone." — **Keep it** (secondary) · **Delete report** (red fill). Then the toast "Report deleted"
(RP114). A report shared with you has no Delete. A "You can view" report opens with **Save a copy** in place of
Edit (`reports-report` RP108).

## Words
| Where | Text |
|---|---|
| Tabs | Mine / Shared with me |
| Bottom lines | Only you / Shared with the People team / Shared with {n} people / Public link · ends 12 Dec / {n} views / Shared by {Name} / You can view / You can edit |
| Empty Mine | No reports of your own yet / Save a copy of any report. / Or make a new one. / New report |
| Empty Shared | Nothing shared with you yet / Reports shared with you show up here. |

## Values
`measurements/reports-mine-shared/*.md`.

## Changes to SPEC
None.

## New components
None.

## Decided with the owners

The package's tasks and questions are in `design/handoffs/2026-12-10-reports/` (`TASKS-reports.md`, `QUESTIONS-reports.md`, `product-wide/`). These answers win over the frames.

- Shared with me lists reports shared by their owner; only the owner shares.

---

## Open questions
None.

---

## Built
- **Where to see it:** The Mine and Shared with me tabs on `/reports`. Code: `components/modules/reports/page/SavedReportsTab.tsx`.
- **Differs from the design:** Newest change first, with search; your own cards in Mine also have Delete (with its confirm).
- **Images of the real screen:** owed after the walk (`(claude)/testing/REPORTS_AND_ORG_CHART_SMOKE_TESTS.md`).
