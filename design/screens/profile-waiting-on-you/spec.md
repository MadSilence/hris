---
status: built
screen: profile-waiting-on-you
owner: Ulia
updated: 2026-12-11
---

# Profile header — "Waiting on you" strip

## What it is for
When something about this person waits for the viewer (e.g. a time-off request), the profile shows one compact strip instead of the tall bar with a label above it. Approved 11 Dec (W1, WY-1).

## Where it lives
Profile, between the header and the tabs.

## Frames
| Frame | Size | What it shows (board title, word for word) |
|---|---|---|
| `W1-Strip` — `export/W1-Strip.html`, `images/W1-Strip.png` | 1710×1112 | Waiting on you · A: one quiet strip, 44 high (sm buttons inside, so the fill is not as tall as buttons), the label and counter at its start; 24 under the header and 12 above the tabs, so it reads as part of the profile and the header grows by one line only |

## Layout
One strip 44 high, radius 12, --accent-subtle, padding 0 6 0 14, 24 under the header and 12 above the tabs. Inside: "Waiting on you" 13/18 600 --accent-text + counter 18 (accent fill), a 1×20 --accent-muted divider, the request icon 16, "**Time off** · {Name} asked for {date} off · {policy}, {n} day(s)" 14/20 on one line (… when long), then Not now (ghost sm) · Approve (primary sm with the ring).

## States
States this change does not touch stay exactly as the built screen and its approved spec.

| State | What the reader sees | Image |
|---|---|---|
| Nothing waiting | No strip; tabs sit where they always do. | — |
| One / many | Counter shows the number; the first request is shown, the next after acting. | W1-Strip |
| Long | Text cut with … | — |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Approve | Strip | Approves (as the approval elsewhere); the next waiting item shows, or the strip leaves | No |
| Not now | Strip | Skips to the next; comes back on the next visit | No |

## Words
Every string is in `words.md` next to this spec (word for word from the frames). Sample names and dates are sample data.

## Values
All in the layout line above (from the board) and measurements. Exact values of every element (position, size, font, colour with its token, border, radius, padding, gap, shadow, icon by Hugeicons name): `measurements/profile-waiting-on-you/<frame>.md`.

## Changes to SPEC
None.

## New components
None.

## Open questions
None.

---

## Built
- **Where to see it:** Someone else's profile, between the header and the tabs, while something about them waits on you. Code: `components/modules/organization/modules/profile/components/WaitingOnYou/`, placed by `UserDataHeader`.
- **Against the policy:** a red mark by the request and *Approve anyway* in place of Approve.
- **Differs from the design:** Never on your own profile. A review to write about the person is a strip too ("Review · …", with Give input in place of Approve); decisions come first, the oldest first. Not now hides an item for the browser session, not only until the next visit. Approve is held with Undo.
