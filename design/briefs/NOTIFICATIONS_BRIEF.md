# Brief: the company's catalogue of notifications

**From the owner's side. Input for drawing, not a spec.** One screen is asked for: `settings-notifications`, § 8. It is drawn into
`screens/<name>/spec.md` by `../HANDOFF.md` and built only when its spec says `status: ready`. § 5 is what it shows, § 1 its words; the numbers are
the ones other documents point to.

The inbox, *Waiting on you*, the emails, the unsubscribe page, *Emails sent* and the preferences are drawn and built: `../screens/inbox`, `inbox-history`,
`notification-emails`, `unsubscribe-page`, `emails-sent`, `my-preferences`. What is left of the inbox is the stack on a phone, `../screens/inbox-phone`.

---

## 1 · The words the product uses

| Word | Means | Why a designer cares |
|---|---|---|
| **Notification** | One line in one person's inbox | The unit of everything here |
| **Type** | What kind of line it is (§ 5) | Each has its own title, text, icon and destination |
| **Category** | One of seven groups of types: *Approvals*, *Org changes*, *Policies*, *Documents*, *Tasks*, *System*, *Company news* | The rows of the preferences table |
| **Mandatory** | A type that cannot be turned off. **Everything that asks you to act is mandatory**, and so is security | A switch locked on |
| **Muting right** | Whether a person may turn a category off at all is a right in Roles & Access (`NOTIFICATION.<category>` *Manage*) | A switch can be locked because of the person's role, not the type: "Managed by your organization" |
| **Channel** | *In the app* or *By email* | The two columns of the preferences table. **An email is a copy of an inbox line**: a line turned off in the app is not emailed either |
| **Now / Daily / Never** | How a type is emailed: at once, in the one daily email, or not at all | § 5 |

**Who is told — three rules for every type.** The person it happened to; **never the person who did it** (nobody is
told about their own act); never a draft (a person not yet invited cannot sign in).

---

## 5 · Every notification — what happened, who is told, can they turn it off

The types, grouped by area and in the order things happen. Some types are sent on several
occasions; each occasion is its own row. Where nobody is told, § 5.11 says so.

**Newer than these tables**, by their titles today; before drawing, ask in `../QUESTIONS.md` for their rows: *Day in lieu*, *A signer can no longer sign*,
*Form to fill in*, *Reminder: form*, *You were mentioned*, *Add your home address*, *A due date moved*, *You now run {n} processes*, *New people report to
you*, *Planned policy change not made*, *Waiting requests are over the limit*, *An app was connected to your account*, *An integration stopped working*,
*The assistant’s budget is running low*, *Trial extended*, *Log your hours*, *Overdue: time off waits for your answer*, *Time off on your team*, *Time off
approved without you*, *Time off added for you*, *Your time off changed*, *A profile change you answered*, *You finished your profile*. Some titles changed too: *Job changed*, *Flow failed*, *Flow paused*, *Flow stopped waiting*.

**How to read the columns**

- **Notification** — the line's title in the inbox (its text is in `messages/en/notifications.json`, `presenter.*`).
- **Who gets it** — after the three rules of § 1: never the person who did it, never a draft.
- **In the app — can they turn it off?**
  - **No** — mandatory: always delivered.
  - **Yes** — anyone may turn it off (with the seeded roles; the categories *Org changes*, *Policies*, *Documents*,
    *Company news*).
  - **Owner** — only a System Owner may turn it off (with the seeded roles; the categories *Approvals*, *System*). For a
    default employee it is always on. Who may mute a category can be changed in Roles & Access.
- **Email** — *Now*, *Daily* (the one daily email) or *Never*, and whether it can be turned off on its own:
  - **fixed** — it goes whenever the inbox line is there (it asks to act, or is about security);
  - **can turn off** — by the same person who may turn the app line off.
  - Turning a category off in the app stops its emails too: an email is never sent for a line the inbox does not hold.
- **Acts / Opens** — buttons in the row; where a click goes.

### 5.1 Time off — leave requests (category *Approvals*)

