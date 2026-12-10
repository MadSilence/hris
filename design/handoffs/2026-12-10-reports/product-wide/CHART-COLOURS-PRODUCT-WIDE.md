# Chart colours — a cleaner categorical set (Ulia, 9 Dec 2026) — DECIDED: set B

Drawn on the board "noddo · Analytics": frame 48 (A the old set next to B on the same four charts — `screens/reports-card/export/RP48-ChartColours.html`) and frame 31 (every chart type in the new colours).

## Changes to SPEC § 15 (and tokens `--chart-2 … --chart-6`)

| Slot | Was (SPEC § 15) | Now | Name |
|---|---|---|---|
| 1 | workspace accent (`--chart-1` = `--accent`, #6E1630 for noddo) | unchanged | Accent |
| 2 | #1C5C94 Ocean | **#2F63C4** | Blue |
| 3 | #7A5410 Bronze | **#C77D0A** | Amber |
| 4 | #5E2B78 Plum | **#0B978A** | Teal |
| 5 | #0E6A70 Teal | **#7B55C7** | Violet |
| 6 | #6B3E2E Cocoa | **#C2527A** | Rose |

Order is fixed, never cycled: Accent, Blue, Amber, Teal, Violet, Rose. More than six groups: the rest fold into "Other" in grey (unchanged).

Why: in the old set Bronze, Teal and Cocoa fall under the chroma floor (they read as brownish grey) and three slots are darker than the readable band. Set B was run through the palette validator (light surface #FFFFFF): chroma floor pass, colour-blind separation pass (worst adjacent pair ΔE 12.6), normal-vision floor pass (17.8), contrast on white ≥ 3:1 for all. The accent itself stays darker than the band — accepted, it is the company's own colour.

## What does not change
- One group alone: accent + grey (`--chart-neutral`). "Context in grey, the highlighted value in the accent."
- Sequential (heat map): five steps of the accent, `--chart-seq-1…5`.
- Diverging (joined / left): blue #2F63C4 and terracotta #C25423 with grey between. Slot 2 Blue is the same hex as `--chart-positive`; they never meet in one chart.
- Status colours are never a data scale.

## Rules that came with it
- Text on a chart — values, line-end names, legends — is in text ink, never in the series colour; the coloured dot or line carries the identity.
- Every chart has a hover tooltip: white card, shadow level 2, the name bold, then label → value rows.
- On a card the legend sits right under the chart, on the left (the card's bottom line is kept for sharing). In the opened report the legend stands above the chart.
- A card never scrolls: the biggest rows, the rest folded into "Other · N"; the opened report lists them all.
- Donut only for two or three parts; its numbers are a small table with columns (People, Share).

## Open — for Petya
- No dark theme for now (Ulia, 10 Dec) — the dark steps are not chosen.
- A workspace whose accent is close to one of slots 2–6 (a blue or teal company colour): which slot gives way. Not decided (Q-R12).
