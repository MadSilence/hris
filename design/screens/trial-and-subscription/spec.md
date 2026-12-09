---
status: built
screen: trial-and-subscription
owner: Ulia
updated: 2026-12-08
---

# Free trial — Settings › Subscription, asking for more time, and after

Added 2026-12-08 — approved by Ulia (frames Trial 1 – Trial 11, all Done). Answers Q-79 "a trial asking for more".

## What it is for
An admin of a company on the free trial sees how long the trial runs and what is used, and — in the last 5 days — can ask for more time. Asking leads to a real person at noddo (the trial's own person; at first Ulia): book a 20-minute call, or write a short note. Never a form with amounts — how much to add is noddo's decision. The page is also a quiet conversion point: the person card always offers "Write a message" and "Book a call".

## Where it lives
- **Settings › Subscription** (back link "Settings"). Seen only by admins who have access to billing / Subscription. Everyone else sees nothing of the trial, the banner, the ask or the call.
- **The banner** sits on top of every page (above the shell) for those admins, **only in the last 5 days** of the trial, and after asking (with the call or the note in its text). Neutral Mist banner (`--surface-mist`, clock icon) — never red or amber (SPEC § 13.7).
- **The asking window** opens from the banner's "Ask for more time" and from the page's "Ask for more time" button. One centred dialog that changes its content (no side panels).

## Layout — the Subscription page (one layout for every state)
Content max width 960, page margins as every Settings page.
1. Back link "Settings" (arrow-left 16 + 13/18 500 `--text-secondary`).
2. Title row: "Subscription" (page title 32/40) + the **Info status pill** "Free trial" with the hourglass icon (`StatusPill` info — `--status-info-bg` / `--status-info-text`), gap 12. No subtitle. 28 below.
3. **Top block** (new layout block, see "New components"): radius 20, padding 28, gap 24; left a white tile 96×96 (radius 16, `--shadow-1`) — "N / days left", or the date tile "DEC / 14 / Mon · 14:30", or "+14 / days", or the person's avatar 72 with a badge; middle: optional eyebrow (icon 16 + 13/18 600 in the block's text colour), title 22/30 600 Inter Tight, one line 15/22 `--text-secondary`, optional extra (the quoted note); right: actions stacked, gap 8. Its fill tells the state:
   - `--surface-subtle` — nothing to do (Trial 1, Trial 11);
   - `--accent-subtle` — time to act, a call booked, a note sent (Trial 2, 6, 9);
   - `--status-approved-bg` — days added (Trial 10).
   24 below.
4. Two cards side by side, grid 1.4fr : 1fr, gap 24, both white, 1 px `--border-divider`, radius 16, padding 24:
   - **Trial card:** "Free trial" 16/24 600; "Started Thu, 3 Dec · ends Thu, 17 Dec" caption; meters Days and Assistant credits (label 13/18 500 `--text-secondary`, value right 13/18 `--text-tertiary` tabular; bar 8 high, radius 999, `--accent` on `--surface-mist`; 24 between meters). The "N days left" pill shows on this card only when the top block doesn't already show the days (Trial 6, 9, 10).
   - **Person card:** avatar 56 (initials, tint), name 16/24 600, "Your person at noddo" caption; one line 14/20 `--text-secondary`; at the bottom **always two text links** — "Write a message" (mail icon 16) and "Book a call" (calendar icon 16), 13/18 500 `--accent-text`, gap 20. Only on Trial 6 (the call is already booked): "Questions before the call? Write anytime." + "Write a message".
5. 56 below: **"Things to try"** 16/24 600, then three cards in a row, gap 16 (white, 1 px border, radius 16, padding 20): icon tile 36 (radius 10, `--accent-subtle`, icon `--accent-text`), title 14/20 600, text 13/18 `--text-tertiary`, optional example chip (white, 1 px border, radius 10, 6/10 padding), link at the bottom 13/18 500 `--accent-text` + arrow-right 14. The first card ("Ask noddo") is highlighted: `--accent-subtle` fill, `--accent-ring` border, its icon tile white. The same three cards for everyone.