| What happened | Notification | Who gets it | App: turn off? | Email | Acts / Opens |
|---|---|---|---|---|---|
| A person asks for time off (or somebody asks on their behalf) | **Time off approval requested** | The approvers of the first step. In a strict order — only the first; "all at once" — all of them. Plus each approver's active delegate. If the chain finds nobody — the people who may decide on this person's leave | No | Now · fixed | Approve · Reject / the request |
| An approver signs, and the strict order moves to the next step | **Time off approval requested** | The next step's approvers and their delegates; the one who signed gets nothing new | No | Now · fixed | Approve · Reject / the request |
| The last approval needed is given | **Time off approved** | The requester | Owner | Now · can turn off | — / own leave |
| An approver rejects the request | **Time off rejected** (with the reason) | The requester | Owner | Now · can turn off | — / own leave |
| The requester (or somebody) withdraws a request still waiting | **Time off cancelled** | Every approver involved, minus whoever withdrew it | Owner | Daily · can turn off | — / the person's leave |
| The requester asks to cancel an approved request | **Cancellation requested** (with the reason) | Every approver in the chain and their delegates; with no chain — the people who may decide on this person's leave | No | Now · fixed | Approve cancellation · Decline / the person's leave |
| An approver approves the cancellation | **Cancellation approved** | The requester | Owner | Now · can turn off | — / own leave |
| | **Time off cancelled** | The other approvers, minus the one who approved it | Owner | Daily · can turn off | — / the person's leave |
| An approver declines the cancellation | **Cancellation declined** | The requester | Owner | Now · can turn off | — / own leave |
| Somebody else ends an approved absence unasked — an administrator, a termination's settlement | **Time off cancelled** | The requester | Owner | Now · can turn off | — / own leave |
| | **Time off cancelled** | The approvers involved, minus whoever ended it | Owner | Daily · can turn off | — / the person's leave |
| A person delegates their approvals to somebody for a period | **Approvals delegated to you** | The delegate | Owner | Now · can turn off | — / `/preferences` |

### 5.2 Time off — entitlement (category *Policies*)

| What happened | Notification | Who gets it | App: turn off? | Email | Acts / Opens |
|---|---|---|---|---|---|
| A leave policy is given to a person — by hand, or by a rule (a future-dated one when it starts) | **Leave policy assigned** (the policy, from which date) | The person | Yes | Daily · can turn off | — / own leave |
| A person's leave policy ends — by hand or by a rule | **Leave policy ended** | The person | Yes | Daily · can turn off | — / own leave |
| Somebody adjusts a person's balance by hand | **Balance adjusted** (by how much, why) | The person | Yes | Daily · can turn off | — / own leave |
| A holiday or a work schedule changes and a request's days are re-counted | **Time off re-priced** | The requester | Yes | Daily · can turn off | — / own leave |
| Carried-over days will burn in 30 days | **Carried-over days expire soon** | The person | Yes | Daily · can turn off | — / own leave |

### 5.3 Public holidays (category *Policies*)

| What happened | Notification | Who gets it | App: turn off? | Email | Acts / Opens |
|---|---|---|---|---|---|
| A country's holidays changed at the source and went into the company's calendar by themselves | **Public holidays of {country} changed** | Whoever may change holiday calendars, one line per country | Yes | Daily · can turn off | — / the calendar, with the changed days marked |

### 5.4 Where a person sits (category *Org changes*)

