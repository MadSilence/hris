---
status: built
screen: task-window
owner: Ulia
updated: 2026-12-22
---

# The task window — Due as one line under the title

Added 2026-12-22 — approved by Ulia (boards "noddo · Profile" and "Lifecycle").

## What it is for
A product-wide fix to the approved task window: the facts no longer stand as rows with a label column.

## Where it lives
Everywhere a task opens: Profile › Tasks, the Tasks page, a Lifecycle process, Home.

## Layout
- The title stands **10** under the process label (was 20).
- Right under the title (under the description, when there is one), **8** below, ONE line: `Due {date}` · the late or status pill, when there is one · a dot · `About {avatar} {name}` (or `Who does it` / `Who signs`, as the window had).
- "Due", "About", "Who does it", "Who signs" and the dot: 14/24 400, text-tertiary. The date and the name: 500, text-primary. The avatar (22) and the pill are unchanged; the pill stands right after the date.
- A third fact (Upload: "Goes to Documents › Personal") goes on its own second line, without a dot.
- A task with no process (for example "Add your home address") has no label on top: the title and × share the first line.
- Everything below — the fields, "Opens after…", the error line, the buttons — is unchanged.

## States
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/task-window/`, every element measured in `../../measurements/task-window/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| PR-TW-A-tasks | The same window in Tasks, for the person doing it | `images/PR-TW-A-tasks.png` |
| TT-1-sign-waiting | A process › Sign, waiting | `images/TT-1-sign-waiting.png` |
| TT-2-upload-done | A process › Upload, done | `images/TT-2-upload-done.png` |
| TT-3-fields-done | A process › Fill in fields, done | `images/TT-3-fields-done.png` |
| TT-4-form-done | A process › Questionnaire, answered | `images/TT-4-form-done.png` |
| TT-5-read-done | A process › Read and agree, agreed | `images/TT-5-read-done.png` |
| TX1-Window-fields | 1 · Task window: fields to fill | `images/TX1-Window-fields.png` |
| TX2-Window-todo | 2 · Task window: a to-do | `images/TX2-Window-todo.png` |
| TX3-Window-theirs | 3 · Task window: someone else’s task | `images/TX3-Window-theirs.png` |
| TX4-Window-admin | 4 · Task window: an admin on someone else’s task | `images/TX4-Window-admin.png` |
| TX5-Window-waiting | 5 · Task window: a waiting task | `images/TX5-Window-waiting.png` |
| TX6-Window-error | 6 · Task window: mark done failed | `images/TX6-Window-error.png` |

States every page of this feature shares, not redrawn per screen: **loading** — skeletons in the same places (frame 5 of `public-holidays-calendars`); **could not load** — only the message with Try again (frame 7 there); **no permission** — the product's no-access page; **long content** — names wrap to a second line and the row grows (frame 46 there); **with the AI panel open** — the content takes the width left (frames 8 and 9b).

## Rules
- Frames: TX1–TX6 are board "noddo · Profile", page Tasks (approved by Ulia on 22 Dec). TT-1…TT-5 and PR-TW-A are board "Lifecycle", page "4 · A process" — the same rule applied; Ulia asked for it everywhere.
- Not touched: the task windows of the preboarding link page (they already have "by {date}" as one line above the title).

## Words
Every string of every frame: `words.md` (English, sentence case, as drawn). Reuse them word for word. Counts have both forms ("1 person" / "{n} people", "1 holiday" / "{n} holidays", "Add calendar" / "Add {n} calendars"). Sample names, dates and numbers are example data.

## Values
All values are in `measurements/` with their tokens; the spec wins over the export, measurements win over pictures. Frames are drawn at 1710×1112 (MacBook Air 15) unless the table says otherwise.

## Changes to SPEC
None.

## New components
None: built from the Settings page layout, the list rows, the windows and the fields that exist.

## Open points
None.

---

## Built

- **Where to see it:** Everywhere a task opens.
- An empty field in a process task's description is a button ("Add office") for whoever may set it, grey words for the
  rest. Its list gets a search field when it is long; a line manager is picked from the people search.
- **Differs from the design:**
  - A task about the reader themself reads "Who does it", as the spec's text says; some frames show "About {person}".
- **Images of the real screen:** none yet.
