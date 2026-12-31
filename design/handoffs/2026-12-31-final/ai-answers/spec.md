# AI answers — text size, card edge, short answers

status: ready
Approved by Ulia on 31 Dec 2026, board "noddo · Where AI lives" › ★ New — for review, frames TY-2 (Chat text), TY-5 (panel text) and TY-7 (cards).
Frames: `export/TY2-ChatAnswerType.html`, `export/TY5-PanelAnswerType.html`, `export/TY7-AnswerCardEdge.html`; pictures at 1440×932 and 1710×1112 in `images/`; computed values in `measurements.txt` (1440).

## What it is for
Live answers felt small, light and long (eval run, AI-12, AI-13, AI-15). The text on the Chat screen gets bigger, cards in answers get a visible edge, and the answers themselves get short (that part is the prompt and the evals, `../../EVAL-RUN-MODULE-1.md`).

## Where it lives
The Chat screen (`/chat`, column 760). Cards: everywhere an answer shows a card — Chat screen and AI panel.
The AI panel (TY-5): answer text and lists 15/24, your message 15/22, 4 between list items, 10 after a paragraph.

## Layout and values (Chat screen)
| Element | Value | Source |
|---|---|---|
| Answer paragraph | 16/26, 400, `--text-primary`; margin 2 0 10 | **Changes to SPEC** (§ 5 Body is 14/20) |
| Numbered steps / bullets | 16/26, padding-left 22, 4 between items, 12 after the list | Changes to SPEC |
| Your message bubble | 16/24, padding 10 14, radius 16 16 4 16, `--surface-mist` | Changes to SPEC (text size only) |
| Bold in an answer | 600, only the one fact asked for | NODDO-AI-VOICE |
| Link button | as now: 32 high, 13/500, `--accent-text`, 1 px `--gray-200`, radius 8, arrow `ArrowRight02Icon` 16; 4 above, 16 below | approved 10 Dec |
| "From the handbook" | 12/20 `--text-tertiary`, 6 below | approved 10 Dec |
| Card in an answer (TY-7) | white, radius 16, padding 12 16, **border 1 px `--gray-100`**, **`box-shadow: var(--shadow-1)`** | **Changes to SPEC**: replaces `shadow-1, 0 0 0 1px rgba(11,11,12,.03)` of 10 Dec |
| Card contents | unchanged: article title 14/20 500, line 13/18 `--text-tertiary`, icon tile 32 radius 10 `--accent-subtle` | approved 10 Dec |

Cards keep their own text sizes; only the prose around them grows.

## Order inside an answer
1. One line that answers (bold only on the fact asked for).
2. Steps or bullets, if any (at most 3–4).
3. A block (people, number, card), if any.
4. The link button to the page.
5. "From the handbook" with only the articles used.

## States
Loading, error, limit reached, hidden: unchanged (AR-01 … AR-04). A long answer: the same sizes; length is limited by the prompt, not the layout.

## Changes to SPEC
- § 5: "AI answer text — Chat screen 16/26, AI panel 15/24, 400 Inter" (new role). Your message: Chat 16/24, panel 15/22.
- § Shadows / cards: "Card inside an AI answer — 1 px `--gray-100` border + `--shadow-1`".

## Words
See `words.md`.
