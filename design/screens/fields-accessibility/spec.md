---
status: built
screen: fields-accessibility
owner: Ulia
updated: 2026-12-08
---

# Field borders, the picked ring, the Sun exception (Q-77 / DQ-24)

Frames A9 (a real screen with the new fields) and A1 (the ring and the Sun exception). Decided by Ulia 8 Dec.

## What changes
- **Field and checkbox borders at rest: `#B4B4BA`** (`--gray-350`, today's `--border-strong`; 2.06:1 on white — a deliberate exception, listed in SPEC).
- **Hover = a fill:** the field turns `--surface-subtle` (#F7F7F8) inside; the border stays #B4B4BA.
- **Focus / typing unchanged:** the accent border + the 3 px `--accent-muted` halo. Fields stay flat, no shadow.
- **A picked item is always the ring + the 6 % fill, in every company colour** — never the ring alone (as built; write into SPEC).
- **Sun:** the navigation counter and the checkbox tick stay white, like the buttons — SPEC's Sun exception widened to name them.

## States
A9 shows rest, hover (the Last name field) and focus side by side on a real form. The arrow pointer on the hovered field is only an illustration of the mouse.

## Changes to SPEC
`--border-field` → #B4B4BA (exception noted); field hover = `--surface-subtle` fill; the picked-item rule; the Sun exception list.

---

## Built
- Every field's border at rest is `--border-strong` and hover fills `--surface-subtle` (focus unchanged): the kit's `fieldClasses` (input, textarea, select, the searchable select), the date and time fields, the money field, the pickers and token fields of Automations, Hub's tag and page fields, signing's code boxes, sign-in's address and code fields. Checkbox and radio: the same border, the fill on hover while unticked. Buttons, chips and drop zones keep `--border-field`.
- Sun: the product has no white-semibold exception — a light company colour (Sunflower, a custom yellow) writes Graphite on its fill everywhere, so the navigation counter and the checkbox tick always match the buttons. Recorded in the design system's list of differences from SPEC.
- Not changed: People's row checkbox keeps its lighter border (its own earlier decision) — open with the designers.
