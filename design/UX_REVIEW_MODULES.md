# UX review — the modules and where each one ends

For Ulia and her Claude. One module is one review and one file back, `<MODULE>_UX_AUDIT.md`: for every finding the screen, the role, the steps to
repeat it and a severity (*blocker*, *fix now*, *after the MVP*). The same review covers what noddo AI does in the
module: § "AI — what noddo can already do".

**How to read the borders**
- A screen belongs to **one** module. When a finding is about something under "Not here", write it in that module's file.
- A module owns its own Settings page, its profile tab, its windows, its notifications' words and its empty, loading, error and no-access states.
- A card on Home, a line in the inbox and a widget are judged **as a list** in *Home and search* or *Notifications*; whether the words
  and the buttons of one card are right belongs to the module it is about.
- Known gaps are in `QUESTIONS.md` § "Still to draw" — they are not findings.

**Roles:** System Owner, Admin, Manager, an employee; a guest or a joiner where named.

---

## 1 · Met inside every screen

These have few pages of their own. Walk them as situations.

| Module | What is in it | Not here |
|---|---|---|
| **Access and permissions** | Settings › Roles and access: the list, a role's page, its permissions and profile fields, its people, *Compare*, a role for a while; the no-access page; what a screen looks like to somebody with fewer rights | *Log in as* and blocking an account → Identity |
| **Deletion and archive** | The archive, delete and *Move people* windows; every "Archived {n}" and Trash; Settings › Data and privacy with *Due for deletion*; *Delete profile* | What a list shows before anything is archived → its module |
| **Error handling** | "Could not load", refusals, field errors, *Save your changes?*, "Somebody else saved this page", the not-found pages | — |
| **Undo** | The card with *Undo*: its words, its five seconds, several at once, the keyboard | — |
| **Audit log** | Settings › Logs: the list, filters, an opened line, export | A thing's own history (balance, salary, job) → its module |

## 2 · Getting in

| Module | What is in it | Not here |
|---|---|---|
| **Company addresses** | The common address: "Log in to your company", *Find your company*, an unknown address; registration of a company up to its own address | Everything after the company's login page opens → Signing in |
| **Signing in** | The company's login page, password, code or link by email, Google and Microsoft, forgotten password, an invitation, an expired link, confirming an email, the login emails | The second step's set-up → Identity; the first screens after it → First run |
| **Identity, sessions and isolation** | Settings › Login and SSO; two-step login; My preferences as a page (language and time, ways to log in, sessions); *Manage account* on a profile; *Log in as* and its bar | My preferences › Notifications → Notifications; › Calendar → Company calendar; › Delegate approvals → Time Off |
| **First run** | The owner's `/setup`; a person's `/welcome` on a computer and a phone; the photo from a phone; *Finish your profile* | Registration → Company addresses; the demo's card and *Go live* → The demo company |

## 3 · People and the company

| Module | What is in it | Not here |
|---|---|---|
| **People table** | Organization › People: search, filters, columns, grouping, saved views and sharing them, bulk edit, *Add person* | Import from a file → Import; one person's page → Person profile |
| **Person profile** | The header with its status and ⋯; Personal info; Employment: end, re-hire, planned changes; the public profile; a colleague's card on hover | Each other tab → Notes, Time Off, Attendance, Salary, Documents, Tasks, Forms, Performance reviews |
| **Profile → Notes** | The tab: write, mention, pin, files, *Visible to the person*, a task made from a note | The task itself → Tasks |
| **Custom attributes and reference fields** | Settings › Profile fields: sections, fields, types, ready sets | How a filled field looks on a profile → Person profile; who sees it → Access |
| **Org structure** | The org chart; Settings › Departments, Teams, Offices and legal entities, with each one's page | Who may see them → Access; an office's holidays → Public holidays |
| **Job catalog and job levels** | Settings › Job catalog: families, jobs, levels, a job's page and its people | A person's job and its history → Person profile |

## 4 · Time and money

| Module | What is in it | Not here |
|---|---|---|
| **Public holidays** | Settings › Public holidays: calendars, who gets what, a calendar's page, company days off | A holiday drawn on the calendar → Company calendar |
| **Time Off** | The request window; approving, declining, cancelling; profile › Time off with balances and history; Settings › Time off: types, policies, the policy window, busy times, countries' rules; *All requests*; delegating approvals | Who is away, as a board → Company calendar; bringing balances from a file → Import |
| **Company calendar** | The Calendar page: people by days, month and week, views, *People off today*, export, calendar links | Asking for and approving time off → Time Off |
| **Attendance** | The Attendance page, *Missing hours* and *Remind*; profile › Attendance: logging hours, the schedule; Settings › Working hours | What the hours are worth, overtime pay → Salary |
| **Salary** | The Salary page; profile › Salary: change, extras, history, overtime terms; Settings › Pay periods | Hours → Attendance |

