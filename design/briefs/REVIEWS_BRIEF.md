# Brief: Performance reviews

**From the owner's side, 2026-11-27. Input for a redesign, not a spec.** Everything under "What exists" is built
and was walked in the app (2026-11-03 to 2026-11-14). The redesign may move, merge and redraw anything, but it must
keep every capability, rule and state listed here. Each screen is still drawn into `screens/<name>/spec.md` by
`../HANDOFF.md`.

How to read it — as `SCREENS_BRIEF.md`: **What exists** (built, the screen can show it today), **Decided** (the
owner's answers; draw to them), **States to draw** (every state the code can produce), and **> Note for the
designer** (a call left to you). Quoted words are the ones on screen today, from `messages/en/reviews.json`.

## The idea in one paragraph

HR builds **forms** (questionnaires), then runs a **review cycle** for a set of people. A cycle contains up to four
**kinds** of review — self, manager, peer, upward — each with its own form and its own dates. Launching it asks
every reviewer for their review and puts a task in their Tasks. Reviewers write; the manager's review carries the
**rating**. HR may **calibrate** ratings across managers. The result is **shared** with the person reviewed, who
**acknowledges** it. The person reviewed never sees peer reviews.

## Where it lives

**Reviews** in the main sidebar, open to everybody. One heading, "Reviews", over up to three tabs, each behind its
own right:

| Tab | URL | Who sees the tab | Subtitle on screen |
|---|---|---|---|
| Overview | `/reviews` | holders of Review Cycles (view) | "Every review cycle, and who has written what." |
| My reviews | `/reviews/me` | everybody | "The reviews you are asked to write, the ones shared with you, and your people's." |
| Forms | `/reviews/forms` | holders of Review Forms (view) | "The questionnaires a review cycle asks its reviewers to fill in." |

With only one tab visible (an ordinary employee), the tab strip is not drawn. Pages below a tab have the screen to
themselves:

| Page | URL |
|---|---|
| A form's editor | `/reviews/forms/[id]` |
| A new cycle (the builder) | `/reviews/cycles/new` |
| A cycle — the builder while it is a draft or a template, the run page once launched | `/reviews/cycles/[id]` |
| Writing a review | `/reviews/write/[id]` (and `/reviews/write/by-task/[taskId]`, a redirect from a task) |
| Nominating or approving peers | `/reviews/nominations/[id]` |
| A person's packet (their reviews in one cycle) — also the "Approve review" page | `/reviews/packets/[id]` |
| A calibration session | `/reviews/calibrations/[id]` |
| A step's task (nominate, approve peers, approve review) | `/reviews/steps/by-task/[taskId]`, a redirect |
| The person profile's **Reviews** tab | `/organization/people/[id]/reviews` |

Reviews also appear outside the area: the reader's **Tasks** and the Home **My tasks** widget (every review and step
is a task), the **inbox** (notifications), the profile's "waiting on you" strip (a review the reader is to write
about this person), **Automations** (the step "Start a review"), **Settings → Templates → Review forms** (the
library), and **Reports** (rating measures). They are not in quick search, the People table or the directory.

## Who can do what

Three rights, set per role in Settings → Roles. The Admin and System Owner roles hold all three company-wide.

| Right (as named in Roles) | Actions | What it allows |
|---|---|---|
| Review Forms | view, edit, manage | See, write, duplicate, archive and delete forms. Company-wide. |
| Review Cycles | view, manage | View: see every cycle and its **progress** (who has submitted, who is overdue), never content, and the completion figures. Manage: create, launch, run, close, calibrate, share on a manager's behalf, export. Company-wide. |
| Review Results | view (scoped: own, team, department… as other rights) | Read what was written and the ratings about the people in scope — never an anonymous author. |

Without any right, a person still: writes the reviews they are asked for, nominates their peers, approves what they
are asked to approve, reads their own shared reviews and acknowledges them, and — as a line manager — reads and
shares their people's reviews. "Running a cycle" and "reading what people wrote about each other" are deliberately
separate rights.

> Note for the designer: a cycle runner without Review Results sees progress but no ratings and no answers. Every
> rating figure on the Results tab and in calibration counts only the people the reader may read, and says so
> ("Ratings are shown only for people whose results you can read.").

## What exists

### 1. Forms

