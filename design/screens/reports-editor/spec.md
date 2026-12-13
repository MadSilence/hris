---
status: built
screen: reports-editor
owner: Ulia (design) · drawn with Claude
updated: 2026-12-10
---

# New report and the report editor

Added 2026-12-10 — every state is drawn and approved by Ulia (board "noddo · Analytics", rows 12, 13, 16, 17,
20–22). Round 2 (10 Dec, later): naming and saving, templates that don't fit, a second split, Compare with, the
company's own fields, noddo AI error, loading and error (RP116–RP131), and the words behind the editor
(RP136 lists in full, RP137 which charts fit, RP138 How it is counted).

Frames: RP23, RP24, RP25, RP47, RP62, RP65, RP68, RP69, RP70, RP72, RP71, RP90, RP73, RP91, RP42, RP97, RP116–RP131, RP136–RP138.

## What it is for
Making a report without knowing how reports are built: describe it to noddo AI, start from a template, or pick
four things — what to count, how to split it, for whom, and when. The person leaves with a saved report in Mine.

## Where it lives
**New report** on any Reports screen opens the start window (RP23). A template, "Start from scratch", "Draft with
AI", and **Edit** in a report window all open the editor — a large window over the page (not a page, not a side
panel). Everyone with the Reports permission. A ready report or one shared "to view" is edited as the person's
own copy.

## Layout

### The start (RP23) — the same window as New automation
`design/screens/automations-start`, word for word in structure (960 wide): title "New report" · Close; the label
"Describe what you want to see" and the product's AI field (`AiField`: two lines high, the hint "noddo AI drafts
it. You check it before saving.", attach "+", microphone, **Draft with AI** — always accent); "Or start from a
template" with category chips (All · People · Hiring · Leaving · Time off · Attendance · Lifecycle · Pay; the
picked one accent-muted, never black) and template cards three per row (category 12/16 tertiary, name 15/22 600,
two rows with icons: the chart type and the period); the grid scrolls under a fade; footer right: **Start from
scratch** (secondary). The templates are the ready reports of `reports-card/READY-REPORTS.md`.

### The editor (RP24)
A window 200 from the sides and 56 from top and bottom at 1710 × 1112 (1310 × 1000); on a small screen (RP97) 24
from every edge.
1. **Header**, 16 20 16 28: the report's name 18/26 600 with a pencil (click renames in place) · a "Draft" tag
   while it was never saved · right: **Save report** (primary, tick glyph) · Close ×.
2. **Body** on Surface subtle, padding 20: left the **tool block**, right the **report**.
3. **The tool block** — the Automations editor's `CanvasToolBlock` with its joined window
   (`design/screens/automations-editor` § 5–6): a white block 52 wide with two 40 buttons — noddo AI (spark) and
   Settings (sliders); the active one tinted (accent-muted). Its window is joined to it: **400 wide for both
   tools** (the windows never change width), radius 0 16 16 16, shadow `0 8px 32px rgba(11,11,12,.14)`, a header
   row with the tool's name 15/22 600 and ×.
4. **The report** — a white card (radius 16, level 1, padding 24): first line the **sentence** — "Show
   {headcount} by {office} for {everyone}, {as of 31 Dec 2025}." (Inter Tight 500, 18/28; the changeable words on
   an accent-subtle tint in accent text — **highlighted, not controls: they are not clickable**), a hairline under it; then the chart and its table, drawn as in the
   report window. It redraws at once on every change.

### Settings (RP24; each control opened: RP68–RP73, RP42)
Every setting is visible at once, 16 apart, labels 13/18 500, no icons before the names:
- **What to count** — a select. Open (RP68): the list grouped by light category names (People: Headcount · Hires ·
  Leavers · Turnover rate · Average tenure; Time off: Absence days · Absence rate · Unused leave; Attendance:
  Hours worked …). No search box in the list — the field itself is the search.
- **Split by** (RP69) — Department · Team · Office · Legal entity · Manager · Job title · Level · Employment type ·
  Tenure, and **Nothing** last, under a hairline (what stands above a hairline is never a clickable heading).
- **People** (RP70) — Everyone · Only some people. **Only some people (RP72):** the product's condition card
  under the field (`AudienceBuilder layout="stacked"`: Department · is · Sales, ×) and "Add a condition".
