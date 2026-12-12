---
status: built
screen: attendance-reminder
owner: Ulia
updated: 2026-12-10
---

# Attendance reminder — the email and the Home card

## Added 10 Dec 2026 — approved by Ulia
Frames R01–R03, page "Remind · approved", all Done.

## What it is for
What a person gets when someone presses **Remind** or **Remind all** on the Attendance page (Missing hours tab): an email and a card in Home's Waiting on you, both leading to Log hours.

## Rules (Ulia, 10 Dec)
- **The sender of every system email is noddo** (`../PRODUCT-WIDE.md` § 2). The subject can be anything.
- **No other person is named** — not the one who pressed Remind, anywhere in the email or the card.
- **Layout = the document emails** (`design/screens/documents-signing-emails` G14): the company band with a picture on top, so a person sees at once that they are asked for something. The plain notice layout was drawn and rejected ("otherwise all reminders merge into one").
- **The picture is one default picture** — a white sheet with grey lines and two "No hours" marks. It is not made from the person's dates.
- At most one reminder a day per person.

## The email (R01, R02) — measured (`measurements/attendance-reminder/*.md`)
Built exactly as G14 (`documents-signing-emails/export/assets/docs.css`, classes `mcard`, `mband m2`, `mpaper`, `mbody`, `mh2`, `mbtn`, `mfoot`), only the words and the sheet's content changed:
- Mail-app frame (board only): subject **"Reminder: log your hours"** + Inbox tag; sender line: the noddo symbol avatar (40, Wine `#6E1630` fill, white ring) · **noddo** `<no-reply@noddo.so>` (⚠ address — see below) · "to me" · time.
- Card 600, radius 20. Band = the company accent, the company logo top-left (white tile + name), the sheet 340 wide rising from the band's bottom edge: a title line, then three rows with grey lines; the 2nd and 3rd end in a **"No hours"** pill (24 high, radius pill, 1 px dashed `color-mix(status-pending-text 60%, white)`, text 12 500 `--status-pending-text`).
- Body: heading **"A reminder to log your hours"** (Inter Tight 28/34 600); text "**2 days** have no hours yet: Thu, 5 Nov and Fri, 6 Nov." (many days: "**13 days** have no hours yet, from 23 Nov to 9 Dec." — use the from–to form when more than three days); the accent button **Log hours** with the arrow (as G14's button); hairline; small print "You get one reminder a day at most."
- Footer: noddo wordmark · "Sent by noddo on behalf of Acme" · "Acme · {address} · You get this because Acme keeps hours in noddo."
- **Log hours** opens the person's own Attendance tab with the form open (after login if needed).

## The Home card (R03)
A card in **Waiting on you** (the existing `DecisionCard` deck), kind "Do":
- Icon tile 36 (radius 10, `#F6F1F3`) with the **Attendance clock** icon (the sidebar's Attendance icon) — not the calendar (that is time off).
- "Log your hours" (14/18 600) over "Reminder" (13/18 tertiary); time ago on the right.
- "2 days with no hours" Inter Tight 22/28 500; "Thu 5, Fri 6 Nov" 13/18 `--status-pending-text`.
- "← Skip" · primary sm **Log hours**.
- Order in the deck: the "Do" group (by date of the reminder). Log hours opens the Attendance tab with the form. **The card leaves the deck when every day in it has hours** (Ulia, 10 Dec); ← Skip only moves it to the back, as for every card.

## States
| State | What | Image |
|---|---|---|
| Two days | Email lists them | R01 |
| Many days | Count + from–to | R02 |
| Home card | In Waiting on you | R03 |
| Light company colour | As the document emails (Gray 50 band, card border) — `claude/email-rules.md` | — |
| Narrow (< 480) | As the document emails: card edge to edge, paddings 20, button full width | — |

## Words
| Where | Text |
|---|---|
| Subject | Reminder: log your hours |
| Sheet | No hours |
| Heading | A reminder to log your hours |
| Text | **{n} days** have no hours yet: {Ddd, d Mmm} and {Ddd, d Mmm}. · **{n} days** have no hours yet, from {d Mmm} to {d Mmm}. · one day: **1 day** has no hours yet: {Ddd, d Mmm}. |
| Button | Log hours |
| Small print | You get one reminder a day at most. |
| Footer | Sent by noddo on behalf of {company} · {company} · {address} · You get this because {company} keeps hours in noddo. |
| Home card | Log your hours · Reminder · {n} days with no hours · {days} · ← Skip · Log hours |

## Changes to SPEC
None (email values follow G14 and `claude/email-rules.md` § 3 "Document").

## Decided with the owners

The package's tasks and product-wide rules are in `design/handoffs/2026-12-10-attendance/` (`TASKS-attendance.md`, `PRODUCT-WIDE.md`). These answers win over the frames; the questions back are `QUESTIONS.md` Q-77.

- **The sender is `noddo <no-reply@noddo.so>`**, as every email the product already sends.
- **The card is in the one list of what waits on a person**: Home's *Waiting on you*, the inbox's *Needs action* and the profile's bar. It cannot be muted (a call to act).

## Built
- **Where to see it:** the email after Remind (Mailpit locally); the card in Home › Waiting on you; the inbox line. Code: backend `NotificationEmailComposer` (document layout), `features/attendance/notifications/`; frontend `home/widgets/waitingOnYouDeck.ts`.
- **Differs from the design:** The email's sheet puts a clock in the pending pills instead of the words "No hours", so one picture serves every language (Q-78). Up to three days are listed by name, more as a range.
- **Images of the real screen:** `built/R03-1710.png` and `built/R03-1470.png` (the Home card). The emails are owed: a demo company writes only to its owners (`(claude)/testing/CONFIGURATION_REQUIRED.md` 7.25).

## Open questions
- ⚠ **Sender address**: the voice guide § 10.2 names the product sender `hello@noddo.so`; the built emails use `no-reply@noddo.so`. Ulia leans to **no-reply**; Petya decides. Nothing else depends on it.