## 5 · Work

| Module | What is in it | Not here |
|---|---|---|
| **Tasks** | The Tasks page, the one task window, a task made by hand, profile › Tasks | The process a task came from → Lifecycle |
| **Lifecycle processes** | Lifecycle: ongoing, finished, templates and their editor; a process's page; starting one; the link page a **joiner** opens before day one | The questions in a form → Forms; signing → Documents; ending employment → Person profile |
| **Forms** | Forms: the list, the editor, preview, sending, answers; filling in inside noddo, by a link as a **guest**, on a phone; profile › Forms | Review forms → Performance reviews |
| **Templates** | Settings › Templates: ready sets of fields, roles and checklists, the preview before applying | Document templates → Documents; time off policy templates → Time Off; process templates → Lifecycle |
| **Automations and live rules** | Agents & flows: the list, the editor, a test run, turning on and off, run history, activity; "Only some people" when a policy, a role or a unit is given by a rule | The approval or task a flow leaves → Tasks |
| **Documents** | The Documents page; profile › Documents; asking for a document; signing in noddo, as a **guest**, on a phone; Settings › Document templates with the editor, Word import and *Draft with AI*; Settings › Categories; a document for one person and for many | A handbook page → Company hub |
| **Company hub** | News, the handbook, must-read pages and agreeing; *Manage hub* and its settings | — |
| **Notifications** | The Inbox and its History, *Waiting on you* as a list there; My preferences › Notifications; how every email looks, the daily email, unsubscribing, *Emails sent* | The words of the login emails → Signing in |
| **Home and search** | Home, its widgets, *Edit home*, the greeting; quick search (Ctrl/⌘ K); the sidebar and the phone's menu | What a widget opens → its module; the box that asks noddo → The assistant |

## 6 · In and out of the system

| Module | What is in it | Not here |
|---|---|---|
| **Import** | Settings › Import and export › Import: structure, people, leave balances — the file, the columns, the check, the result | Word templates → Documents |
| **Export** | The *Export* window on every list and what the file looks like. Settings › Export: the list of exports and its window | A report's file → Reports |
| **Reports and analytics** | Overview, categories, a report, the editor, Mine and Shared, sharing, the public link a **guest** opens, a report on Home | — |
| **Performance reviews** | Reviews: forms, a cycle, writing, nominating, calibration, *My reviews*, profile › Reviews. **To be redrawn** (`briefs/REVIEWS_BRIEF.md`): review it as input for the drawing | — |

## 7 · On top of everything

| Module | What is in it | Not here |
|---|---|---|
| **The assistant** | The panel beside a page, Chat, drafts and proposals, *Ask noddo* from a selection | A draft once it is accepted → its module |
| **The demo company and going live** | The sample company, the *Sample* mark, the card in the sidebar, Settings › Subscription, *Ask for more time*, *Go live* | — |
| **Company settings** | The Settings home and its search, the frame of a settings page, Company, Appearance. Last in this group, when the other settings pages are reviewed | Every other settings page → its module |
| **Integrations** | Only the consent screen and a proposal's page can be opened. The rest is **not drawn** (`briefs/INTEGRATIONS_BRIEF.md`): nothing to review yet | — |
| **Help and feedback** | Only the first-time hints. The help panel and feedback are **not drawn**: nothing to review yet | — |

## AI — what noddo can already do, module by module

For every module, also review what a person can ask noddo about it. The table is taken from the code (`hris/api/modules/operations/`).

**What we need from you, per module**
1. Look at what is there: is it the right set, are the words and the card right, is something not worth having?
2. Write the scenarios that must be covered into the last column, or, when there are many, into an **AI scenarios** part of the module's
   `<MODULE>_UX_AUDIT.md`. One line each: **who** asks, **in their words**, **what they should get** (an answer, a card to apply, a draft to open),
   and *before the MVP* or *after*.

> *Example:* a manager · "Who in my team hasn't taken a week off this year?" · a list of people with the days left · before the MVP

**How it works today, so that a scenario fits**
- noddo acts with the asking person's rights: what they may not see, it does not say.
- It changes nothing by itself. A change is a card with *Apply*; a draft opens in its editor and is saved there.
- "Not today" is what no tool does. Where it says *on purpose*, it was decided so; a scenario against it is a question for both owners.
- A question about how the product works is answered from the help articles in every module.