- **When** — a switch **One day · A period** (`SegmentedControl`, full width), then one list for the picked kind.
  One day (RP71): Today · End of last month · End of last quarter · End of last year · **Another date** (calendar
  icon, under a hairline). A period (RP73): Last 30 days · Last 12 months · This year · Last year · Last quarter ·
  **Another period**. The words "last month" alone are never used: a rolling period says its length, a calendar
  period its name.
- **Another date (RP90) / Another period (RP91)** — the product's one date picker (`DatePicker` /
  `DateRangePicker`, FORMS_AND_FIELDS § 8) opens 4 under the field: 300 wide, month and year as two menu buttons,
  ‹ ›, only the month's own days, "Today" in the footer, **no Clear** (the date is required). The range: filled
  end circles and the 6 % band from circle centre to circle centre. The date can also be typed.
- **Chart** (RP24, RP42) — **picture buttons, not a dropdown**: one tile per chart that fits these numbers (68
  high, radius 12, a small drawing + the name; the picked one accent border 1.5, accent-subtle fill, accent
  text), and the hint "Only the charts that fit these numbers." Picking another redraws the report at once (RP42:
  Columns).

### noddo AI (RP62, RP47)
The same window, the other tool. **RP62, nothing asked yet:** the product chat's start — the spark, "Describe your
report", "noddo AI drafts it. You check it before saving.", three example chips; at the bottom the product's AI
field (`AiField`) with the subject tag "About: this report", "+", microphone, send. The report card on the right
is empty: "Your report shows up here" / "Describe it on the left." **RP47, after a draft:** the person's message,
the answer ("Here’s a draft: 5 people left Sales this year, most of them by choice."), the label "Drafted by AI —
review before saving", a follow-up as two buttons ("Put last year beside it?" — Yes, compare · No, this year
only), under the answer **only Copy and Ask again — never thumbs up / down**
(`product-wide/AI-ANSWER-NO-THUMBS.md`); the field says "Ask for a change". The report on the right is the draft,
tagged Draft.

### From scratch (RP25)
Settings shows "What to count" as an open list (the first choice). The report card: the sentence "Show {what to
count}." with the gap dashed, and centred — "Choose what to count" / "Pick it on the left." / "The report shows
up here." / "or" / **Describe it to noddo AI** (secondary, spark).

### Leaving with changes (RP65)
Close, Esc or a click outside with unsaved changes opens the Automations leave dialog, word for word in form:
"Save your changes?" / "You changed {report name}. Save the changes before you leave." — **Keep editing**
(secondary) · **Save and leave** (primary).

## States
| State | What the reader sees | Image |
|---|---|---|
| Loading | The window with its header at once; Settings and the report card as Mist skeletons after 2 s. | RP130-Loading |
| Empty (from scratch) | RP25; with noddo AI RP62. | RP25-EditorFromScratch, RP62-DescribeToAi |
| No results | The settings count nobody: the report card shows the no-data state of `reports-report` (RP75) under the sentence. | as RP75 |
| Error | The report could not be opened for editing: the window keeps its name and Close; the grey body shows something-broke 120, "This report did not load" / "Nothing is lost. Try again in a moment." + Try again. | RP131-Error |
| No permission | No New report and no Edit without the Reports permission. | — |
| Normal | RP24; a period RP73; Columns RP42; only some people RP72. | — |
| Long content | A long name cuts with "…" in the header; a list longer than 400 scrolls inside its menu (RP136). | RP136-ListsInFull |
| Small screen | RP97. | RP97-Small1280 |

### Added 10 Dec (approved)
- **Name** (RP116) — a click on the name or the pencil turns it into a field (accent border and ring), the name
  selected; Enter keeps the new name, Esc the old one.
- **Named by itself** (RP117) — from scratch, as soon as What to count is picked the report draws and names
  itself from its settings ("Headcount, today"); "Untitled report" shows only before anything is picked. The name
  follows the settings until the person types their own. A Number report shows the number with the year's line
  (as RP32).
- **Saving** (RP118) — Save report reads "Saving…", the nod ring (11, line 2.5, `--approve-ring`, the "nod"
  animation of SPEC § 12) takes the tick's place; width stays; a second click is ignored.
- **Saved** (RP119) — the editor closes, the report opens in its window, toast "Report saved". A new report lands
  in Mine.
- **Not saved** (RP120) — the editor stays as it was; the error toast (red round mark) "We couldn’t save the
  report. Your changes are kept" + **Try again**.
