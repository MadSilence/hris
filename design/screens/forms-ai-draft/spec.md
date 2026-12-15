---
status: built
screen: forms-ai-draft
owner: Ulia
updated: 2026-12-15
---

# A form drafted by noddo AI

## What it is for
Someone asks noddo AI in Chat for a form; noddo drafts it and shows a draft card; the person opens it in the editor, adjusts it, and saves it there.

## Where it lives
Chat (the AI design shipped on 9 Dec, used as is) and the form editor. Follows `ai-draft-cards` (built for flows).

## Layout
**AI1 — the card in Chat** (`ai-draft-card`): noddo's line "Here’s a draft form. Check it in the editor — it’s saved only from there." Then the card: "Drafted by AI — review it in the editor" · the form's icon tile in the **company accent**, the name, the category and a "Draft" tag · the full list of questions, numbered, each with its type on the right · "{n} questions · {m} required" · **Dismiss** and **Open in editor**. No time-to-fill estimate anywhere.

**AI2 — the editor opened from Chat**: the normal editor with the draft in it; the form's colour is the company accent (band `--accent-muted`, page `--accent-subtle`). The header's primary button reads **Save form** until it is saved (then the usual Send). noddo AI is open in the right drawer with "Opened from Chat", the same line ("…Check it here — it’s saved only from the editor.") and the field "Ask for a change". Suggestions come as a question with two buttons (Yes, add it · No, thanks).

## States
| State | Image |
|---|---|
| Draft card | AI1 |
| Draft in the editor | AI2 |
| After Save form | The card in Chat reads "Saved" with one button "Open" (as `ai-draft-cards` FD-05) |
| Dismissed | The card collapses to one line, as `ai-draft-cards` |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Open in editor | Card | Opens AI2 | No |
| Dismiss | Card | Drops the draft | No |
| Save form | Editor header | The form appears on the Forms page | No |
| Back without saving | Editor | The draft stays in Chat only | No |

noddo AI never says "I". No thumbs up / down.

## Words
See `words.md`.

---

## Built
Built 15 Dec, not yet seen live.
- **Where to see it:** Chat, "make a welcome survey"; Open in editor. Code:
  `components/modules/assistant/chat/FormDraftCard.tsx`, the editor's `?draft=`.
- **Differs from the design:** the tile is always the company colour with the task icon; the card has no "Saved"
  state. Dismissed reads "{name} · dismissed".
