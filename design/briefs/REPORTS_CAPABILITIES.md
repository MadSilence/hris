# Reports and analytics — what the product can do

The capabilities of the reports module, for the owner and the designers: **what the engine does, not how a
screen shows it.** The engine is built; the screens are not drawn yet — what to draw is
[`REPORTS_BRIEF.md`](REPORTS_BRIEF.md). How the engine works, on the owner's side:
`(claude)/technical_documentation/REPORTS.md`.

---

## 1. One report, two times

- **Live.** A report always shows the company as it is now, recalculated on every open.
- **On a date.** The same report moved to any past date: who was employed, in which department, under which
  manager, on which job, with which value of a field — on 31 March, or at the end of last month.
- **Over a period.** A measure at every week, month, quarter or year of a range — headcount by month for the
  last year. (`SERIES`)
- **What happened in a period.** Hires, rehires, leavers, transfers and promotions between two dates, by any
  dimension. (`FLOW`)
- **Compared.** Any report beside the same report on another date — "now vs. a year ago". (`compareTo`)
- **A saved date** is fixed ("as of 31 March") or relative ("end of last month", "end of last quarter"), so a
  monthly report needs no editing.
- **Honest about history.** History is kept from the day the module first runs for a company, and rebuilt
  backwards where the product's records allow (status, job, level, manager, hire date). A report on a date before
  a field's history begins says so and shows the field as unknown — it never shows today's value as if it were
  the past. A date in the future is refused.

## 2. What a report can be

- **A list of people** with any columns, on any date — the People table with a date. (`TABLE`)
- **Numbers by one or two dimensions** — e.g. headcount by department × office. (`AGGREGATE`)
- **A trend** over a range. (`SERIES`)
- **Events** in a range. (`FLOW`)
- **Dimensions:** any system field (department, team, office, legal entity, manager, job, level, status,
  employment type, termination reason, regrettable), the person themselves (one row each — "the twenty highest
  Bradford factors"), and any custom field, repeatable ones (education, experience) included — on a past date
  too; dates and numbers in bands — tenure bands, age bands, month / quarter / year, number ranges.
- **Population:** the same filters as the People table, including leavers when asked.
- **A chart hint** is stored with the report (bar, line, …) for the screen to use.

## 3. Measures

**People:** headcount · count, sum, average, median, min, max over any number, money or date field · average and
median tenure · span of control · share of total · hires · rehires · leavers, split by reason (voluntary /
involuntary / end of contract) and by regrettable / not · turnover rate · regrettable turnover rate · retention
rate · early leavers (within 90 days or within probation) · transfers · promotions.

**Regrettable** is a mark on a termination, beside its reason — BambooHR keeps this split for its top tier.

**Time off** (over a range): days and hours absent · absence rate (against the company's working days) · days
and spells of sick leave · Bradford factor · unused leave (leave liability) · requests awaiting a decision.

**Attendance:** hours · cost, per currency.

**Onboarding:** processes started and completed · days to complete · overdue tasks — by any dimension of the
person being onboarded, their manager included.

**Reviews:** average manager and final rating, and the number of reviews shared, by manager, department or any
other dimension.

**Money is never converted** — amounts are shown per currency. **Every measure has one definition** in the
product; there are no free-form formulas that two people would compute differently.

## 4. From a number to the people — and to action

- **Every number opens into the people behind it**, in the People table.
- **From there, everything the People table does works:** bulk edit, assigning a policy, starting a process,
  exporting. "14 people without a manager" is one step from fixing them.
- **Why a number changed.** For any measure between two dates, the engine breaks the change down by every
  dimension — "turnover rose 4 points; 3 of them are Sales, all voluntary". (`drivers`)

## 5. Who sees what

- **Each person sees a report with their own rights.** A manager's report covers their people; a field they may
  not see is dropped with a note. The same report shared with HR and a manager shows each their own numbers.
- **Managers get real reports**, not just counts. A field a reader may see on some people can be grouped,
  averaged and filtered on — and the report narrows itself to those people and says so: "narrowed to the 12
  people whose Salary you can see". A field the reader may see on nobody cannot be used.
- **No disclosure by arithmetic.** No average, sum, rate or tenure is shown for a group of fewer than five
  people; a count of people is. A row that is one person the reader may already read is shown.
- **Private leave types** do not show up as sick leave to whoever may not see the type.
- **Anonymous reviews stay anonymous** — peer and upward answers are not in reports.
- **Using reports is a permission of its own** (view / create, share and export / publish outside). It opens the
  tool; the data is still decided by the usual access to people, time off, attendance and reviews.

## 6. Sharing

- **With colleagues:** a report is shared with people, teams, departments or roles, to view or to edit — exactly
  as saved views are. The owner sees beforehand who will not see which fields. A viewer can save their own copy.
- **By link inside the company:** the report's address. Anyone with a share who opens it sees it with their own
  rights; anyone else is refused.
- **By link outside the company** (a board, an investor, an auditor): a **frozen snapshot** — numbers computed
  once and stored, only the fields the publisher allowed, aggregates by default (a list of people needs a second
  yes), small groups hidden, expiring (30 days by default, 90 at most), revocable at any time, with a view count.
  The link never runs a query, so it can never show more than was published, nor anything that changes later.
- **Export** to XLSX and CSV, with the reader's rights and a total row.
- **Everything is in the journal:** created, changed, copied, deleted, shared, exported, published, revoked.
- **A report outlives its author's deletion** for the people it was shared with.

## 7. Templates

- **A gallery of ready reports** (14): headcount now; headcount by month; hires and leavers; leavers by reason;
  turnover; early leavers; tenure bands; span of control; transfers and promotions; absence by department;
  Bradford factor; leave liability; onboarding progress; ratings by manager.
- **Try before keeping:** a template runs on the company's own data, with the reader's rights, before it is
  saved.
- **Saving a template makes it the company's own report** — editing it never touches the template, and a newer
  template never changes it.
- **A template adapts to the company:** a field the company does not have is dropped; a template that cannot
  work without it is shown with what it is missing.

## 8. AI — not built yet

The engine half is built (the catalogue for this reader, running a definition, the breakdown of a change); the
assistant that uses it is not.

- **Ask in words, get a report:** "how many people left Sales last quarter, and why" → a report built from the
  question, run with the asker's rights, with a link that opens it.
- **Save what the assistant built** as a report.
- **"Why did this change?"** — the assistant explains a change with the numbers from the engine's breakdown. It
  words them; it does not calculate them, so it cannot invent a figure.
- **The assistant can never see more than the person asking**, because every question goes through that
  person's own access.

## 9. Not in the first version

- **Scheduled delivery and "watch" reports** that write only when something appears.
- **FTE headcount** — when working schedules and FTE exist.
- **Peer and upward review analytics.**
- **The 9-box** (potential × rating) — potential is part of a review, not of a person.
- **Approval time** of leave requests.
- **A company's own template catalogue** — shared reports and copies cover it.

## 10. Deliberately never

- **Predicting who will leave** — unreliable for one person, and misused by those who see the flag.
- **Industry benchmarks** — they need data from hundreds of companies.
- **A free-form chart builder or SQL** — every number has one definition the product can explain.