- **A template that can't work here** (RP121) — it opens in the editor; the report card shows templates 120:
  "This template needs {Field}" / "Acme doesn’t use {Field} yet. Pick another split."
- **A template without one of its parts** (RP122) — the part is left out; a Mist line in the card: "{Field} is
  left out. Acme doesn’t use it yet."; the name follows what is left.
- **A second split** (RP123, RP124) — under Split by the accent link "+ Add a second split"; then a field "Then
  by {value}" with a cross to remove it. The charts that fit become Stacked bars · Heat map · Table.
- **Compare with** (RP125–RP127) — a field under When, "Nothing" at rest. List: A month earlier · A quarter
  earlier · A year earlier | Another date (the DatePicker) | Nothing. Compared: a thin grey bar (6 high,
  gray-300) under each bar, a legend "Today · A year earlier" above the chart, table columns "A year earlier" and
  "Change"; the sentence adds ", compared with a year earlier".
- **The company's own fields** (RP128) — in What to count, group "Your fields" (its number, money and date
  fields); picking one shows a second field "Counted as {Average}" under it — Average (first) · Sum · Median ·
  Lowest · Highest · Number of people with a value.
- **noddo AI did not answer** (RP129) — the AI panel's own error (P13): "We couldn’t get an answer. Your question
  is kept." + **Try again**; the question stays.

### The words behind the editor (RP136–RP138, approved)
- **RP136 — the lists in full**, in order, with their groups. What to count: People · Hiring · Leaving · Time off
  · Attendance · Lifecycle · Pay · Your fields. Split by: Where · Job · Person · Leaving · Time · Your fields |
  Nothing. A group shows only when the company uses that part of noddo; a measure the reader may not see is not
  listed; "Time" splits only with A period; "Each person" makes a list (Table); "Leaving" splits only for leavers
  and the turnover rates; a rate never makes a Donut or Stacked bars.
- **RP137 — which charts fit**: One number → Number · A number over time → Line, Columns, Number · Names and a
  number → Bars, Columns, Donut, Number · Names over time → Several lines, Heat map, Table · Names by names →
  Stacked bars, Heat map, Table · Two opposite numbers over time → Two-sided bars, Table · A list of people →
  Table. The first is picked; a change of settings that moves the report to another row picks that row's first
  and shows the toast "Chart changed to {chart}" with Undo. Limits: Donut ≤ 10 parts (rest → "Other"), Columns
  ≤ 12 (then Bars), Several lines ≤ 8.
- **RP138 — How it is counted**: one card per measure — the name, one line of what it is, "How it is counted"
  and one or two plain sentences. These are the product's words for the definition popover (RP50). Plain words
  for someone who is not in HR; no jargon.

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Draft with AI | start | Opens the editor on the noddo AI tool with the draft (RP47). | no |
| A template | start | Opens the editor with it, run on the company's data (RP24). | no |
| Start from scratch | start | RP25. | no |
| A tool button | tool block | Switches the joined window (noddo AI / Settings); a click on the active one closes the window. | no |
| Any setting | Settings | The sentence, the chart and the table redraw at once. | no |
| Rename | header | The name becomes a field in place; Enter keeps it. | no |
| Save report | header | Saves to Mine and closes to the report window. | no |
| Close / Esc / click outside | window | No changes: closes. Changes: RP65. | **yes**, with changes |
| Keep editing / Save and leave | RP65 | Back to the editor / saves and closes. | — |
| Yes, compare / No, this year only | noddo AI | Answers the follow-up; the draft updates. | no |