## Layout — the asking window (centred dialog, radius 24, padding 32, `--shadow-3`)
- Header (asking views): avatar 40 + "Want more time?" (h2 22/30) + one line 14/20; × on the right.
- **Call (Trial 3, 4):** 800 wide. Body = **NeetoCal's inline embed** (don't rebuild scheduling): Trial 3 — the month on the left, the picked day's times on the right, earliest on top (40 high, accent outline); a picked time splits into the time + "Next"; the time zone under the month. Trial 4 — NeetoCal's details step: left "Back", "20 minutes with Ana Morales", date and time, time zone, "Google Meet — the link comes in the invite"; right Name, Email, Company **filled from the noddo account and read-only** (lock icon, `--surface-subtle` field), "From your noddo account.", "Anything you’d like to go through? Optional", "Confirm booking". Footer: ghost "Just ask for more days" (pencil icon) left, "Booking by NeetoCal" caption right.
- **Booked (Trial 5):** 520 wide. Avatar 40 with a green tick badge, "You’re booked with Ana" / "We’ll add the days right after the call."; a `--surface-subtle` block (radius 12, padding 16): calendar "Mon, 14 Dec, 14:30 – 14:50 · Vilnius time", video "Google Meet", mail "The invite is on its way to {email}"; footer caption "To move it, use the link in the invite." + primary "Done".
- **Note (Trial 7):** 520 wide. "Tell Ana what you need and we’ll sort it out."; a textarea (132 high, focused) **already filled and editable**: "Hi Ana, could we have a bit more time? We still want to try " — caret at the end; under it "Add to it or write your own."; footer ghost "Book a call instead" (calendar icon) left, primary "Send" right.
- **Note sent (Trial 8):** 520 wide. Avatar with the green tick, "Sent to Ana" / "You’ll get a reply at {email}."; the sent note in a `--surface-subtle` block; "Done".

## States
| State | What the reader sees | Image |
|---|---|---|
| Normal, before the last 5 days | Trial 1: grey top block "11 / days left", "Your trial runs until Thu, 17 Dec", "Everything is open to try."; no banner, no ask | Trial01-SubscriptionEarly |
| Last 5 days | Trial 2: banner + accent top block "5 / days left", "Your trial ends on Thu, 17 Dec", "Need longer to try it? We can give you more days.", primary "Ask for more time" | Trial02-SubscriptionLast5Days |
| Asking — call | Trial 3 → 4 → 5 | Trial03, Trial04, Trial05 |
| Asking — note | Trial 7 → 8 | Trial07, Trial08 |
| After booking | Trial 6: banner "… Your call is on Mon, 14 Dec at 14:30."; accent top block with the date tile, "Call booked", "Your call is on Mon, 14 Dec at 14:30", "20 minutes on Google Meet. We’ll add the days right after.", "Add to calendar" + "Reschedule". No "Join the call". No "Ask for more time" anywhere | Trial06-PageCallBooked |
| After the note | Trial 9: banner "… Ana has your note — you’ll get a reply by email."; accent top block: avatar 72 with a mail badge, "Note sent · Tue, 8 Dec", "Ana has your note", "You’ll get a reply at {email}.", the note quoted (white block, radius 12); "Book a call instead" | Trial09-PageNoteSent |
| Days added | Trial 10: no banner (more than 5 days left again); green top block "+14 / days", "Trial extended · Mon, 14 Dec", "14 more days and 500 credits", "Your trial now ends on Thu, 31 Dec. Enjoy the extra time!", "Got it". Trial card "ends **Thu, 31 Dec**", meters out of the new totals, the added part of each bar `--status-approved-fill` at 35 %, chips "+14 days" / "+500" (`--status-approved-bg` / `-text`, 20 high). **No toast** — the green block is the news; plus an Inbox notification and an email. No name in the extension words | Trial10-PageExtended |
| After "Got it" | Trial 11: the calm Trial 1 page with the new numbers ("17 / days left", "Your trial runs until Thu, 31 Dec"). The green block shows until "Got it" (per admin) | Trial11-PageAfterGotIt |
| Not extended | Nothing changes on screen; the reply comes by email; the banner keeps counting down | — |
| Loading | The page's skeleton as every Settings page: title + pill real, the top block, two cards and three tip cards as `--surface-subtle` shapes of the same sizes | — (described) |
| Error (could not load) | The product's standard page error state, as on every Settings page (the `something-broke` illustration centred in the content area, its standard words and "Try again") | — (described) |
| No permission | Subscription is not in Settings for people without billing access; the banner doesn't show for them; a direct link shows the standard no-access state | — (described) |
| Long content | A long company or person name in the person card cuts with "…" (TruncatedText, tooltip with the whole name). A long email in Trial 5/8/9 wraps | — |
| The asking window — NeetoCal fails to load | The embed area shows NeetoCal's own error; the footer's "Just ask for more days" still works | — (described) |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Ask for more time | Banner link; Trial 2 primary button | Opens the window on the call view (Trial 3) | no |
| Pick a day / time, Next | Trial 3 (NeetoCal) | NeetoCal's details step (Trial 4) | no |
| Confirm booking | Trial 4 | NeetoCal books; our window shows Trial 5; the page becomes Trial 6 | no |
| Just ask for more days | Trial 3/4 footer | Same window → the note view (Trial 7) | no |
| Book a call instead | Trial 7 footer; Trial 9 top block | Same window → the call view (Trial 3) | no |
| Send | Trial 7 | The note goes to the person by email; window → Trial 8; page → Trial 9. An emptied note: the field shows the product's standard required-field message under it on Send; the button is never disabled | no |
| Done / × | Trial 5, 8 | Closes the window | no |
| Add to calendar | Trial 6 | Downloads / opens the event (.ics) | no |
| Reschedule | Trial 6 | Opens NeetoCal's reschedule link | no |
| Write a message | Person card | Opens the note view (Trial 7), as drawn | no |
| Book a call | Person card | Opens the call view (Trial 3) — also before the last 5 days | no |
| Got it | Trial 10 | The green block goes; the page is Trial 11 (per admin) | no |
| Try it / Ask noddo / Open People | Things to try | Opens the request time off window / the AI panel / People | no |

