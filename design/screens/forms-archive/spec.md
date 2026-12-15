---
status: built
screen: forms-archive
owner: Ulia
updated: 2026-12-15
---

# Forms — archive, and deleting a form

Added 15 Dec 2026 — approved by Ulia (board "Forms", page "★ New — for review"). It **replaces the delete rule** of the 14 Dec package (there, any form could be deleted).

## What it is for
A form that people have answered is never deleted: it goes to the archive, and everything sent stays in Sent with its answers. A form nobody has answered can be deleted from anywhere.

## Where it lives
Forms page (card menu, the "Archived" chip, the archived view) and the form editor (an archived form opened).

## The rule
| The form | Card menu | 
|---|---|
| Has at least one submitted answer in any sending | Send · Edit · Duplicate · **Archive** (R1) |
| Nobody has answered it (never sent, or sent and nobody submitted) | Send · Edit · Duplicate · **Archive** · divider · **Delete** in red (R2) |
| Archived | **Unarchive** (`ArchiveArrowUpIcon`) · Duplicate · divider · **Delete** only if nobody answered it (R5) |

An option that does not apply is left out, never shown disabled. The reverse of Archive is always "Unarchive" (product rule, `2-fixes` AR-2).

## Layout
1. **Archive asks first** (R3) — the product's confirm window: title "Archive {form name}?", text "It leaves the Forms page. What was already sent stays in Sent, with the answers. You can unarchive it later.", buttons Cancel · Archive (primary, not red), together on the right. Same pattern as Agents & flows. No toast with Undo.
2. **After archiving** (R3b): the form leaves the Forms tab; the tab's count drops by one; **"Archived {n}"** appears at the right end of the search-and-chips row. Look: exactly as in Agents & flows (`2-fixes/screens/agents-flows-archive`): `Archive02Icon` 16, "Archived", the count; 32 high, pill, **no border and no fill** when off, text `--text-secondary`, count `--text-tertiary`. It is not rendered while nothing is archived.
3. **"Archived" on** (R4): the chip is filled `#E9DCE0`, text and count `--accent`, and carries a × 14 (`CancelIcon`) at its end. The page shows **only archived forms**: flat grid, A–Z, no category groups; search and the category chips keep working inside the archive. Pressing the chip (or its ×) again goes back to the normal list.
4. **Archived card** — the same card; menu R5. Clicking the card opens it in the editor (E3).
5. **Archived form in the editor** (E3): a grey "Archived" badge after the name; **Unarchive** stands where Send was (primary, `ArchiveArrowUpIcon`, the same icon as in the menu); Preview stays. The form can be looked at and edited; it cannot be sent. Unarchive brings Send back at once.
6. **Delete** (D1), only for a form nobody answered — the product's delete confirm: "Delete “{form name}”?" / "Nobody has answered it, so no answers are lost. This can’t be undone." / Keep it · Delete form (red). Available from the card menu on Forms, from the archived card, and nowhere for a form with answers.

## States
| State | What the reader sees | Image |
|---|---|---|
| Menu, form with answers | no Delete | R1 |
| Menu, form nobody answered | Archive and Delete | R2 |
| Confirm | window | R3 |
| One or more archived | chip at the right | R3b |
| Archive open | only archived forms, chip filled with × | R4 |
| Archive open, nothing matches the search | the Forms page "no results" state (K2 of 14 Dec), chip stays | — |
| Archive open on a category with none | the same "no results" state; chip stays | — |
| Archived card menu | Unarchive · Duplicate · (Delete) | R5 |
| Archived form in the editor | badge + Unarchive | E3 |
| Delete confirm | window | D1 |
| Loading / error / no permission | as the Forms page | 14 Dec K3, K5 |

## Actions
| Action | What happens | Confirms? |
|---|---|---|
| Archive | confirm → the form leaves Forms; sendings and answers untouched; open sendings stay open | Yes, window R3 |
| Unarchive (menu or editor) | the form is back on Forms in its category; toast "Form unarchived" | No |
| Duplicate (archived) | makes a normal, not archived copy "{name} (copy)" and opens it in the editor | Product rule for Duplicate |
| Delete | confirm D1 → the form is gone; toast "Form deleted" | Yes, window D1 |

An archived form cannot be picked in "Send a form" (`forms-send` P1), in a Lifecycle questionnaire task, or by noddo AI when it sends a form.

## Words
`words.md`.

## Changes to SPEC
None. The "Archived" chip follows Agents & flows as drawn (AF-18, AF-19); `2-fixes` AR-3 makes it the same on every page.

## Built
Built 15 Dec, not yet seen live. The archive is a flat A–Z grid without category headings; the chip sits at the right of the category chips row. Unarchive shows a toast "Form unarchived".
