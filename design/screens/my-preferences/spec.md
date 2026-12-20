---
status: built
screen: my-preferences
owner: Ulia
updated: 2026-12-16
---

# My preferences

Added 16 Dec 2026, approved by Ulia (board "noddo · My preferences", page "New / for review", all 51 frames have a green Done).
This replaces the current My preferences page as a whole.

## What it is for
Anyone in the company opens it from the account menu (bottom-left › My preferences) to set how noddo reads to them
(language, time zone, date and time format, week start), whether colleagues see their birthday, who approves for them
while they are on leave, what noddo tells them about and how, their time off in their own calendar, and how they log in.
They leave with the change saved: there is no Save button anywhere on the page.

## Where it lives
`/preferences` (as now), from the account menu item "My preferences". Everybody sees their own page; nobody sees
another person's. An admin acting as somebody else sees the page without the login parts (MP29).

## Frames
Every frame is in `export/` (standalone HTML) and `images/` (PNG at the frame's own size, 1×). Measured values of every
element are in `../../measurements/my-preferences/`, 2× renders in `../../renders-2x/my-preferences/`.
Text wins over a picture; measurements win over the picture too.

| Code | What it shows | Size |
|---|---|---|
| MP01 | The page, whole (it scrolls) | 1710 × 2520 |
| MP02 | Language menu | 1710 × 1112 |
| MP03 | Time zone menu | 1710 × 1112 |
| MP04 | "Saved" after a change | 1710 × 1112 |
| MP05 | Daily email — the hour menu | 1710 × 1112 |
| MP06 | Delegate to — the person menu | 1710 × 1112 |
| MP07 | Delegated to you | 1710 × 1112 |
| MP08 | Date format menu (Time format and Week starts on work the same) | 1710 × 1112 |
| MP09 | A company with single sign-on, not connected | 1710 × 2620 |
| MP10 | Single sign-on connected | 1710 × 2620 |
| MP11 | Calendar: Copy link pressed ("Link copied"), Google Calendar steps | 1710 × 2520 |
| MP12 | Calendar: Outlook steps | 1710 × 2520 |
| MP13 | Change password window | 1710 × 1112 |
| MP14 | Disconnect Google — confirm | 1710 × 1112 |
| MP15 | Google is the only way to log in | 1710 × 1112 |
| MP16 | Set a password window | 1710 × 1112 |
| MP17 | Two-step login set up — 1, confirm it is you | 1710 × 1112 |
| MP18 | Two-step login set up — 2, scan the code | 1710 × 1112 |
| MP19 | Two-step login set up — 3, backup codes | 1710 × 1112 |
| MP20 | Two-step login on | 1710 × 1112 |
| MP21 | Switch off two-step login — confirm | 1710 × 1112 |
| MP22 | The company requires two-step login | 1710 × 1112 |
| MP23 | Log out everywhere else — confirm | 1710 × 1112 |
| MP24 | Reset the calendar link — confirm | 1710 × 1112 |
| MP25 | Things switched off, a category locked by the company | 1710 × 1112 |
| MP26 | Many sessions, a long email | 1710 × 1112 |
| MP27 | Loading | 1710 × 1112 |
| MP28 | A change didn't save | 1710 × 1112 |
| MP29 | An admin acting as somebody else | 1710 × 1112 |
| MP30 | MacBook Air 13, 1470 × 956 | 1470 × 956 |
| MP31 | With the AI panel open | 1710 × 1112 |
| MP32 | Couldn’t load the page | 1710 × 1112 |
| MP33 | Time zone search found nothing | 1710 × 1112 |
| MP34 | Delegate to search found nobody | 1710 × 1112 |
| MP35 | Delegate to — long name, a person on leave | 1710 × 1112 |
| MP36 | The picked delegate left the company | 1710 × 1112 |
| MP37 | Two-step login — wrong code | 1710 × 1112 |
| MP38 | Two-step login — enter a key instead of the QR code | 1710 × 1112 |
| MP39 | Backup codes — Done without the tick | 1710 × 1112 |
| MP40 | Change password — wrong current password, password rules | 1710 × 1112 |
| MP41 | Set a password — password rules | 1710 × 1112 |
| MP42 | Okta didn’t connect | 1710 × 1112 |
| MP43 | After Disconnect — success toast | 1710 × 1112 |
| MP44 | After Reset link — new link, success toast | 1710 × 1112 |
| MP45 | 1440 × 932 | 1440 × 932 |
| MP46 | 1440 × 932 with the AI panel open | 1440 × 932 |
| MP47 | Time format menu | 1710 × 1112 |
| MP48 | Week starts on menu | 1710 × 1112 |
| MP49 | New backup codes | 1710 × 1112 |
| MP50 | Delegate to — nobody else in the company | 1710 × 1112 |
| MP51 | Remembered devices with Forget all | 1710 × 1112 |

The frames are drawn at 1710 × 1112 (MacBook Air 15); MP30 shows 1470 × 956, MP45–MP46 1440 × 932.

## Layout
Top to bottom, inside the normal app shell (the product's own sidebar; the AI tab on the right edge, SPEC § 13.6 and the
9 Dec AI design).

1. **Back link** "‹ Home" (13/18 500, `--text-tertiary`, chevron-left 16 = ArrowRight01 turned), then the page title
   "My preferences" (`PageTitle`, 32/40 Inter Tight 600, DESIGN_SYSTEM § 7). **No button top-right**, no description line
   under the title. This is a deliberate exception to "page header always has an action": nothing on this page needs one.
2. **The sheet**: one white card, max 920 wide, centred in the main area, 32 under the title; radius `--radius-card` 16,
   1 px `--border-divider`, `--shadow-2`, padding 8 40. It never stretches wider on big screens.
3. **Parts** (sections) one under another, 28 top and bottom, hairline `--border-divider` between them. Each part is a
   two-column grid, 260 | the rest, gap 40:
   - left: a round icon 40 (`--accent-subtle` fill, icon 20 in `--accent-text`) + the part's name 16/22 600, gap 14;
   - right: the part's controls.
   Parts, in this order: Language and time · Birthday · Delegate approvals · Notifications · Calendar · Ways to log in ·
   Two-step login · [Single sign-on — only in a company that has it] · Logged-in sessions.
4. Rows inside a part: min height 48, label 14/20 500, the second line 13/18 400 `--text-tertiary`; the switch or button
   on the right. Switches: 32 × 20 (SPEC § 13.3).

### Language and time (MP01, MP02, MP03, MP08)
Five dropdowns in two columns (gap 20 × 32; rows 24 apart): Language · Time zone / Date format · Time format /
Week starts on. Each label has its Hugeicons icon 16 **before the label, not inside the field** (Translate, Globe,
Calendar03, Clock01, Repeat). Fields are the product's Select, 36 high.
- Picking a value saves at once (no Save button); "✓ Saved" shows for a moment beside the title (MP04).
- Every menu starts with "Same as the company (…)" with the company value in grey, then the choices; the picked one
  has a tick on the right. Menus are popovers (radius 10, `--shadow-2`, items 32, hover `--accent-subtle`, SPEC § 13.7).
- **Language** (MP02): "Same as the company (English)" first, then the product's languages in alphabetical order, each
  written in its own language: Čeština, Deutsch, Eesti, English, Español, Français, Italiano, Polski, Português, Română,
  Українська. **Russian is never in the list.** The list is the product's localisation list, not what the code holds today.
- **Time zone** (MP03): the field is the search (type a city); "Same as the company (UTC+02:00)", then the zones as
  "(UTC+01:00) Berlin".
- **Date format** (MP08): Same as the company (16 Dec 2026) · 16 Dec 2026 · 16/12/2026 · 12/16/2026 · 2026-12-16.
  Menu 300 wide.
- **Time format**: Same as the company · 24-hour · 12-hour. **Week starts on**: Same as the company · Monday · Sunday ·
  Saturday.

### Birthday (MP01, MP25)
- "Show my birthday to colleagues" / "The day and month" — switch.
- "Show the year too" — switch, **only while the first one is on** (MP25: off → the row goes).
- The Home header colour / light-dark choice is **not here**; it stays in Edit home.

### Delegate approvals (MP01, MP06, MP07, MP25)
- "Delegate my approvals while I’m on leave" — switch.
- "Delegate to" / "While you are on leave, requests waiting on you also go to this person" — a person picker 240 wide
  (avatar 22 + name). One person for every leave; **no dates**. The menu (MP06): the field is the search, the line
  manager first with "· line manager", then people A–Z; the picked one ticked.
- Switch off → the "Delegate to" row goes (MP25).
- "Delegated to you" (MP07): when somebody's approvals come to you now, a sub-label "Delegated to you" and one row per
  person: avatar, name, their leave dates, a green "In force now" pill.

### Notifications (MP01, MP25)
A grid: the category with its one-line description | "In the app" | "By email" (columns 76 each, headers 12/16 500
grey, centred). Rows 58, hairline between.

| Category | Line | In the app | By email |
|---|---|---|---|
| Approvals | Requests that wait for your answer, and answers to yours | switch | switch |
| Tasks | Tasks given to you and reminders about them | switch | switch |
| Documents | Documents to sign, requested from you or about to expire | switch | switch |
| Org changes | A new manager, team or job — yours or your people’s | switch | switch |
| Policies | Time off balances and public holidays | switch | switch |
| Company news | New posts in Company hub | switch | switch |
| System | Login security, and things noddo could not do for you | "Always on" across both columns | |

- Only **System** is always on. Tasks can be switched off (decided by Ulia).
- A category the company locked: "Managed by your organization" with a lock icon (SquareLock02 14) across both columns,
  no switches (MP25).
- Switching "In the app" off also switches "By email" off (MP25, Company news).
- Under the grid, after a hairline: "Daily email" / "Updates that don’t need you right away come in one email a day, on
  working days" — an hour field "At 9:00" (100 wide) + switch. The hour menu (MP05) has all 24 hours, opens upward,
  scrolls, opens at the picked hour. Switch off → the hour field goes (MP25).
- Slack is not drawn; it is added here later.

### Calendar (MP01, MP11, MP12, MP24)
- "Your time off in your own calendar" / "It shows up next to your meetings and follows every change".
- Two switches close together (rows 36): "Add my team’s time off", "Add public holidays".
- The link: a read-only field (Link02 icon + the link) + primary "Copy link" (Copy01 icon). Pressing it copies and shows
  "✓ Link copied" beside the title for a moment (MP11), like "Saved".
- Under it, 13/18 grey: "Anyone with this link can see what’s in it." + text button "Reset link" (confirm, MP24).
- The instruction block (radius 14, `--accent` 4 % on white, padding 20 24 22): a segmented switch Google Calendar ·
  Outlook · Apple Calendar, each with its real logo 16 (the picked tab white with a light shadow, 600). Then three
  numbered steps (number in a 20 accent circle) for the picked app; for Google one note under step 3. Then, after a
  hairline, the AI tip with the AiMagic icon.
- The calendar is connected by the link for now; connecting by a button is a later task (TASKS T-9).

### Ways to log in (MP01, MP13–MP16)
- Password (LockPassword icon) — "Change password" (MP13). With no password: "You have no password. Set one to log in
  without Google." + "Set a password" (MP15, MP16).
- Each connected provider with its real logo 20, the account under the name, "Disconnect" (MP14). A provider the company
  doesn't offer is not shown at all (no Microsoft row when Microsoft isn't on).