| What happened | Notification | Who gets it | App: turn off? | Email | Acts / Opens |
|---|---|---|---|---|---|
| A role is given to a person — by hand or by a rule | **Role assigned** | The person | Yes | Daily · can turn off | — / their profile |
| | **Role holders changed** (*System*; one line per change, counting a batch) | Every Admin (the owners when nobody holds Admin; the owners too when the role is System Owner) but the actor and the person. Not for the company's default role | Owner | Now · fixed | — / the role |
| A role is taken from a person | **Role removed** | The person | Yes | Daily · can turn off | — / their profile |
| | **Role holders changed** (*System*) | As above | Owner | Now · fixed | — / the role |
| A person's manager is set, changed or removed | **Manager changed** | The person | Yes | Daily · can turn off | — / their profile |
| A manager is terminated and their reports move up | **Manager changed** | Each report moved | Yes | Daily · can turn off | — / their profile |
| A person is added to a department or a team — by hand or by a rule | **Added to a Department** / **Added to a Team** | The person | Yes | Daily · can turn off | — / their profile |
| A person is taken out of a department or a team | **Removed from a Department** / **Removed from a Team** | The person | Yes | Daily · can turn off | — / their profile |
| A person's position (job) changes | **Position changed** | The person | Yes | Daily · can turn off | — / their profile |
| A person is created with a first day still ahead; and on the morning of that day | **Somebody joins your team** / **Somebody starts today** | The person's manager | Yes | Daily · can turn off | — / the person |
| A termination is recorded; and on the morning of the last working day | **Somebody leaves your team** / **A last day today** | The person's manager | Yes | Daily · can turn off | — / the person |

### 5.5 Access and security (category *System*)

| What happened | Notification | Who gets it | App: turn off? | Email | Acts / Opens |
|---|---|---|---|---|---|
| A role's permissions or field access are changed | **Role access changed** | Every Admin (the owners when nobody holds Admin) but the actor | Owner | Now · fixed | — / the role |
| A person's account is locked after failed sign-ins | **Account locked** | The person's manager, and everyone who may block this person. *The person themselves gets an email, not an inbox line* | No | Now · fixed | — / the person |
| MFA is reset for somebody; the company's MFA rule changes; the SSO connection is changed; a SCIM token is issued; the identity provider's group-to-role mapping changes; SCIM was refused blocking somebody | **Login security changed** | Every Admin and every System Owner | No | Now · fixed | — / the person or Settings → Login and SSO |
| A scheduled invitation could not be sent | **Invitation not sent** | Whoever scheduled it | No | Now · fixed | — / the person |
| A role scheduled from a later day was not given on the day (the scheduler may no longer give it) | **Role not given** | Whoever scheduled it | No | Now · fixed | — / the person |

### 5.6 Documents and signing (category *Documents*)

| What happened | Notification | Who gets it | App: turn off? | Email | Acts / Opens |
|---|---|---|---|---|---|
| Somebody else uploads a document to a person's file, visible to the person | **Document added** | The file's owner | Yes | Daily · can turn off | — / their documents |
| A document's last valid day is near (the category's reminder) | **Document expires soon** | The owner (if the document is visible to them) and the document's keepers | Yes | Now · fixed | — / the person's documents |
| A document's last valid day has passed | **Document expired** | The same | Yes | Now · fixed | — / the person's documents |
| Somebody asks a person to upload a document | **Document requested** | The person asked (or the one chosen to upload it) | No¹ | Now · fixed | — / `/tasks` |
| The requested document is uploaded | **Document uploaded** | Whoever asked for it, unless they uploaded it themselves | Yes | Now · can turn off | — / the person's documents |
| A document is sent for signature; it becomes a signer's turn; a signer is reminded | **Signature requested** | Each signer asked now (the sender too, if they sign) | No¹ | Now · fixed | — / the signing screen |
| Everybody has signed | **Signed by everyone** | The sender, and the person the document is about (if visible to them) | Yes | Daily · can turn off | — / documents |
| A signer declines | **Signature declined** | The sender | Yes | Now · fixed | — / documents |
| Nobody signed by the deadline | **Not signed in time** | The sender | Yes | Now · fixed | — / documents |
| The sender cancels the signing | **Signing cancelled** | The signers already asked | Yes | Now · can turn off | — / documents |
| A report or a saved People view is shared with a person, or with their team, department or role | **Shared with you** | Each person the share reached, not whoever shared it | Yes | Daily · can turn off | — / People for a view; nothing yet for a report (no screen) |

¹ Since 2026-11-18 these two go quiet when done and therefore cannot be turned off — until then a default employee
could turn off a request to sign by turning off *Documents*.

