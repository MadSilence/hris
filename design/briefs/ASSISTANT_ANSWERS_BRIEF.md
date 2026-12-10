# Brief: How noddo's answers look

**From the owner's side. Input for drawing, not a spec.** The AI panel and the Chat screen are drawn and built
(`screens/ai-panel/`, `screens/chat/`). What is missing is the **inside of an answer**: today the live assistant can
show only plain text and one kind of card. This brief asks for a set of answer elements — text styles, lists, a table,
numbers, cards — so that an answer about people, leave, holidays, reports or tasks reads at a glance instead of as a
paragraph. Draw them into `screens/<name>/spec.md` by `../HANDOFF.md`; they are built only when that spec says
`status: ready`.

How to read it — as the other briefs:

- **What exists** — built; the screen shows it today.
- **To draw** — new; the data for it already exists (the tool named beside it), so nothing waits on the code side.
- **> Note for the designer** — a call left to you. Answer it in the spec.

**The screen this brief asks for:**

| Screen | What | § |
|---|---|---|
| `ai-answers` | One sheet of every answer element, each in its states, at the panel's width and at Chat's | 2–5 |

---

## 0 · The whole picture

A person asks noddo something. noddo reads the company's data **through tools, as that person** — it sees only what
they may see — and answers. An answer is a stack of **blocks**: some text, then whatever the tools returned, then
perhaps a card to act on.

| Today, live | What it looks like |
|---|---|
| Text | Plain sentences. The model was told not to format, because the chat shows text as it is: a live run put `**asterisks**` and `[links](/help/…)` on screen |
| A change card | "Drafted by AI — review before applying", rows *from → to*, **Dismiss · Apply** (`screens/ai-panel/`) |
| No access, cannot do, error, not connected | As drawn |

Drawn by you earlier and built only in the preview (the live assistant does not produce them yet): people as rows, a
link button to the page, the message draft, the agent card, the test run. They stay; this brief extends them.

**Two rules every element follows** — they are why the elements exist, not decoration:

1. **Facts come from the data, not from the model's words.** A number, a balance, a date, a person in a block is what
   a tool returned, drawn by the code. The model writes the sentence around it. So a block can be trusted in a way the
   text cannot, and it may look like it.
2. **Every element has a text version.** *Copy* under an answer copies it as plain text, and a screen reader reads it.

Widths: the panel is **480 · 400 · 360** wide by window; Chat's column is **760**. Every element works at 360.

---

## 1 · Words

| Word | Means |
|---|---|
| **Answer** | Everything noddo says after one question |
| **Block** | One element inside an answer: text, a list, a table, a card |
| **Card** | A block with buttons that changes something — nothing happens until the person presses it |
| **Tool** | What noddo reads with (`get_time_off_balances`, `run_report`…); named here so you know the data exists |

---

## 2 · Text

**To draw.** The model will be allowed a small set of styles, and only these:

| Style | Used for | Example |
|---|---|---|
| Paragraph | Everything by default | "You have 24 days of Annual leave left." |
| **Bold** | The one fact the question asked for | "**24 days**" |
| Bulleted list | Options, a few facts | The three carryover rules |
| Numbered steps | "How do I…" answers | 1. Open your profile 2. Time off tab 3. Request |
| Link to a help article | The source of a how-to answer | *Accrual, balances and adjustments* |
| Link to a place or a person | "Open in Calendar", "Anna Berg" | Opens the page or the profile |

No headings, no tables in text, no colours, no emoji. A long answer is several short paragraphs.

> **Note for the designer:** how a help link and a person link look inside a sentence — and whether a person link shows
> a small avatar.

---

## 3 · Showing what was read

Each element below: what it shows, the tool it comes from, an example question, and the states to draw.

**3.1 People list** — *exists as rows; extend.* Photo, name, and one or two facts (job, department, the leave and its
dates). From `search_people`, `list_time_off_requests`. "Who in Design is off next week?"
States: 1 person · 5 · **more than fit** (the first N, then "Show all 23 in People", opening the People table filtered)
· a row the person may not open (no click) · a leaver.

**3.2 Person card** — one person, when the question is about them. Photo, name, job, department, manager, office, start
date, email; only the fields the reader may see. From `get_person`. "Who is Bob's manager?"
States: full · few fields visible · leaver · "Open profile".

**3.3 A number** — the answer is one figure. The figure large, what it counts, as of when; optionally a few in a row.
From `run_report`, `get_time_off_balances`. "How many people do we have?" → **42** people · today.
States: one · two or three side by side · zero (not drawn as an error) · "Open as report".

