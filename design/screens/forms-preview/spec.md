---
status: built
screen: forms-preview
owner: Ulia
updated: 2026-12-15
---

# Form preview

## What it is for
The admin tries the form exactly as people will get it, before sending. Nothing typed here is saved.

## Where it lives
Editor › **Preview**. The header changes: back arrow · icon · name · a "Preview" tag · "This is how people see the form. Nothing you fill in is saved." · **Edit form** (`PencilEdit02Icon`, secondary) · **Send** (primary).

## Layout
The form itself is the same component as `forms-fill-in` (one continuous column of question cards on the tinted page, Submit bottom-right). Differences are only the header above and the end screen below.

## States
| State | What the reader sees | Image |
|---|---|---|
| Top of the form | Header card, questions | P1 |
| Answering | Typed values; a question with a condition appears right under the question that opens it ("What’s your car’s plate number?" after Yes) | P2 |
| A required answer missing | After Submit: the page scrolls to the first empty required question; its card gets the error border and "Answer this question to submit the form"; next to Submit: "1 question still needs an answer" / "{n} questions still need an answer" | P3 |
| End | "Thanks, your answers are in" / "This was a preview, so nothing was saved." / **Fill in again** (`Refresh01Icon`) | P4 |
| noddo AI open | Narrowed | P2-…-ai |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Edit form | Header | Back to the editor | No |
| Send | Header | Send window | No |
| Submit | End of the form | Checks required answers; shows the end screen | No |
| Fill in again | End | Clears the preview | No |

## Words
See `words.md`.

## Changes to SPEC
As `forms-fill-in`.

---

## Built
Built 15 Dec, walked in the app.
- **Where to see it:** the editor's Preview, `/forms/{id}/preview`. Code: `components/modules/forms/fill/`.
- **Differs from the design:** it shows the form as last saved (the editor saves before opening it). The Preview line
  shows from lg up; Edit form is hidden on a phone.
- **Images of the real screen:** in `built/`: P1 at 1470 and 1710, on the sample company.

---

# 15 Dec 2026 — Preview — change to the 14 Dec spec

Added 15 Dec 2026 — approved by Ulia (board "Forms", page "★ New — for review"). P3 **replaces** the same-named frame.

**Submit stands on the left** under the last card (as in Google Forms), in Preview, in fill-in and on the new-joiner page. The hint that used to stand on the left ("{n} questions need another look") now follows the button, 12 to its right. Nothing else changed. No fade over the header card.

Words: `words.md`. Changes to SPEC: none.

15 Dec corrections built: Submit on the left, as on the fill-in.