- When a provider is the only way in, its Disconnect is **left out** (not disabled) and the line says
  "anna.brown@acme.com · your only way to log in" (MP15).

### Password rules (MP13, MP16, MP40, MP41)
Under every new-password field, from the start, four lines 13/18 `--text-secondary`, 4 apart: "At least 8 characters",
"A capital letter", "A number", "A symbol". Each starts with an icon 14: red Cancel01 (`--danger`) while not met,
green Tick02 (`--success`) once met — updating as the person types. No other password error. A wrong current password:
field error under the field (Alert02 14 + 12/16 `--danger-text`, red border): "That password doesn’t match. Try again."

### Two-step login (MP01, MP17–MP22, MP37–MP39, MP49, MP51)
- Off: "Authenticator app", grey "Off" pill, "Set up".
- Set up = one simple window in three steps (MP17 password → MP18 QR + code → MP19 backup codes).
- On (MP20): "Authenticator app" / "8 backup codes left", green "On" pill, "New backup codes", "Switch off" (red text,
  secondary). Under it "Remembered devices" (12/16 500 grey) and one row per device with "Forget".
- The company requires it (MP22): the line under "Authenticator app" says so; once it is on, there is no Switch off.
- Wrong code on Turn on (MP37): red field + "That code doesn’t match. Check the time on your phone and try again."
- "Can’t scan? Enter a key instead" (MP38): "Enter this key in the app instead:", the key in groups of four on Mist
  (radius 10, 44 high, monospace 15/22 500) with Copy, a link "Scan a QR code instead", then the code field.
