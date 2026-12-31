---
status: built
screen: unsubscribe-page
owner: Ulia
updated: 2026-12-30
---

# Unsubscribe page

Added 30 Dec 2026 — approved by Ulia. Opened by **Unsubscribe** in an email that can be turned off; no login. Built on the login pages (`sign-in-root` "everyday" base, `sign-in-link-pages` N1): `AuthSplit` — desktop the company pane with the ring grid, phone the slim strip with the 7-ring row, "powered by noddo" at the foot; `AuthIconCircle` 48.

**One difference from the login pages, as asked by Ulia:** the content is **centred** (icon, heading, text, buttons), and the buttons are sized to their label (not full width).

## States
| State | What the reader sees | Image |
|---|---|---|
| Turned off at once (opening the link) | accent circle `MailRemoveIcon`; "You won’t get these emails"; "**Approvals** emails are off. Your inbox still shows everything."; **Undo** (secondary) · **Email settings** (ghost, accent text); "You can close this page." | `U1-Unsubscribed` (phone), `U5-UnsubscribedDesktop` |
| After Undo | accent circle `CheckmarkCircle02Icon`; "These emails are back on"; "You get **Approvals** emails again."; **Email settings**; "You can close this page." | `U2-BackOn` |
| Old or broken link | Mist circle `LinkOffIcon`; "This link doesn’t work" (word for word from N1); "It may be out of date. Log in to change what you get by email."; **Go to login** (primary) | `U4-DeadLink` |

Emails that always go (they ask you to act, or are about your account) carry **no** unsubscribe link — only "Notification settings" — so the brief's "Nothing changed" page is not needed and is not built.

## Actions
| Action | What happens |
|---|---|
| Undo | turns that category's email back on |
| Email settings | the company login, then My preferences › Notifications |
| Go to login | the company login |

## Changes to SPEC
None beyond the login pages' approved exceptions.

---

## Built
- **Where to see it:** **Unsubscribe** at the foot of an email that can be turned off, `/unsubscribe`.
- **Differs from the design:**
  - An email that turns off several categories names them all.
  - The "Nothing changed" words stay for one case: the right to turn these emails off was taken away after the email was sent.
  - *Undo* gives back only what this link turned off.
- **Images of the real screen:** none yet.
