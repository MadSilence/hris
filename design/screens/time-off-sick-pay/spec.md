---
status: built
screen: time-off-sick-pay
owner: Ulia
updated: 2026-12-23
---

# Paid only for the first days

## What it is for
Some time off is paid by the company only for its first days (sick leave in many countries). The policy says how many; the person and whoever may see their salary are told when the pay stops.

## Where it lives
The policy window, step Days, group "Counting and pay" (P1). The Request time off window (P2). The time off opened (P3).

## Frames
Approved by Ulia on the board "noddo · Time off", 21–22 Dec 2026. Board codes (1, 9c, BT1, LW2, H3…) are the first part of each board title below. Each frame: `export/<frame>.html`, `images/<frame>.png` (1710 × 1112), 2× in `../../renders-2x/time-off-sick-pay/`, every element measured in `../../measurements/time-off-sick-pay/<frame>.md`.

| Frame | What it shows (board title) |
|---|---|
| `TT-38e-Air13SickLeave-Scaled` | AIR5 · The sick leave opened: the window made smaller, no scroll |
| `TT-32a-PayFirstDays` | P1 · The setting: “Is it paid?” gets a third answer, with the number of days |
| `TT-32b-PayAsk` | P2 · Asking for sick leave: says when the pay stops |
| `TT-32c-PayLeave` | P3 · The sick leave opened: the pay line shows to the person and to those who can see their salary |

## Layout
- **P1:** "Is it paid?" — **Paid · Only the first days · Unpaid**. With "Only the first days" the row takes the full width and continues: "The first [14] days of each time off"; hint under it "After that the time off goes on, but you don’t pay for it"
- **P2:** on the right of the request window the days, the doctor's-note line and the pay line read as one group (8 apart; 28 before it, 12 after). Pay line: Mist, Wallet01 16, "**Acme pays for the first 3 days.** From Thu 10 Dec this time off isn’t paid by Acme."
- **P3:** in the opened time off, under the doctor's-note line: "**Acme pays for Mon 30 Nov – Wed 2 Dec.** From Thu 3 Dec this time off isn’t paid by Acme."

## States
| State | What the reader sees | Image |
|---|---|---|
| Normal |  | TT-32a-PayFirstDays, TT-32b-PayAsk, TT-32c-PayLeave |
| Empty | Time off no longer than the paid days, or a policy that is simply Paid or Unpaid: no pay line at all | — |
| No permission | **The pay line shows to the person and to whoever may see their salary. A manager without that right does not see it.** | — |
| MacBook Air 13 | The opened sick leave with both lines does not fit at full size: made smaller with the screen (86 %) | TT-38e-Air13SickLeave-Scaled |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Only the first days | P1 | Opens the number field | No |

## Words
Every string of every frame is in `words.md` next to this spec, word for word from the frames.

## Values
Exact values of every element (position, size, font, colour with its token, border, radius, padding, gap, shadow, icon by Hugeicons name): `measurements/time-off-sick-pay/<frame>.md`. Measurements win over pictures; this spec wins over the export.

## Changes to SPEC
None.

## New components
None.

## Notes
The days are counted for each time off (as drawn). Paying by a percent that changes by day is not designed yet — it comes after the country research; build only what is here.
**Fit on a MacBook Air 13:** the opened sick leave with both lines is 942 high at full size, so it is made smaller with the screen (86 %) — frame TT-38e; the rule is in the package README.

## Open questions
None in `QUESTIONS.md`. What the product must get for this screen is in `../../TASKS-time-off.md`.

---

## Built
- **Where to see it:** the policy window › Days; the Request time off window; the time off opened. Code: `components/modules/timeOff/PayLine.tsx`.
- **Differs from the design:** dates carry the product’s comma ("Thu, 10 Dec").
- **Images of the real screen:** none yet.
