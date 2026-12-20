---
status: built
screen: forms-home-card
owner: Ulia
updated: 2026-12-15
---

# Home — a form in "Waiting on you"

Added 15 Dec 2026 — approved by Ulia (board "Forms", page "★ New — for review"). Frame H1 (1710 × 1520).

## What it is for
A form sent to a person shows on their Home as a card in **Waiting on you**, like the hours reminder. In Inbox it is the same task.

## What is new
**Only the card.** Everything else on the frame is Home as it is built — take nothing else from this frame.
- Card of the Waiting on you stack (the existing card component): icon tile `Task01Icon`; title **"Fill in a form"**; second line **"{n} questions"**; time on the right ("2h ago").
- Big line: the form's name ("Welcome survey").
- Under it "Due {day, date}" in the warning text colour when a due date is set; nothing when there is none.
- Footer: **Skip** (`ArrowLeft02Icon`, moves to the next card, as on every card) on the left; **Open** (primary) on the right → the fill-in page.
- The word "form" appears once on the card.

## States
| State | What the reader sees |
|---|---|
| Not answered | the card |
| Started, not submitted | the same card |
| Submitted, or the sending closed | the card leaves Waiting on you |
| Anonymous form | the same card |

Words: `words.md`. Changes to SPEC: none.

## Built
Built 15 Dec, walked in the app. The card is the existing Waiting on you card; the due line uses the pending-status text colour (the system's amber text). Open goes to the answer page.
