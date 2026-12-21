---
status: built
screen: ai-draft-cards
owner: Ulia
updated: 2026-12-20
---

# noddo AI — big things drafted from Chat (draft cards)

## What it is for
When someone asks noddo AI to make a flow, a report or a Lifecycle template, the answer is a draft card; nothing turns on or saves from the chat — "Open in editor" opens the object's editor with the same conversation. Approved 10 Dec (AI-DRAFT-CARDS.md).

## Where it lives
Chat screen and the AI panel; the automation editor (FD-04) and the report editor (RD-02).

## Frames
| Frame | Size | What it shows (board title, word for word) |
|---|---|---|
| `FD-02` — `export/FD-02.html`, `images/FD-02.png` | 1710×1112 | 2 · Way B: a tiny map of the flow — the trigger in the company tint, the steps as small chips joined by lines |
| `FD-04` — `export/FD-04.html`, `images/FD-04.png` | 1710×1112 | 4 · “Open in editor”: the editor opens with the draft on the canvas and its own AI window on the left, where the same conversation goes on (“Opened from Chat”); Turn on only here |
| `RD-01` — `export/RD-01.html`, `images/RD-01.png` | 1710×1112 | 5 · Report drafted from Chat, way B: the report’s sentence with its words marked, the total and a tiny bar chart; “Open in editor” — never Save in the chat |
| `RD-02` — `export/RD-02.html`, `images/RD-02.png` | 1710×1112 | 6 · “Open in editor”: the report editor opens over Reports with its noddo AI tab on, where the same conversation goes on (“Opened from Chat”); Save report only here, and the report lands in Mine |
| `LT-01` — `export/LT-01.html`, `images/LT-01.png` | 1710×1112 | 7 · Lifecycle template drafted from Chat, way B: the start date in the company tint, then the stages with their task counts; under it — tasks, span and who does them. Opens in the template editor once it is drawn |
| `FD-05` — `export/FD-05.html`, `images/FD-05.png` | 1710×1112 | 8 · Back in Chat after Turn on: the same card shows “On” and when; the only button is Open. A saved report reads “Saved”, a template “Saved” the same way |

## Layout
- Card (way B): spark + "Drafted by AI — review it in the editor"; title + Draft badge (see draft-badge); a small preview: flow = tiny map, trigger in the company tint, steps as chips joined by lines (FD-02); report = the report's sentence with marked words, the total, tiny bar chart, card 440 wide (RD-01); Lifecycle template = type pill, start date in the tint, stages with task counts, "10 tasks · 30 days · HR, IT, the manager and a buddy" (LT-01). Buttons: Dismiss (outlined, left) · Open in editor (primary).
- FD-04 / RD-02: the editor opens with the draft and its own AI window/tab on the left; the conversation continues under the divider "Opened from Chat". Turn on / Save report only there; a saved report lands in Mine.
- FD-05: after Turn on, the same card in Chat shows a green "On" pill and when ("Turned on today at 14:20"), one button "Open". A saved report/template reads "Saved".
- LT-01 opens in the Lifecycle template editor once that editor is built (not in this package).

## States
States this change does not touch stay exactly as the built screen and its approved spec.

| State | What the reader sees | Image |
|---|---|---|
| Drafted | Card | FD-02, RD-01, LT-01 |
| Opened in editor | FD-04, RD-02 | FD-04, RD-02 |
| After Turn on / Save | FD-05 | FD-05 |
| AI couldn't draft | The product's AI error line + Try again (as shipped AI answers) | — |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Open in editor | Card | Opens the editor with the draft and the conversation | No |
| Dismiss | Card | As built for AI answer cards (shipped 10 Dec) | No |
| Turn on / Save report | Editor only | As the editor; card updates to On / Saved | As the editor |

## Words
Every string is in `words.md` next to this spec (word for word from the frames). Sample names and dates are sample data.

## Values
See measurements. Exact values of every element (position, size, font, colour with its token, border, radius, padding, gap, shadow, icon by Hugeicons name): `measurements/ai-draft-cards/<frame>.md`.

## Changes to SPEC
None.

## New components
None.

## Open questions
None.

---

## Built
- **Where to see it:** ask noddo AI in Chat or the AI panel to make a flow ("Make a flow that welcomes new joiners…"; on
  the stub, "make a flow"). Code: `components/modules/assistant/chat/FlowDraftCard.tsx`; Open in editor →
  `/automations/<id>?chat=<conversation>`.
- **Built for flows (FD-02, FD-04, FD-05):** the card — spark + "Drafted by AI — review it in the editor", the name +
  Draft, the tiny map (the trigger in the company tint, then up to six steps as chips joined by lines, "N more steps"
  past that), Dismiss · Open in editor →. Open in editor creates the flow switched off at once and opens its editor on
  noddo AI under "Opened from Chat"; each prompt there joins the same conversation on the server. Turn on stays in the
  editor. Back in the chat the card reads the flow as it is now — its name and map — and once it is on, a green "On"
  and "Turned on today at 14:20" (the moment it was turned on, not its last edit), one button Open.
- **Reports (RD-01, RD-02), built, not yet walked:** the chat's report card keeps its rows and offers Dismiss · Open in
  editor →, never Save report. Open in editor opens the report editor over Reports with the drafted report, unsaved —
  Save report there is its first write — and noddo AI open under "Opened from Chat". Back in the chat the card is one
  line, "Opened in the report editor · 14:20", with Open again.
- **Lifecycle templates (LT-01), built, not yet walked:** the card as drawn, for an offboarding too (Last working day,
  Before the last day, Last day, After the last day; the type pill in the pending colours). Open in editor creates the
  template and opens it in the template editor, which saves as it goes; back in the chat the card reads Saved with Open.
  A task for somebody in IT or HR arrives as a draft task: the person is picked in the editor. Code:
  `components/modules/assistant/chat/TemplateDraftCard.tsx`.
- **Differs from the design:** the chat's earlier messages above the divider are its words only — the cards and blocks
  stay in the chat. "On" sits in the card's footer
  beside the turned-on line, not after the name. The card has the kit's shadow, not a hairline. The editor's window
  keeps its own header and "Ask for a change" box, without the frame's spark and Save draft. The page sits under the
  demo company's banner.
- **Images of the real screen:** `built/` — FD-02, FD-04, FD-05 at 1710, on the stub (its draft has no trigger, so
  FD-02's map is "No trigger yet"), and `FD-02-Model-1710.png` drafted by the live model, its map naming the real
  trigger and step; overlaid on the frames by the assistant.
