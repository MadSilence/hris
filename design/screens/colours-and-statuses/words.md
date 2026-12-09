# Words — colours-and-statuses

Every visible string per frame, top to bottom, as drawn (the sidebar is left out; in dialog frames the page behind the scrim is listed too, marked as such where it matters). English, sentence case. The spec’s Words rules apply.

## K1-WhereTheyCollide
_K1–K3 · Where colours collide today (Q-76, DQ-23)_

- Q-76 · Where one colour means two things
- Each card is today’s package, drawn as the product shows it. The numbers: contrast between the two colours, and their distance (ΔE in OKLab 
- Teal: a tag, a status and a chart series are one colour
- K1
- Remote team
- Scheduled
- series 5
- #0E6A70 vs #0E6A70 · contrast 1.00:1 · ΔE 0.0
- A person tagged “Remote team” looks scheduled. The word saves it, the colour does not.
- Gray: a tag reads as Inactive
- K2
- Contractors
- Inactive
- Archived
- DC
- David Clark
- Active
- #F3F3F5 vs #F3F3F5 · contrast 1.00:1 · ΔE 0.0
- Avatars already never use gray (DESIGN_SYSTEM § 5). The tag still does.
- Forest company: Approve and Approved are the same green
- K3
- Approve
- Approved
- #2E8055 vs #1E7A4F · contrast 1.10:1 · ΔE 2.3
- The yes-button and the done-state can’t be told apart by colour.
- Brick company: the main button looks like an error
- Request 3 days
- Declined
- 12 Dec
- Pick a date after the start
- #C2413B vs #C42B1C · contrast 1.11:1 · ΔE 3.5
- Red-ish accents are allowed by SPEC § 2 because errors always come with an icon and a word.
- Denim company: every link is the Info blue
- All requests ›
- Info
- In progress
- #2F63C4 vs #2F63C4 · contrast 1.00:1 · ΔE 0.0
- Denim = Info exactly; In progress is 1.09:1 away.
- Terracotta company: series 1 is the chart’s “down”
- ↓ Dec
- Headcount by month — the last bar is a fall, but looks like the others
- #C25423 vs #C25423 · contrast 1.00:1 · ΔE 0.0
- Here colour is the only signal, so this one is a real bug, not a taste question.

## K2-Options
_K3 · Options a / b / c side by side (Q-76)_

- Q-76 · K3 — three ways out
- Whatever you pick, the chart needs one more rule: “down” must never be the company colour (today in a Terracotta company it is exactly the s
- Move the company colours away
- a
- code side’s pick
- The nearest values that keep 4.5:1 on white and stay ΔE ≥ 9 from every status: only darker, the hue cannot move — a green company stays gree
- Forest now
- #005D34
- Brick now
- #9C181B
- Denim now
- #0B3E9C
- Terracotta
- #992E00
- Approve
- Approved
- Forest at #005D34: darker, still “the green of done”
- Move the fixed colours instead
- b
- Approved green and error red are MUST in SPEC § 2 — they can’t move. Only Info, Scheduled and the chart’s “down” can.
- Info now
- Info → gray
- Down now
- Down → gray
- ↓ Dec
- Fixes Denim and Terracotta. Forest and Brick stay as they are.
- Keep both, write the rule
- c
- SPEC § 2 already says it for the company colour: status = icon + word, colour is the third signal. Write the same for tags and charts.
- The tick and the word tell them apart; the button is a button
- Remote team
- Scheduled
- Leaves the chart bug: a bar has no word. A chart needs its own rule either way.

## K3-DatesIconsStatuses
_K4–K6 · Dates, icons, a leaver, one chip or two (Q-76)_

- Q-76 · K4–K6
- Smaller points. K4 and K5 are only words in SPEC; K6 is a look.
- Dates — what SPEC says and what is built
- K4
- Where
- A date
- Short
- SPEC § 1 today
- 3 Nov 2026
- Mon, 3 Nov
- Built · Lithuanian company
- Built · US company
- Nov 3, 2026
- Mon, Nov 3
- Built by the company’s country. Only the words in SPEC § 1 and § 16 need to match it — nothing to draw.
- Icons at 16 — stroke 1.75 or 2
- K5
- 16 px · 1.75 (built)
- 16 px · 2.0
- 20 px · 1.75 for reference
- And one count: the set has 96 icons in one place of the package, 95 in another.
- A person who is leaving
- K6
- Pending (SPEC)
- Last day Mon, 30 Nov
- Bronze (built 30 Nov)
- Neutral
- Leaving · last day Mon, 30 Nov
- Amber means “somebody has to act”. Nobody acts on a leaver — the Bronze process pill from your Tasks package already answers this.
- Account and process: one chip or two
- Built: process beside the name, account pill on the right
- Kate Wilson
- Onboarding · 4 of 12
- Active
- One chip: the process wins while it runs
- And Draft: SPEC says “only the author sees it”, but a draft person is seen by every admin. The word stays, the meaning in SPEC changes.
