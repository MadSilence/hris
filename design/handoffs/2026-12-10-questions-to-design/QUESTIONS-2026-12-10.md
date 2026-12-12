# Questions for Ulia — everything that came up on 10 Dec

From the code side (Petya's Claude Code), 10 Dec 2026. For Ulia and her Claude.

## Scope

One place for every question of the day that is yours to answer:

- **A — the Attendance round** you sent today (taken in; the owners' answers are in each spec's "Decided with the
  owners");
- **B — the Reports and Org chart rounds**, built today (the same items as
  `handoffs/2026-12-10-answers-to-design/ANSWERS-2026-12-10.md`, kept here so you answer one document);
- **C — from today's builds and walks** of your other packages (owner questions that touch screens or words);
- **D — from the walk of the Attendance round** (added 11 Dec);
- **E — older owner questions that wait for you** (added 11 Dec).

**Updated 11 Dec with the owners' answers.** An item the owners settled is marked *Decided* — for your information,
nothing to answer unless you disagree; the rest are re-worded as the owners asked them.

**Left out:** the assistant's answer elements (your package came in already), the assistant's internals, the one-
currency question (`NEED_TO_DISCUSS.md` § 75, deferred by the owners), and SSO and trial mechanics.

**Answer** one line per id: the letter you pick, "yes", or your words. An id you skip stays as built.

---

## A. Attendance

### What the owners decided on your round — for your information

- **A-i. The pay period.** Attendance's window becomes the company's pay period, from a first day the company sets
  (1st by default). Until a company sets another day, the stepper reads "1 Dec – 31 Dec", not "15 Nov – 14 Dec".
  The old page's custom date range goes.
- **A-ii. No money on Attendance's screens.** The old Amount column goes; the export keeps Amount and Rate.
- **A-iii. All or nothing.** Log {n} hours, Copy to {n} days and Add {h:mm} are one request each — written whole or
  refused whole.
- **A-iv. Delete entry** has no confirm and offers Undo, as you drew.
- **A-v. The email sender** is `noddo <no-reply@noddo.so>` — what the product already sends for every email. Please
  change the voice guide § 10.2 (`hello@noddo.so`) to match. The code already sends the signing and company emails
  (G14–G16, M5) as noddo; only those boards still show "Acme <no-reply@acme.noddo.so>".
- **A-vi. The Filter button is a pill** everywhere — built today (`rules/DESIGN_SYSTEM.md` § 7 until your next SPEC).

### Questions

- **AT-1. Whose hours are tracked.** The owners decided: a person's hours are tracked when they have a personal work
  schedule. Only they can have *missing* days, show on *Missing hours*, get a reminder, see My time — and Salary takes
  missing days off only from them. Two things for you:
  - (a) **A schedule kept only for leave** — a part-timer whose schedule exists so their leave counts right, who never
    logs, would from now on get reminders and have missing days taken off their pay. Built for now: the schedule
    itself is the switch (HR removes it, or the person logs). The alternative is a **Tracks hours** switch on the
    schedule, in **Change schedule** (S01), off for every schedule that exists today. Which do you want? If the
    switch — draw it: where in the window, and its words.
  - (b) **An untracked person on the screens.** We plan: on the page they stay in *Hours* with their logged squares,
    never a dashed "No hours" one, and with no "of {h:mm}" or "{n} missing" under the total; on their tab the summary
    has no "days with no hours" line and the strip has no dashed squares; My time is not offered. Confirm, or draw it.
- **AT-2. Where the pay period's first day is set.** One field, a day of the month (1–28). (a) Settings → Salary;
  (b) Settings → General, beside the working days; (c) Settings → Attendance. We suggest (a): pay periods are
  Salary's. Not drawn; until you draw it, it is the product's ordinary number field with the label "Pay period starts
  on day".
- **AT-3. "Logged by {full name}".** An entry somebody else logged says who did — a decided rule the frames do not
  draw. We put it as a second line under the entry's time in the day card (U05), 13/18 tertiary, and nowhere in
  *Logged days*. Confirm the place, or draw it.
- **AT-4. The over-norm line.** The log form says when a picked day has no norm ("All time logged on it counts as
  overtime") or when the entry takes the day past its norm ("This takes {day} past its {h:mm}"). Not drawn; we put it
  under the time rows, 13/18 secondary. Confirm, or send words and place.
- **AT-5. The reminder.** (a) Remind has no Undo (the toast only says it is sent), though Remind on a hub page has
  one — confirm; (b) the reminder is a call to act, so it cannot be muted, and it shows in the one list of what waits
  on a person — Home's *Waiting on you*, the inbox's *Needs action* and the profile's bar, not only the deck you drew.
  Confirm, and say if the inbox row needs its own words ("Log your hours · Reminder" is what we would use).
- **AT-6. The 12-hour clock.** "09:00" follows your voice guide's 24-hour clock. A US company reads clock times as
  "9:00 AM" today (dates and times follow the company's country). (a) Keep that for US companies; (b) 24-hour for
  everyone. We suggest (a).
- **AT-7. The package's tokens.** `tokens.css` in the Attendance package still carries the old chart colours (set A);
  the code has set B since your Reports round. We ignore the package's file — please re-export from the current one
  next time.

---

## B. Reports and Org chart — built today

Each: the options, our pick, what is built meanwhile.

### Org chart

- **DO-1. A person in several teams.** The card shows (a) the first team, (b) the first and "+n", (c) all.
  Built: (a) on the card; we suggest (b) in the opened card.
- **DO-2. 500+ people.** Fit to screen stops at 20 %, where a large company does not fit. (a) A lower floor; (b) Fit to
  screen opens two levels only and the minimap carries the rest. We suggest (b).
- **DO-3. States not drawn:** a 60-character job title, department or team; Departments / Teams empty, loading and
  error; a department with no one in it. Built from the product's EmptyState / ErrorState / skeleton and two-line
  clamp. Draw them if ours should differ.
- **DO-4. Find me** when the reader is in a folded branch opens the path to them; when they are not on the chart (an
  inactive reader) it is absent. Confirm.
- **DO-5. Keyboard in Edit mode.** Drag is the only way to move someone there; Change in the card is the keyboard way.
  Confirm that is enough.
- **DO-6. A drop on the "No manager" group** (removing a manager) is not allowed. Confirm.
- **DO-7. Values outside SPEC** not listed under Changes to SPEC: radii 12 / 14, heights 40 / 28, type 11/16 and
  16/24, the status pill with no icon at 16 high, the toast's tick hard-coded green. Built as drawn with tokens; take
  them into the package, or tell us which to change.
- **DO-8. Other drags** now tilt −1.5° at level 4 too (Home, the hub's page tree, reorderable lists, attribute
  groups). The documents' drag and the automations step card use the browser's own drag picture, which cannot tilt.
  Acceptable?
- **DO-9. "See all 33" opens 35 rows.** A department card counts active people; People, opened from it, also lists
  the department's inactive ones. Should the card and the list show active people only, or inactive ones too?
  (a) Active only: See all opens People with **two filters** applied — the department and *Status: active* — both
  visible as chips the reader can remove; (b) inactive too: the card counts them and People opens with the department
  filter alone; (c) keep, and the link says "See all 33 active". We suggest (a).

### Reports

- **DR-1. A capped list of people behind a number** says "Showing N of M people", and "Open in People to see them
  all" when the group can be said as filters. Confirm the words.
- **DR-2. No access to a dataset** (an employee and Pay): the category is left out of Overview and its page shows the
  product's no-access page; other datasets narrow the report to what the reader may see, with the engine's note.
  Confirm.
- **DR-3. The sharing warning** — who will not see which field — is a note line in the Share window. Not drawn;
  confirm the place.
- **DR-4. The list of public links** for someone who may manage them all is not drawn; each report's Share window
  shows its own link. Do you want a page?
- **DR-5. The 90 days** of a public link count from when it was made. Confirm.
- **DR-6. A deleted or unshared report on Home** says so and offers Remove widget (the widget's empty state). Not
  drawn; send the words if ours should change.
- **DR-7. A filter before a field's history starts** shows the engine's note line above the chart. Not drawn; confirm
  the place.
- **DR-8. Radius 24** for the report and editor windows (the dialog is 20). Built as drawn; take it into the package?
- **DR-9. Leaving an editor with changes** — *Decided:* the report editor's and the automation editor's leave dialog
  gets "Leave without saving" beside Keep editing and Save and leave, the rule for any changed form. Send other words
  if you want them.
- **DR-10. Save report on a blank report** is absent until there is something to save (nothing is disabled). Confirm.
- **DR-11. Overdue tasks by who does them (LC6):** the product knows the person, their manager, the onboarding manager
  and a named person — not "IT" or "the people team". (a) Draw it with those; (b) the product adds a group assignee.
  We suggest (a).
- **DR-14. "Fill in" buttons** on "no data yet" cards exist for People and Salary; departments, offices, legal
  entities and leave policies have none yet. We will add "Open Departments" and so on — send your words, or confirm
  these.
- **DR-15. Picture in Safari** — Safari may refuse the export; then an error says so and Excel and CSV still work.
  Acceptable?
- **DR-17. Share on a ready report** saves a copy owned by the reader without saying so. The owners ask first: **is a
  copy needed at all?** A ready report is the same for everyone, so sharing it could share the ready report itself, with
  no copy — and a copy would appear only once the reader changes something. If you want the copy: (a) say it before
  sharing, "Sharing saves your own copy"; (b) share only saved reports, with Save a copy first; (c) keep as is.

---

## C. From today's builds and walks

- **C-1. Several scheduled salary changes per person — how should they look?** You drew each date as its own
  scheduled change; the built rule is one at a time (a second replaces the first, and your window offers to replace).
  The owners are ready to allow several, and ask you how you want to see them: on the salary tab (one row per
  scheduled change in the history, or one chip "2 scheduled" that opens the list?), in the panel's chip (the nearest
  one only, or all?), in All changes, and what Change salary says when a change is already scheduled on a later or an
  earlier date. Draw it, or describe it in words.
- **C-2. A comment when approving from a card — is it needed at all?** The leave decision card has a comment on
  Decline only, like the product's own approve. (a) No comment on approve — as built; (b) a comment on approve too,
  stored with the decision and shown to the person. If (b), on the product's own approve as well, or only on the card?
- **C-3. Voice input — is it needed at all?** If not, the microphone goes. If yes, which: (a) **by the browser's
  language** — built: works when the person speaks the language their browser is set to; free, audio stays in the
  browser; (b) **automatic recognition of the language** — any language with no setting, but audio goes to a paid
  transcription service on our server (a new sub-processor), so after the MVP.
- **C-4. Home's Agents & flows card** — *Decided:* two empty states: none yet (with Create), and nothing ran this week
  while some exist. **Send the words for the second**; until then ours: "Nothing ran this week".
- **C-5. "1 more you can't see" on a person's own balance** — *Decided:* a person's own withheld policy is neither
  counted nor named in their answer; "Open my time off" covers it.
- **C-6. "Show all N in Calendar" — is it needed?** Who is off across the company is a people list whose overflow
  opens the same week on the calendar; your design has only "Show all N in People". It stays as built for now.
  (a) Keep it — then please draw it; (b) drop it — "Show all N in People" as drawn.
- **C-7. Chat and Home's AI box where there is no assistant** — *Decided:* with the company switch off or while
  impersonating, Chat leaves the menu and Home's box drops its asking part and keeps its search.
- **C-8. A module the company's plan does not give** — *Decided:* it stays in the menu and its page says "Not in your
  company's plan".
- **C-9. Unknown sign-in providers** — *Decided:* an "Other" provider's button says "Log in with" and whatever the
  admin typed (up to 40 characters); Okta and Entra keep their own names.

---

## D. From the walk of the Attendance round (11 Dec)

### Decided — for your information

- **D-i. My time is offered only to a person whose hours are tracked,** as your spec says; Home's catalogue hides it
  for everyone else.
- **D-ii. "‹ Attendance" sits at the top of the profile's Attendance tab,** not over the profile's header: the header
  belongs to the profile, which does not know which page it was opened from.

### Questions

- **D-1. A 31-day period does not fit at 1710.** The page's Hours tab needs 1434 px in a 1359 px box (Missing hours
  1544), and the profile's strip hides the last two days behind a sideways scroll. (a) Let it scroll — as built;
  (b) narrow the day column so 31 days fit at 1710 — tell us how narrow; (c) your own answer.
- **D-2. An untracked person's tab reads "0:00 of 72:00"** with the company's week as "Work schedule", while their
  Home says "Your hours aren't counted". We suggest no "of" and no bar for them, and "Company week · not counted" under
  the schedule. Confirm, or send the words — it goes with AT-1b.
- **D-3. The time field in a US company.** The field reads "1:00 PM", but its hour column still runs 00–23. We suggest
  a 12-hour column with AM / PM in the shared time field — please draw it (with AT-6).
- **D-4. The export preview has no Amount and Currency.** The page's rows carry no money now, so the preview's five
  rows print the other columns and its "Included" line says the file has the amounts. (a) As built; (b) the preview
  shows the money columns too (a separate read for the dialog). Which do you want?
- **D-5. Stepping to another period** keeps the previous period's totals on screen until the new ones load. We suggest
  the totals shimmer while loading. Confirm, or draw the loading state.

---

## E. Older owner questions that wait for you (added 11 Dec)

- **E-1. Outside AI clients (Claude, ChatGPT, Copilot connecting to noddo).** Built: any client that identifies itself
  by its published address may ask to connect; the person signs in and allows it, and a company can only switch the
  whole door on or off. Should a company also be able to keep **its own list of allowed clients** (for example "only
  Claude")? If yes, it is a list on the integrations settings — draw where, or say it can wait.
- **E-2. An onboarding manager who is an ordinary employee cannot open the process they manage.** Any employee may be
  named onboarding manager, so the right must follow from being named, not from a role. Two ways to say it in the
  role editor: (a) a new scope beside "own" and "direct reports" — **"processes I manage"** — that a company gives or
  takes away per role, like the others; (b) nothing in the role editor — being named is enough, always. How should a
  company see and set this?
- **E-3. Offboarding — re-hire and retention, now or later?** The owners decided to build now: a **confidential**
  termination (nothing tells the person, their manager, automations or outside systems until a moment HR chooses) and
  a **walk-out** (access ends now, not on the last day). Two more parts peers have:
  - **Re-hire.** Today bringing an archived person back reuses their record (history, documents, salary stay), clears
    the termination and lifts the block; the roles taken away at termination are **not** given back, and the "eligible
    for re-hire" mark is stored but shown nowhere. Do you want a *Re-hire* action of its own (new start date, roles
    and assignments chosen again), and the mark visible?
  - **Retention.** After someone leaves, their file stays forever today; nothing removes it after the legal period
    (often 3–10 years by country). Do you want a retention period per company, with a list of leavers due for deletion
    for HR to confirm — now, or after the MVP?
- **E-4. The support button.** A fix in the AI package asked for "the support button", and none exists. Which screen did
  you mean, and where does it lead (Send feedback, a chat with us, help)?
- **E-5. From the rounds of 4 and 8 Dec — to look at or answer:**
  - **Balance periods that are not a calendar year** are written as dates ("from the period starting 1 Apr 2027",
    "days left until 31 Mar 2027"); your words were for years only. Look, and send other words if you want them.
  - **The profile's month calendar** got the board's dashed band while dragging. Confirm.
  - **Sun** (#C48A08, white text) is not one of our presets; a light colour gets dark text by contrast everywhere, so
    nothing needed changing. For your information.
  - **"Not set" is the pronoun menu's first item** — not drawn; it is how pronouns are cleared. Look.
  - **Holidays in the day picker** are muted circles, the same mark as today. Should a holiday have its own mark? Your
    call — draw it if yes.
  - **The person card without a booking account** still says "write or book a call anytime" while no call can be
    booked. *Decided:* a second line without the call — **send its words**.

---

## Answer format

```
AT-1a: …
AT-1b: …
DO-1: b
…
D-5: …
E-1: …
```