A form is a company-owned questionnaire: an **Introduction**, then **sections** ("Section heading", "Text under the
heading") and **questions**. Each question has a text, an optional "Guidance for the reviewer", a required flag, and
an answer type:

"Rating", "Long text", "Short text", "One choice", "Several choices", "Yes or no", "Number", "Date".

- **Rating** is answered on the cycle's scale, "with room for a comment". At most one rating per form is the
  **overall** rating: "The manager form's overall rating becomes the person's rating for the cycle."
- **Mentions**: typing `@` in a question or the introduction offers `@subject`, `@subjectFullName`, `@manager`,
  `@cycle`; tokens are painted on a coloured background in the editor and replaced by real names wherever the
  question is shown. A missing name reads as a description ("their manager"). Old forms with
  `{subjectFirstName}` still work.
- **Preview** shows the form as a reviewer would see it, with sample names.
- **Add form**: "Start from" a "Blank form" or one of the library's three forms (Self, Manager with an overall
  rating, Peer); one added before is flagged "Added here before".
- Duplicate, archive (read-only, cannot be chosen), unarchive, delete. A form a draft cycle uses cannot be deleted.
- Saved whole; refused until every entry is finished, which is marked only after a save was tried. Unsaved changes
  ask "Leave without saving?".
- A launched cycle keeps its own copy of each form: editing a form never changes a running cycle.

### 2. A cycle and its life

**Statuses**: "Draft" → "Active" → "Closed". A **template** is a fourth state of sorts: a draft that is never
launched, marked "Template".

**The builder** (draft or template), in sections:

- **Basics** — the name.
- **Who takes part** — the People table's filters, read once at launch, and "Hired on or before".
- **Reviews** — a switch per kind; each with "Form", "Opens on", "Due on". Peer adds "Who chooses peers"
  ("Whoever runs the cycle chooses" or "The person nominates, their manager approves", with two dates), "Fewest
  peers", "Most peers", "Peer reviews per reviewer" (a soft cap), "Anonymous" and its "Anonymity threshold".
  Upward has only its threshold.
- **Rating scale** — labelled points, five by default ("Well below expectations" … "Exceptional"). It belongs to
  the cycle.
- **Results** — "The manager shares" (default) or "Released on a date"; "Approval of the manager review": "No
  approval", "The manager's manager" or "A named person".
- Actions: "Save draft", "Launch", and "Cycle actions": duplicate, "Repeat…", "Save as template", delete.

**Launch** opens a preview, "Launch cycle": people and reviews per kind, who the hire date left out, **blockers**
("Fix these to launch": no kind, a missing or archived or empty form, a missing date, approver or release date,
nobody matching) and **warnings** ("Before you launch": people with no manager, too few peers or reports for the
threshold). After launch only dates can change.

**Duplicate, repeat, templates.** Duplicate makes a "(Copy)" draft. "Repeat cycle" moves every date by N months,
previewing each, and renames a period ("H1 2026" → "H2 2026"). "Save as template" keeps a dateless copy; then "Add
cycle" becomes a menu: "Blank cycle" or "From a template".

**Closing** is by hand only ("Close cycle"): open reviews are withdrawn, their tasks cancelled, written ones stay,
open calibration sessions close. "A closed cycle cannot be reopened."

### 3. Who takes part, and how peers are chosen

- **Self** — every participant reviews themselves.
- **Manager** — the participant's manager **as at launch** (a snapshot). No manager, no manager review.
- **Peer** — either the runner picks them after launch ("Choose peers" on the run page; each is asked at once), or
  the person **nominates** them and their manager **approves** (remove, add, approve). The nominee picker searches
  every active colleague; the person and their manager cannot be chosen. **Nominations nobody approves by the
  approval date stand as sent** ("Nobody approved by the approval date, so the nomination stood as sent."). A
  person with no manager has their nomination approved by the cycle's owner. A peer may **decline** with a reason;
  the runner is told.
- **Upward** — every direct report at launch reviews their manager, always anonymously.

### 4. Writing a review

The writing page: the form with names filled in, "due {date}", "{answered} of {total} answered", saved as the
reviewer types ("Draft saved"); "Submit" needs every required answer. Anonymous kinds say "Your name is not shown with
this review, to anybody."; a peer may "Decline".

The **manager** writes beside an **Already in** panel: the self, peer and upward reviews of the person, as far as
the threshold allows. Submitted self and peer reviews are final; a manager review changes only after sharing, as an
update ("Update and share again") the person must acknowledge again.

### 5. Approval of the manager review (optional, a cycle setting)

