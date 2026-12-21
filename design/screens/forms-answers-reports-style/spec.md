---
status: built
screen: forms-answers-reports-style
owner: Ulia
updated: 2026-12-21
package: Ulia's package of 21 Dec, not kept
---

# Form answers in the Reports style, the stars question

Board: "Forms" › page "review" (★ New). Frames 48, 49, 50 all have a green Done sticky. Frames 1710×1112.
Sidebar in the pictures may be an older copy: build the sidebar as shipped.
The product-wide rules R-1 … R-7 are in `../../rules/`. The frames below were removed once built; they are in Ulia's archive of 21 Dec.

## Frames
- `AP3-Answers-plaque-cards-bar` — `images/AP3-Answers-plaque-cards-bar.png`, 2× `renders-2x/AP3-Answers-plaque-cards-bar@2x.png`, page `export/AP3-Answers-plaque-cards-bar.html`, values `measurements/AP3-Answers-plaque-cards-bar.md`
- `AP4-Answers-stars` — `images/AP4-Answers-stars.png`, 2× `renders-2x/AP4-Answers-stars@2x.png`, page `export/AP4-Answers-stars.html`, values `measurements/AP4-Answers-stars.md`

The measurements win over the picture; this spec wins over the export.

## 48 · AP3 · Answers in the Reports style — status: ready
Approved 17 Dec. Applies to the answers summary and people tabs (A1, A2, the A3 header strip) and their AI-open versions.
- **FAR-1 Numbers strip** = the Reports overview plaque: white, no border, radius 24, shadow `0 1px 2px rgba(11,11,12,.05), 0 8px 24px rgba(11,11,12,.06)`, padding 16 16 16 24, gap 24, dividers 1×44 `--border-divider` centred (not full height).
  - Label 12/16 400 `--text-tertiary`.
  - Number values (Answered, Waiting): Inter Tight 36/40 500, ls -1.08, `--text-primary`; the hint right after on the baseline 12/16 `--text-tertiary` ("of 142", "people"); the percent 12/16 600 `--accent` right after the hint.
  - Text values (Due, Sent to): Inter Tight 22/28 500, ls -0.22, hint after on the baseline ("tomorrow", "on Tue, 1 Dec").
  - Answered has a thin bar under the number: 4 high, max 240 wide, track `--surface-muted`, fill `--accent`, margin-top 6.
- **FAR-2 Question cards** = the Reports chart card: no border, radius 24, the same shadow, padding 22 24 20; question title Inter Tight 18/24 600 ls -0.18; the type line 12/16 `--text-tertiary`.
- Yes/no donut (FA1): Yes = `--accent`, No = `--border-divider` grey, centre "{n}% / Yes" (Inter Tight 22 600 + 12 tertiary), square legend dots, hairline between legend rows. Never blue.

## 49 · AP4 · A stars question in answers — status: ready
Approved 17 Dec (FA5). Type line "Stars · {n} answers"; the average (Inter Tight 48/52, ls -1.44) and under it five stars (`StarIcon` 24) filled fully or partly by the average (3.8 = three full, the fourth 80 %); the columns per value with a small star next to each label.

## Changes to SPEC
None.

## Built
- **Where to see it:** Forms › a form › Answers.
- **Differs from the design:** The answers page's header still names the person where a window's header names the form.
- **Images of the real screen:** owed — built and tested, never run; pictured at the round's walk.
