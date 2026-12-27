---
status: built
screen: forms-send
owner: Ulia
updated: 2026-12-15
---

# Send a form

## What it is for
The admin chooses who gets the form, an optional due date and message, and whether answers are anonymous — and sends it.

## Where it lives
A centred window (no side panel) over the page it was opened from: the editor's Send, a card's Send, Sent › Send a form, a profile's Forms tab › Send a form (then that person is already in "To").

This window is the product's style model for windows (roomy, soft, few hints) — the look, not its sizes.

## Layout
(`components/send-window.md`, `measurements/forms-send/T1-Send-window.md`)
1. Title "Send {form name}" and ×.
2. **To**: the product's people field "Add people" (the field itself is the search), and beside it two pill buttons: **Everyone** (`UserGroupIcon`) and **Filter** (`FilterHorizontalIcon`). Nobody is chosen at the start.
   - **Filter** opens the product's condition builder (people-filter, H14) right under the buttons, as wide as the window's fields: "[Field ▾] is [value ▾]" · "+ Add a condition" · Reset (left) · Apply (right) (T2).
   - Chosen people show as chips with avatars; a filter shows as a chip "{Field}: {value}"; "Clear all" on the right. Under the field: "**{n} people** get the form · See who" (T3).
3. **Due by** (optional): the product's date picker; placeholder "Pick a date".
4. **Message** (optional): "A few words for the people who get the form".
5. **Anonymous answers** — a checkbox with the hint "You see the answers, not who gave them."
6. Footer, right: **Cancel** · **Send** (`SentIcon`). With people chosen the button reads "Send to {n} people" / "Send to 1 person".

"(optional)" stays on these two labels as drawn; the window has no required star.

## States
| State | What the reader sees | Image |
|---|---|---|
| Empty | Nobody chosen | T1 |
| Filter open | The condition builder under the buttons | T2 |
| Filled | Chips, count, date, message | T3 |
| Sent | The window closes; toast "Form sent to {n} people" / "Form sent to {first name}" + Undo | T4 |
| Send pressed with nobody chosen | The To field gets the error border; under it "Add at least one person" with the alert icon. The window stays open | D2 |
| Everyone chosen | One chip "Everyone" in the field; "**{n} people** get the form · See who"; the button reads "Send to {n} people" | D7 |
| noddo AI open | The window stays centred in the narrowed page | T1-…-ai |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Everyone | To | Everyone active in the company is chosen, shown as one chip "Everyone" (D7) | No |
| Send | Footer | Held on the server for the Undo time, then: each person gets an Inbox task and the email (`forms-emails` E1). A new row appears in Sent | No |
| Undo | Toast | Nothing is sent | No |
| Cancel / × | | Closes, nothing kept | No |

**Anonymous sendings** never show who answered what: no People tab names next to answers, no person window, and they never appear on anyone's profile Forms tab. Who has and hasn't answered is still known (for reminders).

## Words
See `words.md`.

## Changes to SPEC
None (the filter, people field and date picker are the product's own).

---

## Built
Built 15 Dec, walked in the app.
- **Where to see it:** any Send (a card's ⋯, the editor, Sent's Send a form, a profile). Code:
  `components/modules/forms/send/`.
- The message takes profile fields after "/": only those everybody chosen has. Send stays pressable while one is
  missing and says which.
- **Differs from the design:** Everyone stands alone — picking it clears people and filters, and the reverse. Filter
  chips sit on their own row under To. Enter does not send (it would, from the filter builder or the people search).
  The toast's count comes from the preview.

---

# 15 Dec 2026 — Send — additions to the 14 Dec spec

Added 15 Dec 2026 — approved by Ulia (board "Forms", page "★ New — for review"). Two windows that were missing.
- Closing a filled window asks *Discard changes?*: a Save there would send the form.

## P1 · "Send a form": pick which one
Where: the **Send a form** button on the Sent tab and on a person's profile Forms tab (there the person is already filled in as the recipient).
- Window "Send a form" (the Send window's style, 14 Dec): the field on top **is the search** ("Search forms"); under it the company's forms A–Z, each row: the form's icon in its colour, the name, the category on the right in `--text-tertiary`. The list scrolls inside the window.
- Click a row → the Send window T1 for that form (14 Dec), with a back arrow to this list.
- Footer: Cancel only (a row click is the action).
- Archived forms are not listed. Nothing matches → one line in the list's place: "No forms match “{query}”".

## P2 · "See who"
Where: the link "See who" in the Send window when the recipients are a team, a filter or Everyone.
- The window's body becomes the list: title "{n} people get the form", a search field, people A–Z (avatar, name, team). It scrolls inside the window.
- **Back** (secondary, in the footer) returns to the Send window with everything typed kept.

## States
| State | Image |
|---|---|
| Pick a form | P1 |
| See who | P2 |
| Loading the lists | the product's row skeletons |

Words: `words.md`. Changes to SPEC: none.

15 Dec corrections built: See who is the window's body (title, search, people A–Z with team, Back keeps what was typed); the picker shows each form's category on the right and leaves archived forms out.