A submitted manager review is "Awaiting approval"; the approver gets an "Approve review" task, reads the packet as
the manager does, and chooses "Approve" or "Send back" with a required comment; the review reopens with it ("Sent
back for changes"). An approver who cannot (gone, or the writer) is replaced by the cycle's owner; if nobody can, it
is approved as it stands. An update after sharing is not approved again.

### 6. Sharing and acknowledgement

A person's **packet** holds their self review, the manager review and the rating — plus upward reviews about them
if they manage people, anonymous and over the threshold. **Never peer reviews.**

- "The manager shares": the manager previews the packet and presses "Share with {name}". HR (Review Cycles manage)
  may "Share on the manager's behalf"; the person is told the same way.
- "Released on a date": every packet whose manager review is in (and approved) is shared that day; late ones on
  arrival. A shared review cannot be unshared.
- The person reads it under **My reviews → About me** and presses "Acknowledge", with an optional comment for the
  manager: "Acknowledging says you have read it — not that you agree."

Participant statuses: "Collecting" → ("Awaiting approval") → "Shared" → "Acknowledged"; or "Removed".
Review (assignment) statuses: "Nominated", "Not submitted", "Overdue", "Submitted", "Declined", "Handed on",
"Withdrawn".

### 7. Running a cycle — the run page

Header facts (submitted "{count} of {total}"), "Edit dates", "Close cycle", and five tabs:

- **By person** — manager in this cycle, each kind's state, peers "{count}/{min}–{max}", nomination and approval
  state, rating (to result readers), and flags: "Left the company", "No manager review", "Manager changed since
  launch — now {name}", "Fewer peers than the anonymity threshold…". "Person actions": choose peers, share on
  behalf, "Remove from cycle". "Review actions": "Send a reminder" (once a day), "Hand to someone else" (the draft
  goes along; not for upward), "Withdraw".
- **By reviewer** — assignments, submitted, overdue, next due, "Left".
- **Calibration** — sessions (below).
- **Results** — completion by kind and by department, "Rating distribution", "Ratings by manager", and "Export
  {people}" (CSV or XLSX, one row a person, ratings and dates, no answers; needs Review Cycles manage).
- **Settings** — the launched setup, read-only. Edited dates move their tasks and reminders.

### 8. Calibration and the 9-box

On an active cycle, "Add session" picks all participants or a filtered set (read once). The session page
(`/reviews/calibrations/[id]`) has two tabs:

- **Table** — person, department, manager, status, "Manager rating", "Final rating", "Potential". "Change rating"
  asks for a new point and a required reason ("Read by the manager, the approver and HR. Never shown to {name}.").
  Potential is "Low", "Medium" or "High".
- **9-Box** — performance (final rating in thirds: low, mid, high) × potential. Dragging a card sets its potential
  only, within its own performance row; a select on each card is the keyboard way. People with no potential or no
  rating wait in "Unplaced".

Only people not yet shared can change ("Read-only: their review was already shared…"). Calibrating never approves
or shares. "Close session" freezes it. The manager, approver and result readers read "Calibrated from 4 by Hana: …";
**the person never learns their rating was calibrated, nor their potential** — though they do read the overall
answer their manager wrote.

### 9. What each person sees, and when

| Reader | Self review | Peer reviews | Upward reviews | Manager review and rating | Calibration, potential |
|---|---|---|---|---|---|
| The person reviewed | their own, always | **never** | about them, anonymous, once shared and over the threshold | once shared | never |
| Their manager in the cycle | once submitted | once submitted; names unless anonymous; held back below the threshold | about the person, anonymous, over the threshold | their own | yes |
| Their line manager, if somebody else was the cycle's manager | once shared | never | — | once shared | never |
| The approver | as the manager | as the manager | as the manager | yes | yes |
| A peer or upward reviewer | — | only their own | only their own | — | — |
| Cycle runners (Review Cycles) | progress only | progress only | progress only | progress only | — |
| Result readers (Review Results, in scope) | yes | yes, never an anonymous author | yes, anonymous | yes | yes |

**Anonymity.** Set per peer kind before launch; upward is always anonymous. The threshold (default 3, from 2 to 10)
holds anonymous reviews back from **every** reader until that many are in: "2 anonymous peer reviews are in and held
back to keep its writers anonymous — shown once there are 3." No screen ever shows an anonymous review's author, HR
included; the progress table does show who has submitted.

### 10. My reviews (`/reviews/me`)

- **To do** — "To write" (each review, "{cycle} · due {date}", "Write your review") and steps ("Nominate peers",
  "Approve peers", "Approve review" — "For your review" / "For {name}"). Empty: "All caught up".
- **Written** — submitted reviews ("{cycle} · submitted {date}").
- **My team** — for managers: each report's packet with progress marks ("Self", "Peers {submitted}/{total}",
  "Yours") and "Review and share".
- **About me** — shared packets: "Shared {date} — waiting for you to acknowledge" or "Acknowledged {date}".

### 11. The profile's Reviews tab

