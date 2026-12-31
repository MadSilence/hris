---
status: built
screen: ai-answers
owner: Ulia
updated: 2026-12-10
---

# Inside an answer — every block noddo can show

Answers `ASSISTANT_ANSWERS_BRIEF.md`. Board "noddo · Where AI lives" (pages "AI panel" rows 7–9 and "★ New — for review"), every frame approved by Ulia on 10 Dec 2026 (green "Done" under each). Frames are drawn inside the AI panel at 480 on the People page (1710 × 1112), W01–W02 at the narrower widths, W03 on the Chat screen.

Builds on `screens/ai-panel/` (panel, header, field, messages, "Copy · Ask again") and `screens/chat/`. Where this spec and an older frame there differ, this spec wins (e.g. no thumbs under answers — "Copy · Ask again" only, decided 9 Dec).

## What it is for
An answer reads at a glance: one plain sentence, then the facts the tools returned drawn as a block, then a way to the page. A person can act without reading a paragraph.

## Where it lives
Inside noddo's answers in the AI panel (480 · 400 · 360 by window) and on the Chat screen (column 760). Everyone who can use the assistant sees them; every block shows only what the reader may see.

## Two rules every block follows (from the brief)
1. Facts come from the data — a number, a balance, a date, a person in a block is what a tool returned, drawn by the code. The model writes the sentence around it.
2. Every block has a plain-text version (Copy, screen readers).

## Layout — the answer
Top to bottom inside noddo's message (`.ai-msg .bd`):
1. **The sentence** — paragraph 14/20 (SPEC § 5), `--text-primary`; 12 below it to the block. Bold only for the one fact asked for; never bold a number that a block below shows big.
2. **The block** — see "The block" below. Two blocks in one answer: stacked, 10 apart (A03, A04).
3. **The link button** — under the block, outside it: existing link button (32 high, radius 8, 1 px `--gray-200`, text `--accent-text` 13/18 500, `ArrowRight02Icon` 16). One per answer.
4. **Copy · Ask again** — as in ai-panel.

## The block (new: `AnswerCard`)
- White (`--surface-card`), radius 16 (SPEC § 8 card), padding 12 16 (cards with actions: 16 18 14).
- Shadow: `var(--shadow-1), 0 0 0 1px rgba(11,11,12,.03)` — the faint edge keeps the top visible. **Changes to SPEC** below.
- No border line, no source label on top, no dividers between rows. Width: the message column; **on the Chat screen max 440** (W03) — never stretched across the 760 column.
- Text inside: values in text ink, never in a series or status colour (SPEC § 15).

