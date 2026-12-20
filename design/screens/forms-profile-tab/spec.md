---
status: built
screen: forms-profile-tab
owner: Ulia
updated: 2026-12-15
---

# Profile › Forms

## What it is for
See every form one person was sent and what they answered; send them another one.

## Where it lives
The person's profile, tab **Forms**, between Attendance and Reviews. Seen by: the person themself, admins, and everyone who has access to the whole process the form came from (see `TASKS-forms.md` § Access). **Anonymous sendings never appear here, for anyone.**

## Layout
(`measurements/forms-profile-tab/PF1c-Profile-forms-cards.md`)
1. Chips All {n} · Waiting {n} · Answered {n}; on the right **Send a form** (`SentIcon`, primary) — not on the person's own profile.
2. Cards, four in a row, newest first (`profile-form-card`): the form's icon tile · status pill top-right (Waiting with a clock / Answered with a tick, green) · the form's name · "Due {Fri, 18 Dec}" or "Answered {Tue, 8 Dec}" (dates never break across lines).
3. On the person's **own** profile a waiting card has **Open form** (secondary, small) at the bottom-right, beside the name and date — the card keeps its size (PF4).
4. Click on an answered card → the answers window (PF2): the same window as `forms-answers` A3 without the pager.

## States
| State | What the reader sees | Image |
|---|---|---|
| Loading | Skeleton cards | PS1 |
| Empty | Illustration `forms`, "No forms yet", "Forms you send to {first name} show up here, with {her/his/their} answers." On one's own profile (D9): "No forms yet" / "Forms you get show up here, with your answers." | PF3 |
| Error | "We couldn’t load the forms" / "Nothing is lost. Try again in a moment." / Try again; no Send a form left on the screen | PS2 |
| No permission | The tab is absent | — |
| Normal | Cards | PF1c |
| Own profile | No Send a form; Open form on waiting cards | PF4 |
| noddo AI open | Narrowed | PF1c-…-ai |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Send a form | Right of the chips | Form picker → Send window with this person in "To" | No |
| Open an answered card | Card | Answers window | No |
| A waiting card on someone else's profile | Card | Not clickable: there are no answers to show yet | — |
| Open form | Own waiting card | `forms-fill-in` | No |

## Words
See `words.md`.

---

## Built
Built 15 Dec, walked in the app.
- **Where to see it:** a profile's Forms tab. Code: `components/modules/forms/profile/`.
- **Differs from the design:** the tab shows to every reader of the profile (empty without rights), not absent — a
  question to the owners.
- **Images of the real screen:** in `built/`: PF1c at 1470 and 1710, on the sample company.