Shown only to the person, their line manager and Review Results holders. One line per cycle: cycle, rating with its
label ("Rating 4 · Above expectations"), "Shared {date}" or "Not shared yet", opening the packet. Each reader sees
only what the table above allows.

### 12. Tasks, reminders, notifications

Every review is a task; so are the three steps. A review task is reminded **two days before** its due date, **on**
the due date, and its cycle's owner is told **three days after**. Step tasks carry a date and no reminders. A
submitted review closes its task; a withdrawn one cancels it. Notifications (in the inbox, and by email; none can be
switched off):

- **To the reviewer**: "Reviews to write" (launch), "A review for you", "Review due soon", "Review due today",
  "Your review is waiting" (a runner's reminder).
- **To the cycle's owner**: "Review overdue", "Peer review declined".
- **To the manager**: "Self review in", "Review acknowledged", "Your review was approved", "Your review was sent
  back".
- **To approvers**: peers to approve, "A review to approve".
- **To the person reviewed**: "Your peers were approved", "Your review is ready", "Your review was updated".

Calibration notifies nobody. Every change is recorded in the Logs page under the Reviews module.

### 13. Automations

An automation step **"Start a review"** starts a one-person review for the rule's person: a "Review form", a
"Reviewer" (their manager by default, or another person) and "Due" so many days "after it starts" (14 by default).
It becomes a small cycle of its own, named "<form> — <person>", with a single manager-type review that the reviewer
writes and then shares. A probation review at 90 days is the case it was built for. The step is offered only to an
author who may manage cycles; an archived or deleted form stops the rule.

### 14. Reports

The Reports engine offers three review measures — average final rating, average manager rating, reviews shared —
under Review Results. Peer and upward answers are never in a report.

### 15. When people and the organisation change

- **A reviewer or the person reviewed leaves**: open reviews are withdrawn; "Left" / "Left the company".
- **An approver leaves**: their approvals pass to whoever the cycle would choose now, or the owner.
- **The manager changes mid-cycle**: the cycle keeps the launch manager and flags the change; the runner hands the
  review on, draft included, and the new reviewer shares. A review the old manager submitted reads "Written by a
  previous manager".
- **A person is deleted**: reviews they wrote stay under their name; reviews about them go with them.
- **Removed from a cycle**: reviews not yet in are withdrawn; what was written stays, read-only.

## Decided, not built

- **Retention** of reviews is a company setting defaulting to the personnel file's; until set, nothing is deleted.
  No setting exists yet.
- Whether reviews are in a paid plan tier is open (go-to-market work).

## States to draw

- **Overview**: loading; empty ("No review cycles yet"); closed view empty; drafts, active, closed and **Templates**.
- **Forms**: none; archived; no questions; an unfinished question after a failed save.
- **Builder**: no forms at all; a form archived since ("{name} (Archived)"); anonymity off (no threshold); a
  threshold above the most peers; a template (no Launch).
- **Launch preview**: clean; warnings; blockers (Launch disabled).
- **Run page**: "Nobody takes part"; "Nobody has a review to write"; every person flag; closed (read-only).
- **Writing**: draft; required missing; submitted; sent back with its comment; anonymous; cycle closed; "This
  review is no longer yours to write."
- **Nomination**: nobody chosen; outside the range; waiting for the approver; approved; stood without approval.
- **Packet**: manager review not in; waiting for approval; ready to share; shared; acknowledged; updated; held back.
- **Calibration**: no sessions; nobody the reader may read; some people hidden; read-only rows; closed;
  "Unplaced" full and empty.
- **My reviews, profile tab, Results**: each empty; ratings hidden for some people.
- **Errors**: a failed list or panel shows the standard error panel in its place; a refused action ("A reminder was
  already sent today.") arrives as the sliding error card.

> Note for the designer: My reviews, the packet and the profile tab all show "a person's reviews in one cycle" to
> different readers. One packet layout whose sections appear or not by reader would keep the visibility rules
> readable.

## Known gaps

- **No phase closing and no automatic closing.** A cycle closes only by hand; a kind cannot be closed early on its
  own.
- **A manager change is not followed automatically** — only flagged for the runner to hand on.
- **Peer and upward answers are never aggregated.** Above the threshold they are shown as written, one by one.
- **Rating averages across cycles with different scales** are averaged as they are (reports).
- **Calibration and the 9-box drag** were checked through the API; the drag itself was not driven in a browser.
- **What a narrowed role sees** (Review Results on a team only) has not been walked.

## Not in the product

Goals and OKRs, 1:1 meetings, and continuous feedback (praise, ad hoc notes) were designed and then put aside as too
much for now. Nothing of them exists; do not draw them into this area. Signing a review (e-signature) is not part of
acknowledgement either.
