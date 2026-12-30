---
status: built
screen: request-outside-policy
owner: Ulia
updated: 2026-12-30
---

# A request outside the policy

> Frames, words and measurements: `design/handoffs/2026-12-30/6-answers-part-4/screens/request-outside-policy/`. Paths below are from there.

## What it is for
The person sees which rules the request does not fit and can still send it.

## Where it lives
The Request time off window and the window that changes a request. Which rules are checked, and that the request always goes to an approver, does not change.

## Frames
Approved by Ulia, 30 Dec 2026. Drawn at 1710 × 1112.

| Frame | State | Files |
|---|---|---|
| B4-03-RequestA | The person who asks: two rules do not fit | `export/B4-03-RequestA.html` · `images/B4-03-RequestA.png` · `../../renders-2x/request-outside-policy/B4-03-RequestA@2x.png` · `../../measurements/request-outside-policy/B4-03-RequestA.md` |
| B4-14-Approver | The approver: only the title of the note changes | `export/B4-14-Approver.html` · `images/B4-14-Approver.png` · `../../renders-2x/request-outside-policy/B4-14-Approver@2x.png` · `../../measurements/request-outside-policy/B4-14-Approver.md` |

## Layout
The shipped window (840 wide, calendar left, hairline, right column). What is different:
- The box with the length and the days left is always `--surface-subtle`, radius `--radius-card`, padding 14 16. Never red, no rules inside it.
- 20 under it, only when a rule does not fit: `Alert02Icon` 18 in `--status-pending-text`, 8, "Outside the policy" 600 in `--text-primary`. No fill, no border.
- One row per rule, hairline above each, 9 above and below: what (`--text-secondary`) · this request (500) · the rule (`--text-tertiary`, right).
- 20, then Note.
- Footer: "Goes to {name}" with the avatar on the left, always these words. The main button on the right. **No Cancel**: the window has ×.

## The rows
| Rule | What | This request | The rule |
|---|---|---|---|
| Notice | Asked ahead | 4 days | needs 14 |
| Longest | In a row | 7 days | up to 5 |
| Shortest | Length | 2 days | at least 5 |
| Gap | Since the last request | 6 days | needs 14 |
| Past days, limited | Days back | 10 days | up to 5 |
| Past days, none | Days back | 3 days | none allowed |
| Balance | Below zero | 3 days | up to {n}; with no minus allowed "none allowed" |
| New person | Can ask from | 12 Nov | after 3 months |

The number in the box keeps the minus ("−3") in `--text-primary` when the balance goes below zero.

## States
| State | What the reader sees |
|---|---|
| Fits the policy | No "Outside the policy" block, button "Request {n} days" as now |
| Outside | The block, button "Request anyway" |
| Changing a request, outside | The same block, button "Save anyway" |
| Many rules | One row each; the note field stays under them |
| Long names | The approver's name is cut with "…" |
| Loading, error, no policy | As shipped |

## The same words for everybody
"Outside the policy" replaces "Against the policy" everywhere. Nothing else about the approver's card changes; its rule lines and "Approve anyway" stay as built.

| Where | Text |
|---|---|
| `leave.json` title: the approver's card, the card on Home, notifications | Outside the policy |
| `leave.json` goesTo | goes; the footer is always "Goes to {name}" |
| `errors.json` TORQ00062 | This request is outside the policy. Open it to approve it anyway. |
| `assistant.json` approveAgainstPolicy | The request is outside the policy |
| `timeOff.json` brokenAskHint | They can press Request anyway. The approver sees “Outside the policy” |

## Words
Every string of the frames is in `words.md`. The other cases are in the tables above.

## Changes to SPEC
None.

---

## Built

- **Where to see it:** The request window (`RequestTimeOffModal`) and the change of a request; the approver’s card, Home and the assistant: `components/modules/timeOff/AgainstPolicy`.
- **Differs from the design:**
  - **Several approvers** are named by first name in their order: "Goes to Mary, then Peter".
  - **A policy that stops such a request** shows "{Policy} doesn’t allow this" in the footer and no button.
- **Images of the real screen:** none yet; walked by the assistant beside the frames at 1710.
