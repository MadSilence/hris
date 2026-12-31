---
status: built
screen: notification-emails
owner: Ulia
updated: 2026-12-30
---

# Notification emails — one email, the daily email

Added 30 Dec 2026 — approved by Ulia. Built exactly like the approved emails (`sign-in-emails`, `reminder-email-picture`, `time-off-emails`): canvas Mist, card 600 radius 20, the company band with a picture, body padding 32 40 36, one pill button 52 on the left, small print under a hairline, the noddo footer. The time off approved / not approved emails stay as built (`time-off-emails`).

## 1 · One email right away — something to decide (frame 26, `E1-EmailToDo`)
- Subject: "Anna Peters wants 5 days of vacation" (= the inbox line).
- Picture: the calendar leaf of `time-off-emails` (164 × 136, white, radius 23, tinted header strip, two rings) with the sign **waiting**: a 64 circle in `status-pending-bg`, 1.5 dashed `status-pending-icon` border, `ClockIcon` 30 in pending text. No words in the picture.
- Heading 28/34: "Anna Peters wants 5 days of vacation"; text: "You decide. 16 days will be left after it."; the policy card as in time-off-emails (dot, "Vacation", "Mon 14 – Fri 18 Dec · 5 working days"); button **Open the request** → the request window in noddo; small print "Or paste this link in your browser:" + link.
- Footer: "Sent by noddo on behalf of Acme" · "Acme · {address} · You get this because you have an account at Acme." · **Notification settings** (it always goes, no unsubscribe).
- Every other "do something" email (document request, review to write, task) is built the same with its own sign on the leaf / sheet and its own button word.

## 2 · The daily email (frames 27, 28)
- Subject "{n} updates from {company}". Heading the same. Text "Here’s what happened since yesterday." (+ " Things of one kind come together." when lines were merged).
- Picture (no words): three notification strips stacked on the band (white, radius 16, a tile and two grey lines each; the front one with an accent tile).
- Groups by area: **Needs action** first — everything that waits for the reader, whatever it is about (31 Dec) — then **Time off**, **Your team**, **Reviews**, **Documents**, **Company news**, **Approvals**… header 13/18 600 tertiary. Each line: icon tile 32 Mist, or a stack of up to 3 avatars 28 (+N) when it merges several people; title 15/22 with the subject in 600; detail 14/20 tertiary; hairline between lines.
- **Lines of one kind are merged** into one line (frame 28): "7 time off requests were canceled" / "Olivia Reed, Ben Taylor, Lily Walker and 4 more"; "3 people join your team"; "14 people finished their self-reviews"; "7 documents were added for you" / "Payslip December and 6 more"; "9 posts in Company news". So 42 updates read as 7 lines; there is no "…and N more".
- Button **Open your inbox**. Footer adds "You get this email once a day, at 8:00. **Change the time** · **Unsubscribe**".
- A daily email with one update is that update's own email (NOTIFICATIONS_BRIEF § 7).

## 3 · What is no longer emailed on its own (Ulia, 30 Dec)
- **Role access changed / Role holders changed** (System Owners): no email right away — the inbox line, and a line in the daily email. Same for every "who can see what" notice that does not ask anybody to act.

## States
| State | Image |
|---|---|
| Right away, something to decide | `E1-EmailToDo` |
| Daily, 5 lines | `E4-Daily5` |
| Daily, 42 updates merged | `E5-Daily30` |
| Narrow (< 480), light company colour | as every noddo email (`sign-in-emails`) |

## Words
`words.md`. New: "You decide. {n} days will be left after it.", "Open the request", "{n} updates from {company}", "Here’s what happened since yesterday.", "Things of one kind come together.", "{n} time off requests were canceled", "{names} and {n} more", "{n} people join your team", "{n} people finished their self-reviews", "{n} documents were added for you", "{n} posts in Company news", "Open your inbox", "You get this email once a day, at {time}.", "Change the time", "Unsubscribe", "Notification settings".

## Changes to SPEC
None — tokens only, pictures drawn by `email-images.mjs` like the others.
## New components
The daily email's stacked-strips picture and the merged line (avatar stack + text).
## Open questions
None.

---

## Built
- **Where to see it:** an email about something waiting for you, and the daily email.
- **Differs from the design:**
  - The footer has no postal address: the product does not hold one for the company.
  - Areas in the daily email are ours where the frames have none: *Roles and access*, *Agents & flows*, *Reports*, *Other*.
  - An email is not sent when its question was answered before it went out.
- **Images of the real screen:** none yet.
