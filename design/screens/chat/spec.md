---
status: built
screen: chat
owner: Ulia
updated: 2026-12-09
---

# Chat screen

All frames 1710 × 1112. Approved by Ulia (1–8 Dec 2026).

## What it is for
The full-page AI: every chat the person has had with noddo, wherever it started, and the place to start a new one.

## Where it lives
Sidebar › **Chat** (second item, accent text, spark icon). Also reached by the arrow "Open in Chat" in the AI panel's header and by Enter in Home's AI box. **This screen has no AI tab and no AI button** — the whole page is AI (CH1).

## Layout
Three columns: the main sidebar (240) · the **Chats column** (300, 1 px divider on its right, padding 20 10 12) · the chat (the rest, 1170 at 1710).

### Chats column (K5)
1. **New chat** row (36) with the hide-column button on its right (K5d: column hidden — the button stays at the top left of the chat area to bring it back).
2. **Search chats** row (36) — opens the search window (Q1).
3. **Pinned** (label 12/16 500 with a fold chevron).
4. **Folders** — a folder row with its count, chats inside indented.
5. **Recents** with the sort on the right: **Newest** / by tab.
   - Each chat row starts with the icon of the tab it came from (People, Reports, Documents…; a spark if it started in Chat). Long names fade at the end. ⋯ shows on hover.
   - Sorted by tab (K5b): groups People, Reports, Documents… each with its icon and count. With many chats (K5e): each group shows its 3 newest and "Show all 30"; every group folds.
6. ⋯ on a chat (K5c): **Pin · Rename · Move to folder** (sub-list of folders + **New folder**) **· Delete**.

### The chat
- Header: the chat's name (renamed in place by a click — K5d) with a small tag of the tab it came from; ⋯ on the right. The name turns grey only on hover.
- Messages: the same components as the AI panel (`4-ai-panel/`), in a column 760 wide, centred.
- The field at the bottom, 760 × 88: the same field as the panel — context chip, placeholder "Ask, search or tell noddo what to do", "+", microphone, Send.

### Start (N1j)
Greeting "Good afternoon, {first name}" (Inter Tight 32/40 600), the tall field (720 × 124, radius 20, placeholder "How can noddo help you today?"), then **For you today** — up to three cards (title 14/20 600, one or two lines 13/18, a link in accent: "Review them", "Plan his first week", "Remind them"). A click on a card's link starts a ready chat.

### Search window (Q1, Q2)
"Search chats" opens a window over the screen, not a page. Before typing: recent chats. Typing: chats whose name or messages match, the match highlighted; chips filter by tab (All · Chat · People · Reports · Documents · Home); the count ("4 chats"); esc closes.

## States
| State | What the reader sees | Image |
|---|---|---|
| Normal — a chat open | three columns | K5, CH1 |
| Start, no chat open | greeting, field, For you today | N1j |
| Recents by tab | grouped | K5b, K5e |
| Chat menu | ⋯ menu with Move to folder | K5c |
| Chats column hidden; rename in the header | | K5d |
| Search | window, recent then results | Q1, Q2 |
| Loading / working / error / no access / long name of a chat | as in the AI panel: P04, P13, P14, P16 | `4-ai-panel/` |
| Empty (no chats yet) | the Start screen; the Chats column shows only New chat and Search chats | N1j |
| No results in search | **not drawn** — use the no-results pattern the ⌘K search window already has; do not invent words here, ask design if that pattern has none | — |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| New chat | Chats column | the Start screen | — |
| Pin / Rename / Move to folder / New folder | ⋯ | at once; rename in place | no |
| Delete | ⋯ | removes the chat | the product's usual delete confirmation (not redrawn here) |
| Hide the Chats column | button on its top right | the chat takes the room | — |

## Words
`words.md`.

## Values
`measurements/`. The main sidebar: `1-sidebar/`.

## Changes to SPEC
- The Chats column (rows 36, radius 8, labels 12/16 500) — **new**.
- "For you today" cards — **new**.

## Open questions
`../QUESTIONS.md` 3 (where "For you today" comes from), 4 (search over message text).

---

## Built
- **Where to see it:** `/chat` (the sidebar's Chat). Code: `components/modules/assistant/chatScreen/`.
- **Differs from the design:** a new folder is named "New folder N" and cannot be renamed — renaming a folder is not
  drawn. "For you today" shows only in the development preview: nothing produces it yet. Search looks in names and
  message text, in this browser.
- **Images of the real screen:** owed after the walk.
