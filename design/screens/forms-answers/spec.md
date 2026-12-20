---
status: built
screen: forms-answers
owner: Ulia
updated: 2026-12-15
---

# Answers

## What it is for
The admin reads what came back from one sending: the totals per question, who answered, and one person's answers.

## Where it lives
Sent › a row (or its See answers). Its own page. Header: back arrow · the form's icon (in its colour) and the sending's name · an "Anonymous" tag when it is · on the right **Remind {n} people** (`Notification03Icon`, secondary; left out when nobody is waiting or it is closed) and **Download** as an icon-only button (`Download04Icon`, tooltip "Download").

## Layout
(`measurements/forms-answers/A1-Answers-summary.md`)
1. **Four numbers** (`answers-stats`): Answered "{a} of {n}" with a bar and per cent · Waiting "{n} people" · Due "{Tue, 15 Dec}" + "Tomorrow" / "In {n} days" · Sent to "{All company}" + "on {Tue, 1 Dec}".
2. **Tabs**: Summary · People {n}.
3. **Summary** — one card per question (`answers-card`), the question and "{Type} · {n} answers" on top:
   - Scale: the average ("3.8" / "average of 5") and five bars with counts.
   - Yes or no, One choice, Several choices, Profile field: a donut and a legend with count and per cent; whole per cents.
   - Short / Long answer: the first three answers, then "See all {n} answers" → window A4.
   - Number: the average ("1.6" / "average") with two rows, Lowest and Highest, then "See all {n} answers" (D5).
   - Date: two rows, Earliest and Latest, then "See all {n} answers" (D5).
   - File: the first three files (attachment icon + file name), then "See all {n} files" (D5). A click on a file opens it.
4. **People** (A2): search ("Search"), chips All · Waiting {n} · Answered {n}; a list without a frame, always A–Z: Person (round avatar, name, job title) · Team · Status (Answered / Waiting pill) · Answered on. Hover on a waiting row shows **Remind**; on an answered row **See answers**.
5. **One person's answers** (A3, `answers-person-window`, not anonymous only): a centred window — avatar, name, "{job title} · {team}", every question with the answer, "Answered {Tue, 8 Dec}", and a pager "{i} of {n}" with arrows to the next person.
6. **All answers to one question** (A4): a centred window listing every answer; when not anonymous, a round avatar before each answer.

## States
| State | What the reader sees | Image |
|---|---|---|
| Loading | Skeleton numbers and cards | AS1 |
| Nobody answered yet | Numbers show 0; illustration, "No answers yet", "Answers show up here as people send them." | AS4 |
| Error | "We couldn’t load the answers" / "Nothing is lost. Try again in a moment." / Try again | AS2 |
| No permission | "Not available to you" … | AS3 |
| Normal | Summary / People / windows | A1–A4 |
| Anonymous | Tag in the header; the People tab still lists who answered and who is waiting (A2), but there is no "See answers", no person window and no avatars in A4 | A1, A2 |
| noddo AI open | One per type of screen | A1-ai, A2-ai, A3-ai |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Remind {n} people / Remind | Header / row | As `forms-sent` | No |
| Download | Header | Downloads the answers with the product's export (as Attendance and Reports): one row per person, no names when anonymous | No |
| See all {n} answers | Text card | Window A4 | No |
| See answers | People row | Window A3 | No |

## Words
See `words.md`. "{a} of {n}"; "Waiting {n}"; "Answered {n}"; "Tomorrow" / "Today" / "In {n} days"; "{Type} · 1 answer" / "{n} answers".

## Changes to SPEC
Charts use the Reports chart colours; nothing new.

## New components
`answers-stats`, `answers-card`, `answers-person-window`.

---

## Built
Built 15 Dec, walked in the app.
- **Where to see it:** Sent › a row, `/forms/sent/{id}`. Code: `components/modules/forms/answers/`.
- **Differs from the design:** a closed sending says "Closed {date}" in the Due tile and has no Remind; Download hides
  while nothing can be downloaded. Without access the page says so with a way home. The charts are small SVGs in the
  Reports chart colours.
- **Images of the real screen:** in `built/`: A1, A2 at 1470 and 1710, on the sample company.

---

# 15 Dec 2026 — Answers — addition to the 14 Dec spec

Added 15 Dec 2026 — approved by Ulia (board "Forms", page "★ New — for review").

**Anonymous form with fewer than 3 answers (AN1).** So that nobody can work out who wrote what, an anonymous sending shows **no answers at all until at least 3 people have answered**: not the Summary cards, not single answers, not the download.
- The header numbers stay (Answered {n} of {m}, Waiting, Due, Sent to) and Remind works.
- In the Summary's place, centred: "Answers stay hidden for now" / "This form is anonymous. Answers show up when at least 3 people have answered. {n} have so far."
- The People tab stays as on 14 Dec for anonymous forms (who answered / not yet, never what).
- From the third answer on, the Summary shows as usual. The threshold is 3, fixed.

Words: `words.md`. Changes to SPEC: none.

15 Dec corrections built: AN1's words, with the number answered so far.
