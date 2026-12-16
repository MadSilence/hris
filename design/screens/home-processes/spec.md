---
status: built
screen: home-processes
owner: Ulia (design) · drawn with Claude
updated: 2026-11-30
---

# Home › Processes widget — process colours

Changed 2026-11-30 — approved by Ulia (board "noddo · Profile", page "Tasks · for review", HW09, Done).

## What changes
Only colours and icons. The widget itself (sizes Small 254×160 / Medium 254×344 / Large 532×344, rows, states, who sees it, clicks) stays exactly as built from `design/handoffs/2026-11-19-fixes-home-widgets` (LW09). The board's grey notes are notes, not UI.

## Bars — one balanced trio, the same visual weight
| Process | Bar | Where it comes from |
|---|---|---|
| Onboarding | **#4BAE76** (green) | new — the green at the weight of Ocean and Bronze |
| Offboarding | **#E3AA48** (warm yellow) | leave Bronze #D99A2B lifted to the same weight |
| Preboarding | **#5B8FE0** (blue) | leave Ocean edge |
| Track | #F3F3F5 (Mist) | as now |

Bars stay 6 high (Large) / 4 (Medium). The same three kinds use the same colour family on the profile's process lines (`screens/profile-tasks/spec.md` § Layout 1).

## Chips under the list (Large)
- "2 onboarding" — `StatusBadge` approved (green) with **Login03**.
- "1 starts next week" — in-progress (blue) with **Calendar03** (one person starts — singular).
- "1 overdue" — pending (amber), as now. Overdue is never red.

## States
Unchanged (loading, empty "Nothing in progress", error "Couldn’t load processes", many with scroll) — all on HW09.

## Words
`words.md`. No new product strings.

## Changes to SPEC
1. New bar colours **#4BAE76** and **#E3AA48** (not in SPEC § 3); #5B8FE0 is the leave Ocean edge.
2. Login03 icon for onboarding.

## Built
- **Where to see it:** Home › Processes, Large and Medium. Code: `components/modules/home/widgets/ProcessesWidget.tsx`;
  the colours are tokens, `--process-onboarding` / `--process-offboarding` (and the lines'
  `-bg` / `-text` / `-icon`) in `styles/globals.css`, shared with the Tasks tab's process lines and the header slot.
  Built 2026-11-30, walked 2026-11-30 and 2026-12-02.
- **Differs from the design:** nothing. The dark theme's bars are ours (#5FC08A, #E8B256, #61A7FF) — please draw them
  if you want others.
- **Lifecycle package (FX-1, 2026-12-16), landed:** no preboarding row — a planned onboarding reads "Onboarding ·
  starts {d Mon}" (Large "Starts {d Mon}") on the onboarding green; "{n} onboarding" counts planned ones; the new
  subtitle; the Ocean blue and `--process-preboarding` are gone. Not walked yet.
- **Images of the real screen:** `built/` — HW-Home at 1710 and 1440, Home with Processes beside Who's out (2026-12-02, the demo company, signed in as its owner: the account line's own address is shown as `owner@example.com` in the picture).
- **Fixed by the walk (2026-12-02):** an offboarding read "Offboarding · starts 18 Dec" — "starts" is a preboarding's
  word only; "2 overdue" counted tasks due today, which the Tasks board does not — now only a task due before today.
