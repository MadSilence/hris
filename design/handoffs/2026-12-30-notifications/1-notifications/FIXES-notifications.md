# Notifications — what changes in the built product (30 Dec 2026)

Everything here was decided by Ulia in the Notifications design round (2–30 Dec 2026). Checked against `design/CHANGELOG.md` up to 29 Dec, `design/briefs/NOTIFICATIONS_BRIEF.md` (repo version of 30 Dec) and `messages/en/notifications.json`. No live walk this round — the inbox is a redesign; compare your build with the frames at their own sizes (1710 × 1112; Air 13 1470 × 956; phones 375 / 390) using `tools/overlay.html`.

## Product-wide word rules (apply everywhere)
- Approving: **"You approved {first name}’s {thing}"** — on every approval toast and outcome: Inbox, Home "Waiting on you", the profile bar, Calendar, requests. Replaces "Approved Ada’s time off" (CHANGELOG 26 Dec). Declining: **"You declined {first name}’s {thing}"** (no Undo — the Decline window was the confirmation).
- Toasts have no period. US spelling ("canceled"). First names in sentences.
- "Clear" / "Clear all" / "History" / "Move to Inbox" are the inbox words. The inbox has **no Archive**.

## § 0 Fix first (behaviour)
- **F-1 One count.** The sidebar number by Inbox, the "Waiting on you" count in the Inbox, on Home and on a profile are **the same number: things waiting on you** (`GET /me/actions` count). Today the badge counts unseen notifications. (UX scenarios MG-2 / IN-2 — three different numbers.)
- **F-2 Approve in the Inbox has Undo.** Same as Home: "You approved Anna’s time off · Undo"; nobody is told and nothing is logged until the toast ends; the button locks at the first click (UN-2, UN-3). Then the row leaves and the count drops by one.
- **F-3 Never server text.** Somebody else answered first → the row says "{first name}’s request was already declined/approved/canceled" with **Clear**; the list refreshes (UN-6).
- **F-4 A click on a row opens what it is about.** Waiting on you: the request window, the signing screen, the page, the task window, the form. Updates: their destination (brief § 5). Today only the buttons act.
- **F-5 Clear and History replace star, delete, read/unread and the Archive** of the old page. Clear (tick on hover, "Clear all" per day) moves a notification to History; History keeps it (read lines 12 months, as decided in § 2); "Move to Inbox" returns a plain notification. Answered items show their outcome in History and cannot be moved back. Take the Inbox out of the product-wide Archive / Unarchive rule (`claude/design-fixes-next/ARCHIVE-PRODUCT-WIDE.md`, 15 Dec) and out of the brief line "The inbox gets an Archive (Ulia, 23 Dec)".
- **F-6 No filters, chips, search, star, unread dot or sort** on the Inbox. Always newest first.

## § 1 By screen
- **inbox** — the page is replaced: see `screens/inbox/spec.md`, frames 1–23.
- **inbox-history** — new page `/inbox/history`: `screens/inbox-history/spec.md`.
- **inbox-phone** — the list (frame 24) is approved; the stack (frame 25) ⚠ waits for Ulia.
- **notification-emails** — the "something to decide" email gets the calendar-leaf picture with the "waiting" sign and the policy card (as `time-off-emails`); the daily email is redrawn: grouped by area, lines of one kind merged into one ("7 time off requests were canceled"), stacked-strips picture. `screens/notification-emails/spec.md`.
- **unsubscribe-page** — rebuilt on `AuthSplit` (login pages), content centred, buttons sized to their label; the "Nothing changed" state is dropped (emails that always go have no unsubscribe link). `screens/unsubscribe-page/spec.md`.
- **emails-sent** — the window from a profile's ⋯: `screens/emails-sent/spec.md`.

## § 2 Decided — tasks for the code side
- **T-1 "Public holidays of {country} changed" comes back** (removed on 21 Dec): an ordinary update (not in Waiting on you) for people who may manage holiday calendars, when the source adds, removes or moves days. Detail: "{n} days added, {m} moved". Click → the country's calendar with a back link "Inbox", the new days ringed, and the one-line strip "{n} days added today · marked on the calendar · {m} time off requests now take fewer days". The changes still go in by themselves; nobody has to apply them. Frames 15, 15b.
- **T-2 Fewer emails.** "Role access changed" / "Role holders changed" (and any "who can see what" notice that asks nobody to act) are **not emailed on their own**: inbox line + a line in the daily email.
- **T-3 Daily email merges lines of one kind** (same type, same day): count + up to three names / avatars + "and {n} more". Needs grouping by type in the daily email builder.
- **T-4 Test items.** Items from a flow's test run carry the "Test" tag in the Inbox and a strip "{n} test items from “{flow}” are here · Delete test items" (deletes them all).
- **T-5 Next approver.** For an approver of a chain, after approving: "Approved" + "· {name} decides next" — the request must tell the inbox who is next.
- **T-6 Emails sent statuses.** Delivered · Not needed (not sent because already answered) · Not sent (address blocked) · Bounced; "Unblock" lifts the block (brief § 7 "Lift").

## Not in this package
- Settings › Notifications (the company catalogue, brief § 8) — Ulia designs it with Settings.
- Notification preferences — already approved and built (My preferences).
- The Home "Waiting on you" card and the profile bar stay as built; only the wording F-2 / product-wide rule and the count F-1 change.
