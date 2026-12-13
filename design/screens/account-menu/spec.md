---
status: built
screen: account-menu
owner: Ulia
updated: 2026-12-11
---

# Account menu (bottom-left of the sidebar)

## What it is for
The person's own menu holds what they do for themselves. Approved 11 Dec (AM2).

## Where it lives
Sidebar, click on your name at the bottom.

## Frames
| Frame | Size | What it shows (board title, word for word) |
|---|---|---|
| `AM2-AccountMenuProposed` — `export/AM2-AccountMenuProposed.html`, `images/AM2-AccountMenuProposed.png` | 1710×1112 | 4 · Account menu — APPROVED: My profile · My time off (opens Time off in your profile) · My attendance (opens Attendance in your profile; only when attendance is on for you or the company) | My preferences · Log out (accent text + icon, not red). When an admin is logged in as someone: "Back to my account" above Log out. Change password goes — it lives in My preferences → Ways to log in |

## Layout
Menu (SPEC § 13, 216 wide, opens above the account row, 12 from the sidebar edge). Items, icon 16 + label: My profile (User) · My time off (Beach) · My attendance (Clock01) — then a hairline — My preferences (SlidersHorizontal) · Log out (Logout01) in --accent-text, icon too (not red).
- My time off opens your profile on the Time off tab; My attendance opens your profile on the Attendance tab, shown only when attendance is on for you or the company.
- When an admin is logged in as someone: "Back to my account" just above Log out (same row style), returning to their own account.
- Removed: Change password (it already lives in today's My preferences › Ways to log in).
- Only the menu changes. The pages it opens (profile tabs, My preferences) stay exactly as built; My preferences is designed later with Settings — nothing about it is decided here.
- The account row while the menu is open: --gray-100 fill, radius as menu items.

## States
States this change does not touch stay exactly as the built screen and its approved spec.

| State | What the reader sees | Image |
|---|---|---|
| Attendance off | No My attendance | — |
| Logged in as someone | + Back to my account | — |
| Normal | AM2 | AM2-AccountMenuProposed |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| My profile | Menu | Your profile | No |
| My time off | Menu | Your profile › Time off | No |
| My attendance | Menu | Your profile › Attendance | No |
| My preferences | Menu | Opens My preferences exactly as built today — that page is not redesigned here (it is designed later, together with Settings) | No |
| Log out | Menu | Logs out (as today) | No |

## Words
Every string is in `words.md` next to this spec (word for word from the frames). Sample names and dates are sample data.

## Values
See measurements. Exact values of every element (position, size, font, colour with its token, border, radius, padding, gap, shadow, icon by Hugeicons name): `measurements/account-menu/<frame>.md`.

## Changes to SPEC
None.

## New components
None.

## Open questions
None.

---

## Built
- **Where to see it:** Sidebar › your name at the bottom. Code: `components/layout/Sidebar/Sidebar.tsx` (the menu), `app/(app)/AppShell.tsx` (which items show).
- **Differs from the design:** My time off shows only to a reader who may see time off; My attendance only to one who may see attendance and whose hours are tracked. "Finish your profile" sits after My attendance while the welcome left a field blank (never while logged in as someone).
- **Images of the real screen:** in `built/`: AM2 (the menu open) at 1440 and 1470.
