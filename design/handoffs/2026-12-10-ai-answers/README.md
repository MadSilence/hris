# noddo — for Petya — 10 Dec 2026 — AI answers

Start here. Everything was drawn on the board "noddo · Where AI lives" and approved by Ulia on 10 Dec 2026 (a green "Done" under every frame). Build it 1:1.

## Inside
| Folder | What |
|---|---|
| `RULES-ai-voice.md` | **How noddo AI talks** — for the assistant's system prompt (part A) and the code (part B). Built from the noddo voice & tone guide and Ulia's rules: short, structured, professional but never stuffy, never technical, on the company's side and kind to everyone, no "I". |
| `1-ai-answers/` | The new screen `ai-answers` — answers your ASSISTANT_ANSWERS_BRIEF. Spec `ready`. |
| `2-chat-fixes/` | Fixes found live on the Chat screen: voice language, the waveform, the start box; and the decided start when there is nothing to show (two frames). |
| `tools/overlay.html` | Board PNG over your screenshot: opacity + difference. |

## The 1:1 rule
A screenshot of the same state at the frame's size over the board PNG shows no difference. Measurements win over pictures; the spec wins over the export pages. The answer area is what is measured — the page behind the panel is only the example page.

## Rules everywhere in this package
- Nothing disabled (the limit note leaves the field usable).
- Facts in blocks come from tools, drawn by the code; the model writes only the sentences. Every block has a plain-text version for Copy.
- Only what the reader may see; hidden things are counted ("1 more you can’t see"), never named; noddo never names who has access.
- Under an answer: Copy and Ask again only (no thumbs).
- Rows of requests and tasks open the request / task in its window over the page.
- On the Chat screen blocks are at most 440 wide.
- No "changed by" in answers about changes (private).
- US English, sentence case, toasts without a period, dates "Mon, 7 Dec" / "7–11 Dec".

## Not in this package
- Slack and MCP screens — waiting for your task.
- The agent card — unchanged (agents-and-flows).