### 5.7 Lifecycle processes — preboarding, onboarding, offboarding (category *Tasks*, and *System*)

| What happened | Notification | Who gets it | App: turn off? | Email | Acts / Opens |
|---|---|---|---|---|---|
| A process starts | **A task for you** / **Tasks for you** (with how many) | Each assignee with an open task, once per process, minus whoever started it | No | Now · fixed | — / `/tasks` |
| A waiting task opens (its condition is met) | **A task for you** | The task's assignee | No | Now · fixed | — / `/tasks` |
| A task is added to a running process, or given to somebody else | **A task for you** | The new assignee | No | Now · fixed | — / `/tasks` |
| A task's date comes and it is still open | **A task is due** | The assignee | No | Now · fixed | — / `/tasks` |
| Three days after the date, still open | **A task is overdue** | The process manager | No | Now · fixed | — / the process |
| Somebody comments on a task | **A new comment** | The assignee and the process manager, not the author | No | Daily · fixed | — / `/tasks` or the process |
| A scheduled step of a process fails (e.g. sending the invitation) · *System* | **A preboarding / onboarding / offboarding step failed** | The process manager | No | Now · fixed | — / the process |
| An onboarding or offboarding is completed — not cancelled; a preboarding hands over and tells nobody | **Onboarding finished** / **Offboarding finished** · *Org changes* | The process manager and the person's manager, not whoever closed it | Yes | Daily · can turn off | — / the process |

### 5.8 Automations (categories *Tasks* and *System*, all mandatory)

| What happened | Notification | Who gets it | App: turn off? | Email | Acts / Opens |
|---|---|---|---|---|---|
| An automation's "Send a notification" step runs (or its test is sent) · *System* | **the automation's own title and text** | The people the step names | No | Now · fixed | — / the person or their documents |
| An automation's "Create a task" or "Request approval" step runs; an approval is escalated to somebody | **A task for you** | The task's or approval's assignee | No | Now · fixed | — / `/tasks` |
| An approval is still waiting and the automation reminds | **An approval is waiting for you** | The approver | No | Now · fixed | — / `/tasks` |
| An automation is paused (e.g. its author lost the right) · *System* | **Automation paused** | The author; the automation admins too when the author cannot act | No | Now · fixed | — / the automation |
| An automation's run fails · *System* | **Automation failed** | The same | No | Daily · fixed | — / the run |
| A "Wait until" step gives up · *System* | **Automation stopped waiting** | The people the step names | No | Daily · fixed | — / the run |

### 5.9 Performance reviews (category *Tasks*, all mandatory)

| What happened | Notification | Who gets it | App: turn off? | Email | Acts / Opens |
|---|---|---|---|---|---|
| HR launches a review cycle | **Reviews to write** | Every reviewer in it | No | Now · fixed | — / `/reviews/me` |
| A review is assigned or reassigned to a person | **A review for you** | The reviewer | No | Now · fixed | — / the review |
| Two days before a review's due date, still open | **Review due soon** | The reviewer | No | Now · fixed | — / the review |
| The due date comes, still open | **Review due today** | The reviewer | No | Now · fixed | — / the review |
| HR nudges a reviewer | **Your review is waiting** | The reviewer | No | Now · fixed | — / the review |
| The due date has passed, still open | **Review overdue** | The cycle's owner | No | Daily · fixed | — / the cycle |
| A peer declines to write a review | **Peer review declined** | The cycle's owner | No | Now · fixed | — / the cycle |
| A person submits their self review (not for anonymous kinds) | **Self review in** | Their manager | No | Daily · fixed | — / `/reviews/me` |
| A manager submits a review that needs approval; the approver changes | **A review to approve** | The approver | No | Now · fixed | — / the packet |
| The approver approves it | **Your review was approved** | The manager | No | Daily · fixed | — / the packet |
| The approver sends it back | **Your review was sent back** | The manager | No | Now · fixed | — / the review |
| The review is shared with the person reviewed | **Your review is ready** | The person reviewed | No | Now · fixed | — / the packet |
| A shared review is changed | **Your review was updated** | The person reviewed | No | Now · fixed | — / the packet |
| The person acknowledges their review | **Review acknowledged** | The manager | No | Daily · fixed | — / the packet |
| Peers are nominated and need approval; the approver changes | **Peers to approve** | The approver of the peer list | No | Now · fixed | — / the nomination |
| The peer list is approved | **Your peers were approved** | The person reviewed | No | Daily · fixed | — / the nomination |

