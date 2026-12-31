---
status: built
screen: inbox
owner: Ulia
updated: 2026-12-30
---

# Inbox — Waiting on you + updates, Clear and History

Added 30 Dec 2026 — approved by Ulia (board "noddo · Notifications", page "New / for review", every frame with a green Done sticky). Replaces the built inbox page (filters All / Unread / Starred / Needs action, category chips, search, star, delete).

## What it is for
Everybody opens it from the sidebar to see what waits on them and what happened. Things that wait on you never drop out of view under newer news; news is quiet, one line each, and is cleared away with one tick.

## Where it lives
`/inbox`, sidebar item **Inbox** (Personal group). Only its owner sees an inbox (NOTIFICATIONS_BRIEF § 9). History: `/inbox/history`.

## Layout (frame 1 `V2-LightAll`, 1710 × 1112)
- Page header: `PageTitle` "Inbox"; top right a ghost link **History** (`HistoryIcon` 18) and a secondary button **Settings** (`SettingsIcon` 18) that opens My preferences › Notifications. No counter by History.
- Two columns, 32 apart, top aligned. Left 1 part, right 1.15 parts. They never stretch past the content width of the page (`lc-pg` paddings as every page).
- **Left — "Waiting on you" panel**: background `color-mix(accent 6%, white)` (#F6F1F3 on Wine), radius 28, padding 20 12 12. Header: "Waiting on you" 16/22 600 + the count 14/20 400 tertiary, right a two-way switch **List / Stack** (pill, `#EADFE3` track, selected half white with shadow-1; icons `LeftToRightListBulletIcon` 16 and `LayersIcon` 16 as in the frames).
  - **List mode**: one white row per item, radius 18, padding 16 18, 8 apart. Avatar 44 (a person) or tile 44 radius 14 in the accent tint with the type's icon (no person). Title 15/22 with the person's name 600; under it the detail 13/18 tertiary. Buttons on the right, size sm: **Decline** (secondary) + **Approve** (primary with `NodRing`), or one secondary: **Sign**, **Read and agree**, **Write review**, **Log hours**, **Upload**, **Mark done**, **Fill in**, **Review**, **Open**. Every item shows all its rows; nothing is folded.
  - **Stack mode**: the Home "Waiting on you" deck exactly as built (`waitingOnYouDeck`): "1 of 9", dashes, the big date, Skip / Decline / Approve. Frame 2.
- **Right — updates**: grouped **Today / Yesterday / This week / Earlier**, every day open. Day header 16/22 600 + count tertiary, right a ghost link **Clear all** (`TickDouble02Icon` 16). Each update one line: tile 36 radius 12 Mist with the type's icon (grey), title with the name 500 + the detail inline in tertiary, the time right ("1h", "Yesterday", "Mon", "14 Dec"). On hover a round tick button 32 on the right with the tooltip **Clear**.
- No unread dot, no sort control (always newest first), no filters, no category chips, no star, no ⋯ menu.
- AI panel open (frames 3, 4): the two columns stack into one — Waiting on you on top, updates under it.

## Behaviour
- **Clear** (the tick on an update, or **Clear all** on a day) moves the notification to History at once; toast **"Notification cleared · Undo"** (frame 5). Undo puts it back.
- **Approve in the row** (frame 6): the row's buttons turn into green **Approved** (`CheckmarkCircle02Icon` 16, status-approved-text); toast **"You approved Anna’s time off · Undo"**; the count stays until the toast ends. A few seconds later the row goes and the count drops by one (frame 11). The approval is sent only when the toast ends (same Undo as Home, ERRORS_LOGS_UNDO audit B1/B2). The button locks at the first click.
- **Decline** opens the window "Decline Anna’s time off?" with the dates line, **Comment** (*Optional*, placeholder "Anna sees it"), Cancel · **Decline** (danger) (frame 12, wording approved 30 Nov). After it the row shows red **Declined** (`CancelCircleIcon` 16) and the toast "You declined Anna’s time off" with no Undo (the window was the confirmation) (frame 13).
- **Somebody else answered first** (frame 14): no buttons; the detail line says "Anna’s request was already declined" (or approved / canceled); one secondary button **Clear** moves it to History. Never the server text.
- **One of several approvers** (frame 23): after your approval the row says **Approved** and its detail line ends with "· Mary Johnson decides next"; a long name is cut with … (TruncatedText). It leaves the panel like any answered row.
- **A click on the row itself** (anywhere but its buttons) opens what it is about: a request opens the request window, a document to sign opens the signing screen, a must-read page opens the page, a task opens the task window, a form opens the form. A click on an update opens its destination (NOTIFICATIONS_BRIEF § 5 "Opens"). An update with no destination is not clickable.
- Approving or declining someone else's request as a delegate shows "you decide for Mary Johnson" in the detail (frame 15, first row).
- **Overdue** detail text in danger-text ("Was due Thu, 17 Dec"); **due today** in pending-text ("Agree by today") (frame 16).
- **Test items** from a flow's test run carry a grey **Test** tag before the title; a strip above both columns: "2 test items from “Equipment for new joiners” are here" + **Delete test items** (`Delete02Icon` 16) (frame 17).
- **Public holidays of {country} changed** is an ordinary update for people who manage holiday calendars (not in Waiting on you): "1 day added, 1 moved". Click → the country's calendar opens with a back link **‹ Inbox**, the sidebar keeps Inbox lit, a one-line accent-subtle strip "2 days added today · marked on the calendar · 3 time off requests now take fewer days", and the new days ringed (2 px accent ring with a 2 px white gap) (frame 15b).
- **The sidebar number** by Inbox (frame 21) is the number of things waiting on you — the same number as the "Waiting on you" count here, on Home and the profile bar. One count, one meaning.
- Long list (frame 20): older days load as you scroll, two skeleton rows at the end while loading; "Earlier" shows dates.

## States
| State | What the reader sees | Image |
|---|---|---|
| Normal, list | frame 1 | `V2-LightAll` |
| Normal, stack | frame 2 | `V3-LightDeck` |
| AI panel open | one column | `X9-AIList`, `X10-AIStack` |
| Loading | skeleton rows in both columns, panel keeps its tint | `X8-Loading` |
| Empty (nothing at all) | `EmptyState` all-caught-up illustration, "You’re all caught up" / "New notifications will show up here." | `X6-Empty` |
| Nothing waiting, updates only | the panel keeps the stack height (min-height 362) with the all-caught-up illustration 150: "Nothing is waiting on you" / "Requests and tasks for you will show up here." | `X7-NothingWaiting` |
| No results | — no search or filter on this page | — |
| Error | `ErrorState` something-broke illustration: "We couldn’t load your inbox" / "Something went wrong on our side. Try again in a moment." / Try again | `X17-Error` |
| No permission | — every person has an inbox | — |
| Long content | long names wrap to two lines in Waiting on you; updates cut with … | `X16-LongOverdue` |
| Many rows | scroll, older ones load | `X20-LoadMore` |
| Air 13 (1470 × 956) | the same layout, titles wrap | `X22-Air13` |
| Phone | see `inbox-phone` | — |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Approve | a row | Approved in the row, Undo toast; sent when the toast ends | No (Undo) |
| Decline | a row | window with an optional comment | Yes (window) |
| Sign / Read and agree / Write review / Log hours / Upload / Fill in / Review / Open | a row | opens the place to do it | No |
| Mark done | a task row | done in place, Undo toast "Task done · Undo" | No (Undo) |
| Clear | an update (hover tick), an answered row | moves it to History, Undo toast | No (Undo) |
| Clear all | a day header | moves that day to History, toast "{n} notifications cleared · Undo" | No (Undo) |
| Delete test items | test strip | removes every test item of that run | No |
| History | header | opens History | No |
| Settings | header | My preferences › Notifications | No |
| List / Stack | panel header | switches the view; remembered per person | No |

## Words
See `words.md` (every string of every frame). Fixed ones: "Waiting on you", "Today", "Yesterday", "This week", "Earlier", "Clear", "Clear all", "History", "Settings", "Notification cleared", "You approved {first name}’s time off", "You declined {first name}’s time off", "{first name}’s request was already declined", "{name} decides next", "you decide for {name}", "Approved", "Declined", "Test", "{n} test items from “{flow}” are here", "Delete test items", "You’re all caught up", "New notifications will show up here.", "Nothing is waiting on you", "Requests and tasks for you will show up here.", "We couldn’t load your inbox", "Something went wrong on our side. Try again in a moment.", "Try again", "Decline {first name}’s time off?", "Comment", "Optional", "{first name} sees it", "Cancel", "Decline", "{n} days added today · marked on the calendar · {m} time off requests now take fewer days".

## Values
All measured per frame in `measurements/inbox/`. Panel radius 28, row radius 18 / 14, tints as `color-mix` of the accent (they follow the company colour).

## Changes to SPEC
- Panel tint `color-mix(accent 6%, white)` and its switch track `color-mix(accent 14%, white)` — not SPEC tokens yet; proposed `--accent-faint`.
- Radius 28 for the panel (SPEC § 4 has 24 as the largest card radius) — as drawn, approved.

## New components
- **WaitingPanel** — the tinted panel with the List / Stack switch; list rows reuse the profile bar's rows, stack reuses `waitingOnYouDeck`.
- **UpdateRow** — one-line notification with the hover Clear tick.

## Open questions
None.

---

## Built
- **Where to see it:** the sidebar › Inbox, `/inbox`; the calendar opened from an update about public holidays.
- **Differs from the design:**
  - The button says *Approve anyway* where the balance would go below zero, and *Approve cancellation* when somebody asks to cancel, as on Home.
  - *Delete test items* asks first, as every delete does.
  - A task’s row opens the task’s window on the Tasks page.
  - Failed runs of flows are updates, not things waiting on you; they are no longer cards on Home either.
  - The profile bar counts what waits on you about that one person.
- **Images of the real screen:** none yet.
