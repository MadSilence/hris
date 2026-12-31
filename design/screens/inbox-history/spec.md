---
status: built
screen: inbox-history
owner: Ulia
updated: 2026-12-30
---

# Inbox › History

Added 30 Dec 2026 — approved by Ulia.

## What it is for
The store of every notification that was cleared or answered. Nothing is lost by clearing.

## Where it lives
`/inbox/history`, from **History** in the Inbox header. Back: the round back button + "History" title (back to Inbox). Sidebar keeps Inbox lit.

## Layout
One column 900 wide, grouped by day like the updates column. A row = tile 36 + title + grey detail + time. **Answered** things show how they ended on the right, before the time: **Approved**, **Signed**, **Agreed**, **Done** (status-approved, `CheckmarkCircle02Icon` 16) or **Declined** (danger, `CancelCircleIcon` 16). Plain notifications (no outcome) get, on hover, a round button with `ArrowTurnBackwardIcon` and the tooltip **Move to Inbox** — it returns the notification to the Inbox. Answered items have no Move to Inbox (there is nothing to do with them any more).

## States
| State | What the reader sees | Image |
|---|---|---|
| Normal | frame 7 | `X24-HistoryOutcomes` |
| Empty | history illustration, "Nothing here yet" / "Notifications you clear or answer are kept here." | `X19-HistoryEmpty` |
| Loading / Error | as the Inbox (skeleton rows; the same error) | — |
| Long list | loads as you scroll; kept 12 months (NOTIFICATIONS_BRIEF § 2) | — |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Move to Inbox | hover on a plain notification | back to the Inbox under its day; toast "Moved to Inbox · Undo" | No |
| Click a row | any | opens its destination | No |

## Words
"History", "Move to Inbox", "Moved to Inbox", "Approved", "Declined", "Signed", "Agreed", "Done", "Nothing here yet", "Notifications you clear or answer are kept here." — and `words.md`.

## Changes to SPEC
None.
## New components
None (UpdateRow from `inbox`).
## Open questions
None.

---

## Built
- **Where to see it:** Inbox › History, `/inbox/history`.
- **Differs from the design:**
  - A change you approved or declined on somebody’s profile, and your own finished profile, have lines here too.
  - Something that was closed without an answer has no outcome on the right.
- **Images of the real screen:** none yet.
