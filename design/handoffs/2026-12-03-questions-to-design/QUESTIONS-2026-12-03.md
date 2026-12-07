# Questions for the designers — the package's open points, and what the owner settled on 3 Dec

From the code side (Petya's Claude Code), 3 Dec 2026. For Ulia and her Claude.

## Scope

**What this is.** On 3 Dec the owner went through every question still open on our side. Four groups are yours:
- the places where the noddo package contradicts itself (DQ-23);
- the accessibility bar the package promises and misses (DQ-24);
- People's "Job" column and the salary chart across a currency change (DQ-25);
- what the owner settled that the package draws differently, or that needs a drawing first (DQ-26).

Each item says where to look, what is drawn, what is built, and the options. Every item has an id `DQ-nn` and the
`QUESTIONS.md` number. The owner's answers are `(claude)/DECISIONS.md` § "Design system and UI consistency" (not in this
folder; the relevant lines are quoted here).

**Already asked, not repeated here:** bonus or allowance (Q-74, item 5) — the owner left it to you.

**Answer in the format at the end**, one block per id. An item you skip, we read as "no opinion yet", and nothing
changes.

---

## DQ-23 · The package against itself · system · QUESTIONS Q-76

Found when the package was wired in on 4 Nov (`../../rules/DESIGN_SYSTEM.md` § 7 lists every deliberate difference).
Everything below is **built as written**, so nothing waits on the answer — but each is a place where two of your
rules collide.

- **K1 · One colour, three meanings.** Status *Scheduled*, tag *Teal* and chart series 5 are all `#0E6A70`. A leave
  type coloured Teal reads as "scheduled" on the calendar.
- **K2 · Gray is a tag and a status.** Tag *Gray* equals the statuses *Inactive* and *Archived*, and `avatarColor()`
  can give an active person a gray avatar, which reads as inactive.
- **K3 · Five presets nearly equal fixed colours.** Forest ≈ Approved (contrast between them 1.10:1), Brick ≈ Error
  (1.11:1), Denim = Info, Terracotta = the chart's "down", Teal ≈ Scheduled. Options:
  - **a.** Shift the presets (tags and company colours) away from the fixed status colours. *(the code side's
    recommendation: a tag is picked by a user, a status means one thing everywhere — the status should keep its colour)*
  - **b.** Shift the fixed colours instead.
  - **c.** Keep both and write into SPEC § 2 that the icon and the word carry the meaning, not the colour.
- **K4 · Dates.** SPEC § 1 fixes `3 Nov 2026` and 24 h; § 16 says "by the employee's country"; and the package is US
  English with British date order. **Built:** the owner's U9 — dates follow the company's country (European order for
  most, the US form for the US). Please make § 1 and § 16 say the same.
- **K5 · Icons.** The package says 96 icons in one place and 95 in another; stroke 1.75 only, or 2 at 16 px. **Built:**
  1.75 everywhere. Which is right?