### 5.10 Company hub (categories *Tasks* and *Company news*)

| What happened | Notification | Who gets it | App: turn off? | Email | Acts / Opens |
|---|---|---|---|---|---|
| A must-read page is published, a new version asks again, or a person joins its audience · *Tasks* | **A page needs your yes** | Everyone in the page's audience who has not agreed | No | Now · fixed | Agree³ / the page |
| The *Agree by* date is near (the hub's setting, days before) · *Tasks* | **Agree soon** | Those who have not agreed | No | Now · fixed | Agree³ / the page |
| An editor presses *Remind* · *Tasks* | **A reminder to agree** | Those who have not agreed | No | Now · fixed | Agree³ / the page |
| The *Agree by* date passed (if the hub asks to tell managers) · *Company news* | **A must-read deadline was missed** | The managers of those who missed it | Yes | Daily · can turn off | — / *Manage hub* |
| A news post is published with *Notify people* ticked · *Company news* | **Company news** ("{author} posted "{title}".") | The post's audience, minus the author | Yes | **Never** | — / the post |

³ Decided as *Agree* in place, but the hub's own rule says the page is read first — the owner decides which wins;
today the line opens the page.

### 5.11 What happens and tells nobody

On purpose — **do not draw a line for these**:

- **Time off:** accruals and renewals of a balance; a request edited; anything about policies themselves (created,
  renamed, archived…); a delegation changed or removed.
- **A person's own security:** password, email address, MFA switched on or off, a new device — these are **emails
  only**, never an inbox line (decided, C2: if the account was taken, the inbox is read by whoever took it).
- **People:** a person created, edited, their attributes changed, archived, deleted; a status changed.
- **Things moved in bulk where the journal records only a count:** a department or team archived with its members
  moved, a position archived with its holders cleared, a role deleted with its holders, what a termination ends.
- **Documents:** downloaded, renamed, moved, deleted, restored, starred; folders, categories, templates.
- **Processes:** a template edited; a process cancelled, archived, deleted; a task completed or cancelled; a questionnaire submitted; a file uploaded to a task.
- **Automations:** created, edited, published, turned on or off, archived; a step skipped; an approval decided; a run
  cancelled or retried.
- **Reviews:** forms; a cycle created, edited, closed; calibration.
- **Hub:** a page or section edited or published (other than must-read); a post edited, scheduled, unpublished; a page
  agreed (nobody is told when somebody agrees).
- **Whole areas:** attendance, attributes, the job catalogue, org structure editing, import and export, company
  settings and appearance, calendar feeds, reports (other than "shared with you"), a share's permission changed.

---

## 8 · Notifications for the company (Settings → Automation → *Notifications*)

### What exists

A *Coming soon* page. Behind it, everything in § 5 is a catalogue in code.

### Decided

- **A read-only catalogue** — every type: what triggers it, who gets it, category, mandatory or not, how it is emailed
  — **with a preview of the inbox line and the email** as the recipient sees them.
- **No company-level switches** (EM9): a company cannot turn a category's email off for everyone, nor force on what a
  person may mute. Who may mute a category is already a right in Roles & Access — the page links there.

### States to draw

- the catalogue grouped by area (§ 5's grouping) or by category — your call;
- one type opened: what happens, who gets it, the inbox line and the email previewed;
- search by a word; a reader without access (the page is under `SETTINGS.GENERAL`).

The page is for whoever may see `SETTINGS.GENERAL`. The types live in `hris-api/…/features/notifications/catalog/types/`, how each is emailed in
`…/notifications/email/NotificationEmailPolicies.java`.
