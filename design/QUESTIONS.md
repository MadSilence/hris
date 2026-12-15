# Open questions — design and code

Only open questions. When one is answered, delete it and write the answer where it lives (the
screen's spec, the package, or the owner's rules). The format is in `HANDOFF.md` § "Questions".

> **2026-12-15:** every question below is sent to Ulia in one document, with the detail of Q-73 and Q-74 written out:
> `handoffs/2026-12-15-questions-to-design/QUESTIONS-2026-12-15.md` (ids A1–A10, B1–B10, C1–C3, D1–D5).


## Q-15 — Terms as a line instead of a checkbox · sign-in-registration · from designers · 2026-11-13
B1 has "By continuing, you agree to the Terms and the Privacy policy." under the three ways in; Notion had a checkbox (which Google/Microsoft skipped anyway).
Recommended: the line. Legal should confirm an explicit checkbox isn't required for our EU markets.
**Blocks:** nothing

## Q-18 — The full demo for sales demos · first-run-setup · from designers · 2026-11-13
The wizard offers only Example company (8 · 25 · 60 · 150) or Start empty, as you drew; "Full demo" is removed from the code, not hidden. What is left of the question: should a full demo stay reachable anywhere, for example for sales demos?
Recommended: not in the wizard; if sales needs one, it is a separate operator tool, asked for when sales exists.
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

## Q-73 — Answers and questions on the two packages of 30 Nov · profile-tasks, tasks-page, company-hub-post-dialog, sidebar, manage-account · from code · 2026-11-30
Written out in `handoffs/2026-11-30-answers-to-design/ANSWERS-2026-11-30.md`: the owner's decisions where the package
reversed one (the lock stays; step-up kept in three more places; comments kept on the process page), the defaults
taken for task access and due dates, and six questions (the fade, the dialog radius, Clear, a hand-made task's label,
the week's end for the US, the undrawn task kinds).
**Blocks:** nothing

## Q-74 — Answers and questions on the two packages of 1 Dec · people-list, profile-salary, salary-page, pay-periods · from code · 2026-12-01
Written out in `handoffs/2026-12-01-answers-to-design/ANSWERS-2026-12-01.md`: the owner took both packages as drawn
(views personal and shared by link; Salary built; the 48 margin product-wide), and nine questions — People's 32 insets
against the 48 rule, the selection bar's colour, the Salary windows' size, an extra's Details, bonus vs allowance, a late
correction, "Base salary" ÷ 12, the screens still owed, and the small differences kept.
**Blocks:** nothing


## Q-79 — A donut of ten parts has six colours · reports-report, reports-card, home-widget-report · from code · 2026-12-12
A donut now shows up to ten parts in the opened report (six on a card, four on a Home widget), the rest folded into a
grey "Other". The chart palette has six colours, so parts seven to ten repeat the first colours. Options: (a) as built —
repeat, the legend tells them apart; (b) four more chart colours in the next SPEC; (c) ten parts only where six
colours suffice. Recommended (b): repeated colours on one ring read as the same thing.
**Blocks:** nothing

## Q-81 — Three left open after your package of 14 Dec · hub-page-editor, date picking, reports-* · from code · 2026-12-14
Your package answers everything else (taken in: `handoffs/2026-12-14-round/`). Three questions it does not mention:
1. **A hub page without versions** (`hub-page-editor`): where does asking readers to agree again live, now that
   "Publish version N?" is gone? (a) Publish changes always keeps agreements, asking again is its own action —
   recommended; (b) Publish always asks again. Do readers and Who agreed lose "version N" too?
2. **Two range looks** — the date-picking rule of 8 Dec draws a picked range as a 42-high capsule reaching 4 px past
   the end circles; the field rules and DR1 of 10 Dec draw the band centre to centre, the circles' height, no rounded
   ends. Built: centre to centre. Which stands?
3. **Q-79 still stands:** a donut of ten parts has six chart colours.
**Blocks:** `hub-page-editor` only

## Q-82 — Built from your package of 14 Dec; questions back · attendance-*, profile-salary, org-chart, reports-*, agents-and-flows, leave-dialog, profile-finish · from code · 2026-12-14
Built, each with a default meanwhile; the first walk is done. Words and looks the frames do not settle:
1. **Salary:** a one-time bonus row reads "{amount} once on {date}" — no frame. And the "{n} scheduled" pill for a
   reader without edit rights: opens the list read-only (built) or a plain pill?
2. **Org chart:** the "No manager" drop target is absent when that group is empty, with no hint — a line to say?
3. **Reports:** the share note "won't see who is behind the numbers, only the totals" — the approved words say
   "only the totals" where the reader also gets groups; keep or reword? "Who it's for" in the quick change offers
   Everyone and saved people only — richer options? An empty *Overdue tasks* report says "No onboarding or offboarding
   has been finished yet", which is wrong for "nothing overdue" — a sentence of its own?
4. **Flows:** the picked icon tile — accent-muted (measurements) or accent-subtle (spec text)?
5. **Attendance:** the time field is 36 high, radius 8 like every product field, the frame 40/10 — which? A day of
   leave reads "{Weekday} isn't a working day" like a weekend — a sentence of its own? The export icon: D1 draws
   Share05, H1 Upload04 (kept) — which? Settings › Salary (the pay period's first day) has no frame.
6. **Home:** *Finish your profile*'s button says "Start" — the word?
7. **The draft screens** `settings-attendance-who-logs` and `data-retention` are built on the drafts and wait for
   their frames.
**Blocks:** nothing

## Q-83 — Forms: what the package does not settle · forms-* · from code · 2026-12-14
Taken in: `handoffs/2026-12-14-forms/`, the eleven `screens/forms-*`. Each has a default we build meanwhile. Items 3, 4
and 7 were answered by the package of 15 Dec (`handoffs/2026-12-15-forms-additions/`); item 5 waits for the Lifecycle round.
1. **A sending's name.** Sent and Answers show "Team pulse · December", the Forms page "Team pulse". The rule?
   Recommended: the form's name, plus " · {Month}" only when the same form was sent before.
2. **Profile field questions.** Fill-in draws a radio list — so only choice fields (department, T-shirt size…)?
   Or any field, with its own input (text, date)? Recommended: any field the profile shows, its own input. And the
   answer is written even where the person can't edit that field themselves — recommended yes, journaled "from {form}".
5. **Lifecycle template → pick a form** is not drawn (the Lifecycle redesign is later). Recommended meanwhile: in
   today's task window, a form picker (the field is the search) with Edit form · New form under it.
6. **Who sees Profile › Forms** for a form sent by hand, not from a process: the person, admins — and whoever has
   "see answers" in Forms? Recommended: yes, and the person's manager no.
8. **Automations "Send a form"** — the step exists but waits for this module. Connect it (a form picker in the step,
   sent as the automation)? Recommended: yes, with the next Automations round; not drawn.
9. **Remind {n} people** when some were reminded today — n counts only those who can be reminded? Recommended: yes;
   when nobody can be today, the item is left out.
10. **Starter forms** — the list per category (`TASKS-forms.md` asks for it). We propose: Onboarding — Welcome
    survey, IT setup preferences, First month check-in; Offboarding — Exit interview; Feedback — Team pulse, Manager
    feedback; Requests — Equipment request; Events — Event sign-up; Personal — Personal details update.
**Blocks:** nothing — defaults above until answered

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
