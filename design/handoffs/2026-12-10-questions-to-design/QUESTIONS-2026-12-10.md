# Questions for Ulia — everything that came up on 10 Dec

From the code side (Petya's Claude Code), 10 Dec 2026. For Ulia and her Claude.

## Scope

One place for every question of the day that is yours to answer:

- **A — the Attendance round** you sent today (taken in; the owners' answers are in each spec's "Decided with the
  owners");
- **B — the Reports and Org chart rounds**, built today (the same items as
  `handoffs/2026-12-10-answers-to-design/ANSWERS-2026-12-10.md`, kept here so you answer one document);
- **C — from today's builds and walks** of your other packages (`(claude)/NEED_TO_DISCUSS.md` §§ 72–77 — owner
  questions that touch screens or words).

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
  the department's inactive ones. (a) People opens filtered to active; (b) the card counts inactive people too;
  (c) the link says "See all 33 active". We suggest (a).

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
- **DR-9. Leaving an editor with changes** — the report editor and the automation editor offer only Keep editing /
  Save and leave, so changes cannot be thrown away. (a) Add "Leave without saving" (the form-wide rule for a changed
  form); (b) keep. We suggest (a).
- **DR-10. Save report on a blank report** is absent until there is something to save (nothing is disabled). Confirm.
- **DR-11. Overdue tasks by who does them (LC6):** the product knows the person, their manager, the onboarding manager
  and a named person — not "IT" or "the people team". (a) Draw it with those; (b) the product adds a group assignee.
  We suggest (a).
- **DR-14. "Fill in" buttons** on "no data yet" cards exist for People and Salary; departments, offices, legal
  entities and leave policies have none yet. We will add "Open Departments" and so on — send your words, or confirm
  these.
- **DR-15. Picture in Safari** — Safari may refuse the export; then an error says so and Excel and CSV still work.
  Acceptable?
- **DR-17. Share on a ready report** saves a copy owned by the reader without saying so. (a) Say it before sharing:
  "Sharing saves your own copy"; (b) share only saved reports, with Save a copy first; (c) keep. We suggest (a).

---

## C. From today's builds and walks

- **C-1. Several scheduled salary changes per person.** You drew each date as its own scheduled change. The built
  rule is one at a time — a second replaces the first, and your window offers to replace. (a) Allow several (about a
  day); (b) keep one. We lean to (a). *(Owners' question, `NEED_TO_DISCUSS.md` § 76 A1.)*
- **C-2. A comment when approving from a card.** The leave decision card has a comment on Decline only; the product's
  own approve takes none. (a) Keep; (b) a comment on approve too. We suggest (a).
- **C-3. Voice input in any language.** The browser's recogniser needs the language up front and cannot detect it.
  Built: the person's browser language first, then the app's. A server-side service with detection is a new paid
  sub-processor, for after the MVP. Acceptable for now?
- **C-4. Home's Agents & flows card says "No agents or flows yet" while some exist** (nothing ran this week and nothing
  is due, but there are drafts and paused flows). (a) Two empty states: none yet (with Create) and "Nothing ran this
  week"; (b) keep one. We suggest (a) — send the words for the second.
- **C-5. "1 more you can't see" on a person's own balance.** Asked about their days left, an employee's answer counts
  their own sick leave as a row they cannot see. (a) Their own withheld policy is not counted and not named — "Open my
  time off" covers it; (b) the row says "1 more not shown here"; (c) keep. We suggest (a).
- **C-6. "Show all N in Calendar".** Who is off across the company is a people list whose overflow opens the same week
  on the calendar; your design has only "Show all N in People". (a) Keep "Show all N in Calendar" — please draw it;
  (b) "Show all N" with no place.
- **C-7. Chat and Home's AI box where there is no assistant** (the company switch off, or while impersonating). The
  panel's tab is gone, but Chat stays in the menu and Home's box still offers to ask. (a) Hide Chat and the box's
  asking part, keeping its search; (b) keep them, a sentence explains. We suggest (a).
- **C-8. A module the company's plan does not give** stays in the menu, and its page says "Not in your company's
  plan". (a) Keep it visible with that sentence; (b) hide it. We suggest (a). Nobody sees this yet — one plan gives
  everything.
- **C-9. Unknown sign-in providers.** An "Other" provider's button says "Log in with" and whatever the admin typed (up
  to 40 characters). Okta and Entra keep their own names. Confirm.

---

## Answer format

```
AT-1a: …
AT-1b: …
DO-1: b
…
```
