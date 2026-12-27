---
status: ready
screen: time-off-rule-breaks
owner: Ulia
updated: 2026-12-26
---

# Time off — a broken rule: "They can still ask" or "Stop the request"

**Added 26 Dec 2026 — approved by Ulia.** Every frame below has a green Done on its board.

| Frame | Board › page | Size |
|---|---|---|
| FX-1-Wizard (13) | noddo · Time off › New / for review | 1710×1112 |
| FX-2-WizardStrict (14) | noddo · Time off › New / for review | 1710×1112 |
| FX-3-PolicyPage (15) | noddo · Time off › New / for review | 1710×1112 |
| TO-Short-A (1) | noddo · Calendar › ★ New — for review | 1710×1112 |
| TO-Short-C (3) | noddo · Calendar › ★ New — for review | 1710×1112 |
| TO-Short-E (4a) | noddo · Calendar › ★ New — for review | 1710×1112 |
| FX-4-Notice (5) … FX-8-ApproverNotice (9) | noddo · Calendar › ★ New — for review | 1710×1112 |
| WO-A (3) | Home dashboard › ★ New — for review | 1440×900 |

## What it is for
Companies set rules and still make exceptions by word of mouth ("no leave in the first 3 months", but one person may go after a month; "no going below zero", but somebody agreed on −5). Today noddo refuses those requests outright. Now each policy has one switch for all its rules.

## Where it lives
- Settings › Time off › policy setup, step **Requests**, first row under Rules (FX-1, FX-2).
- The policy page, the Requests row (FX-3).
- The Request time off window, for the person (TO-Short-A, TO-Short-C, FX-4 … FX-7).
- The request for the approver (TO-Short-E, FX-8) and the Waiting on you card on Home (WO-A).

## The switch
- Label "If a rule is broken"; segmented "They can still ask" | "Stop the request". **Default "They can still ask"**, for new policies, country templates and existing policies.
- It covers these refusals (noddo-api `TimeOffRequestBusinessError`):
  - INSUFFICIENT_BALANCE, INSUFFICIENT_BALANCE_ACROSS_PERIODS (below the policy's floor — "going below zero" in the hint);
  - NOT_YET_ELIGIBLE (the new person's wait);
  - NOTICE_PERIOD_NOT_MET (Ask in advance);
  - MIN_DURATION_NOT_MET, MAX_DURATION_EXCEEDED (Shortest / Longest request);
  - MIN_GAP_NOT_MET (Break between requests);
  - PAST_REQUEST_NOT_ALLOWED, PAST_LIMIT_EXCEEDED (Past days).
- Always refused, whatever the switch (facts, not company rules): before the first day or after the last working day, overlapping leave, no working days, an archived / draft / off policy, nobody to approve, no next balance period, half-day pairs, half a day on a day off, HALF_DAY_NOT_ALLOWED, HOURS_NOT_ALLOWED. Busy times (RESTRICTED_DAYS) keep their own warn mode (TT-27g), not this switch.

## Behaviour
- Policy field, e.g. `ruleBreaks: ASK_ANYWAY | STOP`.
- **They can still ask:** the request is accepted. It stores every broken rule with its values (rule, limit, actual). The person sees them in red before sending; the button reads "Request anyway".
- **Stop the request:** the request can't be sent. The same red box says which rule and what is off (TO-Short-A). Main button stays "Request {n} days" and the refusal sits in the box, not at the bottom.
- The approver sees the request marked "Against the policy" with each broken rule. A flagged request is only approved with **Approve anyway** (as AQ16d). Decline stays.
- A policy with no approval: a flagged request is **not** approved by itself. It goes to the person's manager, else to the admins with PEOPLE.TIME_OFF MANAGE. The window says "Against the policy, so it goes to {Full name}" (FX-7).
- The flag stays on the request after approval (history, reports).
- Waiting on you (WO-A): a flagged request shows only the red line under the dates, and the approve button reads "Approve anyway". **The against-policy line wins over any other note on the card** (e.g. "Rūta from Design is out on 12 Nov too"); the other notes show when the request is opened.
- Inbox marking comes with the Notifications design — not in this package.

## States
| State | Frame |
|---|---|
| Setup, They can still ask (default) | FX-1-Wizard |
| Setup, Stop the request | FX-2-WizardStrict |
| Policy page sentence | FX-3-PolicyPage |
| Person, not enough days, Stop the request | TO-Short-A |
| Person, not enough days, They can still ask | TO-Short-C |
| Person, asked too late | FX-4-Notice |
| Person, still in the new person's wait | FX-5-NewPerson |
| Person, two rules broken (one line each) | FX-6-TwoRules |
| Person, policy without approval | FX-7-NoApproval |
| Approver, not enough days | TO-Short-E |
| Approver, asked too late (balance fine, box grey) | FX-8-ApproverNotice |
| Home, Waiting on you card | WO-A |

## Layout
- The red box is the request window's balance box, with `--status-declined-bg` / `--status-declined-text`; one red line per broken rule, 12/16.
- Approver (TO-Short-E, FX-8): one red block on top of the request, title "Against the policy" (13/18 600) and the rule sentence(s) (13/18); the balance box under it stays grey.
- All other values: measurements/<frame>.md.

## Words
| Where | Text |
|---|---|
| Setup row label | If a rule is broken |
| Segments | They can still ask · Stop the request |
| Hint, They can still ask | They can press Request anyway. The approver sees “Against the policy” |
| Hint, Stop the request | A request that breaks a rule, or goes below zero, can’t be sent |
| Policy page, Requests row | … If a rule is broken, they can still ask and the approver sees it. / … If a rule is broken, the request is stopped. |
| Balance line | You have {n} days left. This request needs {m} |
| Ask in advance | Asked {n} days ahead, the rule is {m} |
| New person's wait | You can ask from {date}, after {period} |
| Longest / shortest / gap / past | {actual}, the rule is {limit} |
| Button (ask) | Request anyway |
| No approval | Against the policy, so it goes to {Full name} |
| Approver block title | Against the policy |
| Approver sentence, balance | {First name} has {n} days left. This request needs {m}, and {Policy} can’t go below zero |
| Approver sentence, notice | Asked {n} days ahead. {Policy} asks for at least {m} |
| Approver buttons | Decline · Approve anyway |
| Home card line | Against the policy · {n} days more than {First name} has |
| Home card button | Approve anyway |

Every string, frame by frame: words.md.

## Values
measurements/*.md and .json — every element with its token.

## Changes to SPEC
- **Leave colors** come from `design/screens/leave-colours/spec.md` in your repo (Ocean, Teal, Berry, Bronze, Gray…). They are not in tokens.css; keep them, don't move them to the nearest token.
- **The red "Against the policy" block** on the approver's request (status-declined bg, border and text) is an exception "as drawn" to SPEC § 13.7 (page banners are neutral). Ulia picked it on 26 Dec (variant 4a).

## New components
None. The segmented control, the balance box and the request window exist.

## Open questions
None.
