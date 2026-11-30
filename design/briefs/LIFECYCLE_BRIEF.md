# Brief: Preboarding, onboarding and offboarding

**From the owner's side, 2026-11-27. Input for drawing, not a spec.** It describes everything the product already does
for the three lifecycle processes, so a redesign can keep all of it. Each screen is still drawn into
`screens/<name>/spec.md` by `../HANDOFF.md`. **This brief replaces Part C of `SCREENS_BRIEF.md`**, which predates the
rework of 2026-11-02 and the Sign task. Where the two disagree, this one is right.

How to read it, as in `SCREENS_BRIEF.md`:

- **What exists**: built and working today. The screen can show it.
- **Decided**: the owner's answers. Draw to them.
- **States to draw**: every state the code can produce.
- **> Note for the designer**: a call the owner has left to you. Answer it in the screen's spec.

Words in quotation marks are the real on-screen strings, taken from the English catalogues.

---

## 1. Three processes, and why they are not one

A **process** is a set of tasks for one person. It is made from a **template** and timed around one date: the hire
date for preboarding and onboarding, the **last working day** for offboarding. Somebody always starts a process by
hand. Nothing starts one automatically.

|  | Preboarding | Onboarding | Offboarding |
|---|---|---|---|
| For whom | Somebody who **has not logged in yet**: a draft, or invited but not registered | Somebody **in the system**: invited or registered | Somebody **leaving**: a termination is recorded |
| Counted from | The hire date | The hire date | The last working day |
| Where the person does their tasks | **One page behind a link**, sent by email. No account is needed | In the app, in **Tasks** | In the app, in **Tasks** |
| How many | **One per person, ever**. A closed or archived one still blocks a second | Any number | **One open at a time** |
| Ends by itself | When nothing is open or waiting | Same | Same, and it is **cancelled if the termination is taken back** |

The settings descriptions say it in the product's own words:

- Preboarding: "Preboarding is for somebody who has not logged in yet, and happens on one page behind a link."
- Onboarding: "Onboarding happens inside the app, once the new person has logged in."
- Offboarding: "counted from the last working day — handing over work, returning equipment, the exit interview."

**Why they differ.** Onboarding is preparation. Half of it is collecting information from somebody who has no
account yet, there are many owners (IT, HR, the manager, a buddy), the date moves often, and when it fails the
result is embarrassing rather than dangerous. Offboarding is the reverse in risk. Access that lingers is a real
incident, and the departure is often confidential. Work the leaver owned has to be handed on, the record has to be
kept while access goes, and the leaver may come back later. That is why offboarding is **not onboarding reversed**.
Today it shares the same task machinery, but confidentiality, walk-out and retention are not built (see § 16).

**A process is only work for people.** What the system does by itself belongs to **Automations** (`/automations`):
granting a role, sending an email, assigning a policy. A template never holds such a step.

---

## 2. The person's two statuses

Every person has two independent statuses. A process moves one of them, or neither.

| Employment ("do they work here") | Label on screen | Access ("may they sign in") | Label on screen |
|---|---|---|---|
| Not started yet | "Joining" | No invitation sent | "Draft" |
| Works here | "Active" | Invited, no password yet | "Invited" |
| Has left | "Inactive" | Registered | "Registered" |
|  |  | Refused at login | "Blocked" |

- **Add person** on the People page creates a draft, and only a first and last name are required. Drafts sit in
  the People table's own "Drafts (N)" segment. Every other list, picker, chart and count leaves them out.
- **Invite** is offered on a draft's profile. It can be sent now or on a date. With no email, the dialog asks for one.
  The profile header reads "Invitation goes out {date}" or "Invited {date}, not registered yet".
- **Joining becomes Active when the hire date arrives**, whether or not the person has ever signed in. Moving the
  hire date moves that change too.
- **A termination** is decided now and takes effect the day after the last working day. Until then the header
  reads "Last day {date}" and the person keeps everything.

