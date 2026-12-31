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
| **Audit log** | Settings › Logs: the list, filters, an opened line, export. The page is not drawn yet | A thing's own history (balance, salary, job) → its module |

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
| **Export** | The *Export* window on every list and what the file looks like. The Export page in Settings is not drawn yet | A report's file → Reports |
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

`Q-…` is a question of `QUESTIONS.md`; `§ …` is one of `NEED_TO_DISCUSS.md` on the code side, and *both* means you decide it together with Petr. When
one is answered, it goes from here and from there. What only waits for a drawing is `QUESTIONS.md` § "Still to draw".

| Module | # | Question | Recommended | Ulia's answer |
|---|---|---|---|---|
| **Signing in** | Q-158 | The screens say "at least 12 characters". The server also refuses passwords from public lists of stolen ones, one character repeated or counted up, and those made of the person's email, the company's name or "noddo"; the line under the field then says why. | keep | |
|  | Q-159.4 | An account picked in "Log in faster next time" belongs to a colleague: "Already used by someone else here" (our words). | — | |
| **First run** | Q-159.5 | The hint under the preferred name on the welcome: "What your colleagues call you." (your drawing of 30 Dec) or "Your first name only, the way you want colleagues to see it…" (29 Dec)? | the longer one, as on the profile | |
| **Person profile** | Q-159.1 | A declined value is not kept, so the line says who declined it and why, without the crossed-out value you drew. | keep | |
|  | Q-159.2 | The email "No longer waiting", when HR changes the field first or the right to ask is taken away, is not in your package. Read our words. | — | |
|  | Q-159.3 | IBAN and tax ID on the approver's Home card show the last four characters; the whole value is on the profile. | keep | |
|  | Q-165.1 | noddo will check an IBAN's two check digits. The words: "This IBAN has a mistake in it. Check the number". | — | |
| **Time Off** | Q-149.2 | The note of a waiting request on the balance: "Already taken off". | — | |
|  | Q-163.8 | Assign a policy: "Keep both or switch?" sits inside the policy's row, with "Choose one" under it when nothing is chosen (ours). Two policies of one type may be given at once. | — | |
| **Company calendar** | Q-165.2 | A calendar link for a whole team, beside a person's own link, which can already carry their team's time off? | no | |
| **Automations and live rules** | Q-160 | A flow stops because its owner is blocked, though they still work here. It says "{name} left the company, so it can’t run". | a second line: "{name}’s account is blocked, so it can’t run" | |
| **Documents** | Q-162.1 | **The six ready templates have no text.** Send the texts, or say that noddo starts with none. *This one holds the ready templates.* | — | |
|  | Q-162.2 | Words we added: the row and column menu of a table; "New page"; "Draft dismissed"; "Changed one paragraph"; "Writing the document: …"; the import window without noddo AI. | — | |
|  | Q-162.3 | The tile's colour in the list is the accent's tint, not a tag colour. | keep | |
|  | Q-162.4 | While noddo writes a template there is no "⋯": nothing in it works yet. | — | |
|  | Q-162.5 | Archiving a template says how many flows are paused and does not name them; from the editor you land on the list. | name up to three | |
|  | Q-162.6 | Struck-out words from Word stay as plain words and are named under "Left out". | — | |
|  | Q-162.7 | A wrong file type and an empty file have one sentence. | two | |
|  | Q-162.8 | The template's name does not follow the title written in the document. | keep | |
|  | Q-162.9 | A *To fill in* put in before any signature has no signer until one is chosen, and the template cannot be published. | ask at once | |
|  | Q-162.10 | *Draft with AI* pressed with nothing written does nothing. | the button off until there is a word. *Against the rule that no button is drawn disabled: your call* | |
|  | Q-163.1 | "Make from a template" on an empty Documents tab is ours; without it nobody could make the first document. | — | |
|  | Q-163.2 | The window for guests: "They sign from a link we email" for one person (ours), "Signs every copy" for many. | — | |
|  | Q-163.3 | A guest signer for many people is named once and signs every copy. May a guest correct their own email? Today they may not. | — | |
|  | Q-163.4 | Which profile field fills a phone or an address: the author picks it, or nobody does. Only the email fills itself. | — | |
|  | Q-163.5 | Why somebody was left out: "They have no manager to sign it" and a signer with no email are our sentences. The status is "—" when nobody got it. | — | |
|  | Q-163.6 | A later signer sees what the earlier ones typed. | keep: they sign for the whole document | |
|  | Q-163.7 | There is no *Change* button on a filled value: a click opens it again. | — | |
|  | Q-165.3 | The window with the history of a signing is built and nothing opens it. Where does it open? | without a place it goes | |
| **Notifications** | Q-161.1 | The number counts ordinary tasks too, the same on Home, in the sidebar and in the inbox. Failed runs of flows are updates and left Home's cards. | — | |
|  | Q-161.2 | Two updates you drew are not there: a payslip, and "finished a task". noddo has no such events yet. | — | |
|  | Q-161.3 | *Emails sent* shows the state alone, not why an email was not sent. The words for *Waiting*, *Failed*, *Reported as spam* are ours. | the reason on hover | |
|  | Q-161.4 | The daily email's areas named by us: Tasks, Roles and access, Agents & flows, Reports, Other. | — | |
|  | Q-161.5 | The company's postal address in the footer of an email, as in your frame? Today there is none. | none until the lawyer asks | |
|  | Q-161.6 | Test items are deleted after a question, as every delete. | — | |
|  | Q-161.7 | **The stack of cards on a phone** (frame 25) waits for your drawing; a phone shows the list. | — | |
|  | § 121 | Your own recommendation of 21 Dec, not built: one notification per page. Still wanted? | — | |
| **Home and search** | Q-149.3 | The phone's bar on pages outside the menu: "My profile", "My preferences", else the company's name. | — | |
| **Performance reviews** | § 121 | Frames for review cycles, from your recommendations of 21 Dec: part of `briefs/REVIEWS_BRIEF.md` now? | yes | |
| **The assistant** | Q-149.1 | The request card in the chat writes the days as every screen does; a colleague who is off is named with their team. | keep | |
| **Company settings** | Q-119 | **Overtime** has no page behind it and shows as *Soon* until you draw one. | — | |
| **Integrations** | § 42 · both | noddo inside the person's own AI: any client, with Claude, ChatGPT and Copilot the ones we check and name, or only those three? | any | |
| **Every module** | Q-164.1 | SPEC § 13.5 says nothing of the weight of a name. Write 600 for the first column of a table into it, headers 500 as they are? | yes | |
|  | Q-164.2 | Cards of review cycles and forms, and lists that start with a date, kept their weight. | leave them | |

## Not for a UX review

Foundations, frontend platform and operations have no screens. Internationalisation and the design system are checked last, over the closed modules.
The public site (home, pricing, about) is not part of the MVP's modules.

**Order:** top to bottom, as the modules are closed; Performance reviews, Integrations and Help wait for their drawings.
