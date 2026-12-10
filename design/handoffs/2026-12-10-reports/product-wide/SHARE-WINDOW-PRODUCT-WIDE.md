# The Share window — one design for the whole product (Ulia, 9 Dec 2026) — APPROVED

Frames RP10, RP11, RP44, RP45, RP46 (`screens/reports-share`). Ulia: "wherever we share something — a document, anything — it should be this window; we took Google Drive as the idea, but it must be much simpler."

## Look (RP10, RP11, RP44)
- A centred dialog, 560 wide, padding 24, title 18/26 600: Share “{name}”. Close on the right. No footer buttons — every change applies at once.
- One field, 36: "Add people, teams or roles" (search icon). Picking adds a row to the list with "Can view".
- The list: avatar 32, name 14/20 500, one grey line (who it is), on the right the role as a quiet menu: Owner (no menu) · Can view · Can edit. Rows 52.
- A hairline, then ONE row for the outside link:
  - off: grey link tile 32, "Public link", "For someone outside Acme. Totals only, no names.", button "Create link" (secondary, 32).
  - on: accent-subtle link tile, "Public link is on", "Works until 8 Jan 2027 · 4 views", "Copy link" (secondary 32, copy icon) and "…" with two actions: Change the end date · separator · Turn off link (red) — RP44.
- One grey line with a lock: "Everyone sees it with their own access."

## Behaviour
- Opened from inside another window (a report), Share takes that window's place — never three layers. Close returns to the window it came from.
- Opened from a card's "…" menu it sits over the page.

## Public link — decided by Ulia, 9 Dec
- **Created in one click.** No questions at creation. It works for 30 days by default (the engine's default); the date is changed later in "…" › Change the end date, 90 days at most.
- **The address is never shown on the screen; the only thing given is "Copy link", and it works at any time** while the link is active. This CHANGES `design/briefs/REPORTS_BRIEF.md` ("the link, shown once"): the address must be readable again. Requirement for the code.
- **A report with totals:** only totals go outside, no names, no question.
- **A report that is a list of people** (chart type Table) — RP45, RP46: the row's line reads "For someone outside Acme. This report shows people’s names."; "Create link" first asks once, in a 400 dialog that takes the place of Share: "Create a link with names?" / "Anyone with the link will see the names of these {n} people." / Cancel (returns to Share) · Create link with names (primary). This is the engine's "second yes" (REPORTS_CAPABILITIES § 6).
- No step for choosing which fields may leave — not drawn; does the engine need one, or are the defaults enough (Q-R7).

## Not decided / for the code
- The same window for documents and other shared things: which roles each thing has.
- What the outside link shows for things that are not reports.
- Small-group rule on the public link (groups under 5 hidden) — stays in the spec, not on the screen.
