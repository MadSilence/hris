# Tasks with the Reports package — 10 Dec 2026 (v2)

## T-1 — Give the product the data for these ten ready reports
Ulia, 10 Dec: all 51 ready reports ship. Where the product does not hold the data a report needs, **the task is to
make the product hold it** — the field, the history or the count — so the report can be counted. These ten are
marked ⚠ in `screens/reports-card/READY-REPORTS.md`; each is drawn as a real card on its category page.

| Report (category) | What the report shows | What the product must have for it |
|---|---|---|
| People by country (People) | how many people work in each country | a country for every person — their own, or their office's or legal entity's |
| People by gender (People) | Men · Women · Not stated, with shares | a gender field on the profile, optional, with "Not stated"; its own right to see it; groups under five hidden |
| Job and team changes (People) | a list: who, what changed (job title, level, department, manager, office, employment type), was, now, from which day | the history of those six fields with the day each change takes effect |
| No time off in the last 6 months (Time off) | people with no approved time off in six months, and the day of their last one | the last approved time off of every person |
| People away, next 8 weeks (Time off) | how many people are away in each of the next eight weeks | approved leave with future dates, counted by week |
| Overtime by department (Attendance) | overtime hours by department over a period | overtime counted from logged hours against the person's schedule |
| Overdue tasks by who does them (Lifecycle) | overdue onboarding / offboarding tasks by the kind of assignee — managers, IT, the people team, the newcomer | the assignee's role on every process task |
| Pay raises by month (Pay) | how many people got a raise in each month | salary history with the day of every change |
| No raise in 18 months (Pay) | people whose salary has not changed for 18 months, and when it last did | the same salary history |
| Pay gap between women and men (Pay) | the difference of median pay at the same level, as one number with its trend | gender, level and salary together; each currency on its own; groups under five hidden |

Rules that hold for all of them, as for every report: counted with the reader's own rights; a group too small to
show stays hidden; money in one currency as T-2 says; **while a company has not filled the data in, the
report shows the "no data yet" card (RP74) with its button to the place where it is entered — never zeros.**

If something in a row cannot be had as described, say what can — that goes back to the designers as a question,
and the report waits; the other reports do not.

## T-2 — Money in one currency, at today's rate (Reports and the Salary page)
Ulia, 10 Dec: showing each currency in its own column reads as a crutch. **Amounts are converted** to one currency
at today's rate. This replaces "money is never converted" in REPORTS_CAPABILITIES.
- The product needs a daily exchange rate for every currency a company pays in, from a source you choose; the
  rate of the day is used, and shown on hover ("1 MDL = €0.051 today").
- The target is the company's default currency unless the person picks another of the company's currencies.
- Reports: every money figure is converted; the line "Salaries in {CUR} are converted to {CUR} at today’s rate."
  (RP105, RP139).
- Salary page: off by default; "Convert" turns it on; then every amount and one total in that currency
  (`2-salary-one-currency`).
- Exports give what is on the screen.

## T-3 — Download › Picture
A PNG of the chart with the report's name and period, made in the browser from the drawn chart (the engine
exports XLSX and CSV only). Same size as the opened report's chart, white background.

## T-4 — The public link page
The page a person outside sees by a report's public link (`reports-share` RP132–RP135), signed out: a snapshot of
the numbers on the day the link was made, groups under five hidden, names never shown unless the link was made
"with names" (RP46). Built on the same shell as the documents signing guest pages. "Copy link" works at any time
while the link is on — the address is not "shown once".