- Done without the tick (MP39): the box gets a red border and "Tick this once you have saved the codes." under it.
- New backup codes (MP49): the same window, title "New backup codes", line "The old codes no longer work. Keep these
  somewhere safe — each one logs you in once. They are not shown again."
- Forget all (MP51): a text button right of "Remembered devices", only with two or more devices; acts at once.

### Single sign-on (MP09, MP10, MP42) — only in a company that has it
Between Two-step login and Logged-in sessions. Okta logo 20, "Okta" / "Log in with Okta as well as your password",
"Connect Okta" (goes to Okta and back). Connected: the account under the name and a green "Connected" pill.
Back without connecting (MP42): error toast "We couldn’t connect Okta" with the action "Try again".

### Logged-in sessions (MP01, MP26)
One row per browser: device icon (Laptop / SmartPhone01 / Computer, AiMagic for an outside AI client), "{browser} on
{system}" / "Active now" or "Last active {when}"; this browser gets the green "This browser" pill, the others
"Log out". Then "Log out everywhere else" (MP23). The list never folds.

### Toasts
SPEC § 13.7: white, 1 px border, level 2, radius 10, bottom-left 24 from the sidebar, round status icon 20 (green
`--success` with Tick02 for success, red `--danger` with Cancel01 for errors), one text action at most, no period.
Words: "Google disconnected", "Calendar link reset", "We couldn’t connect Okta" + Try again, "Couldn’t save the {thing}" + Retry.

