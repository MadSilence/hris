---
status: built
screen: personal-info-states
owner: Ulia
updated: 2026-12-16
---

# Profile › Personal info — states, other readers, other sizes

Added 16 Dec 2026 — approved by Ulia (board "noddo · Profile", page "Personal info", row 5, every frame with a green "Done"). The layout, values and words of the normal tab are in `../personal-info-sections/spec.md`; this file covers how the same tab looks in every other situation.

## What it is for
So the tab never looks broken or empty in a confusing way: while it loads, when it fails, for someone who may only look, for a person just added, with long values, many sections, a smaller screen and the AI panel open.

## Where it lives
Profile › Personal info.

## States
| State | What the reader sees | Image |
|---|---|---|
| Loading | QF01 — skeletons in the same places: section cards with their rows and the contents on the right (the product skeleton; exact sizes in the measurements). No Edit pill until loaded. | images/QF01-Loading.png |
| Error (could not load) | QF02 — in the page centre: the something-broke illustration (`illustrations/something-broke.svg`), "We couldn’t load personal info" (Section title), "Nothing is lost. Try again in a moment." (`--text-secondary`), button "Try again" (secondary). The profile header stays. | images/QF02-Error.png |
| No permission | the tab is not in the tab track at all; a section the reader may not see is not drawn and not in the contents. A direct link to the tab shows the product-wide no-access page (see Public profile UX4). | — |
| May look, not change | QF03 — the same tab with no Edit pill; an empty value has no "Add": the field name in `--text-tertiary`, nothing after it, the row 30 high (as QF20). Who sees which section is set in the access settings. | images/QF03-ViewOnly.png |
| Empty (just added), reader may edit | QF04, QF05 — every empty value says "Add" (`--accent-text` 500; a click opens Edit with that field focused). A list with nothing in it shows one quiet line: "No emergency contacts yet" (`--text-tertiary`) — the Add control is in Edit. Bank details stay hidden (dots) even when empty. | images/QF04-NewHire.png |
| Empty (just added), reader may only look | QF20 — no "Add", no dash: empty fields have a paler name and no value. | images/QF20-EmptyQuiet.png |
| Long content | QF06 — text wraps and the row grows (job, department, team names, legal entity, address, emails, file names); the label stays at the top of the row; tags wrap to new lines; nothing is cut with "…". | images/QF06-Long.png |
| Many sections | QF07 — a company with its own sections (13 in all): the cards follow Account in the company's order, the contents list simply gets longer and stays sticky. Company sections have no group lines. | images/QF07-ManySections.png |
| Edit, Bank details | QF08 — in Edit the section opens with its values in plain fields (whoever may edit it may see it); no eye button in Edit. | images/QF08-EditBank.png |
| MacBook Air 13 | QF15 — 1440 × 932: cards 680 wide, contents 40 from the cards; everything else the same. | images/QF15-Air13.png |
| AI panel open | QF17 — the product standard for a profile tab: the page gets 1230; the header facts fold into a small list; cards and contents keep their order. | images/QF17-AIPanel.png |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Try again | error | loads the tab again | no |
| Add (empty value) | value | Edit opens, that field focused | no |

## Words
`words.md`. Fixed copy here: We couldn’t load personal info · Nothing is lost. Try again in a moment. · Try again · Add · No emergency contacts yet. (Education and Certificates with nothing in them show "Add" like any empty value, QF05.)

## Values
Measured: `../../measurements/personal-info-states/`. Skeleton: SPEC § 13 loading. Empty / error placement: page centre (product rule). Illustration: SPEC § 10, accent ring kept.

## Changes to SPEC
None beyond the ones in `../personal-info-sections/spec.md` (card radius 24, tint, pills, fields 40, required star, "Add").

## New components
None (uses SectionCard from the sections spec).

## Open questions
None.

## Built
Laid over QF04, QF08, QF11, QF15 and QF17. What differs:

- The side margin is the app's 48, not 32, so the tabs start 16 further in and the pill sits higher and further left; field borders, the status badge's icon and weight, and the date icon on the left are the kit's.
- **The contents list** goes only when the page has no room for it beside the cards (under 864), so it stays with the AI
  panel open at 1710, as QF17 draws.
- **Images of the real screen:** in `built/`: QF08 at 1710; QF15 at 1440, on the sample company.
