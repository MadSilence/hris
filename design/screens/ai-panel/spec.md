---
status: built
screen: ai-panel
owner: Ulia
updated: 2026-12-09
---

# The AI panel on the right, the tab that opens it, "Ask noddo" on a selection

All frames 1710 × 1112, drawn on the People page as an example. Approved by Ulia 8 Dec 2026.

> The People list behind the open panel follows the standard in `5-page-with-panel-open/` (all seven columns, pulled closer — as STD-S2b).

## What it is for
noddo next to any page: ask about what is on the page, find something, or have an action drafted — without leaving the page.

## Where it lives
Every page of the app (not the Chat screen, not the Automations editor canvas, not login). Opened by the tab on the right edge, by ⌘J, or by "Ask noddo" in a selection bar.

## The tab (EH-1 … EH-5)
| State | Look | Image |
|---|---|---|
| Closed | half-pill 30 × 80 on the right edge of the window, vertically centred; radius 40 0 0 40; white; 1 px `--gray-100` on three sides; shadow -4px 0 14px rgba(11,11,12,.08); spark `AiMagicIcon` 18 in `--accent-text` | EH-1 |
| Hover | `--surface-mist` fill, tooltip "Ask noddo ⌘J" | EH-2 |
| Keyboard focus | 2 px accent ring | EH-3 |
| Open | on the panel's left edge (left -30): fill #F6F1F3, border #EBDDE2, chevron › (`ArrowRightIcon` 16) in `--accent-text` | EH-4 |
| Open, hover | a slightly stronger tint, tooltip "Hide noddo ⌘J" | EH-5 |
Not draggable. The panel slides out right to left and pushes the page; a click on the tab pushes it back.

## The panel
- Docked right, full height, white, 1 px `--border-divider` on its left. **Width by window: 480 (≥ 1600) · 400 (1360–1599) · 360 (< 1360).** Not resizable.
- **Header** (56 high, 1 px divider under it, padding 0 12 0 20): spark 20; the chat's name 15/22 600, plain text — **a click renames the chat in place** (the name becomes a field 32 high, radius 8, 1 px accent border + the soft ring, the text selected; Enter saves, Esc cancels — D5); a long name fades at the end, the full name on hover (P16). On the right three icon buttons, 36 each: **Your chats** (`HistoryIcon`), **New chat** (`BubbleChatAddIcon`), **Open in Chat** (`ArrowUpRight01Icon`; tooltip "Open in Chat" — D4). No hide icon.
- **Your chats** (D3): the history button opens the list right in the panel, under the button, aligned to the panel's right edge; the button is lit (`--surface-mist`) while it is open. A search field on top, then the chats — the open one marked, each with its tab icon and day (Today, Fri, 24 Nov). The list scrolls inside. No "All chats" link.
- **Messages**: the person's message — a bubble on `--surface-mist`, radius 16 16 4 16, padding 10 14, right-aligned; noddo's answer — plain text with the small noddo mark, people as rows (photo, name, policy dot + what, dates), a link button to the page where it lives ("Open in Calendar"); under an answer: Copy · Ask again · Good answer · Bad answer.
- **The field** (447 × 88 at 480; 16 from the panel's edges; 1 px `--border-field`, radius 18, padding 8 8 8 14): row 1 the context chip ("About: People · 20" — `--accent-subtle`, 24 high, radius 6, with ×); row 2 the spark, the placeholder "Ask, search or tell noddo what to do" 14/20, **"+"** (attach, 40), **microphone** (40), **Send** (40, radius 12, accent).

## States
| State | What the reader sees | Image |
|---|---|---|
| Closed | the page full width, the tab on the edge | P01 |
| New chat | "Recent chats" — the three latest, at the top; at the bottom, above the field: "Ask about People", "noddo sees this page — the list, the filters and what you select.", three ideas for this page | P02 |
| Typing | the field grows up to 6 lines; Shift + Enter for a new line | P03 |
| Working | the noddo ring and what it is doing now ("Checking time off for 6 people in Design"), skeleton lines; Send becomes **Stop** in the accent colour | P04 |
| Answer | text, people as rows, a link, the four small actions | P05 |
| An action drafted | "Drafted by AI — review before sending", To / In, the text, **Edit** (opens it as a form) and **Send**. Nothing happens until Send | P06 |
| Done | the draft becomes a record: "Sent to {Full name}'s Inbox · 14:32" and the text | P07 |
| Long chat, scrolled up | the text fades above the field; a round arrow goes back to the latest message | P08 |
| Voice | words appear in the field as the person speaks; ✓ keeps them to edit, × drops them; never sends by itself | P09 |
| A file | "+" or drop on the panel; a chip in the field, then in the message; a long file name is cut in the middle | P10 |
| Rows selected | chip "About: 3 people selected" | P11 |
| The person goes to another page | the chat stays; a thin line "Now on Agents & flows"; the chip changes to that page | P12 |
| Error | "We couldn't get an answer. Your question is kept." + **Try again** | P13 |
| No access | a grey lock, "You can't see other people's pay, so I can't answer this." Never shows or hints at the data, never names who has access | P14 |
| Cannot do | says so and gives the link to where the person can do it | P15 |
| Long chat name | fades at the end | P16 |
| Header | name, Your chats, New chat, Open in Chat (tooltip "Your chats" shown) | D2 |
| Your chats open | search + the list | D3 |
| Open in Chat, hover | tooltip "Open in Chat" | D4 |
| Rename | the name as a field, text selected | D5 |

## "Ask noddo" on a selection (G1, G2)
- **G1**: rows picked with the checkbox → the list's selection bar (48 high) gets, after a 1 × 20 divider, **Ask noddo** — a ghost button 32 high, 13/20 500, `AiMagicIcon` 16, accent text. The other actions in the bar are the ones that list already has.
- **G2**: a click opens the panel with the chip "About: 3 people selected" and ideas that fit the selection. Deselecting returns the chip to the page.
- Product-wide: every list with a selection bar (`../RULES.md` § 4).

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Open / hide | the tab, ⌘J | the panel slides; the page gets narrower or wider (`5-page-with-panel-open/`) | — |
| New chat | header | an empty chat about this page | — |
| Your chats | header | opens the list of chats in the panel; a click on a chat switches to it | — |
| Rename | a click on the chat's name | the name becomes a field; Enter saves, Esc cancels | no |
| Open in Chat | header (arrow up-right) | the same chat on the Chat screen; the panel closes | — |
| Send (in a draft) | the draft card | does the action; the card becomes a record | the press itself is the confirmation |
| Stop | the field while working | stops; what was written stays | — |

## Words
`words.md` (the People page behind the panel is sample data; the panel's own strings are listed per frame).

## Values
`measurements/` — every element with tokens and Hugeicons names.

## Changes to SPEC
- The tab (EH) — **new component**.
- The AI field with chip, "+", microphone, Send — **new component**, used wherever AI takes input.
- The draft card and the record line — **new**.

## Open questions
`../QUESTIONS.md` 1, 2, 11.

---

## Built
- **Where to see it:** any page but a canvas and `/chat` — the tab on the right edge, or ⌘J / Ctrl+J. Answers are
  "not connected" until the model is wired; `NEXT_PUBLIC_ASSISTANT_PREVIEW=1` (development only) plays the drawn
  answers. Code: `components/modules/assistant/`.
- **Differs from the design:** "Ask noddo" is on the People table and both document lists; Trash and "who agreed"
  have no selection bar yet. A context chip names the page by words only — noddo receives no data until the model
  exists. Chats are kept in the browser, per person.
- **Images of the real screen:** the screens are walked; images are owed to the designers.
