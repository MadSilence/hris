---
status: built
screen: time-off-policy-wizard
owner: Ulia
updated: 2026-12-23
---

# New policy — the Add policy window and the policy window (wizard)

## What it is for
An admin creates a time off policy: from a template, from a copy, by describing it to noddo AI, from their own document, or step by step. The steps cover every setting the module has, but each step opens with the fewest settings.

## Where it lives
Settings › Time off › Add policy. A centred window 980 wide over the Time off page. The same window, opened on one step, is how a policy is edited later (`time-off-policy-page`, Change).

## Frames
Approved by Ulia on the board "noddo · Time off", 21–22 Dec 2026. Board codes (1, 9c, BT1, LW2, H3…) are the first part of each board title below. Each frame: `export/<frame>.html`, `images/<frame>.png` (1710 × 1112), 2× in `../../renders-2x/time-off-policy-wizard/`, every element measured in `../../measurements/time-off-policy-wizard/<frame>.md`.

| Frame | What it shows (board title) |
|---|---|
| `TT-38c-Air13TimeAtWork-Scaled` | AIR3 · Time at work with every rule: the window made smaller, no scroll |
| `TT-38d-Air13Probation-Scaled` | AIR4 · Time at work, the probation line: the window made smaller, no scroll |
| `TT-01-AddPolicy` | 1 · Add policy: what kind and how to start |
| `TT-01b-CategoryMenu` | 1b · Category: the field is the search |
| `TT-01c-NewCategory` | 1c · A new category, right in the window |
| `TF-01-StartTemplate` | F1 · New policy: “From a template” covers both kinds |
| `TF-02b-TemplatesCountry` | F2 · Pick a template: by country (first tab) |
| `TF-02c-CountrySet` | F2b · A country opened: pick its policies |
| `TF-02-Templates` | F2c · Pick a template: noddo templates |
| `TF-02d-CountryPolicyPage` | F2d · A country policy: read only, make a copy to change |
| `TF-05-ShortPath` | F5 · Short path: “Use usual settings for the rest” |
| `TF-06-CheckAfterShort` | F6 · Check after the short path |
| `TB-00-Name` | 2 · Step 1 “Name”: name, category, colour — a draft from here |
| `TA-01-Days` | 3 · Step 2 “Days”: year from their start date, bit by bit |
| `TA-01c-DaysOnDate` | 3b · Step 2 “Days”: year on a date, all at once |
| `TA-01d-DaysEmpty` | 3c · Step 2 “Days”: nothing entered yet |
| `TA-01e-DaysOnce` | 3d · Step 2 “Days”: given once |
| `TA-01h-DaysNoLimit` | 3e · Step 2 “Days”: no limit, with a heads-up |
| `TT-23a-BalanceRules` | R1 · Idea: Balance as rules, nothing added (no picture cards) |
| `TT-23b-BalanceRulesSome` | R1b · Idea: Balance as rules, some added |
| `TT-08-StepAsking` | 5 · Step 4 “Requests”: opens with one rule |
| `TT-08c-RequestsNone` | 5b · Step 4 “Requests”: no rules |
| `TT-08d-RequestsAll` | 5c · Step 4 “Requests”: every rule added |
| `TT-09b-StepChanges` | 6 · Step 5 “Changes” |
| `TT-23c-TimeAtWorkRules` | R2 · Idea: Time at work keeps its pictures; Long service is a rule (none added) |
| `TT-23d-TimeAtWorkRulesAll` | R2b · Idea: after a wait, Long service added |
| `TT-23f-ProbationPeople` | R2d · Same on a policy people have: “3 people have no probation end date” + See who |
| `TT-11-StepCheck` | 8 · Step 7 “Check”: a usual policy |
| `TT-11b-CheckSimple` | 8b · Step 7 “Check”: a simple policy |
| `TT-11c-CheckLong` | 8c · Step 7 “Check”: a policy with every setting |
| `TT-15-StepWithAI` | 14 · A step with noddo AI open |
| `TT-06-AskNoddo` | 12 · Described to noddo: the draft card |
| `TT-14-FromDocument` | 13 · Set up from your own document |
| `TT-24a-DraftResume` | D1 · A draft saved half-way: “Not set up yet” rows, Continue setup instead of Turn on |
| `TT-24b-DraftResumeStep` | D2 · Continue setup opens the window on the first step not set up |
| `TT-21c-WizardSaveError` | S15 · Couldn’t save a step |

