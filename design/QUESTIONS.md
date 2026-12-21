# Open questions — design and code

Only open questions. When one is answered, delete it and write the answer where it lives (the
screen's spec, the package, or the owner's rules). The format is in `HANDOFF.md` § "Questions".

> **2026-12-21:** Ulia answered Q-15 … Q-111 and Q-113; the answers are in the specs and `rules/`. What is left of them
> waits for her field settings round. Q-44, Q-61, Q-71, Q-99 and Q-112 are still waited for.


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
Everything else of 20 Nov is answered. You deferred to your own
rounds: where the time-off policy settings live (AQ-14, the policy-settings round); the length unit on the pill against
the card, and holiday names in the month view (the time-off round).
**Blocks:** nothing

## Q-99 — Appearance Save: which build was checked · system (AP-S) · from code · 2026-12-16
The committed code already keeps "Saving…" at least half a second, ignores a second click, keeps the width and settles
back after four seconds. "Under 0.2 s" and "stays for good" look like an older build. AP-S1, S2 and S4 are fixed in this
round; please re-check S3 on the next build.
**Blocks:** nothing

## Q-100 — Fields the new Personal info has no data for · personal-info-sections · from code · 2026-12-16
No data today: notice period, login method, emergency contact email and comment, certificates with "valid until",
training, T-shirt size, dietary needs — recommended seeded fields in their sections, login method read from how the
person logs in. **Ulia, 21 Dec:** the field settings round; as built meanwhile.
**Blocks:** nothing — built as recommended until the round

## Q-102 — Probation status · personal-info-states · from code · 2026-12-16
In progress before the end date, Passed after; nothing records a failed probation yet. **Ulia, 21 Dec:** the field
settings round; as built meanwhile.
**Blocks:** nothing

## Q-103 — Position history · personal-info-employment · from code · 2026-12-16
Job changes inside one employment. **Ulia, 21 Dec:** it stays in Personal info for now, not removed; to be looked at again.
**Blocks:** nothing

## Q-104 — Nomad · public-profile-page · from code · 2026-12-16
Nomad shows no local time; emails and schedules keep the person's last zone. **Ulia, 21 Dec:** drawn on the Profile
board (frame 9, UZ2), being looked at again; as built meanwhile.
**Blocks:** nothing

## Q-105 — Field kinds not built · personal-info-sections · from code · 2026-12-16
Date and time, Status, File: recommended File (from Documents storage) now, Date and time and Status when a company
asks; "Hidden value" is today's sensitive flag. **Ulia, 21 Dec:** the field settings round.
**Blocks:** nothing

## Q-107 — Account currency and Right to work document · personal-info-sections · from code · 2026-12-17
No "Account currency" field exists for Bank details, and no File kind for "Right to work document". **Ulia, 21 Dec:**
the field settings round.
**Blocks:** nothing

## Q-109 — Left of the My preferences package · my-preferences · from code · 2026-12-18
(5) `words.md` MP18 is cut off at "…six-digit code i". (6) The sample link in the frames carries the person's name and a
five-character secret; the real link is a long secret with no name.
**Blocks:** nothing

## Q-111 — A long document name beside its status chip · documents-section · from code · 2026-12-18
**Ulia asked back, 21 Dec:** which screen shows it? In the drawn Documents frames the status has its own column. Name
the screen and both ways (the chip under the name, or the name cut in the middle) will be drawn on it.
**Blocks:** nothing

## Q-112 — Built from the owners' answers of 20 Dec without a drawing · salary, forms-*, company calendar · from code · 2026-12-20
**(1) An anonymous form must say so to the person answering** (Petr, 20 Dec). Not built: it needs your words and place.
Recommended: one line under the form's title, "Your answers are anonymous. Nobody sees who wrote them." **(2) Overtime
terms with a start date** — the profile's Payroll card: "Applies from" in the edit window, a row for a planned change
under today's terms, "Cancel change" on it. **(3) All requests on the company calendar** — a window with every request
the reader may see: search by name, Policy and Status pills, the rows of the profile's All requests. **(4) A form on a
personal link**, for somebody without an account — the joiner's form page without its way back to the tasks. **(5) The form
editor, once the form has been sent** — an info line that edits reach only what is sent from now on. **(6) An erased
leaver's profile** — one notice in place of every tab. **(7) Moving a person between two policies of one type** — the
question in Assign policy, and what becomes of the days left. For 2–7: look at each on the second machine and say what
to change; recommended as built.
**Blocks:** (1) the notice; the rest nothing
