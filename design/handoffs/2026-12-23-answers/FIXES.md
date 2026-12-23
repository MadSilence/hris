# Fixes — 23 Dec 2026 (answers round)

Product-wide rules: buttons and menu items are never disabled; a one-sentence line has no period; US spelling, sentence case; Hugeicons Stroke Rounded, stroke 1.75.

## § 0 Fix first
- **AR-R1 · Archive = delete with a way back.** Now: departments, teams and others can be archived with people inside, and people keep them (23 Dec A7). Must be: archive and delete are both refused while people are inside; the window offers Move people. Roles archive at once and everyone loses them. → `../2-screens/screens/settings-archive-rule/` (replaces A7 and A8 of the 23 Dec package).

## § 1 Changes in shipped frames
- **TT-05c:** the policy dot before its name in the title ("Save changes to ● Annual leave?"), as in every policy window.
- **M2 (TT-22c):** "Time off approved for later stays as it is" instead of "is canceled".
- **TF-02b:** "We keep these up to date when the law changes. To change one, make a copy."
- **TT-08, TT-08d:** Half days hint "First or second half too".
- **Turn off (TT-03f):** see `../2-screens/screens/policy-off/`.
- **O6:** remove "Most in a year" and "In effect from" from the product, including policies that have them.
- **U7.6:** the three holiday texts in `../1-answers/ANSWERS-2026-12-23.md`.
- **Hub and Forms answer frames (H1, H2, T1–T4, W1, W2 of the 23 Dec package):** each had a second AI tab drawn on top of the first. One AI tab only.

All frames are in `screens/time-off-fixes/` with spec, words, exports, pictures and measurements.

## § 2 New screens (approved)
| Screens | Folder | Answer |
|---|---|---|
| Archive rule, move people, archive a role | `../2-screens/screens/settings-archive-rule/` | O18.9 |
| Save changes to a policy people have | `../2-screens/screens/time-off-save-changes/` | O3 |
| Approvers by name | `../2-screens/screens/approver-names/` | U6 |
| Category archive warns about two policies | `../2-screens/screens/category-archive-two-policies/` | O10 |
| Hours card | `../2-screens/screens/requests-in-hours/` | U1 |
| Off policy | `../2-screens/screens/policy-off/` | U2, O2 |
| Days in lieu | `../2-screens/screens/days-in-lieu/` | P3 |
| Delete an approver | `../2-screens/screens/delete-approver/` | O14.5 |
| Report sentence | `../2-screens/screens/report-sentence/` | U12 |
