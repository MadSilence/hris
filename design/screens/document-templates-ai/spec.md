---
status: built
screen: document-templates-ai
owner: Ulia
updated: 2026-12-31
---

# Document templates: a draft from noddo AI

## What it is for
Somebody describes a document in a sentence and gets a draft with real fields and signatures. A person checks and publishes it, noddo AI never does.

## Where it lives
**Draft with AI** in the Add template window, or a request in Chat.

## Flow
1. **54** The editor opens with noddo AI on the right and the text appears as it is written. The header says "noddo AI is writing…". The text is read only until it is done.
2. **55** The draft. What noddo has no field for is a marked word that says what to write ("City of the court"); a click opens a window to type it, **Add** puts it in the text. noddo AI names the marked words in its answer.
3. **55a** Insert, Settings or Versions opened while noddo AI is open: over the page, see `document-templates-editor`.
4. **Publish** with a marked word left: goes to it, frame 20 of the editor.
5. **57 From Chat:** the card of `ai-draft-cards` with the sections, "{n} fields · {n} signatures · {n} blank to fill", Dismiss, **Open in editor**. After publishing the card says "Published" with Open.

## States
| State | What the reader sees | Image |
|---|---|---|
| Writing | the text grows, a skeleton under it | 54 |
| Done | the draft | 55 |
| It didn't work out | back in the window, the description is kept, "Couldn't draft it. Try again in a moment" | 56 |
| Closed while writing | writing goes on, the row in the list is a draft | — |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Draft with AI | the window | 54 | no |
| Add | the word's window | the word is in the text | no |
| Dismiss | the card | the draft is not kept | no, Undo |

## Words
`words.md`. noddo AI never says "I".

## Values
The panel is `ai-panel` as built. The marked word: warning colors, radius 6. The rest: `measurements/document-templates-ai/`.

## Changes to SPEC
None.

## New components
**The marked word:** text that must be written before publishing.

## Open questions
None.

## Built
- **Where to see it:** noddo’s panel and Chat, and *Draft with AI* in the list.
- **Differs from the design:**
  - Our words: “Draft dismissed”, “Changed one paragraph”, “Writing the document: …”.
  - Once the template is published the card in the chat no longer counts what is left to write.
  - noddo changes paragraphs, headings and simple lists; tables and signatures stay the author’s.
- **Images of the real screen:** none yet.
