---
status: built
screen: agents-and-flows
owner: Ulia
updated: 2026-12-09
---

# Agents & flows (the renamed Automations)

All frames 1710 × 1112 unless noted. Approved by Ulia 8–9 Dec 2026. Product rules behind it: `../DECISIONS-agents.md`.

## What it is for
One place for everything that runs by itself. A **flow** works by rules (today's automations). An **agent** is a flow with an AI step: it watches something and tells its person, or prepares an action for one click. A person opens the page to see what runs for them and for the company, what each one last said or did, to make a new one (by describing it, from a template, or from scratch) and to pause or change one.

## Where it lives
Sidebar › Company › **Agents & flows** (was Automations). Everyone sees **Mine** and **Templates**; **Company** needs the right to manage company agents and flows (without it the tab is not shown — AG2-ST-7). The flow editor (canvas) and run history are unchanged — as built.

## Layout — the list (AG2-A1-1)
1. Page header: title "Agents & flows" (Inter Tight 24/32 600), sub-line 14/20; **Create** (primary, 36) on the right. No AI button in the header (`RULES.md` § 2).
2. Tabs (pill bar on `--surface-mist`, height 40, padding 4): **Mine 5 · Company 12 · Templates**; a hairline; **Activity** as plain text with an icon, no pill (AG2-ACT-3); it opens the existing Activity list.
3. Search (36) and kind chips: **All · ✦ Agents · Flows**.
4. Cards, three in a row at 1710: 458 wide, gap 16, radius 16, 1 px `--border-divider`, padding 20, inner gap 12, shadow 0 1px 2px rgba(11,11,12,.05). A card never gets narrower than 280; then the row holds one fewer (see `5-page-with-panel-open/`).

### The card
- Row 1: icon tile 40 (radius 8; agent tile on `--accent-muted`), name 15/22 600 (up to two lines — AG2-ST-6), under it the kind mark 12/16 500: "✦ Agent" (`AiMagicIcon` 14, accent text) or "Flow"; on the right the status pill (24 high: **Active** green / **Paused** mist) and ⋯ (32).
- Row 2: what starts it, with its icon, 14/20 — "When time off is requested", "Every Monday, 09:00", "30 days before a contract ends".
- Row 3: the last-thing block (`--surface-canvas`, radius 10, padding 12 14): label **Last message** (agents) or **Last run** (flows) 12/16 500 + "· Today, 10:12"; a **New** dot-mark on the right when unread; the text 13/18, two lines at most.
  - Failed last run: "· failed on 4 Dec", the reason, link **See why** (AG2-ST-6).
  - Paused: "· since 12 Nov" + "Doesn't run while it's paused."
  - Paused because the owner left: "{Full name} left the company, so it can't run." + **Make me the owner** (the existing flow).
- Click on a card: an agent opens its page (AG2-B3); a flow opens as it does now.
- ⋯ : the menu the automation card has today.

## Create — "New agent or flow" (AG2-N1)
Replaces the Create menu. It is the built New automation dialog (`design/screens/automations-start`), measured live at 1710 × 1112, with these differences only:
- title **New agent or flow**;
- size **960 × 836**, centred (top 138) — three rows of templates show, a soft fade over the bottom edge of the list; never more than three rows on screen, the list scrolls inside;
- the field (912 × 106, 1 px accent border + the soft ring, radius 8, padding 12) has **"+" and the microphone** before "Draft with AI";
- heading over the templates: **Or start from a template**; chips with "All" in Ink; cards 296 wide, radius 16, padding 16; agent templates carry the "✦ Agent" mark;
- footer: **Start from scratch** (secondary, 36).
"Draft with AI" closes the dialog and opens the AI panel on the right with the text sent (AG2-F2-1). A template opens as templates do now. Start from scratch opens the editor.

## Made in the chat (AG2-F2-1 … F2-3) — the panel is `4-ai-panel/`
- **F2-1** noddo answers with a card: icon, name, "✦ Agent", a dashed **Draft** tag; rows **Watches**, **Tells you when**, **Tells you in** (a small select); footer note "To change something, just tell noddo in the chat.", **Test run** (secondary), **Turn on** (primary). The field's chip: "About: {agent name}", placeholder "Change anything — just say it".
- **F2-1b** "Tells you in" open: the places as checkable rows, one or more; Inbox unless the request named another.
- **F2-1c** Test run: a block "Test run · nothing was sent to anyone" with what it "would tell you now".
- **F2-2** after a change said in the chat: the first version folds into one line ("Team coverage · first version" ⌄), the new card shows with the changed parts marked in the accent tint.
- **F2-3** after Turn on: the card becomes a short record — "{Name} is on", one sentence of what it does, **Open in Agents & flows**. The list behind already shows it.
Nothing runs until Turn on. A new agent starts at the lowest level (decision 2).

> In F2-1 … F2-3 the list behind the open panel shows two cards in a row — that follows the standard in `5-page-with-panel-open/` (STD-S1b).

## Agent page (AG2-B3, AG2-B4)
- Header: back, icon tile 40, name (H1), status pill, "✦ Agent"; right: **Pause** (secondary; **Turn on** when paused — AG2-ST-11), ⋯.
- Left: the agent's feed in the chat look, max width 760, centred in its column: day separators, the agent's messages (people as rows, links "Open in Calendar", "Open {first name}'s request"), the person's replies as bubbles, record lines ("Changed what it watches: all teams → Design, Product" + **Undo**). At the bottom the AI field (728 × 88): chip "About: {agent name}", placeholder "Reply, or change what it watches".
- Right: the card **What it does** (360 wide, sticks while the feed scrolls): "Made in Chat · Sat, 28 Nov · by you"; Watches · Tells you when · Tells you in; the note; **Test run**.
- **AG2-B4 — one message a day** (decision 6): what the agent found during a day comes as one message with the list ("3 more documents expire in the next 30 days."); something that waits for the person's yes comes at once as its own message ("… It is waiting for you."). No per-message buttons.
- A row in a message that is a request opens the existing "request in full" dialog.

## States
| State | What the reader sees | Image |
|---|---|---|
| Loading (list) | skeleton cards, one radius 8 | AG2-ST-1 |
| Empty (nothing yet) | the built empty Automations with new words: scene M 200, "No agents or flows yet", "Tell noddo what should happen. We'll draft it.", the AI field 640 with "+" and mic and **Draft with AI**, under it round pills **Pick a template** · **Start from scratch**. No tabs, search or chips | AG2-ST-2b |
| No results (search) | no-results scene M 200, "Nothing called "{query}"", "Try a different word." No button — the field's × clears | AG2-ST-3 |
| No results (filter) | no-match scene M 200, "No flows match", "Try fewer filters.", **Clear all** | AG2-ST-4 |
| Error (could not load) | ErrorState, something-broke M 200, "We couldn't load agents and flows", "They keep running. Try again in a moment.", **Try again** (primary) | AG2-ST-5 |
| No permission | no Company tab; Mine and Templates only | AG2-ST-7 |
| Normal | list | AG2-A1-1 |
| Long content | long name on two lines, failed run, paused by a leaver | AG2-ST-6 |
| Air 13 (1440 × 932) | the same list, cards narrower | AG2-ST-12 |
| Agent page · loading | skeleton messages; the card on the right loads with it | AG2-ST-9 |
| Agent page · nothing yet | notifications scene, "Nothing to tell you yet", "It writes here when half a team is off." | AG2-ST-8 |
| Agent page · error | "We couldn't load its messages", "The agent keeps running.", **Try again** | AG2-ST-10 |
| Agent page · paused | Paused pill, **Turn on**; a line in the feed "Paused by you · Tue, 8 Dec, 17:20" | AG2-ST-11 |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Create | header | opens "New agent or flow" | — |
| Draft with AI | dialog, empty state | opens the AI panel with the text | — |
| Turn on | card in the chat; agent page when paused | the agent starts; record line in the chat | no |
| Test run | card in the chat; agent page | shows what it would send now; nothing is sent | no |
| Pause | agent page, ⋯ on a card | pauses; a line in the feed says who and when | no |
| Undo | a record line | reverts that change | no |
| Make me the owner | paused-by-leaver card | the existing flow | as built |

## Words
`words.md`. Fixed product words: Agents & flows · Mine · Company · Templates · Activity · Agent · Flow · Last message · Last run · New · Draft · Watches · Tells you when · Tells you in · Test run · Turn on · Pause.

## Values
`measurements/` for every frame. Icons: Hugeicons, stroke 1.75.

## Changes to SPEC
- The card of this list (icon tile, kind mark, last-thing block) — **new**; replaces the automation card.
- The kind mark "✦ Agent" / "Flow" — **new**, 12/16 500, icon 14.
- The agent card in the chat (Draft tag, rows, Test run / Turn on) — **new**.

## Open questions
`../QUESTIONS.md` 5–8, 10.

---

## Built
- **Where to see it:** `/automations` (Agents & flows); an agent at `/automations/agents/<id>`. Code:
  `components/modules/automations/list/`, `…/agents/`.
- **Differs from the design:** agents exist only when turned on in a chat in the development preview, and only in that
  browser; their feed shows who turned them on and paused them, nothing else (B4 and the loading/error states have
  nothing to load). No template is an agent yet, so no "✦ Agent" mark shows in the dialog. Status moved from chips to a
  "Status" menu beside All · Agents · Flows. A reader without MANAGE sees Mine and Templates, no Company.
- **Images of the real screen:** owed after the walk.
