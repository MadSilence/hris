# Product-wide rules — new or changed in this package (9 Dec 2026)

All approved by Ulia. Where a rule replaces an older one, the older one is named.

## 1. The sidebar
Frame: `1-sidebar/`. Groups and order:
- (no label) **Home**, **Chat**
- Personal: **Inbox**, **Tasks**
- Company: **Organization**, **Calendar**, **Attendance**, **Salary**, **Company hub**, **Documents**, **Lifecycle**, **Reviews**, **Reports**, **Agents & flows**
- bottom: **Settings**, then the person.

Changes against what is built: **Salary** added after Attendance (own permission; without it no item); **Processes → Lifecycle**; **Automations → Agents & flows** (the last item of Company). Icons as built. The product words change everywhere with them: page titles, breadcrumbs, empty states, emails.

## 2. The way into AI is a tab on the right edge — not a button in the page header
Replaces the "✦ AI" button at the end of every page header. **Remove that button from every page.** Frames: `4-ai-panel/` EH-1 … EH-5.
- A half-pill 30 wide × 80 high, vertically centred on the right edge of the window; radius 40 0 0 40; white; 1 px `--gray-100` border on its three outer sides; shadow `-4px 0 14px rgba(11,11,12,.08)`; inside the spark (`AiMagicIcon`, 18) in `--accent-text`.
- Hover: Mist fill + the ordinary tooltip "Ask noddo ⌘J". Nothing slides out on hover.
- Keyboard focus: the usual 2 px accent ring.
- Click or ⌘J: the AI panel slides out from the right to the left and pushes the page.
- While the panel is open the tab rides on the panel's left edge: fill `#F6F1F3` (`--accent-muted`), border `#EBDDE2`, a chevron › in `--accent-text`; hover a little stronger + tooltip "Hide noddo ⌘J"; a click pushes the panel back.
- On every page of the app. **Not** on the Chat screen (the whole page is AI), not on the Automations editor canvas (it keeps its own AI in the tool stack, untouched) and not on login screens.
- The tab is not draggable up or down.
- The bottom-right corner still belongs to the Support button; with the panel open the Support button sits 24 from the panel's left edge.

## 3. The AI panel
Frames: `4-ai-panel/` P01 … P16, D2, D3.
- Opens on the right of any page and **pushes the page, never covers it**. The main sidebar stays as it was.
- **Width follows the window** (replaces "always 480"): **480** at 1600 and wider · **400** at 1360–1599 · **360** under 1360. The person cannot resize it; no grab handle.
- Header: the spark; the chat's name — plain text, **a click on it renames the chat in place** (Enter saves, Esc cancels; D5); on the right three icon buttons: **Your chats** (`HistoryIcon` — opens the list of chats right in the panel: search on top, the list scrolls inside; D3), **New chat** (chat bubble with a plus), **Open in Chat** (`ArrowUpRight01Icon`, tooltip "Open in Chat" — opens the same chat on the Chat screen; the panel closes; D4). **No hide icon** — the tab hides the panel. There is no "All chats" link anywhere in the panel.
- A new chat shows the three latest chats at the top ("Recent chats"), and the ideas for the page above the field (P02).
- The field: the context chip ("About: People · 20"), the placeholder, **"+" (attach a file) and the microphone**, Send. The same field wherever AI takes input: the panel, the Chat screen, New agent or flow, the empty Agents & flows, the Automations editor's AI window. Home's box keeps its own built look and gets "+" and the microphone only when expanded.
- While it works, Send becomes **Stop, in the accent colour** (not black).
- Errors are calm: a short line in the answer's place and "Try again"; no red blocks.
- noddo never names who has access to something the person cannot see — a grey lock and a plain sentence (P14).
- One "+" on a screen means one thing: the header uses the chat-bubble-with-plus for "New chat", the field uses "+" for "Attach a file". An arrow up-right always means "this takes you to another screen".

## 4. "Ask noddo" in every selection bar
Frames: `4-ai-panel/` G1, G2.
Wherever rows are picked with the checkbox on the left and a selection bar appears — People, Documents (the section and the profile tab), Salary, Tasks, any list that has or gets selection — the bar has **"Ask noddo"** (spark icon), placed as on G1. A click opens the AI panel with the chip **"About: 3 people selected"** (the count and the noun of that list: "2 documents selected") and ideas that fit the selection. noddo then works on exactly those rows.

## 5. A page while the AI panel is open — the standard
Folder `5-page-with-panel-open/` (`STANDARD.md`). In short: nothing is removed, nothing is cut without a scroll to reach it, nothing jumps; every block on a page is one of six kinds and each kind has one move.
**From now on every screen from design comes in two forms — normal and with the panel open — and its spec names the kind and the smallest width of each block.**

## 6. One icon, one meaning on a screen
The same icon never means two different things on one screen.

## 7. Long file and document names are cut in the middle
Keep the start and the last characters — "Employment contract – Ann…final v3.pdf" — so versions and endings stay visible; the full name on hover. Everywhere a file or document name can be cut: Documents lists, chips in AI fields, attachments, pickers, dialogs. Chat names and other titles still fade at the end (P16).

## 8. Words
- **Templates** — never "Library". Tabs of Agents & flows: **Mine · Company · Templates**, then **Activity**.
- **Agent** = a flow with an AI step (reads, writes, compares, suggests). **Flow** = works by rules. One engine. On cards and templates the kind shows as a small mark: "✦ Agent" / "Flow".
- **Open in Calendar**, **Open in Documents**, **Open in Chat** — the same pattern for every "see it where it lives" link.
- The word "nod" is marketing only; it never appears in the interface.

## 9. Do not oversaturate the product with AI
One way in — the tab — is enough where a page does not need its own. **Home keeps its AI box** — it is the quick launcher (search, quick actions, ask), not a second chat. **Company hub loses its AI box** (plain search; see FIXES). **The Automations editor keeps its AI** in the tool stack exactly as built (only "+" and the microphone are added to its field).
