---
status: built
screen: forms-fill-in
owner: Ulia
updated: 2026-12-15
---

# Filling in a form

## What it is for
A person answers a form they were sent and submits it once.

## Where it lives
Opened from the Inbox task, from the email's "Open form", or from "Open form" on their own profile's Forms tab. A page with the product's sidebar. Header: back arrow (to where they came from) · the form's icon and name · "Due {Fri, 18 Dec}" when there is a due date. **The sender is not shown anywhere.**

## Layout
(`measurements/forms-fill-in/T5-Person-form.md`)
- The page is tinted with the form's colour. One centred column, 760 wide: the form header card (band or picture, icon tile, title, description), then every question as a white card, evenly 12 apart — one continuous scroll, no pages and no gaps.
- A question card: the question (600) with the Wine star when required, the description under it, then the field:
  - Short / Long answer: field, placeholder "Your answer"
  - Number: short field "Number"
  - Date: field with the calendar icon "Day, month, year" → the product's date picker; shown as "12 March 1994"
  - Yes or no: two buttons, the picked one in the accent
  - One choice / Profile field: radio list; Several choices: checkbox list
  - Scale: five pills 1–5 with the end labels under them, or five stars
  - File: a drop area "Drop a file here or choose one"
- A question with a condition is absent until its condition is met; then it appears right after the question it depends on.
- **Submit** (`Tick02Icon`, primary) at the bottom-right of the column (T5b).

## States
| State | What the reader sees | Image |
|---|---|---|
| Normal | The form | T5, T5b |
| Required answer missing | As `forms-preview` P3 | P3 |
| Submitted | "Thanks, your answers are in" on the tinted page; the back arrow stays top-left. No other button | T6 |
| Already answered | Opening the link again shows T6 | T6 |
| Closed before answering | The header card, then a card with a lock icon: "This form is closed" / "It stopped taking answers on {Tue, 15 Dec}." | D3 |
| Not a number | After Submit, or on leaving the field: error border on the card and the field, "Type a number" | D4a |
| File too big | The file row with its name and size, error border, × to remove; "This file is too big. Files can be up to {n} MB." (the product's upload limit; drawn with 10). Next to Submit: "1 question needs another look" / "{n} questions need another look" | D4b |
| Loading / error | As the editor ES1 / ES2 with "We couldn’t load the form" | ES1, ES2 |
| noddo AI open | Column moves left | T5-…-ai |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Submit | End | Saves the answers; Profile field answers are written to the person's profile; the Inbox task is done. Answers can't be changed afterwards | No |
| Back | Header | Leaves; typed answers are kept until submitted | No |

## Words
See `words.md`.

## Changes to SPEC
`CHANGES-TO-SPEC.md` § 2 (star), § 3 (tinted page).

## Phone
Drawn at 390 × 844 in `screens/forms-fill-in-phone/` (D6a–D6c): the same header (back, icon, name, due date), the same cards in one column with 16 px side margins, the title 24/30, Yes / No buttons share the width, **Submit** full width and 48 high, and the file question reads "Choose a file" instead of "Drop a file here or choose one".

---

## Built
Built 15 Dec, walked in the app.
- **Where to see it:** an Inbox form task's Answer, `/forms/answer/{recipientId}`; inline on the preboarding page. Code:
  `components/modules/forms/fill/FormFill.tsx`.
- **Differs from the design:** the title is 24/32; the header card's tile is 64. Pressing a picked yes/no or scale
  answer again clears it. On the preboarding page a file question cannot take a file and the header picture is the
  colour band (no session there). The noddo AI states are not built.
- **Images of the real screen:** in `built/`: T5 at 1470 and 1710, on the sample company.

---

# 15 Dec 2026 — Fill-in — change to the 14 Dec spec

Added 15 Dec 2026 — approved by Ulia (board "Forms", page "★ New — for review"). T5b and D4b **replace** the same-named frames.

1. **Submit stands on the left** under the last card (`.fp-foot` starts from the left). With errors, the hint "{n} questions need another look" follows the button, 12 to its right (D4b).
2. **No fade over the header card** at the top of the page, on desktop and on the phone (`forms-fill-in-phone`).

Everything else as on 14 Dec. Words: `words.md`. Changes to SPEC: none.

15 Dec corrections built: Submit on the left, the hint after it; on a phone Submit above the hint.
