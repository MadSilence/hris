# Picking days on a month — one look for the whole product (Ulia, 8 Dec 2026)

Drawn in `screens/time-off-half-days/` (H1, H2, H4). Ulia: "the rule for every date picking, everywhere".

Applies to every month grid where days are picked or a picked range is shown: the request time off window, the request in full, the shared date picker (DatePicker / DateRangePicker) when it picks a range, attendance ranges, the reports period, the calendar's period picker, and any later picker.

## The rule
- **Cells:** 42 high, rows 4 apart; the day number sits in a 34 circle.
- **A picked range is one capsule** that holds its end circles:
  - fill `--accent-subtle` (6 % accent on white);
  - as tall as the cell (42), fully rounded ends;
  - it starts 4 px outside the first circle and ends 4 px outside the last (from the cell centre: `calc(50% − 21px)`), so the circles sit inside it;
  - days inside the range: normal Ink numbers on the capsule; weekends inside the range take the capsule too;
  - at a week-row break the capsule runs to the row's edge with a square end and starts again on the next row.
- **The ends:** filled `--accent` circles (34), the number `--on-accent` 600.
- **One day picked:** only the filled circle, no capsule.
- **A half day at an end** (time off): the circle keeps a 1.5 px `--accent` ring; inside, the picked half is filled with `--accent-ring` — the left half for the first half of the day, the right half for the second half — the other half white; the number Ink 600.
- **Today:** an `--accent-muted` circle (34), the number `--accent-text` 600, **no ring**. The ring belongs only to picked days.
- **Weekends:** a `--surface-subtle` tile behind the cell, the number `--text-tertiary`.
- **Other months' days:** `--text-disabled`.

## Values
Capsule `var(--accent-subtle)`, radius 9999, height = cell (42), inset `calc(50% − 21px)` at the ends; ends `var(--accent)` + `var(--on-accent)` 600; half end `inset 0 0 0 1.5px var(--accent)` + a half `var(--accent-ring)`; today `var(--accent-muted)` + `var(--accent-text)` 600; weekend tile `var(--surface-subtle)`.

Check every date range in the product against this (time off, attendance range picking, reports period, the calendar's period picker).