## Layout
- **Add policy (1, 1b, 1c, F1):** Category (the field is the search; a new category is made right in the window) and four ways to start: From a template · Copy a policy · Describe it to noddo · From scratch.
- **Templates (F2–F2d):** tabs By country (first) / noddo templates. A country opens its whole set with checkboxes ("All 7 policies"; "Add {n} policies"). A policy from a country’s law is read only: flag before the name, chip "The law in Lithuania", the note about the law, no Change; "Make a copy to change".
- **Steps:** Name · Days · Balance · Requests · Changes · Time at work · Check. Every step is named above its progress bar, any can be clicked, done steps carry a tick. Back / Next carry arrows; from Name on, **Save as draft** sits next to Next.
- **Every step:** one big question, picture cards on top (always), then the settings as label-left rows, two per line. Number fields hold only the number. A Yes/No that opens more rows starts on No. Hints only where a setting is unclear.
- **Name (2):** name, category, colour, description ("Only admins see it"), "Colleagues see".
- **Days (3–3e):** cards "A set number of days" / "No limit". How many days + Every Year / Half year / Quarter / Month / Once; They get them All at once / Bit by bit (→ Added every, Added on); Their year starts; group "Counting and pay": Count in, Which days count, Is it paid? No limit: "Tell admins when someone takes a lot?" + After [n] days a year. Short path: "Use usual settings for the rest" (ghost, accent text) → Check (F5, F6).
- **Balance (R1, R1b):** cards They’re gone / Some move / All move with the carry-over rows; under "Rules" the optional extras as chips that add a rule row with ×: Balance limit, Going below zero. None added: one quiet tertiary line.
- **Requests (5, 5b, 5c):** cards Whole days / Half days; everything else is a rule added from chips (Ask in advance, Past days, Shortest request, Longest request, Break between requests, Doctor’s note). A new policy opens with one rule.
- **Changes (6):** whether booked time off can be changed or canceled.
- **Time at work (R2, R2b, R2d):** cards Right away / After a while (→ "The wait" rows); Joining mid-period; Long service as a rule. On a policy people have, with "Counting from: The end of probation": "3 people have no probation end date. Their wait counts from their start date. See who".
- **Check (8, 8b, 8c):** a card with the policy's dot, name and category; one row per step — step name on the left, its sentence on the right (Inter Tight 500 16/28) with the set values as chips (accent-subtle); a chip opens its step.
- **AI (12, 13, 14):** the draft card for a described policy; set up from the company's own document; a step with the panel open.
- **A draft saved half-way (D1, D2):** see `time-off-policy-page`.

## States
| State | What the reader sees | Image |
|---|---|---|
| Loading | The window opens at once; a step that loads data (people counts) shows skeleton lines | — |
| Empty | A step with nothing entered: fields empty with "e.g." placeholders | TA-01d-DaysEmpty, TT-08c-RequestsNone, TT-23a-BalanceRules, TT-23c-TimeAtWorkRules |
| Error | A step could not save: a line above the buttons, what was entered stays | TT-21c-WizardSaveError |
| No permission | Add policy is left out for view-only people | — |
| Normal | Every step | TB-00-Name … TT-11-StepCheck |
| Long content | Every rule added; a policy with every setting | TT-08d-RequestsAll, TT-23d-TimeAtWorkRulesAll, TT-11c-CheckLong |
| With noddo AI |  | TT-15-StepWithAI, TT-06-AskNoddo, TT-14-FromDocument |
| MacBook Air 13 | Time at work with every rule, and with the probation line: made smaller with the screen (86 %), no scroll | TT-38c-Air13TimeAtWork-Scaled, TT-38d-Air13Probation-Scaled |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Next / Back | Footer | Next step / previous step; a step name on top jumps to it | No |
| Save as draft | Footer, from Name on | Saves what is set; the policy shows in its category as a draft | No |
| A rule chip | Balance, Requests, Time at work | Adds that rule as a row with × | No |
| Use usual settings for the rest | Days | Fills the rest and opens Check | No |
| A chip in Check | Check | Opens its step | No |
| Closing with changes | × | Asks first (frame 11d on the policy page) | Yes |

## Words
Every string of every frame is in `words.md` next to this spec, word for word from the frames.

## Values
Exact values of every element (position, size, font, colour with its token, border, radius, padding, gap, shadow, icon by Hugeicons name): `measurements/time-off-policy-wizard/<frame>.md`. Measurements win over pictures; this spec wins over the export.

## Changes to SPEC
- Wizard picture cards (white tile + one Hugeicon or a small picture built from product parts) — a new pattern.
- Country flags, as in `time-off-settings-main`.

## New components
- **Policy window** with the step bar; **PictureCard**; **Rule chip → rule row**; **Check rows** with value chips.

## Notes
Fixed in code, with no setting (decided): a public holiday inside time off never uses up a day; people use only days already added (more only through the below-zero rules); when nobody can approve, the request goes to admins; a sick request may cover days of other time off — the sick days are charged and the other days go back to the balance.
The titles of R1, R1b, R2, R2b still say "Idea" on the board: they are the approved Balance and Time at work steps and replace the earlier ones.
**Fit on a MacBook Air 13:** Time at work with every rule is 902–914 high at full size, so it is made smaller with the screen (86 %) — frames TT-38c, TT-38d; the rule is in the package README.

## Open questions
None in `QUESTIONS.md`. What the product must get for this screen is in `../../TASKS-time-off.md`.

---

## Built
- **Where to see it:** Settings › Time off › Add policy, and *Change* on a policy’s Rules. Code: `timeOffPolicies/components/wizard/`.
- **Requests:** *If a rule is broken* is the first row, shown with no rules too.
- **Differs from the design:** no *Describe it to noddo* and no templates. Requests has whole and half days, no hours card yet (drawn in `requests-in-hours`). *Ask in advance* and *Past days* take each other’s place. Approval is not a step: it is on the policy’s page. Saving a policy people have still offers the choices about days, filed requests and a later day.
- **Images of the real screen:** none yet.
