---
status: draft
screen: inbox-phone
owner: Ulia
updated: 2026-12-30
---

# Inbox on a phone

Added 30 Dec 2026. Frame 24 (list) approved by Ulia; frame 25 (stack) redrawn after her comment and ⚠ **not approved yet** — build the list, wait for the stack.

## Where it lives
`/inbox` under 768. The approved phone top bar (board "noddo · Phone menu", A): menu button, page title "Inbox", on the right **History** and **Settings** icon buttons 44.

## Layout
- One column, padding 16 12. "Waiting on you" panel first (same tint, radius 24, padding 16 10 10), header with the count and the List / Stack switch.
- **List**: white cards radius 16, padding 14: avatar 40 + title 15/21 (wraps) + detail 13/18; under them the buttons, each full half-width, 40 high (Decline · Approve, or one button full width).
- **Stack** (⚠): one tall card radius 24 (portrait), the next card peeking behind it: "1 of 9" + time, avatar 72, name + what, the dates 30/36 Inter Tight 600 on two lines, "16 days left after", dashes, then **Approve** full width 48, under it **Skip** · **Decline** 44.
- Updates under the panel, one per line, wrapping the detail to the second line; "Clear all" on each day.

## States
As `inbox` (loading, empty, error, nothing waiting) at phone width — the same words.

## Actions / Words
As `inbox`.

## Changes to SPEC / New components
None beyond `inbox`.

---

## Built
- **Where to see it:** `/inbox` below 768.
- **Differs from the design:**
  - Only the list is built: no List / Stack switch, and no stack until frame 25 is approved. The choice made on a computer stays for the computer.
- **Images of the real screen:** none yet.
