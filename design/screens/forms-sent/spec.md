---
status: built
screen: forms-sent
owner: Ulia
updated: 2026-12-15
---

# Forms › Sent

## What it is for
An admin sees every sending of a form: who it went to, how many answered, when it is due, and opens the answers.

## Where it lives
Forms page, tab **Sent**. Same access as the Forms page. Header button here is **Send a form** (`SentIcon`): it opens a form picker (the product's picker: the field itself is the search), then the Send window.

## Layout
(`measurements/forms-sent/S1-Sent-by-month.md`)
1. Header "Forms" + **Send a form**; tabs Forms {n} · Sent {n}.
2. Search ("Search") and chips All · Open {n} · Closed {n}.
3. Sendings grouped by month ("December 2026"), newest first. No table frame: rows with hairlines.
4. **Row** (`sent-row`): the form's icon tile and name · who it went to (a person with avatar, a team, or "All company") · "{a} of {n} answered" with a progress bar · status on the right · ⋯.
   - Status: "Due {Tue, 15 Dec}" (pending colour with a clock when it is due within 2 days, otherwise secondary), "✓ Done" (everyone answered, green), "Closed {15 Nov}".
5. Row menu: **See answers** · **Remind {n} people** (left out when nobody is waiting or the sending is closed) · divider · **Close now** (left out when closed).

## States
| State | What the reader sees | Image |
|---|---|---|
| Loading | Skeleton rows, as the Forms page | (K3 pattern) |
| Empty | Illustration `forms`, "No forms sent yet", "When you send a form, it shows up here with its answers." Centred | K6 |
| No results | As Forms page K2, with the query | — |
| Normal | Rows by month | S1 |
| Row menu | See answers · Remind 46 people · Close now | S4 |
| Closed by hand | The row reads "Closed 14 Dec"; toast "Team pulse · December closed" + Undo | S5 |
| noddo AI open | Narrowed page | S1-…-ai |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Open a sending | Row click, or See answers | Opens `forms-answers` | No |
| Remind {n} people | Row ⋯ | Sends the reminder (Inbox task stays; email E2). Toast "Reminders sent to {n} people" / one person: "Reminder sent to {first name}" (the Attendance wording, word for word). One reminder a day per person at most | No |
| Close now | Row ⋯ | The sending closes at once; people who haven't answered can no longer answer. Toast "{Form name} closed" + Undo (a reversal: Undo reopens it) | No |
| Closes by itself | — | At the end of its due date. A sending with no due date stays open until closed by hand | — |
| Send a form | Header | Picker → Send window | No |

## Words
See `words.md`. "{a} of {n} answered"; "Due {EEE, d MMM}"; "Done"; "Closed {d MMM}"; "Open {n}"; "Closed {n}"; "{Form name} closed".

## Values
Toast: the product's Undo toast (bottom-left, 5 seconds), as measured in `components/toast-undo.md`.

## Changes to SPEC
None.

## Open questions
None.

---

## Built
Built 15 Dec, walked in the app.
- **Where to see it:** Forms › Sent. Code: `components/modules/forms/sent/`.
- **Differs from the design:** a group's Remind toast counts the people ("Reminded 4 people"); one person is named. A
  sending a process made is marked "From a process".
- **Images of the real screen:** in `built/`: S1 at 1470 and 1710, on the sample company.

---

# 15 Dec 2026 — Sent — addition to the 14 Dec spec

Added 15 Dec 2026 — approved by Ulia (board "Forms", page "★ New — for review").

**No results (S6):** the search on Sent finds nothing → the "no results" illustration, "Nothing sent matches “{query}”", "Try another word, or check the spelling." — centred in the page, tabs and the search stay. The same state when a filter (Open / Closed) plus the search leave nothing.

Words: `words.md`. Changes to SPEC: none.

15 Dec corrections built: "Nothing sent matches “{query}”"; when a filter alone empties the list, "Nothing sent here / Pick another filter." — words of ours, the package has none for it.
