---
status: built
screen: settings-subscription
owner: Ulia
updated: 2026-12-31
---

# Settings › Subscription

Added 2026-12-31 — approved by Ulia (every frame here has a green Done on board "noddo · Settings").

## What it is for
The owner sees how the trial is going, gets help, and turns the company live.

## Where it lives
Settings › Company › Subscription.

## Layout
Direction B: a soft block on top (days left tile + "Your trial runs until {date}" + one line), then one sheet with sections Go live · Usage · Help.
- Go live has its own sheet row with the **primary (accent)** button "Go live"; the top block carries only the trial's own action.
- Usage: Days "1 of 14 used", Assistant credits "0 of 500 used" with thin bars.
- Help: your person at noddo (avatar, name, "Your person at noddo"), Write a message · Book a call, one line under.
- Last 5 days: the block turns wine and offers more time. Call booked: the date in the tile, no "Ask for more time". Note sent: the person, the note quoted, a call still possible. Days added: green block until "Got it"; bars show the added part. Trial ended: everything stays, read-only; more time or go live. Waiting for activation, removing sample data (progress), live (nothing of the trial left, only your person at noddo), going live stopped part of the way.

Rules for every Settings page (Ulia, 17–31 Dec):
- Settings pages never autosave. Save is always shown and just says "Save"; saving shows the nodding ring inside the button, then "All changes are saved." beside it.
- Top-left is the nested trail of the whole path (Settings › …); Settings titles keep their own big custom size in the accent colour — never resize them.
- Every button that creates something starts with the plus icon (add-01). Every dropdown field is its own search.
- Windows open centred and close with the × only — no Cancel button (WX-1 in FIXES.md); × / Esc / a click outside closes at once, no "Save your changes?" on top of a window.
- Success toasts: green check, no period.
- Empty, nothing-found and error states sit in the centre of the free area (of the page or of the sheet, as drawn). "Couldn't load": only the message, and Try again is the primary (accent) button.
- View only: the page as is without the actions the person can't do (never a disabled button); values as text, field names lighter (tertiary) than values.
- With the AI panel open the content re-centres in the space left; widgets never stretch.
- Lists: one header row with column names written once; hairline rows, no line above the first row or under the last.

## States
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/settings-subscription/`, every element measured in `../../measurements/settings-subscription/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| SU2-Hero | Free trial — more than 5 days left: a calm grey block, nothing to do | `images/SU2-Hero.png` |
| SUB2-Last5 | Last 5 days — the block turns wine and offers more time | `images/SUB2-Last5.png` |
| SUB3-Call | A call is booked — the date in the tile; no “Ask for more time” anywhere | `images/SUB3-Call.png` |
| SUB4-Note | A note is sent — the person, the note quoted, a call still possible | `images/SUB4-Note.png` |
| SUB5-Extended | Days added — green block until “Got it”; the bars show the added part | `images/SUB5-Extended.png` |
| SUB6-Ended | Trial ended — everything is still there, read-only; more time or go live | `images/SUB6-Ended.png` |
| SUB7-Waiting | Go live asked — waiting for noddo to activate | `images/SUB7-Waiting.png` |
| SUB8-Removing | Activated — the sample data is being removed | `images/SUB8-Removing.png` |
| SUB9-Live | Live — nothing of the trial left; only your person at noddo | `images/SUB9-Live.png` |
| SUB10-Stopped | Going live stopped part of the way | `images/SUB10-Stopped.png` |
| SUB11-Loading | Loading | `images/SUB11-Loading.png` |
| SUB12-Error | Couldn’t load | `images/SUB12-Error.png` |
| SUB13-AIPanel | Subscription — AI panel open | `images/SUB13-AIPanel.png` |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Go live | Go live row | asks noddo to activate (SUB7), then sample data is removed (SUB8), then live (SUB9) | yes — as drawn |
| Ask for more time / Book a call / Write a message | block, Help | as drawn on SUB2–SUB5 | no |

## Words
Every string: `words.md`. Reuse word for word.

## Values
In `measurements/` with their tokens; spec wins over export, measurements win over pictures. Frames are 1710×1112 (MacBook Air 15); tall frames are whole pages. Check at 1440×932 and 1470×956 too.

## Changes to SPEC
New words (not in the product yet): "Activated. Your own set-up stays as you chose.", "Your company is live" + "Questions or a hand with setup? Write or book a call anytime.", "Nothing you kept is lost. We’re on it — write if you need anything."

## Open questions
None.

## Note on the sidebar in the pictures
Build with the product's real sidebar and its current order.

---

## Built
- **Where to see it:** Settings › Subscription.
- **Differs from the design:**
  - **No bar for assistant credits** until credits are counted: the number is always 0 today.
  - **Go live opens the list in place**, under its row: what is deleted whatever you choose, and what to keep. One confirmation follows, with Cancel. An empty company gets the confirmation at once.
  - **Stopped part of the way keeps Try again**, beside Write a message.
  - **Waiting says who asked and when.**
  - **A live company writes and books in the same window**, with words of its own. A call it books is not shown on the page afterwards.
  - **The tips are gone**, as in the frames.
  - **Where no call can be booked**, the lines do not name one.
- Walked in a browser at 1440 wide, not laid over its frames.