### Windows
- Simple window (MP13, MP16–MP20 steps): 520 wide, radius 24, padding 32, title Inter Tight 22/30 600 −0.015em
  (`DialogContent frame="simple"`, DESIGN_SYSTEM § 7); description 14/20 `--text-secondary`, 8 under the title;
  fields 24 under it, 16 apart, label 13/18 500 `--text-secondary`; buttons right, 28 above, Cancel secondary + one
  primary. Password fields have the View icon (show password) on the right.
- Confirm (MP14, MP21, MP23, MP24): `ConfirmActionModal` 400, radius 20, padding 24, title 18/26 600. Red fill only
  where something is lost (Disconnect, Switch off, Reset link); Log out everywhere else is primary (nothing is lost).
- Every window opens centred over the scrim (`--scrim`).

## States
| State | What the reader sees | Image |
|---|---|---|
| Loading | Back link and title at once; the sheet with four parts as grey shapes (`--gray-100`) | MP27 |
| Empty (nothing yet) | Not possible — every part has values (company defaults). Parts with nothing in them (no SSO in the company, no "Delegated to you") are simply not shown | MP01 |
| No results | Time zone / Delegate to search with no match: inside the menu the no-results-s scene (96 × 60, accent ring), "Nothing called “{query}”" 14/20 600, "Try a different word." 13/18 grey (the product NoResults words, word for word) | MP33, MP34 |
| Error (could not load) | The product's ErrorState centred in the page area, the approved pattern word for word: "We couldn’t load your preferences" / "Nothing is lost. Try again in a moment." + "Try again" (as "We couldn’t load the documents"); the something-broke scene M (200 × 125, no baseline) centred in the whole main area under the title | MP32 |
| A change didn't save | The control goes back to the old value; error toast "Couldn’t save the {thing}" + Retry, bottom-left 24 from the sidebar (SPEC § 13.7) | MP28 |
| No permission | An admin acting as somebody else: Ways to log in says "Not shown while you act as somebody else."; Two-step login and Logged-in sessions are not shown | MP29 |
| Normal | The whole page | MP01 |
| Long content | Seven sessions; a long email on one line with …; a long name in Delegate to on one line with … | MP26, MP35 |
| Nobody to delegate to | The menu says "Nobody to pick yet" / "Add people to the company first." | MP50 |
| The delegate left the company | The choice is cleared ("Pick a person"); an inline alert above it (status-pending bg + Alert02 16, 13/18): "Peter Clark has left the company. Pick someone else, or your approvals wait for you while you’re away." | MP36 |
| A delegate on leave | In the menu "· on leave until 4 Jan" in grey; can still be picked | MP35 |
| Things switched off | Birthday off, delegation off, a category off in the app, daily email off, a category locked | MP25 |
| Single sign-on company | One more part | MP09, MP10 |
| Narrow window | 1470 × 956 and 1440 × 932: the same sheet, centred | MP30, MP45 |
| 1440 × 932 with the AI panel | The main area is 960: the sheet fills it with 32 each side, padding 8 28, and each part becomes one column — name and icon on top, controls 16 under them | MP46 |
| AI panel open | The page gets 1230, the sheet keeps 920 | MP31 |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Pick a language / zone / format / week start | Language and time | Saved at once, "✓ Saved" beside the title for ~2 s | No |
| Any switch | Birthday, Delegate, Notifications, Calendar | Saved at once, "✓ Saved" | No |
| Pick the daily email hour | Notifications | Saved at once | No |
| Pick "Delegate to" | Delegate approvals | Saved at once | No |
| Copy link | Calendar | Copies the link, "✓ Link copied" beside the title | No |
| Reset link | Calendar | MP24; then a new link in the field, success toast "Calendar link reset" (MP44) | Yes |
| Change password | Ways to log in | MP13; after it the person is logged out everywhere and logs in again | In the window |
| Set a password | Ways to log in (no password) | MP16 | In the window |
| Disconnect {provider} | Ways to log in | MP14; the row goes; success toast "Google disconnected" (MP43) | Yes |
| Set up two-step login | Two-step login | MP17 → MP18 → MP19 → MP20 | In the window |
| New backup codes | Two-step login (on) | The codes window (MP19) with new codes; "The old codes no longer work." | No |
| Switch off | Two-step login (on) | MP21 | Yes |
| Forget (device) | Remembered devices | The row goes | No |
| Forget all | Remembered devices (2+) | All rows go | No |
| Connect Okta | Single sign-on | Goes to Okta and back; MP10 | No |
| Log out (session) | Logged-in sessions | The row goes; the product’s existing toast for this | No |
| Log out everywhere else | Logged-in sessions | MP23 | Yes |
| ‹ Home | Top | Home | — |