## The kinds
| Code | Kind | What it shows | From (tool) |
|---|---|---|---|
| A01, A10 | **People list** | rows 48: avatar 32, name 14/20 500 + one line under it (leave type with the policy dot on a tint, or job title) 13/18 `--text-secondary`; on the right a short value 13/18 500 `--text-primary` ("7–11 Dec", "Wed, 9 Dec", "Design"), min 12 from the name (24 at 480). Names never wrap — ellipsis. More than five → the first five + link row "Show all 23 in People" (13/18 500 `--accent-text` + arrow) opening People filtered. Someone who left: avatar at .55 opacity, name `--text-secondary`, "Left on Mon, 30 Nov" 12/16 tertiary. | search_people, list_time_off_requests |
| A01, A03, A11 | **Person** | avatar 44, name 15/20 600, job title 13/18 tertiary; a status under the job title exactly as in the profile header when one applies ("Off until Fri, 11 Dec" with the policy dot · "Last day Mon, 30 Nov" · "Starts Tue, 1 Dec" · "Left on …"). Facts 16 below, grid 96 + 1fr, row gap 8, 13/18: **Manager** (avatar 18 + name), **Team**, **Local time** ("14:32 · London"), **Email**. Only fields the reader may see; when some are hidden, one line "Other details are private" (`LockIcon` 14, 12/16 tertiary). Someone who left: faded avatar, no local time, no email. | get_person |
| A02, A04, A12 | **Number** | figure 40/48 600 Inter Tight + what it counts 14/20 secondary; the "as of" line 12/16 tertiary, **12 below the figure**. Two or three: equal columns (grid 3 × 1fr, gap 16), each figure 32/40 left-aligned over its label. Zero is a normal answer in the same block. | run_report |
| A02, A13 | **Leave balance** | a row per policy (52 high): dot on a tint, name 14 500 + "Until 31 Dec" 12 tertiary; on the right days 20/24 600 + "days left" 13 tertiary. Pending days: the last line inside the block, `Clock01Icon` 16 + "3 days of Annual leave are waiting for approval" 13/18 `--status-pending-text`, no fill, 10 above. A policy hidden from the reader: a row "1 more you can't see" with a lock in a Mist circle 32. No policy assigned: one sentence, no block. | get_time_off_balances |
| A06 | **Table** | header 12 500 tertiary; rows 13/18, 7 padding, 1 px `--gray-50` between; numbers right-aligned, tabular; a number opens the people behind it (dashed underline `--gray-300`); total row 600 with 1 px `--gray-100` above; "Showing 6 of 14 rows" 12 tertiary + "Open as report". Empty: "Nobody matches" with `UserGroupIcon` 20 — never a table of zeros. | run_report, list_report_fields |
| A18–A21 | **Chart** | title 13 600, subtitle 12 tertiary, then the chart (rules: claude CHART-COLOURS set B, SPEC § 15). Bar: grey bars (`#C9C9CE`), the one the answer talks about in `--chart-1`; values above in text ink. Line: one line `--chart-1` 2.5, light grid `#EEEEF0`, today's point a ring; hover → the standard white tooltip (shadow 2). Donut: only 2–3 parts, a small table beside it (People, Share). Too much: the five biggest + "Other · N" in grey + "Open in Reports". | run_report |
| A07 | **Dates** | rows 60: a date tile 44 × 48 (1 px `--gray-100`, radius 10; month 10/12 600 uppercase `--accent-text`, day 18/22 600 Inter Tight), the name 14/20 500, one grey line 13/18 ("Thursday · half day · all offices"). Only what is still ahead. None → one sentence, no block. | list_public_holidays, list_time_off_requests |
| A08 | **Help pages** | label "From the handbook" 12 tertiary above the block; rows: icon tile 32 (`--accent-subtle`, `File01Icon` 16 `--accent-text`), title 14 500, one line 13 tertiary; 10 between; a row opens the page. | search_help, read_help_article |
| A09 | **Take me there** (new: `PageCard`) | icon tile 40 (`--accent-subtle`, the page's icon 20), page name 14/20 600, its section 13 tertiary, the view it opens with as Mist chips (24, radius 6, 12); filled "Go" (primary sm, arrow). The page opens with that view set. | navigation |
| A14 | **What changes when** | a time rail (dot 10 `--chart-1` for in effect, ring for scheduled, 1.5 px `--gray-100` line); field 14 500 + tag "Now" (approved tone) / "Scheduled" (scheduled tone) 20 high; "from → to" 13, old value tertiary; "From Tue, 1 Dec" 12 tertiary. **Never who changed it** (private). | get_scheduled_changes, explain_change |
| A15 | **Waiting on you** | rows 52: avatar 32, name, policy dot + "Annual leave · 5 days", dates on the right. Hover: Mist row (radius 10) + `ArrowRight01Icon` 16; click → the request in its window over the page (the existing request dialog). None → one sentence. | list_requests_awaiting_me |
| A16 | **Tasks** | rows 48: a round check 18 (1.5 px `--gray-300`), title 14 500, about whom · section 13 tertiary, due date 13 on the right; overdue in words "2 days late" `--status-declined-text` 500, never a red row. Hover + click as A15 → the task in its window. | list_my_tasks |
| A17 | **Teams** | rows 48: tile 32 Mist with `UserGroupIcon`, name 14 500, "Head: …" 13 tertiary, size on the right; sub-teams indented 28. | list_org_units |
| A05 | **Text** | numbered steps (14/22, markers tertiary), UI names in bold; a person link with an 18 avatar (`--accent-text` 500); a help link with a soft underline (`--accent-muted`, offset 3). A "how do I" answer always ends with the link button to the page of the first step ("Open my time off"). | — |

## Cards that change something (C01–C05) — extends ai-panel's change card
- Same block, padding 16 18 14. Top: `AiMagicIcon` 14 + "Drafted by AI — review before {sending|applying|deciding|saving}" 12/16 tertiary, 14 below it the title 15/22 600, 10 below it the rows.
- Rows (min 34, centred): label 104 wide 13 tertiary, value 13 primary; "from → to" with the old value tertiary and the new one 600.
- Warnings: `Alert02Icon` 16 + text 13/18 `--status-pending-text`, 10 above each.
- Footer, 16 above: **Dismiss** — secondary sm button on the left (Ulia chose the outlined button, 10 Dec); on the right **Edit** (secondary sm, `PencilEdit02Icon`) where the draft can be edited, then the main button (primary sm) with its verb: **Send request** (`Sent02Icon`), **Approve** / **Decline** (secondary, `Cancel01Icon`), **Apply** (`Tick02Icon`), **Save report**.
- Leave decision: an optional comment field (40, 1 px `--gray-200`, radius 8) 12 above the footer.
- Nothing changes until the main button is pressed.
- After (C05): **sent** — the block becomes one line: `CheckmarkCircle02Icon` 20 green + "Request sent to Sarah Wilson" 14 500 + "· 14:32" tertiary, then the link button; **dismissed** — a grey line "Dismissed — nothing was sent" (no block); **failed** — the block stays, the reason in one grey line with `Alert02Icon` + Try again (secondary sm); **expired** (after 30 minutes) — the block at .6 opacity, `Clock01Icon` + "This draft expired after 30 minutes. Data may have changed.", then the link button "Ask again".
- The agent card stays as approved (agents-and-flows).

## Around the answer (R01–R04)
- **Working** (R01): `NodRing` 16 (a 4 px ring in `--accent`) that nods — translateY 0 → -4 → 1 → 0 over 1.2 s, repeating (SPEC § 11) — + "Checking time off…" 14/20 secondary. Longer answers: the steps in turn — done: `Tick02Icon` + text tertiary; current: the ring; next: a 6 px grey dot + text `--text-disabled`. Send becomes Stop (accent) as in ai-panel.
- **Asking back** (R02): two or three secondary sm buttons in a row (wrap), 8 apart; people choices carry an avatar 20. A press sends the label as the person's next message.
- **Hidden** (R03): "1 more you can't see" row with a lock in a Mist circle 32 — counted, never named.
- **Partial** (R03): under the answer `InformationCircleIcon` 16 + one line 13/18 secondary: what couldn't be checked and why, in plain words.
- **Limit reached** (R04): above the field a Mist note (radius 10, padding 10 12, 13/18 `--gray-700`, `Clock01Icon` 16): "Your requests for today are used up. You can ask again from 00:00 — in 3 hours." The field stays usable; sending shows the same note. Nothing disabled.

## Widths (W01–W03)
- 400 (window 1360–1599) and 360 (< 1360): the same blocks; names never wrap (ellipsis); long values wrap inside their column; buttons stay on one line; the field's placeholder is cut with "…" (as built).
- Chat screen: the column is 760, blocks max 440, left-aligned under the answer.

## States
| State | What the reader sees | Image |
|---|---|---|
| Loading | Working line with the nodding ring; steps for long answers | R01 |
| Empty | No data for a question → one plain sentence, no empty block (A07 "Any in February?", A13 no policy, A15 "Nothing else waits for you") | A07, A13, A15 |
| No results | Table "Nobody matches"; zero shown as a number | A06, A12 |
| Error | Existing error line + Try again (ai-panel P13); card failed state | C05 |
| No permission | Hidden rows counted ("1 more you can't see"); person card "Other details are private"; existing no-access answer (ai-panel P14) | R03, A11, A13 |
| Normal | Every kind above | A01–A21, C01–C04 |
| Long content | First five + "Show all N"; tables "Showing 6 of 14 rows"; charts top five + Other; long names ellipsis; narrow widths | A10, A06, A21, W01–W02 |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Link button | under a block | opens the page with the answer's filter/view | no |
| Show all N in People | people list | opens People filtered | no |
| A number in a table | table | opens the people behind it | no |
| Go | page card | opens the page with the view set | no |
| Row (request / task) | A15, A16 | opens the request / task in its window over the page | no |
| Help row | A08 | opens the handbook page | no |
| Choice button | R02 | sends its label as the next message | no |
| Send request / Approve / Decline / Apply / Save report | cards | does it; the card becomes the record line | the card itself is the confirmation |
| Edit | cards | opens the draft as the normal form | no |
| Dismiss | cards | grey line "Dismissed — nothing was sent" | no |
| Try again / Ask again | failed / expired | sends the same request again | no |

## Words
In `words.md`.

## Values
All values are in the measurements (`../../measurements/ai-answers/*.md|json`, the answer area only) and above. Spacing on SPEC § 6's scale; radii SPEC § 8; shadows SPEC § 7; colours SPEC § 4 / § 15 tokens.

## Changes to SPEC
1. **Answer block shadow** — `var(--shadow-1), 0 0 0 1px rgba(11,11,12,.03)`: § 7 has no "shadow + hairline edge" level. Ulia chose it (10 Dec) after a plain shadow lost the card's top edge.
2. **Chart greys** in answers: bars `#C9C9CE`, grid `#EEEEF0` — as in the Reports package (`--chart-neutral` family).
3. **NodRing nod** — the 1.2 s nod (0 → -4 → 1 → 0 px) for the working line; § 11 motion has no named "nod" curve yet.
4. **Chat screen block width max 440** — § 6 has no rule for content inside a wide chat column.

## New components
- `AnswerCard` — the white block; variants by content (people, person, number, balance, table, chart, dates, help, changes, waiting, tasks, teams). Used in the AI panel and the Chat screen; agents' messages can reuse it.
- `PageCard` — "take me there".
- `ActionCard` — extends the existing change card with the variants and after-states above.
- `WorkingSteps` — the nodding ring + steps.
- `ChoiceButtons` — 2–3 secondary buttons that send a reply.

## Open questions
None block it.

---

## Built
- Blocks: `components/modules/assistant/chat/answers/` (`AnswerCard` and every kind, `PageCard`, `ChoiceButtons`, `WorkingSteps`, `ActionCard`, the limit note). The model picks results with a `show` tool; the blocks are built from the tool results on the server (`api/modules/assistant/answerBlocks.ts`), never from its words.
- Differs from the frames, for now: the answer block uses `shadow-card` without the extra hairline edge; the big figure is 32/40 (`text-number`) and a balance's days 18/26, as SPEC has no 40/48 or 20/24 role outside Home; the date tile's month is not uppercase; charts are plain SVG.
- Cards: Edit on a leave request opens the ordinary request window filled with the draft (sent from there, the draft is withdrawn and the card becomes "Request sent to …"); Edit on a profile change opens the person's profile, not a filled form (the profile edits field by field in place); job/team changes, attendance entries, reports and automations have no Edit. The comment field is on Decline only — approving takes no comment in the product. "Request sent to {approver}" names the first approver the request window would name; without one it says "Request sent".
- The limit note sits above the field in the panel and on the Chat screen; the refused question leaves the chat and its words go back into the field. The time is the server's (the start of the company's next day, the 1st of the next month for the monthly limits) on the reader's clock; the hourly limit says "within the hour".
- The partial line is its own element under the answer (after any card), included in Copy.
- One frame for every card in the chat (`chat/cardFrame.ts`), and the answer's own type sizes (`text-answer*`, `text-asked*` in `styles/globals.css`).
- An answer opens Roles and access, its tabs, one role and the people of a role; a help article it read is shown as a card to open. A change to what a role gives and a
  role from a later day are cards; a role until a day is set on its *People* tab.
- Not built yet: "Now" rows and old values in What changes when (only scheduled changes are read), a task row opening the task window (Tasks has no link to one task).
