---
status: ready
screen: attendance-overtime-approval
owner: Ulia
updated: 2026-12-11
---

# Attendance — overtime approval

## What it is for
When the company turns on "Overtime needs approval", hours over the day's norm wait for the approver. Logging is never refused; the approver decides in the Logged days row on the person's tab or from a card on Home. Approved 11 Dec (screens 9–13); the approval window (old screen 14) was rejected.

## Where it lives
Profile › Attendance tab (the person, the approver) and Home › Waiting on you.

## Frames
| Frame | Size | What it shows (board title, word for word) |
|---|---|---|
| `AT-O1-LogOvertime` — `export/AT-O1-LogOvertime.html`, `images/AT-O1-LogOvertime.png` | 1710×1112 | 9 · Logging more than the day’s hours: nothing is refused; one quiet block says overtime needs approval — no name of who approves. Only when the company turns on “Overtime needs approval” |
| `AT-O2-Waiting` — `export/AT-O2-Waiting.html`, `images/AT-O2-Waiting.png` | 1710×1112 | 10 · The person’s tab while overtime waits: the day looks like a normal logged day — only approved overtime turns dark. The card tells the two apart: “+1:30 overtime” (approved) and, in grey with an hourglass, “+1:30 waiting for approval”; Logged days says the same, without naming anyone. Until approved, only the day’s 8:00 counts for pay |
| `AT-O3-ManagerApproves` — `export/AT-O3-ManagerApproves.html`, `images/AT-O3-ManagerApproves.png` | 1710×1112 | 11 · The approver on Oliver’s tab: Decline · Approve only in the row in Logged days (tinted, “Overtime to approve”); the left card just says “+1:30 waiting for you” — a click scrolls to the row. No window |
| `AT-O4-Declined` — `export/AT-O4-Declined.html`, `images/AT-O4-Declined.png` | 1710×1112 | 12 · Declined: the day on the strip is a normal logged day; the hours stay logged as worked, the extra is crossed out with “Not approved” and is not paid; the person gets a notification. Approved looks like today’s overtime |
| `AT-O5-HomeCard` — `export/AT-O5-HomeCard.html`, `images/AT-O5-HomeCard.png` | 1710×1520 | 13 · Overtime on Home: the request is a card in Waiting on you, like every other request — Overtime · Oliver Hill, the extra and the day, Skip · Decline · Approve; a click on the card opens the request (next screen) |

## Layout
- O1: logging more than the day's hours — one quiet block in the form says overtime needs approval; it never names who approves.
- O2 (the person): a waiting day looks like a normal logged day — only approved overtime turns dark. The card: "+1:30 overtime" (approved) and, grey with an hourglass, "+1:30 waiting for approval"; Logged days says the same without names. Until approved only the norm (8:00) counts for pay.
- O3 (the approver on the person's tab): the row in Logged days is tinted, "Overtime to approve", Decline · Approve at its right end — the ONLY place with these buttons on the tab; the left card just says "+1:30 waiting for you" (click scrolls to the row). No window.
- O4 Declined: the day is a normal logged day; hours stay logged as worked; the extra is crossed out with "Not approved" and is not paid; the person gets a notification. Approved looks like today's overtime.
- O5 Home: a card in Waiting on you like every other request — "Overtime · Oliver Hill", "Logged **9:30** of 8:00" and under it "09:00 – 18:30 · {note}", Skip · Decline · Approve; a click on the card opens the person's Attendance tab with the day tinted (O3).

## States
States this change does not touch stay exactly as the built screen and its approved spec.

| State | What the reader sees | Image |
|---|---|---|
| Setting off | Nothing of this shows; overtime is logged as today. | — |
| Waiting | O2 / O3 | AT-O2, AT-O3 |
| Declined | O4 | AT-O4 |
| Home | O5 | AT-O5 |
| Loading / Error / No permission | As the shipped tab and Home. | — |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Approve | Logged days row, Home card | Overtime counts; the row goes back to a normal logged day (feedback as every other approval in the product) | No |
| Decline | Logged days row, Home card | Extra crossed out "Not approved"; the person is notified (feedback as every other decline in the product) | No |
| Click the Home card | Home | Opens the person's Attendance tab on that day | No |
| Skip | Home card | Next card | No |

## Words
Every string is in `words.md` next to this spec (word for word from the frames). Sample names and dates are sample data.

## Values
See measurements. Hourglass icon 14 --text-tertiary; tinted row = --status-pending-bg. Exact values of every element (position, size, font, colour with its token, border, radius, padding, gap, shadow, icon by Hugeicons name): `measurements/attendance-overtime-approval/<frame>.md`.

## Changes to SPEC
None. Setting "Overtime needs approval" lives in company Settings › Attendance (to be designed with the company settings; until then default off).

## New components
None.

## Open questions
None.

---

## Built
*Filled by the code side when the screen is built.*

- **Where to see it:**
- **Differs from the design:**
- **Images of the real screen:**
