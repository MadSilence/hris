---
status: built
screen: reports-ready-report
owner: Ulia
updated: 2026-12-11
---

# Reports — Share and Edit on a ready report; many groups

## What it is for
Ready reports are never silently copied (RS-1), Edit says it makes your copy (RE-4), and a report with many groups stays readable (RR-5 / RP-L5). Approved 11 Dec (RF1–RF3).

## Where it lives
Reports: the opened report window, its Share window, the editor.

## Frames
| Frame | Size | What it shows (board title, word for word) |
|---|---|---|
| `RF1-ShareReadyReport` — `export/RF1-ShareReadyReport.html`, `images/RF1-ShareReadyReport.png` | 1710×1112 | 1 · Share on a ready report: one quiet line says you share your own copy and the ready report stays as it is. Nothing is made when the window opens — the copy goes to Mine only when you add someone or create a link; Close leaves nothing behind |
| `RF2-EditReadyReport` — `export/RF2-EditReadyReport.html`, `images/RF2-EditReadyReport.png` | 1710×1112 | 2 · Edit on a ready report: no "Draft" badge; under the name one line "Your copy of a ready report. The ready report stays as it is." Save report puts the copy in Mine |
| `RF3-ManyGroups` — `export/RF3-ManyGroups.html`, `images/RF3-ManyGroups.png` | 1710×1112 | 3 · A report with many groups (18 departments): the chart shows the top 8 and "Other · 10" in grey, last; the full list is the table under it; the whole window scrolls as one; the total row stays pinned at the bottom |

## Layout
- RF1 Share on a ready report: the product Share window with one quiet line "You share your own copy. The ready report stays as it is." Nothing is made when the window opens; the copy goes to Mine only on the first person added or link created; Close leaves nothing behind.
- RF2 Edit on a ready report: no Draft badge; under the name one line "Your copy of a ready report. The ready report stays as it is."; Save report puts the copy in Mine.
- RF3 more than 8 groups: chart = top 8 + "Other · N" in grey, last; the full list is the table under it; the whole window body scrolls as one; the total row stays pinned at the bottom of the window (8 above the footer line, full width, radius 12), nothing below it.

## States
States this change does not touch stay exactly as the built screen and its approved spec.

| State | What the reader sees | Image |
|---|---|---|
| Share | RF1 | RF1-ShareReadyReport |
| Edit | RF2 | RF2-EditReadyReport |
| Many groups | RF3 | RF3-ManyGroups |
| Own report | Share/Edit as today, no line | — |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Add person / Create link | Share | Makes the copy in Mine, shares it | No |
| Close | Share | Nothing created | No |
| Save report | Editor | Copy saved in Mine; toast "Saved to Mine" | No |

## Words
Every string is in `words.md` next to this spec (word for word from the frames). Sample names and dates are sample data.

## Values
See measurements. Exact values of every element (position, size, font, colour with its token, border, radius, padding, gap, shadow, icon by Hugeicons name): `measurements/reports-ready-report/<frame>.md`.

## Changes to SPEC
None.

## New components
None.

## Open questions
None.

---

## Built
- **Where to see it:** Sidebar › Reports › a ready report: ⋯ › Share (RF1), Edit (RF2), and a report with more than eight groups (RF3). Code: `components/modules/reports/` — `components/ReportShare/ReportShareDialog.tsx`, `editor/ReportEditor.tsx`, `window/ReportWindowView.tsx` and `ReportWindowTable.tsx` (`ReportWindowTotal`, the pinned total), `charts/chartModel.ts` (how many groups a chart draws).
- **Differs from the design:** The top eight and Other is for bars; in the opened report a donut draws nine parts and Other, stacked bars eleven rows and Other.
- **Images of the real screen:** in `built/`: RF1, RF2 and RF3, each at 1440 and 1470.
