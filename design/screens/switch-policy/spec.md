---
status: built
screen: switch-policy
owner: Ulia
updated: 2026-12-30
---

# A person already has a policy of this kind

> Frames, words and measurements: `design/handoffs/2026-12-30/6-answers-part-4/screens/switch-policy/`. Paths below are from there.

## What it is for
One simple choice when a second policy of the same kind is given.

## Where it lives
After Assign, when the person already has a policy of the same category: from the profile, from the policy's People tab and from Add people. It takes the place of `policies.assignMove`.

## Frames
Approved by Ulia, 30 Dec 2026. Drawn at 1710 × 1112.

| Frame | State | Files |
|---|---|---|
| B4-12-SwitchA | One person | `export/B4-12-SwitchA.html` · `images/B4-12-SwitchA.png` · `../../renders-2x/switch-policy/B4-12-SwitchA@2x.png` · `../../measurements/switch-policy/B4-12-SwitchA.md` |

## Layout
The simple window of DESIGN_SYSTEM § 7: radius 24, 32 inside, title Inter Tight 22/30 600, `--shadow-3`, scrim over everything but the AI tab. 560 wide.
- Title, 8, one line `--text-secondary`, 24, two choices 12 apart, 32, Cancel · main button on the right.
- A choice: padding 16, radius `--radius-card`, 1 px `--border-divider`, radio 18, title 600, line `--text-secondary`. Picked: border `--accent`, fill `--accent-subtle`.
- "Switch to the new policy" is picked at first.
- The question about the days left when the period ends, with its three answers, **goes**.

## The words
| Case | Text |
|---|---|
| Title | {name} already has {policy} |
| Several people | {n} people already have a policy of this kind |
| Line | What should happen with the new policy, {policy}? |
| Switch | Switch to the new policy / The {n} days left come along |
| Switch, several people | Switch to the new policy / Their days left come along |
| Nothing left, or no limit | Switch to the new policy / It starts on {date} |
| Below zero | Switch to the new policy / The balance of −{n} days comes along |
| Keep | Keep both / Two balances. {name} picks one in each request |
| Keep, several people | Keep both / Two balances. People pick one in each request |
| Button | Switch, or Keep both when that is picked |

## Behavior
"Come along" means at once: on the start date of the new policy what was earned on the old one by then and not taken moves to the new one, and the old policy ends. Requests from that day on, approved or waiting, move with the days they cost; leave under way stays whole on the old policy.

## States
| State | What the reader sees |
|---|---|
| Saving | The button waits as buttons do |
| Error | "We couldn’t assign the policy. Nothing changed — try again.", the approved line of the Assign window; the choice stays |
| Long names | The title wraps to two lines |
| No permission | The way here is left out, as now |

## Words
Every string of the frames is in `words.md`. The other cases are in the tables above.

## Changes to SPEC
None.

## Built
- **Where to see it:** a person's profile › Time off › Assign policy › Assign; Settings › Time off › a policy › People › Add people › Review › Add. Both only when somebody chosen already has a policy of the same category. Code: `SwitchPolicyDialog.tsx`, opened by `AssignTimeOffPolicyModal.tsx` and `PolicyPeopleTab.tsx`.
- **Differs from the design:** in Add people the question comes after the review step, on the last Add. Cancel goes back to the window it came from, with nothing assigned. Words were added for one's own profile ("You already have {policy}", "Two balances. You pick one in each request"), for a policy in hours ("The {n} hours left come along") and for one day ("The 1 day left comes along"). Somebody with several such policies has them all named in the title. For several people "It starts on {date}" is said only when the new policy has no limit. A refusal with a reason of its own shows that reason in place of the general line.
- **Images of the real screen:** none yet; walked by the assistant beside the frames at 1710.
