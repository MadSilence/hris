---
status: built
screen: balance-history-allowance
owner: Ulia
updated: 2026-12-30
---

# Balance history: the yearly allowance in plain words

> Frames, words and measurements: `design/handoffs/2026-12-30/6-answers-part-4/screens/balance-history-allowance/`. Paths below are from there.

## What it is for
Says why somebody got 20 days and not 25.

## Where it lives
Profile › Time off › a balance row, the shipped window (800 wide).

## Frames
Approved by Ulia, 30 Dec 2026. Drawn at 1710 × 1112.

| Frame | State | Files |
|---|---|---|
| B4-08-BalanceHistory | A person who started in March | `export/B4-08-BalanceHistory.html` · `images/B4-08-BalanceHistory.png` · `../../renders-2x/balance-history-allowance/B4-08-BalanceHistory@2x.png` · `../../measurements/balance-history-allowance/B4-08-BalanceHistory.md` |

## Layout
The window stays as shipped, with its year tags and its waiting requests. Only the text of the allowance row changes: a title 14/20 500 and, when the year was not a whole one, a second line 13 `--text-tertiary`.

## The words
| Case | Title | Second line |
|---|---|---|
| Whole year | Allowance for {year} | none |
| Started during the year | Allowance for {year} | {given} of {full} days, because {name} started on {date} |
| Got the policy later than they started | Allowance for {year} | {given} of {full} days, because {name} got this policy on {date} |
| Left during the year | Allowance for {year} | {given} of {full} days, because {name}’s last day is {date} |

On your own balance: "you started", "you got", "your last day". No percentages. Hours work the same way ("160 of 200 hours").

## States
Loading, empty ("Nothing taken yet"), error and no permission are as shipped. A long name wraps.

## Words
Every string of the frames is in `words.md`. The other cases are in the tables above.

## Changes to SPEC
None.

---

## Built

- **Where to see it:** Profile › Time off › a balance: `components/modules/timeOff/BalanceHistoryDialog`.
- **Differs from the design:**
  - A period that is not a calendar year names its dates instead of the year.
- **Images of the real screen:** none yet; walked by the assistant beside the frames at 1710.
