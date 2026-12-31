---
status: built
screen: emails-sent
owner: Ulia
updated: 2026-12-30
---

# Emails sent (a person's profile)

Added 30 Dec 2026 — approved by Ulia. NOTIFICATIONS_BRIEF § 7 "Emails sent".

## Where it lives
A person's profile › header ⋯ › **Emails sent** — only for whoever may manage that profile (System Owner by default). A centred window 760, radius 20, padding 28 32 32, close icon button 32 (`CancelIcon` 20, #45454A, no border) top right.

## Layout
- Title "Emails sent to Kate Wilson" 20/28 600; under it the address 15/22 secondary.
- Rows on hairlines, 14 padding: subject 15/22 500 (one line, …) + kind 13/18 tertiary ("Right away" / "Daily email"); status chip 24 (radius 999, 12/16 500): **Delivered** (status-approved), **Not needed** (Mist — the email was not sent because the thing was already answered), **Not sent** (Mist — the address is blocked), **Bounced** (status-declined); the time right 14/20 secondary ("Today, 8:00", "Yesterday", "Mon, 28 Dec").
- Columns: subject flexible, status 120, time 112, gap 16.
- Under the list: "The last 20 emails. What they said isn’t kept." 14/20 tertiary.

## States
| State | What the reader sees | Image |
|---|---|---|
| Normal | frame 35 | `Y1-EmailsSent` |
| Address blocked | a Mist block on top: `MailBlockIcon` + "Emails to this address bounced on Mon, 28 Dec, so noddo stopped sending them" + **Unblock** (secondary) | `Y2-EmailsBlocked` |
| Nothing sent yet | Mist circle `Mail01Icon`, "No emails yet" / "Emails noddo sends to Kate will show up here" | `Y3-EmailsNone` |
| Loading / error | the window's skeleton rows / the standard failed-read line | — |

## Actions
| Action | What happens | Confirms? |
|---|---|---|
| Unblock | the address can get emails again; the block goes; toast "Address unblocked" | No |
| Close | closes the window | No |

## Words
`words.md`.
## Changes to SPEC
None.

---

## Built
- **Where to see it:** a person’s profile › ⋯ › Emails sent, for whoever may manage that profile.
- **Differs from the design:**
  - Statuses the design has no word for: *Sent* (it left, nobody confirmed that it arrived), *Waiting*, *Marked as spam*. An email that failed says *Not sent*.
  - An address blocked after a complaint says "An email to this address was marked as spam on {date}, so noddo stopped sending them".
- **Images of the real screen:** none yet.
