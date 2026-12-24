---
status: built
screen: time-off-law-changed
owner: Ulia
updated: 2026-12-22
---

# The law changed — a policy from a country’s law updated itself

## What it is for
A policy taken from a country’s law follows that law and cannot be edited (to change it, the admin makes a copy). When the law changes, noddo changes the policy by itself and tells the admin what changed and what it did to people.

## Where it lives
Settings › Time off, Policies: a note above the list. "See what changed" opens a window. The policy’s own page carries the same record (LW4).

## Frames
Approved by Ulia on the board "noddo · Time off", 21–22 Dec 2026. Board codes (1, 9c, BT1, LW2, H3…) are the first part of each board title below. Each frame: `export/<frame>.html`, `images/<frame>.png` (1710 × 1112), 2× in `../../renders-2x/time-off-law-changed/`, every element measured in `../../measurements/time-off-law-changed/<frame>.md`.

| Frame | What it shows (board title) |
|---|---|
| `TT-34a-LawChanged` | L1 · Time off: a note says what changed and what it did; × hides it |
| `TT-34b-LawChangedWhat` | L2 · “See what changed”: before and after, who got what |
| `TT-37a-LawSeveral` | LW1 · Several policies changed on the same day |
| `TT-37b-LawSeveralWhat` | LW2 · “See what changed” with several policies |
| `TT-37c-LawFewerDays` | LW3 · The law gives fewer days: nobody loses what they have |
| `TT-37d-LawPolicyPage` | LW4 · The policy’s own page: the note, and under it when it last changed |

## Layout
- **Note (L1, LW1, LW3):** same look as the first-visit note — accent-subtle, radius 20, round flag 56, title "Lithuania’s law changed on 1 Jan 2027", one line saying what changed and what it did, link "See what changed" in the accent; **×** top right hides the note.
  - One policy: "Annual leave is now 22 working days a year, it was 20. Your policy is updated and 34 people got 2 more days."
  - Several policies on the same date (LW1): one note, "3 policies are updated: Annual leave, Sick leave and Parental leave."
  - The law gives fewer days (LW3): "Annual leave is now 20 working days a year, it was 22. Nobody loses days they already have."
- **Window, one policy (L2), 560:** title "What changed in ● Annual leave" (the policy’s colour dot right before its name); the reason; rows label left / value right with hairlines: "Days a year" old value struck through → new value in 600; "People" — what they got; the hint about making a copy; one button "Open Annual leave".
- **Window, several policies (LW2):** title "What changed on 1 Jan 2027"; "Lithuania changed its law. These policies follow it, so they changed by themselves."; one block per policy — dot, name, the link "Open" on the right, then the same rows (label · was → now · what it did to people); the hint "Want your own numbers? Make a copy of a policy and change it."; one button "Got it".
- **Fewer days (LW3 window):** "Lithuania lowered the legal minimum from 1 Jan 2027. This policy follows the law, so it changed by itself."; rows "Days a year" 22 → 20, "People" — "34 people keep the days they have now", "From their next year" — "20 days"; the hint "Want to keep 22 days? Make a copy of the policy and change it."
- **The policy’s own page (LW4):** chip "The law in {country}" by the name, header action **Make a copy to change**; tabs Rules · Approval; under the figures a note "This policy follows the law in Lithuania. We update it when the law changes. To change the rules, make a copy."; the rules as plain rows with no Change; under them the quiet line "Last changed on 1 Jan 2027 · See what changed" (opens the window of that change).

## States
| State | What the reader sees | Image |
|---|---|---|
| Loading / Error | Part of the main page and of the policy page; no state of its own | — |
| Normal | One policy changed | TT-34a-LawChanged, TT-34b-LawChangedWhat |
| Several at once | One note, one window with a block per policy | TT-37a-LawSeveral, TT-37b-LawSeveralWhat |
| A change that takes away | Nobody loses days they have: the new number counts from each person’s next year | TT-37c-LawFewerDays |
| On the policy page | The note and the last-changed line | TT-37d-LawPolicyPage |
| No permission | View-only people see the note with "See what changed" and without × | — |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| See what changed | Note; the line on the policy page | Opens the window | No |
| × | Note | Hides the note for good, for everyone | No |
| Open Annual leave / Open | Window | Opens the policy page | No |
| Got it | Window, several policies | Closes the window | No |
| Make a copy to change | Policy page | Makes an ordinary editable copy (the Duplicate flow) | Yes (M5) |

## Words
Every string of every frame is in `words.md` next to this spec, word for word from the frames.

## Values
Exact values of every element (position, size, font, colour with its token, border, radius, padding, gap, shadow, icon by Hugeicons name): `measurements/time-off-law-changed/<frame>.md`. Measurements win over pictures; this spec wins over the export.

## Changes to SPEC
None beyond the flags of `time-off-settings-main`.

## New components
None.

## Notes
A change that lowers something never takes away what a person already has: balances stay, the new number is used from each person’s next period.

## Open questions
None in `QUESTIONS.md`. What the product must get for this screen is in `../../TASKS-time-off.md`.

---

## Built
- **Where to see it:** Settings › Time off, and the page of a policy that follows a law. Code:
  `components/modules/settings/modules/time/timeOff/leaveLaw/`. No country is offered until its figures are read, so on a developer's machine it
  needs the setting in `RUNNING_LOCALLY.md`.
- **Differs from the design:** a change that is not about days is told by the part of the policy it belongs to ("Requests", "Balance"), with its old
  and new value, not by a label of its own ("You pay", "For fathers"); a policy nobody has yet leaves out the *People* line; there is no
  link to describe a policy to noddo.
- **Images of the real screen:** none yet.
