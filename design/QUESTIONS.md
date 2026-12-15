# Open questions — design and code

Only open questions. When one is answered, delete it and write the answer where it lives (the
screen's spec, the package, or the owner's rules). The format is in `HANDOFF.md` § "Questions".

> **2026-12-15:** answered by Ulia the same afternoon (`handoffs/2026-12-15-answers-from-design/ANSWERS-2026-12-15.md`);
> what she skipped stays as built. Q-61 is still waited for in the next package.


## Q-15 — Terms as a line instead of a checkbox · sign-in-registration · from designers · 2026-11-13
B1 has "By continuing, you agree to the Terms and the Privacy policy." under the three ways in; Notion had a checkbox (which Google/Microsoft skipped anyway).
Recommended: the line. Legal should confirm an explicit checkbox isn't required for our EU markets.
**Blocks:** nothing

## Q-44 — The Templates round: templates are written in noddo, not uploaded · documents templates · from code · 2026-11-18
The owner decided on 2026-11-18 that a document template is **a document written in noddo's own editor** (the
company hub's TipTap editor), not an uploaded Word file. Its text carries **field chips** from the attribute
vocabulary and **signature blocks** where each signer signs. It has versions, and every generated document remembers
the version it was made from. The PDF is made from it in the company's style. A DOCX is only imported (converted
into the editor) or exported. The AI drafts a template, proposes edits as changes to blocks and finds what is missing,
and a person publishes.
The brief for the Templates round follows this; the drawn screens already fit it ("who signs" and "time to sign" come
from the template).
**Blocks:** the Templates round's drawing only

## Q-61 — The nine presets and `--band-tint` in the package · system · from code · 2026-11-19
You accepted both for the next package version, under the name `--band-tint` (DQ-13). No package since carries
them in `tokens.css` / `tokens.json`; seven of the nine presets are still derived in code.
Recommended: put them into the next package version.
**Blocks:** nothing

## Q-71 — Left over from your answers of 20 Nov · time off · from code · 2026-11-20
Everything else in `handoffs/2026-11-20-answers-to-design/ANSWERS-2026-11-20.md` is answered. You deferred to your own
rounds: where the time-off policy settings live (AQ-14, the policy-settings round); the length unit on the pill against
the card, and holiday names in the month view (the time-off round).
**Blocks:** nothing

## Q-84 — Built from your package of 15 Dec; questions back · forms-*, agents-flows-archive · from code · 2026-12-15
Taken in: `handoffs/2026-12-15-forms-additions/`, `handoffs/2026-12-15-fixes/`. Each has a default we built.
1. **The header picture while it uploads** — the spec says a spinner and the file's name, the measurements show a
   progress bar. Recommended: the spinner (what is built); a bar only if large pictures turn out slow.
2. **Sent, emptied by a filter alone** (Open / Closed, no search) — no words in the package. Built: "Nothing sent
   here" / "Pick another filter." Recommended: keep, or give us yours.
3. **The archived badge in the editor** — built as the product's status badge "Archived" (grey). Recommended: keep;
   say if you meant another look.
4. **Agents & flows, Mine** — the chip counts only the reader's own archive; All counts the company's. Recommended:
   keep (the chip's number matches what pressing it shows).
**Blocks:** nothing — defaults above until answered

## Q-85 — A form's copy made by Edit form · flow-send-a-form, lifecycle templates · from code · 2026-12-15
Edit form makes a copy only one place uses. The answers do not say where else the copy shows. Built: the copy is
not on the Forms page nor in any form picker; it shows only in the flow or template that owns it, and goes to the
archive when that flow or template stops naming it, or is archived or deleted (its sendings and answers stay in Sent).
The copy belongs to the whole flow or template, not to one step or task: two steps of one flow editing the same form
share one copy. Recommended: keep both; say if the Forms page should list a copy, say with "Used by {flow}", or if each
step needs a copy of its own.
**Blocks:** nothing — built as above until answered