**3.4 Leave balance** — a person's balances: each policy with *available*, *balance*, *pending*, the period's end. From
`get_time_off_balances`. "How many vacation days do I have left?"
States: one policy · several · a policy hidden from the reader (counted, never named: "1 more you can't see") · no
policy assigned.

**3.5 Table** — a report's result. Columns, rows, numbers right-aligned, a total row; a cell opens the people behind it.
From `run_report`, `list_report_fields`. "Headcount by department and office."
States: a few rows · more than fit ("Showing 10 of 48 — Open as report") · one column · empty ("Nobody matches" — never
an empty table that reads as zero) · a cell the reader may not open.

**3.6 Chart** — the same result as a small bar, line or pie chart, when the report asks for one. From `run_report`.
"Hires per month this year."
States: bar · line · pie · too much to draw ("Open in Reports").

> **Note for the designer:** is the chart needed in the first version, or does the table carry it until the Reports
> screens are drawn (`REPORTS_BRIEF.md`)? Say so in the spec.

**3.7 Dates list** — things on dates: public holidays, a person's leave, what is scheduled. Date, name, a status or a
dot. From `list_public_holidays`, `list_time_off_requests`, `get_scheduled_changes`. "What holidays are left this year?"
States: a few · many grouped by month · past and coming (past greyed) · none left.

**3.8 What changes when** — effective-dated changes to a person: from → to, on a date, by whom. From
`get_scheduled_changes`, `explain_change`. "Why did my manager change?"
States: one change · a few in time order · one already in effect, one scheduled.

**3.9 Waiting on you** — leave requests awaiting the reader's decision: person, dates, leave, days. From
`list_requests_awaiting_me`. "What do I need to approve?" A decision is a card (§ 4).
States: none · a few · many ("Open in Inbox").

**3.10 Tasks** — the reader's open tasks: title, about whom, due date, overdue. From `list_my_tasks`.
States: a few · overdue · none.

**3.11 Org units** — departments, teams, offices with head and size. From `list_org_units`. "What teams are in
Engineering?"
States: a flat list · a unit with sub-units.

**3.12 Help article** — the article a how-to answer came from: title, one-line summary, "Open". From `search_help`,
`read_help_article`. Possibly two or three as sources at the end of an answer.
States: one · several · an article that no longer exists (not drawn, just left out).

---

## 4 · Cards that change something

**Exists:** the change card. **To draw:** its variants, one per kind of change noddo may propose. Each says what will
happen, what it costs or replaces, and **nothing happens until Apply**.

| Variant | Rows | From |
|---|---|---|
| Leave request | dates, half days, duration in days, balance *before → after*, who else is off, warnings (overlap, below zero) | `propose_time_off_request` |
| Leave decision | person, dates, leave, **Approve** or **Decline** with an optional comment | `propose_time_off_decision` |
| Attendance entry | day, from–to, break | `propose_attendance_entry` |
| Profile change | field *from → to*, for one or several people | `propose_profile_update` |
| Assignment | who gets what (a policy, a process) | `propose_assignment` |
| Saved report | its name, what it counts, a preview (§ 3.3 or 3.5) | `propose_report` |
| Automation | the agent card, as drawn | `draft_automation` |

States for every card: draft · with a warning · **applied** (short record line) · dismissed · failed (the reason, from
the error catalogue) · **expired** (a card lives 30 minutes; after that "Ask again").

---

## 5 · Around the answer

| Element | What | State |
|---|---|---|
| **Working** | One line while noddo reads: "Looking through people…", "Checking time off…" — *exists as words; draw it* | one step · several steps in turn |
| **Choices** | noddo asks back and offers two or three answers as buttons; a press sends it as the next question. "Check your department or Petr's reports?" | two · three |
| **Partly answered** | "I couldn't check X" under an answer that stopped early | — |
| **Hidden item** | Something was there but the reader may not see it — counted, never named | — |
| **Limit reached** | The company's or the person's question limit for today | with the hour it resets |

**Exists, unchanged:** no access, cannot do, error with *Try again*, not connected.

---

## 6 · Priorities

First: § 2 text, 3.1 people, 3.2 person, 3.3 number, 3.4 balance, 3.5 table, 3.7 dates, 3.12 help, § 4 cards, § 5
working and choices. Then: 3.6 chart, 3.8 changes, 3.9–3.11.
