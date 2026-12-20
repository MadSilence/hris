# Brief: two settings pages not drawn yet — Approvals and Export

**From the owner's side, 2026-11-06. Input for drawing, not a spec.** It says what the product
already does behind each screen, what the owner has decided about it, and what is proposed. A screen
is still drawn into `screens/<name>/spec.md` by the protocol in `../HANDOFF.md`.

How to read every section:

- **What exists** — built functionality the screen can show today. If it lives on another screen
  now, that is said.
- **Decided** — the owner's answers. Draw to them. (They are recorded in the owner's decision log of
  2026-11-06.)
- **Ideas** — proposals from the analysis. Not decided: draw them only as options, and ask in
  `../QUESTIONS.md` if one matters to the layout.
- **States to draw** — every state the code can produce.
- **> Note for the designer** — a call the owner left to you. Answer it in the screen's spec.

## Settings — common ground

The Automation group is now: **Automations · Lifecycle · Approvals · Notifications · Integrations.**
Each stub page today is gated by a placeholder right; each real page gets its own.

## Approvals

**What exists** — approvals live in each domain; there is no common "approval" object, and that is
decided.
- **Time off**: per policy — approval required or not, the chain of approvers, a fallback when the
  approver cannot decide. Edited in the policy wizard's approval step.
- **Delegation**: a person picks one delegate on `/preferences`, who approves for them during every
  leave; the line manager until they pick.
- **Automations**: a "Request approval" step creates an approval task.
- **Reviews**: approving peer nominations and a review.
- **A leaver's** pending approvals are reassigned in the termination flow.
- Approvers act on `/time-off/requests`, the inbox's *Needs action* and `/tasks`.

**Decided**
- The page is an **overview**: who approves what, with a link to where each chain is edited, and
  **the approvals waiting across the company**. Chains stay edited where they are.
- **HR may set a delegation for another person** (e.g. an approver who is suddenly ill). It is
  recorded as set by HR.

**Ideas**
- "Who approves what": every time-off policy with its chain, every automation with an approval step,
  review cycles needing approval.
- "Waiting": item, requester, approver, waiting since; stuck items first — approver on leave, has
  left, or none resolved — with *Remind* and *Reassign*.
- "Delegations": all active delegations, *Add delegation* for someone.
- Later: reusable chains, escalation after N days.

**States** — nothing configured; nothing waiting; stuck items; a delegation set by HR vs by the
person; an approver who has left.

## Export (Import & Export → Export)

**What exists** — one export engine (CSV, Excel), every export recorded in the journal (who, what,
rows, format), and about nineteen exports, each a button on its own screen: People (as shown, or all
columns), roles and members, fields, offices, legal entities, departments, teams, job catalogue,
holiday calendars, time-off policies, attendance, the company calendar, review results, the activity
log, a person's personal data (ZIP), the import template.

**Decided**
- The tab is a **hub**: one list of everything the reader may export, grouped (People,
  Organisation, Time, Reviews, Audit), each with its format choice. Rows the reader may not export are
  absent, not disabled. The buttons on the modules' own screens stay.
- **Export history**: who exported what, when, how many rows, which format.
- *Import & Export* shows to anyone with an import **or** export right; the Import tab only with an
  import right.
- A full company export (one ZIP) comes later, with Billing.

**States** — the hub with few vs many rows; exporting (a large file may take seconds); failed;
history empty / filtered / long.
