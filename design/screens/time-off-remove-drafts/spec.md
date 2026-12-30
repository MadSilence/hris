---
status: built
screen: time-off-remove-drafts
owner: Ulia
updated: 2026-12-30
---

# Remove the drafts made from a country’s law

> Frames, words and measurements: `design/handoffs/2026-12-30/6-answers-part-4/screens/time-off-remove-drafts/`. Paths below are from there.

## What it is for
"start from scratch" removes the ready drafts, so it asks first.

## Where it lives
Settings › Time off, first visit, the link "start from scratch".

## Frames
Approved by Ulia, 30 Dec 2026. Drawn at 1710 × 1112.

| Frame | State | Files |
|---|---|---|
| B4-07-RemoveDrafts | The question | `export/B4-07-RemoveDrafts.html` · `images/B4-07-RemoveDrafts.png` · `../../renders-2x/time-off-remove-drafts/B4-07-RemoveDrafts@2x.png` · `../../measurements/time-off-remove-drafts/B4-07-RemoveDrafts.md` |

## Layout
The simple window of DESIGN_SYSTEM § 7: radius 24, 32 inside, title Inter Tight 22/30 600, `--shadow-3`, scrim over everything but the AI tab. 460 wide. Title, 8, text 14/20 `--text-secondary`, 32, Cancel · Remove on the right. Remove is the main button, not red: the drafts can be added again.

## States
| State | What the reader sees |
|---|---|
| One draft | "Remove 1 draft?" / "It came from {country}’s law, and nobody uses it yet. You can add it again at any time." |
| Several countries | "They came from the laws of your countries, and nobody uses them yet. You can add them again at any time." |
| Removing | The button waits as buttons do |
| Error | The product's error line; the drafts stay |
| Done | The approved empty page with three ways to start |
| No permission | The link is left out |

## Words
Every string of the frames is in `words.md`. The other cases are in the tables above.

## Changes to SPEC
None.

---

## Built

- **Where to see it:** Settings › Time off, first visit, "start from scratch".
- **Differs from the design:**
  - Nothing.
- **Images of the real screen:** none yet, not run in the app: no country is offered.