## Words
See `words.md` (every string per frame). Rules: sentence case, US English, no period in toasts, dates "Thu, 17 Dec" (weekday with a comma). **Name rule (Ulia):** the person's name appears where it's the first human touch (the window, the booking, the note, "Ana has your note") — **never "she" / "her"**; elsewhere "we". No reply-time promise anywhere. No "you can ask once".

## Values
Sizes as in Layout; every colour is a token from SPEC § 2 (`--surface-subtle`, `--accent-subtle`, `--accent-ring`, `--accent-text`, `--status-approved-*`, `--status-info-*`, `--surface-mist`). Radii 10 / 12 / 16 / 20 / 24, shadows `--shadow-1` (tiles) and `--shadow-3` (dialog). Exact values per element: `measurements/trial-and-subscription/`.

## Changes to SPEC
- **Top block** of a settings/status page (radius 20, padding 28, three fills by meaning) — new layout block, see below.
- Meter bar 8 high (SPEC's progress bar is 6).
- The added part of a meter in `--status-approved-fill` at 35 % opacity.

## New components
- **StatusHero** (the top block): tile 96 / date tile / avatar 72 with badge; eyebrow; title 22/30; line; actions column. Fills: neutral, accent, approved. Could later serve billing, plan changes, any "your account" status.
- **PersonCard** (the noddo person): avatar 56, name, role line, one line, two text links.
- **TipCard** ("Things to try"): icon tile 36, title, text, optional example chip, link with arrow; highlighted variant.

## For the code side
- A named noddo person per trial (who, and how assigned) — at first Ulia.
- **NeetoCal inline embed** (neetoCal.embed type "inline") in the window's body. **Prefill name, email and company** from the noddo account — best with a server-side **prefill token** (POST `/api/external/v1/prefill_tokens` with the API key, then the `pft_…` token in the link, so no personal data sits in the URL); mark those questions **Read-only** in NeetoCal; add a "Company" question with its own field code. Match NeetoCal's colours to the company accent where its settings allow.
- NeetoCal's **meeting date range = the next 5 business days**. If the booked call falls after the trial's end, **the trial stays open until the day of the call** (no-show → it ends the day after).
- After NeetoCal reports the booking, show Trial 5; if the embed gives no such signal, NeetoCal's own confirmation shows inside the embed and our state comes from its webhook.
- The note reaches the person by email; the reply goes back by email. Days / credits are granted from an internal tool, which triggers Trial 10 (+ Inbox notification + email).

## Open questions
None.

---

## Built
*Filled by the code side when the screen is built.*

Built 2026-12-08; typecheck and unit tests green, **not yet seen in a browser**.

- **Where:** `hris/components/modules/demo/trial/` — `SubscriptionContainer` (the page), `AskWindow` (the window's four
  views), `TrialCard`, `PersonCard`, `TipCards`, `NeetoCalEmbed`; `components/ui/StatusHero` (the top block, its tile,
  date tile and avatar); the banner is `components/modules/demo/DemoBanner`. Route `app/(app)/settings/admin/subscription`.
- **Go live** stays on the same page, under the trial, as a section "Go live" (the existing `GoLiveContainer`). Outside a
  trial (a live or comped company) the page is Go live alone, as before.
- **The banner** shows only to billing admins, only in the last 5 days of a running trial. Its link opens the page with
  the window on the call view (`?ask=call`). A demo company still says it is a demo (without days) to everyone, and an
  ended trial still says it is read-only — the frames do not draw those, the words are the existing ones.
- **Title** is 32/40 as drawn (`text-page-title-lg`), not the 24/32 other Settings pages use.
- **"Book a call"** and the call view are hidden while NeetoCal is not configured; "Write a message" always works.
- **The call view** polls the trial every 5 s while open and moves to "booked" when the booking service reports the
  call; the embed's own message only makes that sooner.
- **The note window** asks before discarding an edited note (the standard confirm), and sends on Ctrl/Cmd+Enter.
- **Ask noddo** opens `/chat` (the assistant is not built; the page says so). **Try it** opens the time-off request
  window where the shell offers it.
- **Days added:** the added part of each meter is `--status-approved-fill` at 35 %; the green block stays until this
  admin presses "Got it" (stored per admin on the server).
- **Assistant credits used** is always 0 — nothing spends credits yet.