Buttons are never disabled. Pressing Done in MP19 without the tick shows "Tick this once you have saved the codes."
under the tick (auth.json mfa.backupCodes.confirmSaved). Turn on (MP18) with a wrong code: the field error the product
already has for the authenticator, word for word: "That code doesn’t match. Check the time on your phone and try again."

## Words
Every string is in `words.md`. The windows reuse the product's own wording (messages/en/auth.json: changePassword,
signIn, mfa, sessions; notifications.json preferences) word for word, except where words.md marks a change.

## Values
Every value above names its SPEC / DESIGN_SYSTEM section or is measured in `measurements/`. Colours: Wine accent
(`data-accent="wine"`). Icons: Hugeicons Stroke Rounded, stroke 1.75 — the full list with frames is
`icons/icons-used.json`. Logos are images (`export/assets/logos/`): Google (the product's own
`public/brand/providers/google.png`), Okta, Google Calendar, Outlook Calendar, Apple.

## Changes to SPEC
- **Page header without an action** (this page only): the rule "page header always has an action top-right" does not
  apply — approved as drawn.
- **Sheet layout**: a settings page as one 920 card with parts as two-column rows (260 | rest). New page pattern, not a
  new component — built from Card, Select, Switch, Button, Pill.
- **"✓ Saved" / "✓ Link copied" beside the page title** (13/18 400 `--text-tertiary`, Tick02 14) instead of a toast for
  autosave on this page — approved as drawn.
