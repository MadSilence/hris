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

## Q-114 — Archive and delete are drawn nowhere in Settings · settings-offices, -departments, -teams, -job-catalog, -roles · from code · 2026-12-22
Today an office, a legal entity, a department, a team, a job family, a position and a role can be archived, unarchived and
deleted, each with a window that says who is affected; a department and a team ask where their people go. No frame has a
way in, nor an "Archived {n}" view. Also missing: renaming a role and its one-line description. Recommended, built
meanwhile: a ⋯ on the item's own page with Archive and Delete, "Archived {n}" by the list's search, today's windows.
**Blocks:** nothing

## Q-115 — Six kinds to mute, or five · settings-roles (RK05c) · from code · 2026-12-22
`NOTIFICATION.SYSTEM` was left out on purpose: system messages carry login security and nobody may switch them off. The
frame says the same ("these must not be silenced") and still gives a checkbox. Recommended, built meanwhile: five.
**Blocks:** nothing

## Q-116 — Rows and words of the roles frames that the product does not match · settings-roles · from code · 2026-12-22
(1) **Billing** is the System owner's alone and is refused in any other role: shown as a row that cannot be opened.
(2) **Manager** is given and taken by the reporting line, never by hand, so "Add people" (RK01, RK16) and its checkbox in a
person's roles (RA0b) are not on it. (3) Its line "Sees and approves for their direct reports": a manager sees everybody
below and approves for direct reports. Recommended: "Sees everyone below them, approves for direct reports".
(4) RK14's answer says managers approve for the Vilnius office; approvers come from the policy. (5) **Own · Salary**: a
person always sees their own short view; does "Sees" open the full record? Recommended: yes.
**Blocks:** nothing — built as recommended

## Q-117 — Profile fields: what the frames leave open · settings-profile-fields · from code · 2026-12-22
(1) **File** is in PV2, PC-ProfileA and a template, but not among the eighteen types: built or not? Recommended: not in this
round. (2) **Save**: FIXES shows the floating bar only with changes, most frames draw a Save row in the card. Built by
FIXES. (3) **Deleting** a filled field confirms: at once, or with Save? Recommended: with Save, and the window says so.
(4) **The type of a saved field**: can it change once people have filled it in? Recommended: no. (5) **System** marks
differ: Employee ID is built in and required in the code; Based in, Languages, LinkedIn and Links are not built in.
(6) **Left out of the drawing**: a default value, least and most, a pattern, a section's description. Recommended: they go.
(7) PS2 has a bin on Bank details, a built-in section. (8) Turning **Sensitive** on takes the field from nobody who
already sees it; the hint reads as if it did. (9) Still open from Q-102: a failed probation; from Q-105: Date and time, Status.
**Blocks:** nothing — built as recommended

## Q-118 — Job catalog: position code and description, "C-level" · settings-job-catalog · from code · 2026-12-22
(1) A position has a code and a description today; neither is drawn. Recommended: both go from the screens. (2) JR5 lists
C-level, the matrix ends at Head: we take it that a level with no roles still has a column. (3) JR16 asks over the matrix;
the spec puts it on the role's page. Built on both.
**Blocks:** nothing

## Q-119 — Settings home: items without a page · settings-home · from code · 2026-12-22
(1) **Overtime** has no settings page: shown as *Soon* until you draw one. (2) **Who can post** opens the Editors list that
HUB-1 removes: recommended to drop the item, or open Roles. (3) Reviews, Forms, Reports and Agents & flows have no group;
we take it they have no settings. (4) The sample "What's new" text names preboarding, which is no longer in the product.
(5) A company's **description**, editable today, is not on Company: recommended to drop it.
**Blocks:** nothing

## Q-120 — The hub: archived pages, the trash and deleting a section · hub manage · from code · 2026-12-22
Four things nothing is drawn for. **(1) A page somebody agreed to:** its button says Delete, but the page is archived,
because who agreed must stay; no screen lists such pages or brings one back. Recommended: the button says Archive, and
Manage gets an "Archived" list with Unarchive. **(2) Deleting a section with such pages:** today only Move is offered for
all its pages. Recommended: keep it so. The other way is to archive those pages outside any section and keep the
agreements. **(3) The trash:** a deleted post or page waits 30 days and is then erased, but no screen shows it or brings it
back. Recommended: a Trash beside the Archived list of (1), with Restore; otherwise Delete has to say it is for good.
**(4) Pages deleted together with their section** skip those 30 days and go at once. Recommended: the same trash, if you
draw (3), where a restored page has no section until one is picked; otherwise the window says "permanently".
**Blocks:** the hub's Archive, Trash and Restore; nothing else

## Q-121 — Windows built from the owner's answers without a drawing · archive and restore · from code · 2026-12-22
**(1) Archive** of an office, a unit, a position, a role, a calendar, a form, a template: the window also lists the
automations it will pause and the planned moves it will call off, with names and dates. **(2) Unarchive a department or
team whose parent is archived:** a choice between bringing the parents back and picking a place. **(3) Unarchive** of the
rest: lists automations that stay paused. **(4) A leave type with active policies:** the window names them and cannot
archive. **(5) Undo** after deleting a saved view. Recommended as built; look at them on the second machine.
**Blocks:** nothing
