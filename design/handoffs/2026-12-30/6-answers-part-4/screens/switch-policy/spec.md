---
status: ready
screen: switch-policy
owner: Ulia
updated: 2026-12-30
---

# A person already has a policy of this kind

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

## Behavior — a task for the backend
"Come along" means at once: on the start date of the new policy what is left on the old one moves to the new one, and the old policy ends that day. Today the rest stays on the old policy until its period ends. Requests already approved stay approved and count on the new policy.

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
