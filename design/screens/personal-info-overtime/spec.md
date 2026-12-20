---
status: built
screen: personal-info-overtime
owner: Ulia
updated: 2026-12-16
---

# Profile › Personal info › Payroll — overtime

Added 16 Dec 2026 — approved by Ulia (board "noddo · Profile", page "Personal info", last row, frames 1–8 with a green "Done").

## What it is for
Whether a person may work overtime and how it is given back: as money (a multiplier, a percentage of the hourly rate or a fixed amount per hour), as time off, or not at all.

## Where it lives
Personal info › Payroll card, in view and in the one Edit mode of the tab.

## How it works
- **The company sets the rule once for everyone** (Settings › Attendance — not drawn yet, comes with company Settings). Every person's Payroll fields are **filled from that rule by themselves**.
- In Edit an admin can change any of them **for one person as an exception**. As soon as the values differ from the company rule, one small line shows under the overtime rows: "Different from the company settings. Saved only for {First name}." (13/18, `--text-tertiary`). When they match the company rule again, the line goes and the person follows the company rule again (a later company change reaches them).
- There is no separate "company default / custom" control.

## Layout — Edit (frames 1–6)
Rows in the Payroll card (product fields, 40 high, DESIGN_SYSTEM § 7), after Pay schedule:
1. **Overtime eligible** — segmented control Yes · No. With No the rows below are not shown (6).
2. **Paid as** — segmented control Money · Time off · Not paid.
3. With **Money** — **Overtime pay**: a number field (96 wide) + a select with what the number means: "× the hourly rate" · "% of the hourly rate" · "{currency} an hour" (a fixed amount; the currency is the person's salary currency). Frames 1 (menu open, 2 × the hourly rate), 2 (150 % of the hourly rate), 3 (25 EUR an hour).
4. With **Time off** — **Time off given**: number field + "hours for each overtime hour"; **Added to**: select of the company's time off types (Annual leave). Frame 4.
5. With **Not paid** — nothing more: overtime can still be logged and is counted in Attendance (5).
6. **Last salary review** — plain text, not a field (from Salary).

## Layout — View (frames 7–8)
- Overtime eligible: "Yes" / "No".
- Overtime pay, one line, then in `--text-tertiary` where it comes from:
  - Money: "1.5× the hourly rate · paid as money" / "150% of the hourly rate · paid as money" / "25 EUR an hour · paid as money"
  - Time off: "1.5 h off for each hour · Annual leave"
  - Not paid: "Not paid"
  - then " · Company default" (follows the company rule) or " · Only for {First name}" (an exception).
- With eligible No, the Overtime pay row is not shown.

## States
| State | What the reader sees | Image |
|---|---|---|
| Loading / error / no permission | as the whole tab (`../personal-info-states`) | |
| Empty | company rule not set yet: the rows are empty fields in Edit ("Pick one" in the select), and the view shows "Add" for an editor (field-kinds rules) | |
| Normal | 7, 8 | images/QP7-ViewMoney.png |
| Edit, every choice | 1–6 | images/QP1-MoneyRate.png … |
| Long content | — (short values only) | |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Change any overtime row | Edit | counts in "N changes"; the exception line shows if the values differ from the company rule | no |
| Save | pill | saved for this person only; toast "Changes saved" | no |

## Words
Overtime eligible · Yes · No · Paid as · Money · Time off · Not paid · Overtime pay · × the hourly rate · % of the hourly rate · {currency} an hour · Time off given · hours for each overtime hour · Added to · Different from the company settings. Saved only for {First name}. · {n}× the hourly rate · {n}% of the hourly rate · {amount} {currency} an hour · paid as money · {n} h off for each hour · Company default · Only for {First name} · Last salary review.

## Values
Measured: `../../measurements/personal-info-overtime/`. Segmented control and select: SPEC § 13 (product components); fields DESIGN_SYSTEM § 7.

## Changes to SPEC
None beyond the Personal info ones (fields 40, card look).

## New components
None.

## Open questions
None.

## Tasks for the code
- Company overtime rule (eligible, paid as, money: multiplier / percentage / fixed amount per hour; time off: hours per overtime hour + time off type) and a per-person override that is used only when it differs; the person follows the company rule again when the override matches it.
- Pay periods: price overtime by the person's rule (today `PayPeriodRules` pays overtime at 1× the hourly rate); Time off: add the hours to the picked time off type's balance; Not paid: count only.
- Last salary review: read-only, the date of the last salary change from Salary.

## Built
The overtime lines of Payroll, laid over QP1 and QP7. What differs:

- The side margin is the app's 48, not 32, so the tabs start 16 further in and the pill sits higher and further left; field borders, the status badge's icon and weight, and the date icon on the left are the kit's.
- **Pay schedule is text**, not a menu: nothing about it is set per person.
- **View says where the rule comes from** — “1× the hourly rate · paid as money · Company default”.
- **Images of the real screen:** in `built/`: QP1, QP7 at 1710, on the sample company.