**What processes do to the statuses:** starting a preboarding needs an email and a hire date, and either may be typed
into the start dialog. Registering during a preboarding moves the person's open tasks into the app (§ 9). Nothing
else in a process changes a status. Termination and the hire date are their own actions.

---

## 3. Starting a process

**What exists.** It starts from the profile's ⋯ menu, under "Start preboarding", "Start onboarding" or "Start
offboarding". Which item shows depends on the person:

| Person | Offered |
|---|---|
| Draft | Start preboarding |
| Invited, not registered ("joining") | Start preboarding, Start onboarding |
| Registered and working | Start onboarding; Start offboarding once a last working day is recorded |
| Inactive (has left) | Start offboarding, when a termination is recorded |
| Your own profile | Nothing |

**The start dialog** (title "Start onboarding" and so on) has two steps.

1. **Choose.** "For {name}. You review every task before anything is created." The person picks a **Template** from a
   searchable list that shows each template's task count. Archived templates are hidden. Next comes the **Onboarding
   manager**, or "Offboarding manager", with the hint "Follows the process through. Anybody who works here can be
   one." It defaults to the person's line manager. A **Hire date** ("Every task is dated from it. It is saved on the
   profile.") and an **Email** ("The preboarding link is sent here.") appear only when the person lacks them.
   The button is "Review tasks".
2. **Review.** "Check who does what and when. Anything marked needs a decision before the process can start." A
   summary line reads, for example, "**Standard onboarding** · starts 3 Dec 2026 · onboarding manager Mila". It is
   followed by every task, each line reading "{kind} · {due} ({date}) · done by {name}", with "Waits for …" where it
   applies. Per task:
   - **Rename** it (pencil), or **Remove** it (×), which can be undone with "Keep task".
   - **A blocking problem** is "Nobody is assigned", "Has left the company" or "Not an employee yet". It shows
     "{problem}. Choose somebody else or remove the task." with a person picker. Pressing **Start** with one
     unresolved says "Choose who does each task marked above, or remove it". The button is never disabled.
   - **A warning only** is "Cannot edit these fields" or "Cannot upload this person's documents". It reads "{problem}.
     Grant it, or choose somebody who can." The start goes ahead anyway.

After **Start**, the process page opens. A preboarding emails its link at once.

**Refusals the dialog can show**, as real messages: "This person already has a preboarding." · "This person already
has an account. Start an onboarding instead." · "This person has not been invited yet. Invite them, or start a
preboarding." · "Somebody who has left cannot start a process." · "Record the last working day before starting an
offboarding: terminate the person first." · "This person already has an offboarding under way." · "The onboarding
manager must be somebody who works here." · "The preboarding link could not be sent. Try again shortly."

**Decided.** You always preview before anything is written. A template that names a colleague who has since left is
caught here, not refused when the template is saved.

> **Note for the designer.** In the summary you can only reassign a task that has a problem. A task's date cannot be
> changed there at all. Say in the spec whether the redesign should allow either, or leave them to the process page.

---

## 4. Templates and the editor

**Where.** Settings → Automation → "Preboarding, Onboarding & offboarding". This is one page with three tabs, each a
route of its own: `/settings/automation/preboarding`, `/onboarding` and `/offboarding`.

