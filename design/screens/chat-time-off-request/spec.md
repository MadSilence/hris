---
status: built
screen: chat-time-off-request
owner: Ulia
updated: 2026-12-29
---

# Chat: the time off request card

This is already specified in the repo. The frames are here so the built screen can be laid over them. Everything around the named elements is only context.

## Frames
| Frame | State | Files |
|---|---|---|
| AC-01-Request | Two cards: an ordinary request, and one with two things to check | `export/AC-01-Request.html` · `images/AC-01-Request.png` · `measurements/AC-01-Request.md` |

Repo spec: `ai-answers`. The card is the same in the panel and on the Chat page.

## What to check, top to bottom
1. The line above: "Here’s your request. Nothing is sent until you press Send request." With warnings: "Here’s the request, with two things to check first."
2. "Drafted by AI — review before sending", 12/16 `--text-tertiary`, `AiMagicIcon`.
3. The title "{Time off type} request", 15/22 600.
4. Rows 13/18, the name in a column 104 wide: Dates · Days · Balance (now → after, the new number 600) · Approver (avatar and name).
5. Warnings, if any: `Alert02Icon`, 13/18 `--status-pending-text`. They never block Send request.
6. Buttons 32 high: Dismiss on the left; Edit and Send request (accent) on the right.

Card: white, radius 16, padding 16 18 14. Look: `../../handoffs/2026-12-29/components/time-off-request-card` and `-warnings`.

## States
| State | What the reader sees |
|---|---|
| Ready to send / with warnings | AC-01, first and second card |
| Sent, dismissed, failed, expired | As in `ai-answers`, unchanged |

## Actions
| Action | What happens | Confirms? |
|---|---|---|
| Send request | Sends the request to the approver | No |
| Edit | Opens the request window filled with the draft | No |
| Dismiss | "Dismissed — nothing was sent" | No |

## Changes to SPEC
None. **Open questions:** none.

## Built
- **Where to see it:** Chat or the AI panel, "Request time off …". Code: `api/modules/proposals/kinds/timeOffRequest.ts`,
  `components/modules/assistant/`.
- **Differs from the design:** the days are written as every screen writes a range, "Mon 21 – Wed 23 Dec"; a colleague who is off is named with
  their team (Q-149).