| Module | Answers | Changes and drafts, for the person to confirm | Not today | Ulia: scenarios to cover |
|---|---|---|---|---|
| **Access and permissions** | who may see or do a thing; why I can or cannot; a role and who holds it; what one person may do (`who_may_access`, `explain_person_access`, `get_role`, `get_person_access`) | give and take roles for several people (`propose_role_change`) | make or change a role, compare two roles, a role for a while | |
| **Deletion and archive** | — | — | nothing is ever archived or deleted from a chat, on purpose | |
| **Error handling** | — | — | no tool; how the assistant itself says a refusal is part of the review | |
| **Undo** | — | — | no tool | |
| **Audit log** | who changed what and when, with the values before and after (`search_activity`) | — | export | |
| **Company addresses** | — | — | no tool: nobody is signed in yet | |
| **Signing in** | how-to questions, from the help articles | — | no tool | |
| **Identity, sessions and isolation** | how-to questions, from the help articles | — | no tool of its own | |
| **First run** | how-to questions, from the help articles | — | no tool of its own; *Finish your profile* shows only as fields to fill in, in `list_waiting_on_me` | |
| **People table** | find people by name and by any field you may filter on (`list_people_fields`, `search_people`); *Ask noddo* about the selected people | put picked people into a department, team, office, legal entity, job or policy (`propose_assignment`) | add a person, a saved view | |
| **Person profile** | read a profile; planned changes of one person or the company; what depends on a person (`get_person`, `get_scheduled_changes`, `list_scheduled_changes`, `get_person_duties`) | change fields; hand one person's work to another (`propose_profile_update`, `propose_hand_over`) | end employment, re-hire, change the email | |
| **Profile → Notes** | — | — | noddo does not read notes, on purpose: a note's text never leaves the tab | |
| **Custom attributes and reference fields** | which fields there are and their options (`list_people_fields`) | fill in a field with one value (`propose_profile_update`) | create a field or a section; fields made of several parts | |
| **Org structure** | departments, teams, offices, legal entities, with how many people (`list_org_units`) | move people between them (`propose_assignment`) | create, rename or archive a unit | |
| **Job catalog and job levels** | jobs, families, levels (`list_org_units`) | add families, jobs with levels, and who gets them (`propose_jobs`) | rename, archive | |
| **Public holidays** | the holidays of a year, of a calendar or of a person (`list_public_holidays`) | who gets which country's calendar (`propose_holiday_calendars`) | a company day off, a custom day in a calendar | |
| **Time Off** | balances; requests; what waits for my decision; policies; how many days these dates cost and why (`get_time_off_balances`, `list_time_off_requests`, `list_requests_awaiting_me`, `list_time_off_policies`, `check_time_off`) | request time off; approve or decline; draft a policy, checked against the country's law (`propose_time_off_request`, `propose_time_off_decision`, `draft_time_off_policy`) | cancel or change a request, correct a balance, delegate approvals | |
| **Company calendar** | who is out; how staffed a team is day by day (`list_whos_out`, `get_team_staffing`) | — | a saved view, export, a calendar link | |
| **Attendance** | my hours or a person's for a period; who has days with no hours (`get_attendance`, `list_missing_hours`) | log my own hours for one day (`propose_attendance_entry`) | log for somebody else or several days at once, remind, change a schedule | |
| **Salary** | my own pay, and why it is less than last time (`get_my_pay`) | — | anybody else's pay, on purpose; a raise, a bonus | |
| **Tasks** | my open tasks; everything that waits on me (`list_my_tasks`, `list_waiting_on_me`) | a task for me or somebody else; a new day or doer (`propose_task`, `propose_task_change`) | tick a task done; somebody else's list of tasks | |
| **Lifecycle processes** | how onboardings and offboardings are going, what is late (`get_onboarding_status`) | start one; draft a template, also from *Add template* (`propose_process_start`, `draft_lifecycle_template`) | cancel a process, the joiner's link page | |
| **Forms** | forms, sendings, a summary of the answers (`list_forms`, `list_form_sendings`, `get_form_answers`) | draft a form (`draft_form`) | send it, remind, close | |
| **Templates** | — | — | no tool: ready sets cannot be found or applied from a chat | |
| **Automations and live rules** | what a flow can be built from; runs, and why one failed (`get_automation_catalog`, `list_automation_runs`) | draft a flow or an agent; noddo AI inside the editor (`draft_automation`, `draft_agent`) | turn a flow on or off. **An agent is only a draft: nothing runs it yet** | |
| **Documents** | a person's documents; what expires; what is out for signature and with whom (`list_person_documents`, `list_expiring_documents`, `list_documents_out_for_signature`); *Ask noddo* about the selected documents | draft a document template; change the text of the open one; match the blanks of an imported Word file (`draft_document_template`, `edit_document_template`) | make a document for a person, send for signature, ask for a document; read what a document says | |
| **Company hub** | find and read handbook pages and news, with whether I still have to agree (`search_hub`, `read_hub_page`) | draft a post or a page (`draft_hub_post`, `draft_hub_page`) | publish; say who has not agreed yet (only *Ask noddo* on the selected people) | |
| **Notifications** | what waits on me (`list_waiting_on_me`) | — | the updates in the inbox, notification settings | |
| **Home and search** | *For you today* on the Chat page; a question typed into Home's box goes to the chat | — | change the widgets of Home | |
| **Import** | how-to questions, from the help articles | — | no tool | |
| **Export** | how-to questions, from the help articles | — | no tool | |
| **Reports and analytics** | what can be measured; run a report now, on a date or over time; why a number changed (`list_report_fields`, `run_report`, `explain_change`) | draft a report, saved in the editor; noddo AI inside the editor (`propose_report`) | share a report, put it on Home | |
| **Performance reviews** | a person's reviews; how a cycle is going and who is late, never an answer or a rating (`list_person_reviews`, `get_review_cycle_status`) | — | start a cycle, remind, help write a review | |
| **The assistant** | how noddo works, from the help articles (`search_help`, `read_help_article`) | — | review here: the cards, choices, refusals, the start screens of the panel and Chat | |
| **The demo company and going live** | how-to questions, from the help articles | — | no tool of its own | |
| **Company settings** | where a setting is, with a card that opens the page | — | change a setting | |
| **Integrations** | — | — | most of these tools also answer in the person's own ChatGPT or Claude; their pay, the Logs, review cycles and every draft stay inside noddo | |
| **Help and feedback** | the same help articles | — | send feedback | |