**The list, per tab.** It has a search, a toggle to show archived templates ("Archived (N)"), and **Add template**,
which asks only for a name ("Name it here; its tasks are laid out on a timeline from the start day, which opens
next."). Names are unique. Each row shows the name, "{n} tasks · Updated {date} · {description}", a small timeline
sparkline of where its tasks fall, and the warning "Names somebody who cannot take a task" when it has one. The ⋯
menu holds Edit, Archive or Unarchive, and Delete. Delete is refused once the template has started a process:
"archive it instead". Empty state: "No onboarding templates yet" / "A template is the list of tasks an onboarding
starts with."

A ready template, **Standard onboarding** (eight tasks over the first month), can be added from Settings → General →
Templates.

**The editor**, at `/settings/automation/{type}/{id}`:

- **Header.** The name is edited in place. There is no Save button: the template saves itself a moment after each
  change and shows "Saving…" or "Saved". The primary action is **Preview**, and the ⋯ menu holds Archive. An
  archived template opens read-only: "An archived template cannot be changed or used. Unarchive it to edit it."
  Leaving with unsaved changes asks "Leave before it is saved?".
- **Two intro lines** say what this type of template is and how the timeline works ("Click a day in a person's row
  to add a task there; drag a task to move it in time or give it to somebody else; drag from a task's right edge to
  another task to make that one wait for it…").
- **Timeline view (the canvas).** Time runs across in calendar days: a column per day from −14 to +14, then a week
  per column to day 90, then thirty days per column. A separate "Before start" column ("By last day" for
  offboarding) sits just before **Day 1** ("Last day"), which is the one accent line. There is **one lane per
  assignee**: the person ("The new person" / "The leaver"), the onboarding manager, then one lane for each named
  person, each lane in its own colour. "Add person" under the last lane adds a named person ("Somebody named — HR,
  IT, a buddy."). A task is a block showing its kind's icon and its title, wrapped up to four lines.
  - Drag a block sideways to change its day, or down to change who does it.
  - Drag from a block's right handle to another block, and that task then **waits for** the first. An arrow that
    would make a circle is refused: "That arrow would make the tasks wait for each other in a circle, so it was not
    added."
  - Click an empty cell, or a lane's button, to open **Add task**. That is a centred dialog asking for a title
    (placeholder "Order a laptop") and one of the six kinds, each shown with its icon and a line about what it asks.
  - Keys: arrows move a day or a lane (Shift moves a week), Enter opens the panel, Delete removes a task after
    asking, Escape lets go, and Alt/Option+1 fits everything in view. There are no zoom buttons and no minimap. Pinch
    or Ctrl+scroll zooms.
- **List view.** The same tasks grouped by "Before start · Week 1 · Month 1 · Later". It is the only view below the
  `md` width, and each viewer's choice is remembered.
- **Side panel** for the selected task. It is headed by the task's own title and description, both edited in place.
  Below them come the kind and its settings, then **When** (days before, on, or after the day, or "By the start
  day"), with the hint "Calendar days; a date on a weekend stays where it falls". Then **who does it** (the person,
  the onboarding manager, or a specific person), and **Waits for**, which leaves out any task that would close a
  circle. Warnings show here too: a named person who "Has left" or is "Not started", "Nobody chosen", or cannot do
  the task "… for anybody. Grant it, or give the task to somebody who can."
- **Preview** shows what the process's person will see, built from the template as it stands, with dates counted
  from an example day two weeks ahead. For preboarding that is the link page; otherwise it is their Tasks rows. Fields
  and questions can be tried, and "This is a preview: nothing is sent". With no task for the person it says:
  "Nothing here is the person's to do…".

**Decided.** A running process keeps its own copy of the template, so editing a template never changes a process
already under way. A template holds tasks for people only. "The line manager" is not offered as an assignee here,
because the template's manager is the process's onboarding manager.

> **Note for the designer.** An incomplete task holds the autosave back and **nothing says so**. That covers a task
> with no title, a named task naming nobody, a questionnaire with no question, a choice with one option, and an
> acknowledgement with nothing to read: the status simply disappears. Only a Sign task moved out of the person's lane
> gets a line above the canvas. The catalogue already has the reasons ("{title}: add a question." and so on). Draw
> where they appear.

---

## 5. Tasks

### 5.1 The six kinds a process can hold

| Kind (on screen) | What it asks | Who can close it | How it closes |
|---|---|---|---|
| **To-do** | "Something to do and tick off." | The assignee, or whoever runs the process | "Mark done". **Optionally "Requires a file"** of a chosen category: closed only with the file attached ("Attach and mark done"), which goes into the person's Documents |
| **Fill in fields** | Profile fields to fill in | **The system** | When every named field has a value. It is rechecked on every save of the profile. A task whose fields are already filled at the start closes at once |
| **Upload document** | "A file to upload into the person's documents." | The assignee | The file uploaded through the task itself. A file the person already had does not count |
| **Acknowledge** | "A file or a link to read and confirm." It must carry material | **Only the assignee** | "I have read it". The moment is recorded. Others see "Waiting for {name} to confirm they have read it." |
| **Questionnaire** | Questions defined on the task | **Only the assignee** | "Send answers", with every required question answered. Others see "Waiting for {name} to answer." |
| **Sign** | "The person signs a document made from a template" | **The system** | When everyone has signed. The document is generated and sent when the task opens. It is always the person's own task, titled "Sign: {document}", and the signers come from the document template ("The person signs, then their manager.") |

The Sign task's own window is drawn in `screens/process-sign-task`. Its states inside a running process (not open
yet, out for signature, signed, declined, could not send) are still to be drawn. The process page shows a signing
pill and, after a decline, "{name} declined to sign: “{comment}”".

The same task rows also carry kinds that are never in a process: a performance review to write, peers to nominate or
approve, a review to approve, and an automation's approval. They appear in Tasks beside process tasks.

**Questionnaire question types:** "Short text", "Long text", "Number", "Date", "Yes or no", "One choice", "Several
choices". Each question can be required, and a choice needs at least two options.

### 5.2 Who does a task

- **The person** the process is about: "The new person", or "The leaver" on an offboarding.
- **The onboarding manager**, called "Offboarding manager" on an offboarding. This is a role of the process, not
  of the org chart. It defaults to the line manager when the process starts and is independent of it afterwards. If
  it is changed, every open or waiting task of that role moves to the new holder, and done tasks stay with whoever
  did them.
- **A specific person**, named in the template. HR or IT means a named person: there are no groups or roles here.

### 5.3 When a task is due

- **N days before, on, or after** the anchor date, in calendar days: "3 days after start", "On the last day".
- **"By the start day"** ("By the last day"): no own date, just due by the anchor.
- There is no "no deadline" option yet.
- **A date passing never completes anything.** An overdue task and its process stay open and visible.

### 5.4 Waiting tasks

A task may wait for one or more others. While it waits:

- it is dated as planned but **hidden from its assignee**, and nobody is told or reminded;
- the process page shows it with an hourglass, "Waiting for {names}" and "Planned for {date}";
- when the last task it waits for is done or cancelled, it **opens**, its assignee is told ("A task is ready: …"),
  and it is due today at the earliest.

Arrows exist only inside a template. A task added to a running process waits for nothing.

### 5.5 Material, comments, and the Forms tab

- **Material:** any task can carry HR's files and links ("Files and links for whoever does the task."). A link must
  start with https:// or http://. A file opens only for whoever can see a task that names it. On the preboarding
  page, a file that has gone reads "This file is not available any more."
- **Comments:** every task has one thread. It is the only kind of message in a process, on the preboarding page
  too ("Ask a question"). The assignee and whoever may see the process can read and write. A comment tells the
  assignee and the onboarding manager, never its author. The limit is 4,000 characters. "Comments ({count})", "No
  comments yet.", "Write a comment".
- **Forms tab** on the profile: the person's questionnaire answers, each with "Answered {date}" and "by {name}", and
  "Not answered" for a skipped question. Empty state: "No forms yet" / "Answers from questionnaires land here." The
  answers **belong to the person** and stay when the process is deleted. Whoever may see the person's processes sees
  all of them. The person sees only what they answered themselves. A stranger is refused.

### 5.6 The task row

One row design is used on `/tasks`, on the process page and in the preview. It shows:

- a status icon and a badge for "Open", "Due", "Waiting" or "Canceled" (a cancelled task is struck through);
- the kind;
- one meta line from "Due {date}", "Planned for {date}", "About {name}", "Done by {name}", "Done {date}" and "A file
  in {category}";
- its fields, each with a tick once filled, and its materials;
- an inline action: "Mark done"; a file picker with "Attach and mark done"; "I have read it"; an upload; the fields
  themselves with save; "Fill in on the profile" for a field the row cannot show (person, reference, address, money,
  object, code lists); "Answer" and then "Send answers"; later "See the answers";
- "Comment" or "Comments (n)".

**A task does what it asks for in place.** It grants nothing: filling a field or uploading still needs the same field
and document access as on the profile.

---

## 6. Where tasks reach people

| Surface | What it shows |
|---|---|
| **Tasks** (`/tasks`, in the main sidebar beside the inbox, for everybody) | "What is assigned to you." Open tasks, each done in its row. "Show done" toggles done ones. Empty state: "Nothing to do" / "You’re all caught up." |
| **Home** | *My tasks* widget (links to `/tasks`); *Waiting on you*; *Processes* widget for those who may see processes: per process, steps done out of all, and overdue in amber ("{n} overdue") |
| **Inbox and Needs action** | The notifications below. A line that asks for work goes quiet by itself once the task is done |
| **Profile → Scheduled changes** | A task's reminders are listed among "what is going to change for this person" |

**Notifications** (in-app; each has an email text too, and all are mandatory):

| What happened | Who is told |
|---|---|
| A process started and tasks are yours: one message per person per process ("Tasks for you") | Each assignee |
| A waiting task opened ("A task is ready: {title}"), a task was added, or a task was reassigned ("A task for you: {title}") | Its assignee; the old assignee is not told |
| "Due today: {title}" | The assignee, on the day. A "by the start day" task has no date, so no reminder |
| "Overdue: {title}", three days after the date and still open | The onboarding manager |
| "{author} commented on “{title}”" | The assignee and the onboarding manager, never the author |
| "A step failed in {name}'s process" (for example a scheduled invitation that could not go) | The onboarding manager |
| "Onboarding finished: {name}" / "Offboarding finished" | The process manager and the person's line manager, never whoever closed it. Not sent for preboarding or a cancelled process |

The joiner on the preboarding page gets no reminders: they have no inbox. The full catalogue of notification types is
`NOTIFICATIONS_BRIEF.md`.

---

## 7. Running processes

### 7.1 The list, `/processes`

It is in the main sidebar as **Processes** for those who may see processes. The title is "Processes", described as
"Preboarding, onboarding and offboarding under way." It has a search (by person or template) and an archived toggle.

Columns: "Person", "Process" (the type, and the template under it), "Starts" (the anchor date), "Onboarding manager",
"Tasks" ("done / total" and a "{n} due" chip) and "Status". A row opens the process. There is no filter by type or
status. Empty state: "No processes yet" / "Onboard your next joiner from their profile."

**Statuses:** "Planned" (nothing done yet), "In progress", "Completed" (every task closed, or closed by hand),
"Partially failed" (a scheduled step failed and what came after it stopped), "Canceled". **Archived** is separate and
shown as its own badge.

### 7.2 A process, `/processes/{id}`

- **Title** "Onboarding for {name}", with the name linking to the profile, a status badge, and an archived badge
  where it applies. Under it: "From {template} · Starts {date}" (or "Last day {date}") "· Onboarding manager:
  {name}", plus, for preboarding, "Preboarding link active" or "No active preboarding link".
- **Actions** (for those who may run processes): **Mark as complete** ("Tasks still open are canceled, and nothing
  more is scheduled." For preboarding it adds "The preboarding link stops working."). The ⋯ menu holds:
  - "Change onboarding manager" ("Their open tasks as onboarding manager move to the new one.");
  - "Send a new link" and "Revoke link" (preboarding only: "The link that was sent stops working at once.");
  - "Cancel process" ("The process ends without being completed. Tasks still open are canceled; what was done stays
    done.");
  - "Archive process" or "Unarchive", and "Delete process", for those who may manage processes.
- **Delete** says what goes and what stays before you confirm: "{n} tasks will be deleted.", "{n} documents stay in
  {name}'s file.", "{n} answered questionnaires stay on {name}'s Forms tab.", "The history of what happened is kept."
  While it loads it reads "Working out what this removes…", and if that fails it reads "We could not work out what
  this removes…".
- **When the anchor date moved**, a banner: "The hire date moved from {from} to {to}." (or "The last working day
  moved…"), then "{n} open tasks would move: {title} ({from} → {to})" and **Recalculate dates**. Done tasks never
  move.
- **Tasks**, as a flat list in template order (no grouping by phase). Whoever runs the process may tick a to-do on
  someone's behalf, but **not** an acknowledgement or a questionnaire. Empty: "This process has no tasks."

### 7.3 Editing a running process

While the process is open, whoever runs it can:

- **Add task.** It takes a kind, its settings, a real due date ("It is dated from this process, so moving the
  process's date moves it too.") and who does it. "Its person hears about it at once." It can wait for nothing. A Sign
  task asks for its document and no assignee.
- **Edit task**: title, description, date and who. "A new assignee hears about it; what the task asks for stays as
  it is."
- **Cancel task**: "“{title}” will not be done. A task waiting for it opens now, as if it were done." If nothing live
  is left, the process completes.

A closed process (completed or cancelled) is read-only.

---

## 8. Offboarding and the leaver

- **Termination comes first.** The Terminate dialog records the last working day, a reason ("Voluntary",
  "Involuntary", "End of contract"), "Eligible for rehire" and "Regrettable loss". It previews what will happen:
  "Nothing changes until the end of {date}. Then the status becomes Archived and the person loses access." It also
  counts the roles revoked, policies ended, direct reports moving, and absences cut. **Terminating does not start an
  offboarding.** The two are separate acts.
- **"Decisions waiting on {name}"** is a step in the Terminate dialog. It lists what the leaver was about to decide
  or do, each with "Reassign to…": "Leave requests waiting on them", "Tasks assigned to them" (unchosen, each goes to
  its onboarding manager), "Leave policies naming them", and "Processes they manage" (unchosen, they go to the
  leaver's own manager, with their tasks). All are handed on when the termination takes effect.
- **Access ends on the day after the last working day**, by the termination itself, not by the offboarding. The
  person is then Inactive and Blocked. Their direct reports move to their manager.
- **The offboarding process** is the work for people around that date: handing over, equipment, the exit interview,
  documents to sign (a Sign task), questionnaires (an exit survey). Its labels read "The leaver", "Offboarding
  manager", "By the last day" and "Days before the last day".
- **Taking the termination back** (possible only before it takes effect) cancels the offboarding and its open
  tasks. What was done stays readable.
- **Moving the last working day** shows the same "dates moved" banner as a moved hire date.

---

## 9. The new hire's preboarding page

**What exists.** `/preboarding?token=…`, on the company's own address. It is reached from the email "Before your
first day at {company}" with the button "Open my preboarding" ("Keep this link to yourself: anybody who has it can
see your preboarding."). It needs no account.

- It is **the company's page, not noddo's**: the company logo on top, its colour on actions, and "powered by noddo"
  at the foot. It is built for a phone first.
- It shows a welcome illustration, "Welcome, {first name}" and "A few things to do before you start at {company} on
  {date}." A progress bar reads "{done} of {total} done. This link stays valid, so you can come back." until it reads
  "You're all done. Thank you."
- **Task cards**, only the joiner's own, done and open. Waiting tasks are left out. Each card has its material and its
  action: to-do (with a file where one is required), "I have read it", fields, upload, questionnaire, and **Sign**,
  which opens `/preboarding/sign/{task}`. Each card also has "Ask a question" (comments).
- It **never shows anything about other people or the organisation**. That is a security boundary, not a style
  choice. Person, reference, address, money and object fields cannot be filled here.
- **The link** lasts until the process closes, and up to 400 days at most. It can be revoked or re-sent from the
  process page. It **stops working when the joiner registers**: their open tasks then appear in `/tasks`, and the page
  says "This link doesn't work" / "If you have already set a password, log in — your remaining tasks are in the app."
  With no token it says "This link is incomplete. Open it from your email again."
- **Inviting somebody mid-preboarding is a choice** made in the Invite dialog: "{name} has an unfinished
  preboarding." "Keep it — the remaining tasks follow them into the app" or "End it early — the remaining tasks are
  canceled".

**Decided, not built.** Welcome content on the page (an HR welcome, the team, a first-day plan) is wanted. The page
wears the brand, but that content does not exist (owner's open list, preboarding content).

---

## 10. Automations and processes

- An automation **cannot start a process**, and a process holds no automatic steps.
- An automation can be triggered by **"A process is completed"**: any onboarding, any offboarding, or one template.
  A shipped automation template does exactly that.
- An automation's **"Create a task"** step can give a task to "the onboarding manager". That task then joins the
  running process and shows on its page.
- Automations are their own area (`screens/automations-*`). Keep the line between the two clear on screen.

---

## 11. Who may do what

There are two rights, both managed in Settings → Roles.

| Right | View | Edit | Manage |
|---|---|---|---|
| **Lifecycle templates** (company-wide) | See the template lists and editor | Create and change templates | Archive and delete |
| **Lifecycle processes** (scoped: all people, my reports, a department…) | See `/processes`, a process page, the Home widget, everybody's Forms answers | Start a process (preview, start), tick a to-do for someone, add, edit and cancel tasks, change the manager, recalculate dates, send and revoke the link, complete, cancel | Archive, unarchive, delete |

- **Everybody** has `/tasks` and does the tasks assigned to them.
- **The onboarding manager gets no access by being named.** Without the processes right they see their own tasks in
  `/tasks` and get the notifications, but cannot open the process page. This is an open question (§ 16).
- Only the assignee confirms an acknowledgement or answers a questionnaire, whatever their rights.
- Comments are open to the assignee and to whoever may see the process.

---

## 12. Every screen and route

| Screen | Route | Who |
|---|---|---|
| Template lists (three tabs) | `/settings/automation/preboarding`, `/onboarding`, `/offboarding` | Templates: view |
| Template editor (canvas, list, preview) | `/settings/automation/{type}/{id}` | Templates: view; edit to change |
| Ready-made templates | `/settings/general/templates` | The templates right |
| Start dialog | Profile ⋯ → Start preboarding / onboarding / offboarding | Processes: edit, on this person |
| Running processes | `/processes` | Processes: view |
| A process | `/processes/{id}` | Processes: view; edit and manage for actions |
| My tasks | `/tasks` | Everybody |
| Forms tab | `/organization/people/{id}/forms` | Process viewers; the person for their own |
| Invite dialog (keep or end preboarding) | Profile → Invite | Whoever may invite |
| Terminate dialog, "Decisions waiting on" | Profile ⋯ → Terminate | Profile: manage |
| Preboarding page | `/preboarding?token=…` | The joiner, by link |
| Preboarding signing | `/preboarding/sign/{taskId}?token=…` | The joiner, by link |
| Home widgets: Processes, My tasks, Waiting on you | `/dashboard` | By right |

The profile's **Tasks** tab exists only as a "coming soon" placeholder.

---

## 13. Edge cases the screens must respect

- **The hire date or last day moves.** Nothing changes by itself. The process page shows the banner and Recalculate
  dates. Joining becomes Active on the new hire date.
- **A process is cancelled or completed by hand.** Open and waiting tasks are cancelled and nothing more is
  scheduled. A preboarding's link dies with it.
- **The termination is taken back.** The offboarding is cancelled.
- **An assignee leaves.** Their tasks are handed on through the Terminate dialog, or by default to the task's
  onboarding manager.
- **The onboarding manager leaves.** The process goes to the leaver's own manager, or to whoever was picked in the
  Terminate dialog. A manager with no manager of their own leaves the process with nobody until someone sets one.
- **The template names someone who has left.** The editor marks them. The start summary blocks until the task is
  reassigned or removed.
- **The person is rehired.** "Set to active" brings back the same record and clears the old termination. Old
  processes stay. A new onboarding is allowed, but a second preboarding never is.
- **The person is deleted.** Their processes go with them. Delete person lists them.
- **A task that already holds.** A fill-in-fields task whose fields are filled closes at the start. What waited for
  it opens.
- **After the last preboarding task is done** the joiner can no longer comment. The link dies with the process.

---

## 14. States to draw

- **Template list:** empty per type; no search results; archived view; loading; error; a row with a warning.
- **Editor:** an empty template ("No tasks yet" / "A process started from this template would have nothing to do. Add
  the first task."); a block of each of the six kinds; a waiting arrow; a refused circle; lane warnings ("Has left",
  "Not started", "Nobody chosen"); Saving…, Saved, "Not saved", and a refused save; an incomplete task held back
  (§ 4 note); a Sign task out of the person's lane; leaving with unsaved changes; read-only archived; the list view on
  a narrow screen; the preview, including "Nothing here is the person's to do".
- **Start dialog:** no templates; hire date or email asked; a blocking problem; a warning; a removed task with undo;
  each refusal in § 3.
- **Processes list:** none yet; archived; a "due" chip; each status.
- **Process page:** link active or none; the moved-date banner (with and without changes); no tasks; closed and
  read-only; each dialog (complete, cancel, archive, delete with its impact loading or failed, revoke link, change
  manager, add or edit task, cancel task); a Sign task's signing states, including declined.
- **Task rows:** open, due, overdue, waiting, done (with "See the answers"), cancelled; somebody else's
  acknowledgement or questionnaire; a file required; fields inline or "Fill in on the profile"; a questionnaire
  missing required answers ("Answer every required question: …"); comments (none, loading, failed, count). On `/tasks`:
  "Nothing to do" and "Show done".
- **Preboarding page:** with and without a company or date; in progress; all done; a done card; incomplete, broken,
  revoked or expired link; a file no longer available; a Sign task.
- **Forms tab:** empty, answered, not answered, refused.
- **Offboarding:** its labels everywhere; no "Start offboarding" until a termination exists; cancelled because the
  termination was taken back; the Terminate dialog's "Processes they manage".

---

## 15. Decided but not built, or decided "not now"

- **Not now, with a trigger:** an approval task in a process (until a process must branch on an answer); a reminder
  email to the joiner (until HR asks for joiners to be chased).
- **Wanted, not built:** welcome content on the preboarding page (§ 9).
- **Overturned:** e-signature was once "not now". It is built now as the Sign task.
- **Parked as overkill:** goals, 1:1s and continuous feedback. Do not draw them into onboarding.

---

## 16. Known gaps

From the code and the build history, not from guesses:

1. **The onboarding manager's own access** is open. Being named gives no way into the process page, and a comment
   notification can lead them to a page they cannot open.
2. **The profile does not list a person's processes.** The Tasks tab is a placeholder. A process is found only from
   `/processes`.
3. `/processes` has no filter by type or status. Its column reads "Starts" and "Onboarding manager" for an
   offboarding too, and its empty state speaks only of onboarding.
4. The start dialog's "no templates" hint names an old path: "Settings → Preboarding & Onboarding".
5. The start summary cannot change a task's date, and it can reassign only a flagged task.
6. The process page lists tasks flat, with no grouping by phase or assignee.
7. In the editor, an incomplete task silently stops the autosave (§ 4 note).
8. The joiner cannot comment once their last task is done.
9. **Offboarding beyond its tasks:** a confidential mode (nobody told before the conversation), an immediate
   walk-out, asset recovery and retention rules are not built.
10. **The five open questions** of the reference: the Tasks page as a full feature (ad-hoc tasks with no process);
    the onboarding manager's access (item 1); offboarding beyond its tasks (item 9); which differentiators the
    release is built around; and whether an archived preboarding should still block a second one (today it does).

> **Note for the designer.** Items 2, 3 and 6 are the redesign's natural ground: a process strip on the profile,
> filters or tabs by type on `/processes`, and the process page grouped like the template's list view, or shown as a
> read-only timeline. Draw them as options and raise any that change the model in `../QUESTIONS.md`.
