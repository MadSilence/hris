# Brief: Time Off — everything the module does

For Ulia, to design the Time Off module from scratch. It describes **what the product does**, not how today's screens
look: draw it as you see fit. Every rule here is read from the code as it stands, and the parts most likely to surprise
were checked against it a second time.

How to read the marks:

- **⚠ Nuance** — works as intended, but easy to get wrong on a screen or to be surprised by.
- **🐞 Suspected defect** — the code does something that looks wrong, or two parts of the product disagree. Listed
  again, with evidence, in § 17.
- **❓ Question** — needs your answer (or both owners'). All of them are collected in § 18.

What is decided and why: `(claude)/DECISIONS.md` § "Time Off". How it works inside: `(claude)/technical_documentation/TIME_OFF.md`.
Every open question about the module, yours and the owners', is in § 18; the earlier ones that are gone were
answered by building them.

---

## 1. The idea in one paragraph

A company describes **kinds of absence** (leave types: vacation, sick, parental…), and for each writes one or more
**policies** — how much a person gets, how it grows, renews and carries over, how it is counted, who approves, and what
a request may ask for. A policy is **assigned** to people, by hand, in bulk, or by a live rule. Each assignment gives the
person a **balance per period** (usually a year), kept as a ledger — every day given, taken, returned or burned is a line
with a reason. People **request** leave; the request is approved by a chain of people (or not at all), and only then
are the days taken from the balance. Leave can be edited, cancelled (asked for, or done at once by an administrator),
and is recounted automatically when something outside it changes what a day costs (holidays, a work schedule, a leaver's
last day). Everything is journalled, notified and visible to exactly the people who may see it.

---

## 2. Vocabulary

| Word | Meaning |
|---|---|
| **Leave type** | *What* the absence is: name, colour, category (Vacation, Sick, Parental, Unpaid, Other). Reporting groups by it |
| **Policy** | *How much and under what rules* a type is given: "Vacation — Standard 25 days". A type may have several policies (full-time, part-time, Germany, interns) |
| **Assignment** | *Who* gets a policy, from a date, optionally until a date |
| **Balance period** | The window a balance belongs to — a year from a fixed date, a year from the person's hire date, or one open-ended period. Never "the calendar year" by default |
| **Balance** | What a person has under one assignment in one period. Three numbers: **current** (given minus taken), **pending** (waiting for approval), **available** (current minus pending) |
| **Ledger / history** | Every movement of a balance with its date, amount, reason and who made it. The balance is always exactly the sum of its lines |
| **Request** | One continuous absence: first day, last day, each edge a whole or a half day (or hours by the clock on a policy in hours) |
| **Unit** | A policy counts in **days** (with halves) or in **hours** |
| **Counting mode** | **Working days** (only days the person works, holidays free) or **calendar days** (every day counts) |
| **Chain** | Who approves a request: one or more steps, each the person's manager or a named person |
| **Delegate** | Somebody who approves in an approver's place while the approver is on approved leave |
| **Fallback role** | A role whose holders approve when a step has nobody who can decide |
| **Recount** | Re-pricing leave from today on because something changed what its days cost |
| **Settlement** | Cutting or cancelling leave that runs past the last day it can be taken (a leaver, an ended assignment, an archived policy) |

---

## 3. Who can do what

Rights are per company role and may be scoped (to a department, an office, the person's reports…). Three rights matter:

| Right | Gives |
|---|---|
| `PEOPLE.TIME_OFF` VIEW over a person | See their balances, requests and leave. Everybody holds it over themselves, so **an employee always reads their own leave** |
| `PEOPLE.TIME_OFF` EDIT | File leave for themselves |
| `PEOPLE.TIME_OFF` MANAGE over a person | Act as an administrator of that person's leave: cancel at once, remove past leave, adjust a balance, *Approve anyway / Reject anyway*, be the last-resort approver |
| `PEOPLE.TIME_OFF_POLICIES` VIEW / EDIT / MANAGE | Read the leave types and policies / file on someone's behalf and assign / create, edit, archive, delete |

Roles a company always has: **System Owner**, **Admin**, **Default User** (employee). **Manager** is a seeded ordinary
role today (❓ § 18 — Petr proposes making it mandatory, held automatically by everyone with reports).

- **The System Owner's own requests are approved on submission.**
- **A manager** decides their reports' requests because they are the `MANAGER` step of the chain, not because of a right.
  Whether a manager may edit or cancel their team's leave is a policy setting (§ 5.11).
- **An administrator** (MANAGE over the person) is never bound by a policy's edit rules, and their cancel is immediate.
- ⚠ The rights are checked on the server whatever the screen shows; a screen that hides a button is only courtesy.
  Today some write buttons follow the right exactly, some do not (§ 17.5).
- ⚠ A company may build an HR role scoped to one department. Today two different rights act as "administrator" of leave,
  one scoped and one company-wide, and some writes do not check scope (🐞 § 17, T14, T17); ❓ § 18 asks whether such a
  role is part of the model at all.

---

## 4. Leave types

| Field | Values | Notes |
|---|---|---|
| Name | text | Company content, never translated |
| Category | Vacation · Sick · Parental · Unpaid · Other | Drives defaults: a new policy of a **Sick** type starts private (§ 5.1) |
| Description | up to 1000 characters | |
| Status | active · archived | Archive and restore |

- ⚠ **A leave type has no colour** — the colour belongs to each policy, so two policies of one type can look different on
  the calendar. Category is read for two things only: a Sick type makes new policies private, and Vacation is listed
  first among a person's balances.

- A type has no delete — only archive.
- **Archived type:** no new policy of it, and no new request on it. Its policies stay active, with no warning: accrual
  and renewal go on, approved leave ahead stands. ⚠ What happens to its live policies, waiting
  requests and approved leave ahead when the *type* is archived is not settled the way it is for a *policy* (§ 7.4):
  ❓ § 18.
- ⚠ "Health data" is decided in two different ways in the product: some places look at the type's **category = Sick**,
  others at the policy's **private** flag. A private non-sick policy and a public sick one are both possible. ❓ § 18.

---

## 5. A policy — every setting

A policy is created in one go (today a 12-step wizard) and saved as a whole: if any part is refused, nothing is saved.
Sections marked *(toggle)* do not exist until switched on; off, the policy follows the defaults described.

### 5.1 Basics

| Setting | Values / default | Changeable once active? | Meaning and nuances |
|---|---|---|---|
| Name, description | text | yes | Description is shown to administrators only |
| Colour | a tag colour; default: the first one no other policy of the company uses | yes | |
| Unit | **Days** (default) · **Hours** | **yes** — everything is converted (§ 9.5) | Balances, ledger, limits are all in this unit |
| Paid | yes (default) / no | yes | Feeds Salary (unpaid leave is deducted from pay) and Reports. ⚠ Not shown to the person anywhere else |
| Private ("hidden from employees") | off / on; **on by default for a Sick type** | yes | Colleagues see "Time off" / "Away" instead of the type; the policy is not listed to people who are not on it. **The person themself always sees their own policy** |
| Effective date | a date | yes | Until that day the policy is hidden from its people and they cannot file on it; administrators and managers may file for them. ⚠ It does **not** start periods, grants or accrual — the assignment's date does. ❓ § 18: is this field worth keeping? |

### 5.2 Entitlement — how much

| Setting | Values / default | Changeable? | Meaning |
|---|---|---|---|
| Granting mode | **Up front** (the whole period's days on its first day) · **Accrued** (earned step by step) | **No, once any balance exists** — switching would give twice | |
| Yearly quota | a number in the policy's unit | yes — the administrator chooses what it does to the running period (§ 7.3) | For up-front: the period's grant. For a policy in hours: written for **the company's full week**, scaled per person (§ 9.4) |
| Unlimited | off / on | yes | No balance gate at all (some countries forbid capping sick leave). ⚠ Carry-over, negative limits and accrual mean nothing then, but nothing stops you combining them (🐞 T33) |
| Requests ahead of accrual | on / off | — | For accrued policies: may a person ask for days not yet earned (up to the period's total). 🐞 Stored but never enforced (T27). ❓ Keep and make it work, or remove? |
| First-period grant (joiners) | the whole period (default) · the share still ahead · nothing until the next period | yes | What somebody who starts part-way through a period gets. Whoever assigns by hand may override it per assignment, seeing the days each answer gives |

### 5.3 Accrual *(toggle; only for Accrued)*

| Setting | Values | Meaning |
|---|---|---|
| Frequency | Weekly · Monthly · Annually | How often a step is credited |
| Amount | number | Per step. In hours: scaled by the person's schedule, by the schedule **of the days it was earned in** |
| Cap | number; default the yearly quota | ⚠ Limits the days **accrued**, not the balance (carry-over comes on top). On a period without an end it grows by one cap a year. Scaled too |
| Timing | start of the step · end of the step | Credited at the beginning or the end of each week / month / year |
| Accrue during the waiting period | on / off | Whether days are earned before the person is eligible (§ 5.9) |

- ⚠ **Days accrue during a long absence**, with no setting to stop it (decided).
- ⚠ Accrual and renewal are **silent** — nobody is notified (decided); only burning carry-over is warned about.

### 5.4 Renewal — when a period starts

| Type | Period | Anchor |
|---|---|---|
| Yearly on a fixed date | one year | a month and day, e.g. 1 January or 1 April |
| Anniversary | one year | the person's hire date (a person without one cannot hold such a policy — bulk assignment skips them with the reason) |
| Manual | one period, never renews | the assignment's start; the administrator keeps the balance by hand |

- A day is clamped to its month: a 31st anchor lands on the 30th, or 28/29 February.
- **Moving the renewal date** of a live policy applies from the next period; the period in between is shortened to meet
  the new date, and the administrator chooses what that short period gives: nothing, the whole allowance, or the share.
- ⚠ A period that is not a calendar year is always written as dates ("the period starting 1 Apr 2027"), never as "2027".

### 5.5 Carry-over and negative balance

| Setting | Values | Meaning |
|---|---|---|
| Carry-over | None · Unlimited · Limited to N | What is left at renewal moves into the new period. Carried is **the balance minus what is waiting for approval** |
| Carry-over expiry | Never · after N days / months / years | Carried-over days burn after that time. **The person is warned 30 days before** |
| Negative carry-over | allowed / not, with a limit | Whether a negative balance moves into the next period (as a debt) |
| Negative balance | allowed / not | Whether a request may take the balance below zero |
| Maximum negative | a number | The floor |
| Capped by the quota | on / off | The floor is minus the (person's scaled) yearly quota. With both set, the stricter holds |

- **Expiry counts from the start of the new period** ("burns after 3 months" = 31 March for a 1 January renewal).
- ⚠ **A debt is forgiven at renewal by default**: without "negative carry-over", −5 on 31 December becomes 0; debt
  beyond the negative carry-over limit is forgiven too.
- **Carried-over days are spent first** within a period (they are the ones that burn), then adjustments, then the
  period's own days.
- ⚠ Carry-over and its limit are **one number for everybody**, not scaled by a part-timer's schedule (decided).
- ⚠ A request declined *after* renewal does not give its days back to the carry-over: at renewal they were still
  waiting, so they were not carried (decided).
- ⚠ Expiry never takes back days already spent, and leaves the carried days that waiting requests will use.

### 5.6 Counting — how a request's length is computed

| Setting | Values | Meaning |
|---|---|---|
| Counting mode | **Calendar days** (default) · **Working days** | ⚠ The default is calendar days — a vacation policy created without touching it charges weekends. Working days skip the person's days off and public holidays; calendar days charge every day (right for parental and unpaid leave) |
| Public holidays consume balance | off (default) / on | With *on*, a holiday inside leave costs like a working day |

Details in § 9.

### 5.7 Request rules — what a request may ask for

| Setting | Values / default | Meaning |
|---|---|---|
| Smallest unit | **Whole days** (default) · **Half days** · **Hours** (only on a policy in hours) | Whole days refuses a half; half days allow first/second half on the edges; hours allow "from 10:00 to 14:00" by whole hours |
| Minimum / maximum length per request | number, optional | |
| Minimum gap between requests | days | Calendar days, between requests of the same policy. ⚠ Complementary halves of one day count as a gap of zero |
| Maximum per year | number | ⚠ Despite the name: **per balance period, in the policy's unit**, counting waiting requests too |
| Past requests | allowed / not; how many days back | Cannot be on together with *notice* |
| Notice | on / off; N days ahead | |
| Certificate | none · always · from N days | ⚠ **Asked for, never collected**: the person and the approver are told a certificate is needed; nothing can be attached (decided — revisit when leave can carry a file) |

- **A request keeps the rules it was filed under.** Changing these rules later does not touch filed requests unless the
  administrator chooses to recount them (§ 7.3). Example: a half day filed while halves were allowed stays allowed after
  the policy goes to whole days.

### 5.8 Approval

| Setting | Values | Meaning |
|---|---|---|
| Approval required | yes / no | *No*: approved the moment it is filed; the manager is told. 🐞 The default differs: a policy made in the wizard starts **without** approval, one made any other way (the API, the seed) asks the manager (§ 17) |
| Mode | **In order** (each in turn, all sign) · **All** (any order) · **Any N of M** | |
| Steps | each: **the person's manager** or **a named person**; an order for *in order* | No per-step "required" flag |
| N | for *Any N* | Must not exceed the number of steps |
| Fallback role | a role, or explicitly "none" (warned) | Its holders decide a step whose approver cannot (§ 10.4) |

- A policy that requires approval and names nobody **cannot be activated**.
- **No approval section at all** = an implicit chain: the person's manager, with everyone who manages the person's time
  off as fallback.
- A chain that resolves to nobody for some person refuses their request ("nobody can approve this") — only when even the
  last-resort approvers are missing.
- ⚠ A person named as an approver in a policy **cannot be deleted**; the refusal names the policy. (Petr wants a window
  explaining what happens to those steps instead — § 18.)

### 5.9 Eligibility *(toggle)* — the waiting period

| Setting | Values | Meaning |
|---|---|---|
| Delay | N days / months / years | |
| From | hire date · probation end | |

- Before the end of the waiting period a request is refused. Whether days accrue meanwhile is § 5.3.
- ⚠ A person **without a hire date** (or without a probation end, when that is the reference) has **no** waiting period —
  silently. The same holds for tenure rewards.
- ⚠ **Order of refusals**: a new hire asking for more than they hold is told *the balance is short*, not *you are not
  eligible yet* (§ 10.1).

### 5.10 Restrictions *(toggle)* — blackouts and coverage caps

One list, each item one of two types:

| Type | Fields | Meaning |
|---|---|---|
| **Blackout** | name, from, to, repeats yearly or not; block or warn | No leave on these dates |
| **Coverage cap** | scope (team · department · company), at most N people away; block or warn | Not more than N of the group away on one day |

- A refusal names **the days** in the way, not the colleagues' requests.
- A cap counts **waiting requests too**, weekends, and leave of **every** policy, not only this one.
- ⚠ A half day away counts as a whole day for a coverage cap.
- ⚠ **Somebody in no team is unconstrained** by a team cap.
- ⚠ Checked at filing, at editing **and again at the last signature** — a request can pass at filing and be blocked at
  approval because others were approved meanwhile. *Approve anyway* passes them.
- ❓ One list with a type, or two sections? (§ 18)

### 5.11 Editing rules *(toggle)* — who may change filed leave

| Setting | Default | Meaning |
|---|---|---|
| Employee may edit own requests | on | ⚠ Off does not stop the person **withdrawing** a pending request — only changing its dates |
| … also approved ones | off | Edit only; cancelling approved leave is the next row |
| … also while the leave is under way | off | With it off, **neither the person nor the manager may edit or cancel leave that has begun** |
| Editing approved leave needs approval again | on | **Also decides cancellation**: when on, an employee cancelling approved leave *asks*; when off, it is immediate |
| Manager may edit the team's requests | on | The **direct** manager only; also lets them cancel at once. 🐞 No screen offers it today (§ 17) |

- These rules bind **the person and their manager, never an administrator**.
- ⚠ One setting ("needs approval again") governs two different things — re-approval of an edit and whether a
  cancellation is asked. Worth separating on screen, or at least saying so (❓ § 18).

### 5.12 Tenure rewards *(toggle)*

A list of rows: *after N years of service → + M* (in the policy's unit). The highest row reached counts, by the person's
years **at the start of the period**: somebody reaching 5 years in March on a 1 January renewal gets it next January. Given
when a period opens (first grant or renewal), never mid-period; on an accrued policy it comes up front. Scaled by schedule
on a policy in hours. Meaningless on an unlimited policy (it gives 0), though offered.

---

## 6. Policy states and actions

| State | Means |
|---|---|
| **Draft** | Being set up. Not assignable (refused, or skipped in bulk with the reason), no accrual, no renewal, no requests |
| **Active** | Live |
| **Archived** | Retired. See § 7.4 |

| Action | Rules |
|---|---|
| Create | Whole policy in one save |
| Activate | Refused if it requires approval and names nobody. Restoring an archived policy brings it back as a draft; activating it asks whether to give anything for the time it was away |
| Edit | § 7 |
| Duplicate | A copy as a draft |
| Archive | Shows first whom it touches and what each loses; § 7.4 |
| Restore | Back as a draft; brings none of the cancelled leave back |
| Delete | **Only a draft with no history** |
| Export | The policies as a file |

---

## 7. Changing a live policy

### 7.1 The rule

**A request is a contract: it keeps the terms it was filed under** — how days are counted and what a request may ask
for. What belongs to the balance or the chain is read as it is now: the quota, negative limits, who approves, blackouts
and caps. **A policy save never moves somebody's days on its own** — the administrator decides.

### 7.2 Before editing

The editor first says how many people and requests stand on the policy.

### 7.3 The change list (on saving)

Saving an edited policy shows what the change would touch, and the administrator decides each:

| What changed | What is offered | If not chosen |
|---|---|---|
| Counting mode or request rules | recount the named requests from today on (each request ticked separately, or all) — "2 → 4 days" | they keep their version |
| The unit (days ↔ hours) | nothing to choose: every amount is converted. If counting changed in the same save, the recount is offered as above, in the new unit | converted, counted as filed |
| The chain, its mode, or approval switched off | approve the waiting requests that now need nobody else | they keep waiting |
| An up-front quota | the whole difference now · the share for the days ahead · from the next period | from the next period |
| A blackout or a cap | nothing — the list names the days that will refuse at the last signature | — |
| The renewal date | what the short period gives: nothing · whole · share | the share |

- People outside the administrator's scope are **counted, not named**.
- A request that no longer qualifies by the time of the save is passed over; the save stands.

**Worked example — quota change** (people with a full schedule): 20 days a year, renewed 1 January; on 1 March the
quota becomes 24. *Whole*: +4 now. *Share ahead*: +4 × 306/365 ≈ +3.35. *Next period*: nothing until 1 January, then 24.
For a part-timer on an hours policy every number is scaled by their share of the week.

### 7.4 A change on a later day

The whole edited policy, with those choices, can be **saved for a date**. Rules:

- One planned change per policy; while it waits, the policy takes no other edit (an edit made then would be lost on the
  day). Opening the editor shows the planned version; planning again replaces it; *Save now* with "replace" takes its
  place; archiving removes it.
- Planning tries the save and rolls it back, so what would be refused is refused at once.
- On the day the planner must still hold the right; if the change cannot be made, the policy stays as it was and the
  planner is told.

### 7.5 Archiving

Archiving **ends what stands on the policy**: waiting requests and leave later than today are cancelled, leave under
way ends today, the leave type is freed for another policy. The people affected are told. Before confirming, the
administrator sees whom it touches, the leave each loses and the balance that goes out of use. Restoring brings none of
it back.

---

## 8. Assignment — who holds a policy

### 8.1 Ways to assign

| Way | Who | Notes |
|---|---|---|
| One person by hand | `TIME_OFF_POLICIES` EDIT | Choose the start date; for a part-way period, choose what they get (whole · share · nothing), seeing the days each gives. The person is notified |
| Bulk: a selection or a filter | same | The same checks as one assignment, reported as **skips with reasons** (draft policy, no hire date for an anniversary policy, outside the administrator's scope) |
| A live rule ("everyone who matches") | same | Assigns whoever matches, **whatever its author may see**; from the day the person starts matching |
| An automation step | — | Takes the policy's own first-period setting |

- ⚠ **A policy given by a rule is never taken back** when the person stops matching (Anna moves from Berlin to Prague and
  keeps the Berlin policy; the Prague one is skipped for her). Petr wants it taken back. ❓ § 18 — the most important
  open question of the module.
- 🐞 Bulk and rule assignments do not notify the person (§ 17).
- An assignment may **start in the past**: every period since is created, each with its own grant.
- A request **before the assignment's start** is refused in its own words: "Annual leave applies from 10 Dec".

### 8.2 Several policies of one type

A person may hold **several policies of one leave type** at once, each with its own balance. Assigning a second asks:

- **Keep both** — the request window then asks which policy (and so which balance) each request draws from, **none
  preselected**.
- **Move** — the old balance stays usable until its period ends and gets nothing more; what is then left is: dropped ·
  counted under the new policy's carry-over rule · carried on as a balance of the old policy.

### 8.3 Ending an assignment

Has a last day. Leave after it is cancelled, leave across it is cut (§ 11.3). The balance stays readable. ⚠ An
assignment that has **not started yet** cannot be removed: *End* sends today, which is before the start, and is refused
(listed in the owners' "planned changes" review).

---

## 9. Counting — what a request costs

### 9.1 Which days are working days

A fact about the **person**: their own **work schedule** (hours per weekday, effective from a date), else the
**company's week** (working days + a daily norm, e.g. Mon–Fri × 8 h). Never per policy.

- A schedule is effective-dated and has **no edit or delete**: a correction is a new row from a date. ⚠ A mistyped
  future schedule cannot be removed and recounts leave (in the owners' "planned changes" review).

### 9.2 Days and halves

Per day, in halves:

| Day | Whole day | First half | Second half |
|---|---|---|---|
| ordinary working day | 1 | 0.5 | 0.5 |
| half-day public holiday | 0.5 | 0.5 | **0** (a half-day holiday is always the second half) |
| full holiday, or not the person's working day | 0 | 0 | 0 |
| *calendar days*, or *holidays consume balance* | 1 | 0.5 | 0.5 |

- A request is **one continuous absence**: a multi-day request may start on a whole day or a second half and end on a
  whole day or a first half. A one-day request has the same part on both ends.
- Always "first half / second half", **never morning / afternoon** — people keep their own working days.
- **A half-day holiday inside leave costs half a day even if the policy does not allow half-day requests** — so balances
  can read "15.5 days" on any policy.
- A request counting **zero** is refused; a half on a day the person does not work is refused.

### 9.3 Hours

- **A whole day costs the person's own hours for that day** by their schedule (a 6-hour Friday costs 6), a half costs
  half of it.
- Part of one day by the clock, in whole hours ("10:00–14:00"), both edges in hours. Costs its hours up to the day's norm;
  a half-day holiday leaves only the hours before noon.
- Calendars, attendance and the gap rule think in halves: **noon** decides which half a stretch touches. Two stretches by
  the clock overlap only on a shared hour.
- A policy in days takes no hours.
- ⚠ **In hours, calendar days cost the same as working days**: a day the person does not work has no hours. The counting
  mode then only changes the price of holidays.

### 9.4 A quota in hours follows the person's schedule

What a policy in hours gives is written **for the company's full week**. A person with their own schedule gets its share
by **weekly hours**, and their own schedule always comes before the company's.

| Schedule | Share | Quota 160 h gives |
|---|---|---|
| none (the company's 5 × 8 h) | 100% | 160 h |
| 5 × 4 h | 50% | 80 h |
| 3 × 8 h | 60% | 96 h |

- Scaled: the quota, accrual amount and cap, tenure reward, a negative limit set by the quota. **Not scaled**: carry-over
  and request limits.
- **A new schedule in the middle of a period** moves what was given up front to the new share, from its day, as its own
  history line "Working schedule changed". What has accrued stays. Example: 160 h, 5 × 4 h from 1 July → 119.67 h.
- A changed **company** week reaches people with their own schedule only at the next renewal.
- A policy in **days** gives everybody the same number.

### 9.5 Changing the unit of a live policy

Everything a person has — every period, history line and request — is multiplied by the length of their working day, so
what they can still take stays the same time off; leave not yet begun is then counted by their schedule. The policy's own
limits are multiplied by the company's day. ⚠ Limits become fractions (a carry-over limit of 5 hours becomes 0.63 days) —
the administrator should be shown and asked to round them.

---

## 10. Requests

### 10.1 Filing

Who: the person (needs `PEOPLE.TIME_OFF` EDIT); somebody filing on their behalf (`TIME_OFF_POLICIES` EDIT, from the company
calendar or the profile). What is asked: policy (if several), first and last day, halves or hours, a note; if it overlaps
other leave, a choice (§ 10.2).

**Checks, in this order** — the first that fails is what the person is told:

1. not before the person's hire date (any policy, create and edit);
2. the chain can approve this person;
3. the length is not zero;
4. **the balance** (available, i.e. minus pending) — or the negative floor;
5. request rules: unit, length, gap, per-year maximum, past days, notice;
6. eligibility (waiting period);
7. blackouts and coverage caps;
8. plus: not before the assignment applies, not after it or the person's last day, not on a draft/archived policy or an
   archived type, not overlapping the same half.

- ⚠ A leaver who may not yet see their own last day **is not refused** for leave past it — the refusal would disclose the
  leaving; it is settled on the day.
- **Before sending**, the person sees the count (from the server, never estimated), the balance after, and **who will
  approve** it.
- The count is the server's: duration is **never trusted from the client**.
- "Also off": who else from **the person's team and manager** is away on those dates (❓ § 18: label, and a switch to a
  wider circle).

### 10.2 Leave over leave

- **Same type**: the request takes only the new days; already-booked days in the middle make it **two requests**. No
  setting allows overlaps.
- **Another type** (falling ill on vacation): the person chooses — keep those days and ask for the rest, or **take them
  over**. Taken over, the vacation gives its days back **only when the sick leave is approved**; what is left of it stays
  (as two requests if the days were in its middle), and it is cancelled if nothing is left. A rejected request moves
  nothing. The person does it themselves, or an administrator for them.
- Leave in days cannot give up some hours of a day, so such an overlap refuses.

### 10.3 Across periods

A request may run over **any number of periods** and stays one request; each period is charged its own days and checked
against its own balance (the refusal names the short one). It may start in the current period or **one period ahead**
(people plan January in November), never two. The next period is opened early, with only its grant; at renewal its
carry-over and tenure reward are added.

- Refused when there is no next period: manual renewal, anniversary without a hire date, the assignment ends first.
- ⚠ On an **accrued** policy the next period starts at zero, so the part after the boundary is short unless negative
  balances are allowed.
- The request shows **one balance row**: what is left in this period, with the next period's part as a small line.
  Lists show it as one line; the split shows when opened.

### 10.4 Approval

**Who decides each step**, on today's date:

| Who | When | Signs as |
|---|---|---|
| the approver (the manager — resolved **now**, not at filing — or the named person; or whoever a step was reassigned to) | they can decide: exist, not archived/blocked, not the requester | direct |
| their **delegate** | the approver is on approved leave and has a delegate who can decide and is not away | "for Anna" |
| the administrators (Admin role; System Owner if nobody) | the approver is away and so is their delegate | fallback |
| holders of the policy's **fallback role** | the approver cannot decide, or is away with no delegate | fallback |
| everyone who manages the person's time off | none of the above exists; the request says why it came to them | fallback |

- Both the approver and the stand-ins are asked; **the first to act wins**, the other finds it answered.
- **A manager change mid-flight moves the right to sign**; the new manager is told, the old one's notice stops working.
- The request's **status stays "Pending" through the chain**; progress is read from the steps. ⚠ Who has not yet decided
  is shown **only to the people in the approval**; the requester sees whose desk it is on.
- **A decision is made on a version of the request**: if the dates were edited in between, the decision is refused (and
  the new dates are shown).
- **The last signature re-checks** the balance, blackouts and caps. A request that has become short is refused to a plain
  Approve; the approver may *Approve anyway*.
- **Approve anyway / Reject anyway** — anyone with MANAGE over the person: completes the request whatever steps are
  open; the skipped approvers are told only if the administrator ticks it. An administrator outside the chain **never
  approves through the ordinary button**.
- A quick Approve on a short balance (from Home, the inbox) is shown as **"Approve anyway"** with a mark that it takes the
  balance below zero.
- Decline: the reason is **optional**. An approval step shows the approver's job title.
- Approve and confirming a cancellation are **held for a few seconds with Undo** — today only from Home, the calendar card and the profile (T43).
- **Overdue**: a request whose first day comes unanswered keeps waiting; its deciders are reminded **once** per set of
  dates, and the request is marked *Overdue* until answered. It is never declined by itself or escalated.

**Delegation**

- A person has **one delegate for every leave**, with no dates of its own: their **line manager** until they pick
  someone (My preferences). An Admin or the owner may pick one for somebody else (for a person away who left nobody);
  HR may not.
- A delegation is written **only when the approver's own leave is approved**, for exactly its dates; it follows the leave
  (moved, removed with it). Picking again re-points the delegations of leave not yet over.
- A delegate who has left is **nobody** — never silently the manager; the page says so and the person picks again;
  meanwhile the fallback role decides.
- A delegate who is away themselves is passed over: straight to an administrator.
- The person may opt out of delegation (on by default). There is **no per-policy switch**.
- Delegation covers **approvals only** — leave requests and an automation's approval tasks, never other tasks.
- The delegate is told, and sees "for Anna" on each request.

**A leaver's decisions**: terminating somebody lists the requests waiting on them, their open tasks and the policy steps
naming them, with *Reassign to…* per group. Unchosen, each goes to the leaver's manager (or the fallback role, or, for
tasks, the onboarding manager). It applies **the day after the last working day** — the leaver keeps deciding while they
work.

### 10.5 Editing

| Who | May | Result |
|---|---|---|
| The person | by the edit rules (§ 5.11) | New dates **start the chain over** (signatures go, approvers asked again); a changed comment alone keeps them. Approved leave with "needs approval again": back to pending, its days returned to the reserve |
| Their manager | if the policy lets them | |
| An administrator | always | **Stays approved**; they may press *Request approvals* to send it back |

- An edit is checked like filing (balance, rules, blackouts, caps, hire date, waiting period); **shortening is never
  refused for the balance**.
- The start of an edited request stays in the period it was filed in; the end may move.

### 10.6 Cancelling — two paths

```
Pending ──cancel────────────────────────────────────► Cancelled
Approved ──employee asks──► Cancellation pending ──confirmed──► Cancelled
                                     └──declined──► Approved   (may be asked again)
Approved ──administrator (or a manager the policy allows) cancels──► Cancelled
```

- Whether the employee *asks* or cancels at once is the "needs approval again" edit rule.
- The **balance moves only when the cancellation is final**; while it waits the days are still charged, and the person
  counts as away.
- **Days that have begun are spent**: cancelling on the third day of five gives back three (today counts as spent; a
  half on today gives nothing back).
- A requested cancellation goes to the **whole chain** (and earlier signers still over the person); a reason travels
  with it. Any of them, or an administrator, answers — not necessarily who granted it.
- ⚠ The person cannot withdraw their ask, and an unanswered ask has no reminder and never expires (🐞 T21). On a policy
  without approval nobody can answer it at all (🐞 T20).

### 10.7 Past leave

**Leave that has ended is settled**: the person and their manager cannot change it, and a cancellation still waiting can
only be declined. An administrator may **remove** it: the record stays, cancelled and marked *removed*, and every day comes
back.

### 10.8 Request states

| State | Counted in the balance? | Next |
|---|---|---|
| Pending | no — reserved (shown as pending) | approve (all steps) → Approved; decline → Declined; cancel → Cancelled; edit → Pending |
| Approved | yes | ask to cancel → Cancellation pending; admin cancel → Cancelled; edit (person, re-approval on) → Pending |
| Cancellation pending | yes | confirm → Cancelled; decline → Approved |
| Declined | no | final |
| Cancelled (incl. *removed*) | no (unspent part returned) | final |

A request also carries: *Overdue* (unanswered by its first day), *decided anyway*, *removed*, "for X" (delegated),
the version of terms it was filed under.

---

## 11. When something outside changes

### 11.1 Recount from today on

A changed **public holiday calendar** (its days, its substitution rule, a filled year, its removal), the **company's work
week**, or a **person's schedule** re-prices leave **from today on**; days already behind keep what they cost. The person
is told. Leave left costing **nothing is cancelled** — nobody needs permission for a day off they already have.

### 11.2 Balances in hours

A new schedule also re-scales the upfront grant of open periods (§ 9.4).

### 11.3 Settlement — leave past its last possible day

When **the employment, the assignment or the policy ends**: later leave is cancelled, leave spanning the day is cut
there — waiting requests included — and the edit rules are not asked. It runs as soon as the last day is set, except
for a leaver who may not see it: theirs waits for the day. The person is told why.

### 11.4 People

| Event | Effect on Time Off |
|---|---|
| Hire date | No leave starts before it (create and edit) |
| Manager changes | Pending steps move to the new manager at once; they are told |
| Termination | Settlement (§ 11.3); decisions reassigned (§ 10.4) |
| Re-hire | Policies are **not** given back: they come only through their own rules (a live rule matches again) or by hand. The old balances stay in history. ⚠ A re-hire with a future start cannot be undone (owners' "planned changes" review) |
| Delete a person | Refused if they are a named approver in a policy |
| Erase (GDPR) | Their name on others' approvals reads the neutral name; reasons and comments are stripped from the journal |
| The person's data export | Includes requests, their approvals, balances, balance history, delegations |

---

## 12. Who sees what

| Viewer | Sees |
|---|---|
| The person | All their own leave, every policy they are or were on (private or archived), balances with pending, full history |
| Their manager / approvers | Requests they decide, with the chain's progress |
| Colleagues | **Approved** absences only (never pending), with the type — or "Time off" / "Away" on a private policy |
| Company calendar (board), Who's out, the profile pill | Same rule as colleagues |
| Webhooks / outside systems | Name and dates only; the type always reads "Time off" |
| Automation texts | `{leaveType}` reads "time off" for a private policy |
| The assistant | Never names a private type to the model; sick-leave names withheld unless the company allows health data |

- ⚠ The company-wide **All requests** list shows every request of the people whose leave the reader may open one by one.
- ❓ "Colleagues see decided absences only" is built and written down but never decided by the owners (§ 18).

---

## 13. Notifications and emails

| Notification | When | To | Kind | Email |
|---|---|---|---|---|
| Approval requested | filed; the next step of an in-order chain | the step's deciders and delegates; if nobody, everyone who manages the person's time off. Never the requester | **asks** (cannot be muted) | at once |
| Cancellation requested | the person asks to cancel approved leave | the whole chain and earlier signers; with the reason | **asks** | at once |
| Request unanswered (Overdue) | the first day came unanswered | the deciders, once per set of dates | **asks** | at once |
| Request approved / declined | decided | the person (decline with the reason) | tells | at once |
| Cancellation approved / declined | the answer to their cancellation | the person | tells | at once |
| Leave cancelled | an administrator or a termination ended it | the person, with why | tells | at once |
| Request cancelled | leave is off | the chain (not whoever confirmed) | tells | digest |
| Leave recorded | leave on a policy without approval | the manager | tells | digest |
| Decided over you | *Approve anyway* with "tell them" ticked | the skipped approvers | tells | digest |
| Approvals delegated | a delegation written (by hand or on leave approval) | the delegate | tells | at once |
| Policy assigned / ended | one assignment by hand | the person | tells | digest |
| Balance adjusted | a hand adjustment | the person, with the reason | tells | digest |
| Request re-priced | a recount changed what leave costs | the person | tells | digest |
| Carry-over expiring | 30 days before carried days burn | the person | tells | digest |
| Policy change failed | a planned change could not be made on its day | whoever planned it | tells (urgent) | at once |

- An "asks" notification is a live view of the request: answered anywhere, every copy shows the outcome.
- Silent by decision: accrual, renewal, expiry itself.
- Emails carry a button that opens the request over the app.

---

## 14. Where Time Off appears outside its own screens

| Place | What |
|---|---|
| Home | My time off (balances), next time off, Who's out, Waiting on you (approve/decline inline), a Request button |
| Profile header | Away / Back {first working day} / next leave; *Waiting on you* strip |
| Company calendar | Everyone's approved leave; filing for someone; *All requests* |
| Inbox | Approval lines with inline Approve / Decline |
| Attendance | Leave days as bands; a day's norm reduced by leave and half-day holidays |
| Salary | Unpaid leave deducted from the pay period |
| Reports | A time-off dataset (amounts by type, policy, period); amounts spread over calendar days approximately |
| Automations | Triggers on time-off events; `{leaveType}` and dates as placeholders; an **Approver** recipient; a flow's approval follows the leave's decision |
| Webhooks | `time_off.request.created / updated / approved / rejected / cancelled` — name and dates only |
| The assistant | Answers ("how many days do I have", "who is off next week"), drafts a request, decision cards for approvers |
| Calendar feeds (ICS) | All-day events, "(first half)" in the title |
| Search | Finds policies, not requests |
| My preferences | Delegate approvals; opt out of delegation |
| Termination | Reassigning the leaver's decisions; settlement of their leave |
| Data export / erasure | § 11.4 |

---

## 15. What needs a screen (function only)

Grouped by who uses it. Each needs every state: loading, empty, no permission, error, a long name, many items.

**The person**
1. My balances — per policy: current, pending, available, in the right unit (days with halves, or hours); a period
   that is not a year written as dates; several policies of one type side by side; unlimited policies.
2. Balance history — every line with date, amount, reason (granted, accrued, carried over, expired, taken, returned,
   adjusted with the reason, quota changed, working schedule changed, tenure reward, converted), running total, per
   period.
3. Request leave — policy (if several, none preselected), days on a month (halves, holidays, non-working days), hours
   by the clock on an hours policy, the server's count, the balance after (and the next period's part), who approves,
   "Also off", a note (Enter sends), the leave-over-leave choice, a refusal in its own words (naming days or periods).
4. A request — status, dates, "Back {date}", the chain (with "for X", fallback reasons), comments, the split per period,
   Overdue; actions by state: cancel / ask to cancel, edit dates.
5. All my requests — filterable.

**The approver**
6. Waiting on me — current steps and requested cancellations; approve (or "Approve anyway" when short), decline with an
   optional reason, confirm or decline a cancellation, Undo.
7. The decision — the person's balance after, the days on a month, who else is away, blackouts and caps in the way,
   the certificate notice.

**The administrator**
8. Leave types — list, create, edit, archive, restore.
9. Policies of a type — list (draft / active / archived), create, duplicate, activate, archive, restore, delete a draft,
   export.
10. A policy — every setting of § 5; what stands on it; its assignments.
11. Editing a live policy — the change list (§ 7.3) and "save on a later day" with its planned version.
12. Archive impact — whom it touches and what each loses.
13. Assign — one person (start date, part-way choice with the days each gives, keep both or move, leftover choice);
    bulk with skips and reasons; a live rule.
14. Adjust a balance — amount, date inside the period (past or future), reason.
15. All requests (company) — by status, policy, name; Approve / Reject anyway; remove past leave; *Request approvals*.
16. Delegate for somebody else (Admin / owner).
17. Termination — leave settled, decisions reassigned.
18. "Needs attention" — requests nobody can approve, unanswered past their first day, a planned change that failed.
    ⚠ Not built as one place today: these exist as notifications and the Overdue mark only.

---

## 16. Nuances and traps, in one list

1. The balance shown to a person must say what is **pending**; otherwise "I have 10 days" turns into a refusal for 8.
2. A period is not a year; write it as dates when it is not 1 Jan – 31 Dec.
3. Days are never estimated on the screen: the server counts (holidays, halves, schedules, hours).
4. A half-day holiday makes halves appear on any policy (15.5 days).
5. "First / second half", never "morning / afternoon".
6. In hours, a quota differs per person (part-timers) — the policy shows "for a full working week".
7. Carry-over and request limits are the same for everybody, even in hours.
8. A request keeps the rules it was filed under; a policy edit changes them only by the administrator's choice.
9. Blackouts and caps are checked again at the last signature.
10. Approval progress is not a status; the requester does not see who in the chain is still deciding.
11. The manager step follows the current manager.
12. One edit setting governs both edit re-approval and asked cancellation.
13. Cancelling begun leave returns only the days to come; today counts as spent.
14. A waiting cancellation still counts the person as away.
15. Archiving a policy cancels future leave — show who loses what before confirming.
16. A policy given by a rule stays when the person stops matching (open question).
17. A person on two policies of one type must choose each time; nothing is preselected.
18. On an accrued policy, leave into the next period is short at the boundary.
19. A leaver who cannot see their last day can still ask for leave past it.
20. Sick leave is private by default only for a Sick *category*; a private flag set by hand is the other path.
21. The owner's own requests skip approval.
22. A schedule cannot be corrected, only superseded; a wrong future schedule recounts leave.
23. Counting defaults to **calendar days**; a vacation policy must be switched to working days on purpose.
24. Debt is forgiven at renewal unless negative carry-over is on.
25. "Maximum days per year" is per balance period, in the policy's unit.
26. Without a hire date there is no waiting period and no tenure reward — silently.
27. Tenure is read at the start of the period, never mid-period.
28. Coverage caps count waiting requests, weekends and every policy; people in no team are exempt.
29. Ending an assignment keeps the whole up-front grant; nothing is taken back.

---

## 17. Inconsistencies and suspected defects

Found while preparing this brief, by reading the code against the documents and against itself; the most serious were
checked twice. Nothing here was run in the app yet. **These are for the code side to fix, or for the owners to decide
where marked ❓** — design around the intended behaviour, not the defect. Numbers (T1…) are for referring to them.

### 17.1 Money: days given or lost wrongly

| # | What happens | Example |
|---|---|---|
| T1 | **Ending an assignment on a later date stops accrual and renewal at once**, not on that date | Monthly accrual, 25 a year; ended on 1 March with the last day 30 June → March–June (≈ 8.3 days) is never accrued |
| T2 | **A leaver keeps accruing and renewing until somebody sets them inactive**: nothing in accrual reads the last working day | Last day 31 December, set inactive in January → a whole new year (25 days + carry-over) opens on 1 January |
| T3 | **Moving a person to another policy of the same type gives twice by default**: the old balance keeps its year, and the new policy's first grant defaults to the whole period | Moved on 1 July, 25 up front → 25 + 25 = 50 for the year |
| T4 | **A quota change "for the share ahead" over-gives on a joiner's short first period** — the share is measured against their short period, not the year | Joined 1 Oct, quota 25 → 30 on 1 Nov: the joiner gets +3.32, a full-year colleague +0.84 |
| T5 | **A quota change misses people whose assignment starts later** | Assigned on 10 Jan from 1 Feb; quota +5 on 15 Jan → everybody gets +5 but them |
| T6 | **Accrued and up-front give a joiner different totals** for the same quota | Joined 15 March, 25 a year: accrued at month end 18.75, at month start 20.83, up-front share 20.00 |
| T7 | **A correction to a closed period never reaches its carry-over** — a manual adjustment on last year, overtime credited as time off after the year closed | +3 days on last year changes nothing this year |
| T8 | **A carry-over cut after expiry is taken twice** | 5 carried, 2 used, 3 expired; 2 more charged to the closed year → −2 instead of 0 |
| T9 | A balance can go **below its floor with no refusal** through a quota decrease, a manual adjustment or a recount; only the recount says so | Quota 25 → 20 "whole" with 23 used → −3 on a policy without negatives |
| T10 | Carried-over days come back **unexpiring** when leave paid from them is cancelled after expiry | |
| T11 | Changing the company's **daily norm** (hours per day) re-prices nothing; a changed **company week** reaches accrual and limits at once but the up-front grant only at renewal | |
| T12 | A unit change uses **today's** working day for every past period; a part-timer's next renewal then jumps | 3 days × 8 h a week: 25 days → 200 h now, 120 h at the next renewal |
| T13 | The tenure reward follows different rules in different paths: prorated on a first grant, never on a short period after a moved renewal date, always whole on accrued policies, sometimes its own history line and sometimes folded into the yearly grant | |

### 17.2 Who may do what

| # | What happens |
|---|---|
| T14 | **Two different "administrators".** *Approve / Reject anyway* needs `PEOPLE.TIME_OFF` MANAGE over the person (scoped). Filing for someone, an administrator's edit, immediate cancel and removing past leave need `TIME_OFF_POLICIES` EDIT — company-wide, unscoped. A department HR may override a decision but not file sick leave for the same person; a policy editor with no time-off rights may cancel anyone's leave. The refusal reads as a *policy* error |
| T15 | **One person can sign several steps** of a chain — when they are both the manager and a named approver, or hold the fallback role for two steps — so "all" or "2 of 3" is met by one person. ❓ intended? |
| T16 | **Decline is looser than approve**: any step's decider may decline (also a later step under *in order*, also one they already signed), and a decline is not tied to the version of the dates, so it can land on dates the decider never saw |
| T17 | Assigning one person, creating and adjusting a balance check the right but not that the person is in the actor's scope (bulk assignment is scoped) |
| T18 | Delegation endpoints ask only for a signed-in user, not the access rules (each person changes only their own) |
| T19 | An administrator **filing** for someone is held to notice and "no past requests"; the same administrator **editing** is not. HR cannot file last week's sick leave on a policy without past requests |

### 17.3 Requests that get stuck or go unnoticed

| # | What happens |
|---|---|
| T20 | **Asking to cancel on a policy without approval is a dead end**: the request goes to *Cancellation pending*, but there is no chain, so nobody sees a Confirm button; the notice goes to managers who would be refused. Only an administrator through the API resolves it |
| T21 | **A cancellation ask never closes**: no reminder, no expiry; after the leave ends it can only be declined and sits in "waiting on me" for ever. The person cannot withdraw their ask |
| T22 | **The person is not told when somebody else changes their leave** — a manager or administrator moving their dates, or an administrator filing leave in their name |
| T23 | **Bulk and rule assignments tell nobody**; a single assignment tells the person |
| T24 | Requests still waiting when approval is switched off (without choosing "approve them now") keep an empty chain: only *Approve / Reject anyway* can decide them |
| T25 | *Overdue* is computed on the browser's date, not the company's |

### 17.4 Settings that disagree or do nothing

| # | What happens |
|---|---|
| T26 | **Approval default differs**: a wizard-made policy starts without approval; one made through the API or the seed asks the manager. Editing a policy that never had approval settings shows "not required" while the server requires it |
| T27 | **"Requests ahead of accrual" does nothing**: stored, never enforced, and every wizard save writes it off |
| T28 | **Effective date** binds only a person filing for themselves; grants, accrual and renewal ignore it |
| T29 | A save that omits the private flag **makes a sick policy public** |
| T30 | The granting mode is locked by the server when balances exist, by the screen only when the policy is active |
| T31 | "No fallback role" still escalates to the person's time-off managers — "none" is not none |
| T32 | No sign or range checks: negative maximum, notice, past limit, certificate threshold, yearly maximum and carry-over debt limit accept negatives; minimum length above maximum is refused only by the server |
| T33 | Meaningless combinations are accepted: unlimited with carry-over, negatives, tenure or first-period grant; manual renewal with carry-over or expiry; accrual settings on an up-front policy; negative carry-over with carry-over off; a cap of 0 people |
| T34 | Archiving a **leave type** leaves its policies active with no warning |
| T35 | The gap rule ignores leave being taken over, which the overlap check honours: falling ill on vacation can be refused by the gap rule |
| T36 | A policy created through the API can be set active directly, skipping the activation checks; a wizard create is two calls, so a failure can leave a half-made policy |
| T37 | Two history reasons are stored as English text ("Carryover expired", the recount's line), so they will not translate |
| T38 | "Approve anyway" names two different things: approving with a short balance (any approver) and overriding the chain (administrators) |

### 17.5 Today's screens versus the server (for the redesign to get right)

| # | What happens |
|---|---|
| T39 | *Edit dates* is offered to the person on a pending request even when the policy forbids it; not offered on approved leave when the policy allows it |
| T40 | *Ask to cancel* is offered only before the leave starts, though the policy can allow it during |
| T41 | A manager's edit and cancel (when the policy allows) and an administrator's immediate cancel and removal of past leave have **no screen** |
| T42 | *All requests* on a profile shows a cancel button to any reader; the server refuses those without the right |
| T43 | Undo exists for Approve and for confirming a cancellation only, and only on Home, the calendar card and the profile — not in the request window, not for decline or cancel |

### 17.6 Documents that drifted

- `DECISIONS.md` says "there is no company-wide leave request list" — there is (*All requests*), built at Petr's request.
- `TIME_OFF.md` says emails write "11 Dec, morning"; the email texts say never "morning".
- `TIME_OFF.md` says the part-way choice covers the tenure reward — not on accrued policies or after a moved renewal date; and that a changed company week waits for renewal — only partly (T11).
- `TIME_OFF.md` says the approver who granted leave answers a cancellation — any current decider or administrator does.
- `analysis/time-off/SETTINGS.md` is history now (most of what it calls ignored works); this brief replaces it as a source.

---

## 18. Questions

**For Ulia**

1. **A policy given by a rule, when the person stops matching** (Anna moves Berlin → Prague). Petr: take it back. How
   does an administrator set it on the rule (a choice, or always), and what do the person and the administrator see —
   the days left on the old policy, leave booked on it, which policy the next request draws from? *The most important
   open question of the module.*
2. **Archiving a leave type** — what do people and administrators see, and what happens to its active policies, waiting
   requests, approved leave ahead and balances? (Today: new requests refused, everything else carries on — T34.)
3. **Blackouts and coverage caps** — one list with a type, or two sections?
4. **"Also off"** — a label for the circle ("your team") and a switch to a wider one: the whole company or the department?
5. **Half-day states of the request** — you draw them (Petr: "Ulia will do it")?
6. **"Needs attention" for administrators** — one place for requests nobody can approve, unanswered past their first
   day, a planned change that failed, a cancellation ask left open (T20, T21)? Today these are scattered notices.
7. **Deleting a person who is an approver** — a window saying what happens to their steps, instead of today's refusal.
8. **The edit rules** — one setting decides both "edits go back for approval" and "a cancellation is asked": show it as
   one choice, or split it into two settings?
9. **The certificate** — shown as information only ("a certificate is needed from 3 days"); where does the person learn it,
   and where the approver?
10. **What the requester sees of the chain** — today a count of approvers, not names, after sending (the window names the
    first approver before sending). Keep it so?

**For both owners**

11. **Manager as a mandatory role** — held by everyone with reports; direct reports only or everyone below?
12. **A department-scoped HR role** — part of the model? If yes, T14 and T17 are blockers.
13. **"Health"** — decided by the type's category (Sick) or by the policy's private flag?
14. **Colleagues see decided absences only** — confirm as the decision.
15. **One person signing several steps** (T15) — allowed, or must each step be a different person?
16. **Moving between policies** (T3) — should the move default to "the share ahead" for the new policy?
17. **A leaver's leave** (T2) — stop accrual and renewal at the last working day, or at "set inactive"?
18. **Effective date of a policy** (T28) — keep it (and make it start grants), or remove it?
19. **"Requests ahead of accrual"** (T27) — make it work, or remove the setting?
20. **A future assignment, a re-hire, a work schedule** — Remove / Cancel / Change before they start (the owners'
    "planned changes" review, items 1–3).