## Questions still open, module by module

Not answered yet; answer them with the module's review, or all at once. "As recommended" is enough. **Nothing here stops the work except where it says so in
bold:** the rest is built the recommended way, and an answer changes a word or a detail. "—" means we only ask whether it is right as it is.

`Q-…` is a question of `QUESTIONS.md`. When
one is answered, it goes from here and from there. What only waits for a drawing is `QUESTIONS.md` § "Still to draw".

| Module | # | Question | Recommended | Ulia's answer |
|---|---|---|---|---|
| **Access and permissions** | Q-166.2–8 | The roles pages: *All employees* in a person's roles, "+ below", the New role window's chips, a role's name, titles 20/28, × beside *Cancel*, Unarchive without a question. | as each default says | |
|  | Q-169.1 | Delete role: the line about groups of the identity provider. | keep | |
| **Deletion and archive** | Q-169.4 | *Erase*: accent or red? | red in the window that asks | |
|  | Q-169.7 | The number due for erasure is seen only by who may erase. | keep | |
|  | Q-169.10 | The last lines of the Erase window read oddly. | "So…" under *Kept without a name* | |
| **Identity, sessions and isolation** | Q-169.6 | *Who logs in with two-step login* has a third choice, *Nobody*. | keep | |
| **Person profile** | Q-166.10 | An IBAN that is too short: a line of its own, or your words for both? | your words | |
| **Time Off** | Q-166.9 | "Waiting for approval" under a request that already starts with it. | the note goes | |
| **Attendance** | Q-167.7, 8 | The two lines about whose hours count; a day for every 8 hours. **The two lines are not on the page until you answer.** | — ; the person's own day | |
| **Tasks** | Q-169.3 | An undone delete of a task leaves no line in Logs. | right | |
| **Forms** | Q-169.2 | "Delete Untitled form?" | keep | |
| **Documents** | Q-165 | The window with the history of a signing is built and nothing opens it. Where does it open? | without a place it goes | |
|  | Q-167.4, 6 | Which category is a system one; a plus on *Add category*. | — ; with a plus | |
|  | Q-169.8 | *Folders* in the Settings menu: *Soon* or hidden? | hidden | |
| **Notifications** | Q-166.1 | "One notification per page": what is a page here? | — | |
| **Company hub** | Q-167.3 | How wide may a wide page grow? | — | |
| **Import** | Q-167.1, 2 | The file `MOVE-TO-NODDO-2026-12-30.md`; matching columns, invitations and failed rows have no frame. **The first holds the import with noddo AI.** | — | |
| **Reports and analytics** | Q-169.9 | The longer sentence about small groups on a public report. | keep | |
| **The assistant** | Q-166.11, 12 | A role until a date; "To end Ryan’s job, start an offboarding". | as each default says | |
| **The demo company and going live** | Q-169.5 | A live company's booked call is not shown after booking. | show it | |
| **Company settings** | Q-166.13 | The dates under *What’s new*: where did you see them missing? | — | |
|  | Q-167.5 | *View only* of Login and SSO and of Categories: nobody can reach it. | — | |
| **Every module** | Q-168 | Windows without *Cancel*: waits for Petr. | — | |

## Not for a UX review

Foundations, frontend platform and operations have no screens. Internationalisation and the design system are checked last, over the closed modules.
The public site (home, pricing, about) is not part of the MVP's modules.

**Order:** top to bottom, as the modules are closed; Performance reviews, Integrations and Help wait for their drawings.