- **Instruction block** (Calendar): `--accent` 4 % tint on white, radius 14 — approved as drawn.

## New components
- **Segmented switch with logos** (Calendar instruction) — the product's segmented control (Mist track, radius 10, tabs
  32, picked white with `0 1px 3px rgba(11,11,12,.12)`) with a 16 logo before each label. Only here for now.
- **Numbered steps** — 20 accent circle with the number 11/600 white, text 14/20, gap 10, steps 14 apart.

## Open questions
None.

---

## Built
Built 2026-12-18 at `/preferences`, walked, and laid over the frames at 1710, 1470 and 1440. What differs:

- **Notifications — a category that only asks you to act has no switches** (today: Tasks). It reads "Always on", as
  System does. Why, and what it changes in MP07 and MP08: `QUESTIONS.md` Q-108.
- **Password — one rule line, not four.** "At least 12 characters": grey while the field is empty, red while what is
  typed is too short, green with the tick once met. The product has no capital / number / symbol rule. Why: `QUESTIONS.md` Q-108.
- **"Remove password" is kept** beside "Change password" while another way to log in exists — it is built and no frame
  shows where it goes (Q-110).
- **Time zone** is the field the welcome already uses: a searchable list written as offsets with the city names found
  by typing; the closed field reads "(UTC+01:00) Berlin", not "Vilnius, UTC+02:00" (Q-109).
- **Date format changes numeric dates.** A date written with a month name ("16 Dec") stays in words in the chosen
  order; picking "16 Dec 2026" makes the numeric cells words too.
- **"Add my team’s time off"** adds the approved time off of everybody in the person's teams, as "Name — time off".
- **Daily email** defaults to 8:00 (the frame shows 9:00); the hour is written in the person's own time format.
- **Delegate picker** is the product's person picker; "· line manager" is shown on the chosen value, not in the list,
  and the list does not say who is on leave (Q-109).
- **Sessions** show a phone, a laptop (macOS) or a computer, read off the browser; an outside AI client gets AiMagic.
- **Two-step login** windows keep their built look (they were built before this package); only the row changed.
- **Single sign-on** failure is a card with "Try again"; the row's logo is drawn for Okta, Google and Microsoft.
- **Apple Calendar steps** were not in `words.md`: "In Calendar, open File and pick “New Calendar Subscription”",
  "Paste the link and press “Subscribe”" (Q-109).
- **The calendar link** is the product's existing one: `…/api/calendar-feeds/ics/<long secret>.ics`, with no name in
  it — a link with a name and a five-character secret could be guessed.
- **1440 with the AI panel**: the sheet goes to one column by its own width, not by the window's.
- **Images of the real screen:** in `built/`: MP01 at 1440 and 1710; MP02 at 1710, on the sample company.