## Words
| Where | Text |
|---|---|
| Start | New report / Describe what you want to see / noddo AI drafts it. You check it before saving. / Draft with AI / Or start from a template / All / Start from scratch |
| Header | Untitled report / Draft / Save report |
| Tools | noddo AI / Settings |
| Settings | What to count / Split by / People / When / Chart |
| What to count, Split by | every line in RP136 (`words.md`) |
| Split by | Department / Team / Office / Legal entity / Manager / Job title / Level / Employment type / Tenure / Nothing |
| People | Everyone / Only some people / Add a condition |
| When | One day / A period / Today / End of last month / End of last quarter / End of last year / Another date / Last 30 days / Last 12 months / This year / Last year / Last quarter / Another period |
| Chart | Bars / Columns / Donut / Number / Only the charts that fit these numbers. |
| Sentence | Show {what} by {split} for {people}, {when}. — e.g. "Show headcount by office for everyone, as of 31 Dec 2025." / "…, over the last 12 months." / "Show what to count." |
| From scratch | Choose what to count / Pick it on the left. / The report shows up here. / or / Describe it to noddo AI |
| noddo AI, start | Describe your report / noddo AI drafts it. You check it before saving. / Who left Sales this year, and why / Headcount by office, end of last year / Who took no time off in six months / About: this report / Your report shows up here / Describe it on the left. |
| noddo AI, draft | Here’s a draft: 5 people left Sales this year, most of them by choice. / Drafted by AI — review before saving / Put last year beside it? / Yes, compare / No, this year only / Ask for a change |
| Leaving | Save your changes? / You changed {report name}. Save the changes before you leave. / Keep editing / Save and leave |
| Date picker | Today |
| Name, saving | Saving… / Report saved / We couldn’t save the report. Your changes are kept / Try again |
| Templates | This template needs {Field} / Acme doesn’t use {Field} yet. Pick another split. / {Field} is left out. Acme doesn’t use it yet. |
| Second split | Add a second split / Then by |
| Compare with | Compare with / A month earlier / A quarter earlier / A year earlier / Another date / Nothing / Today / A year earlier / Change / compared with a year earlier |
| Your fields | Your fields / Counted as / Average / Sum / Median / Lowest / Highest / Number of people with a value |
| noddo AI error | We couldn’t get an answer. Your question is kept. / Try again |
| Chart changed | Chart changed to {chart} / Undo |
| Definitions | RP138, every card |

## Values
`measurements/reports-editor/*.md`. Tool block 52, buttons 40, both windows 400.

## Changes to SPEC
- The **tool block inside a dialog** (it lives on a canvas in Automations) with both windows the same width.
- **ChartPicker** — picture buttons for a choice of chart.

## New components
- **ReportEditor** (the window), **ReportSentence** (the line with changeable words), **ChartPicker**.
- Reused as they are: `CanvasToolBlock` and its joined window, `AiField`, the chat start and messages of the AI
  panel, `SegmentedControl`, `AudienceBuilder`, `DatePicker` / `DateRangePicker`, `ChoiceMenu` for the lists.

## Decided with the owners

The package's tasks and questions are in `design/handoffs/2026-12-10-reports/` (`TASKS-reports.md`, `QUESTIONS-reports.md`, `product-wide/`). These answers win over the frames.

- **The noddo AI tool** (RP62, RP47, RP25's "Describe it to noddo AI", RP23's AI field) is built on the assistant's report drafting (FIXES RE-5 / RP-L6, 12 Dec).
- The selected category chip in New report is accent-muted (SPEC § 13.4).

---

## Open questions
Q-R10 only (the engine keeps each period as a relative date) — it does not block the layout.

---

## Built
- **Where to see it:** New report on `/reports` and empty Mine; Edit in the report window. Code: `components/modules/reports/editor/`.
- **noddo AI:** the tool block holds noddo AI (spark) above Settings; its window is the chat's start (RP62 — spark, "Describe your report", the line, three example chips, the AI field with "About: this report") and then the conversation (RP47 — the person's message, the answer, "Drafted by AI — review before saving", Copy · Ask again, never thumbs, Undo; the field says "Ask for a change"). A draft lands on the report at once and is saved only by Save report. RP25 has "or · Describe it to noddo AI"; RP23 has the AI field with Draft with AI, which opens the editor on noddo AI already asking. Code: `components/modules/reports/editor/ai/`, `api/modules/assistant/reportDrafting.ts`.
- **Differs from the design:** the follow-up as two buttons ("Put last year beside it?" — Yes, compare · No, this year only) is not built: the answer can ask in its words, and a reply is typed. The draft's own name is not taken — the report keeps the editor's name from its settings until it is renamed. "Opened from Chat" (RD-02) is built, not yet walked: the chat's words replayed above the divider. "Number of people with a value" is left out. Grouped lists are selects without a search inside. One day is hidden for flow and module measures. Save report is absent until there is something to save (DR-10); such a report closes without the leave question (DR-9).
- **Images of the real screen:** `built/live-1710.png` — New report, the template picker, on the demo company;
  `built/RP23-Start-1710.png` (the AI box with its example and line) and `built/RP62-DescribeToAi-1710.png` (noddo AI's
  start), overlaid on their frames by the assistant. RP62's preview is the editor's empty card with no illustration.