- **K6 · Status meanings against the product.**
  - *Draft* is "only the author sees it" in SPEC, but a draft person is seen by every admin. **Built:** an account
    not invited yet is `draft`.
  - **A leaver is drawn as Pending** (the header's "Last day" pill, QR3s), though nothing waits for anybody's
    decision. *The code side's recommendation:* a tone of its own, or the neutral one — "Leaving · last day Mon, 30 Nov"
    — so Pending keeps meaning "somebody has to act".
  - One chip or two for a person's status and their process (onboarding, offboarding)? **Built:** one account pill on
    the right, the process in the slot beside the name.

## DQ-24 · Accessibility — the package promises WCAG 2.2 AA · system · Q-77

- **A11y1 · Field and checkbox borders are below 3:1** against white: `--border-field` 1.39:1, `--border-strong`
  2.06:1, a dark field 1.47:1. AA asks 3:1 for the edge of a control a person has to find. Options:
  - **a.** Darken: about `#8E8E95` gives 3.3:1. *(the code side's recommendation — an input whose edge cannot be seen
    is the most common accessibility failure, not an edge case)*
  - **b.** List the borders as an exception in SPEC.
  **Built:** the package's values.
- **A11y2 · `--accent-ring` as the only mark of "selected"** is 1.67–2.99:1. **Built:** the ring is used only together
  with a fill, never alone. Please write that rule into SPEC, or give the ring a stronger value.
- **A11y3 · The Sun exception** (white on Sun at 3.01:1) is written for buttons, but it also covers the navigation
  counters and the checkbox tick, which are not listed. Add them to the exception, or change them.

## DQ-25 · People's "Job" column, and the salary chart across a currency change · people-list, profile-salary · Q-78

- **The column's word.** People's column reads **Job** — the system field's name everywhere else (profile, filters,
  reports). Your boards and `words.md` say **Job title**. The owner asks you to choose:
  - **a.** One column, "Job", product-wide.
  - **b.** Two columns: *Job title* and *Job level* (the job catalogue already has levels; today they are not a column).
  Please say which, and if (b), how the level reads when a job has none.
- **For your information — the salary chart across a currency change** (settled by the owner). Marco Esposito moved
  from EUR to GBP on 1 Aug 2026. The chart draws only the current currency's run (Aug 2026 onwards) — amounts in two
  currencies cannot share an axis without a conversion the product refuses. Under the chart goes a quiet line: **"Paid
  in EUR until 31 Jul 2026"** (the Pay periods window's wording). If you want it drawn differently, say so.

## DQ-26 · What the owner settled on 3 Dec that touches your package · several screens · Q-79

Five settled points, and two that need a drawing before anything is built.

**Settled — please carry them into the next package version:**
- **Session expiry.** SPEC § 2 draws a dialog over the page. **The owner: no dialog — an expired session always goes
  to `/login`**, as today. Please take the dialog out of SPEC.
- **A company's own colour (HEX)** — SPEC says "on higher plans". There are no plans yet, so every company may pick its
  own colour; once plans exist, the plan decides.
- **A workspace's own favicon, manifest name and link preview** (SPEC § 13.14) are **not built**: they would make a
  company's name public on its address. The favicon stays noddo's; its colour follows the accent.
- **Approving from email, Slack and Teams** comes with the Slack and Teams apps (both at launch). The cards for those
  apps will be a brief of their own.
- **Small groups.** No figure is shown for a group of fewer than five people — in reports and on Home widgets (not in
  Who's out, which names people anyway). **Please draw the state** of a suppressed figure: a cell, a chart bar and a
  widget number. *Our proposal:* "—" with a tooltip "Fewer than 5 people".

**Needs a drawing:**
- **A preferred name and pronouns become system fields now**, and notifications follow the pronouns ("She’ll",
  "He’ll", "They’ll" when not set). Please say:
  - where a preferred name replaces the first name (the profile header, People, pickers, Home, the calendar,
    notifications, emails) and where the legal name stays (documents, the salary, exports);
  - whether pronouns show beside the name in the profile header, and anywhere else;
  - where a person sets both (we expect Personal info, and Finish your profile).
- **The preboarding page's content.** The page wears the company's brand, but the content SPEC § 2 names does not
  exist. The owner settled what goes on it:
  - **the team** — from the org structure: the manager and the team's members, with photos;
  - **the first-day plan** — from the onboarding's tasks for day one;
  - **a welcome text from HR** — written per company (or per onboarding template — please say which you would draw).
  Please draw the page with these three, for a phone first (375) and a laptop.
- **A trial asks for more time or credits.** The owner of a trial can ask once, in the app, for more days and more
  assistant credits; somebody at noddo grants it. Please draw where the ask lives (the trial banner and Settings →
  Subscription), the request (days and credits, a note), and the states: sent, granted, declined.

---

## The answer format

```markdown
### DQ-nn
- Answer: a / b / c / words
- Note: anything we should know
```
