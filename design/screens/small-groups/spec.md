---
status: built
screen: small-groups
owner: Ulia
updated: 2026-12-08
---

# Figures for small groups (Q-79)

Frame G1. Decided by Ulia 8 Dec — **this replaces the rule as written in Q-79.**

## The rule
- Hide a figure for a group under five **only in two cases**: (1) **anonymous answers** — surveys, engagement, eNPS; (2) **a reader who may not see the individual people's data** — e.g. a manager seeing average salary or sick days by team without access to each person's.
- **Everywhere else the figure shows as it is**: headcount, anything read by an admin who sees each person, leave, tasks, processes.

## When hidden (G1)
- An em dash (SPEC § 5 empty value). **The count stays visible**; only the averages / answers go.
- Table and chart: the light tooltip "Fewer than 5 people" / "We hide figures for small groups so no one can be identified."
- A chart keeps the group's place on the axis with a dashed stub.
- A Home widget: the reason as the hint line under the dash ("Fewer than 5 people answered") — no hover on a phone.

---

## Built
*Filled by the code side when the screen is built.*

- **The rule, on the server.** Inside the company a report shows every figure as it is, a group of one included: the
  engine only ever counts people whose data the reader may already read one by one (each field's access and each
  dataset's scope narrow the report to them), so case (2) cannot arise there — a reader without access to someone's
  salary or leave gets a report without that person, not a dash. Case (1) is a flag on a measure ("anonymous"): such a
  figure is hidden under five whoever reads it. No such measure exists yet — there are no surveys, and review results
  already leave peer and upward answers out. A publication outside the company hides every row under five, counts
  included, and with it the next smallest rows and the total until nobody's figure can be worked out by subtraction. The page says so in a longer
  sentence than the drawn one (Q-169.9).
- **The words** are in the catalogue (`common.smallGroup`, English and Russian): "Fewer than 5 people", "We hide
  figures for small groups so no one can be identified.", "Fewer than 5 people answered".
- **The pieces**: `SuppressedValue` (the dash with the light tooltip, for a table cell or a chart label) and
  `SuppressedHint` (the reason as the line under the dash, for Home), in `components/ui/SuppressedValue`; the report
  result says which figures are hidden (`isSuppressed`).
- **Not drawn anywhere yet**: the reports screens wait for their design, and no Home widget shows a figure over a
  group. The chart's dashed stub is built with the first chart.
