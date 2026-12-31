---
status: built
screen: forms-send-empty-question
owner: Ulia (design) · drawn with Claude
updated: 2026-12-31
---

# Forms: Send with an empty question

## What it is for
Somebody who presses Send while a question has no text is taken to that question, not told about it in a window.

## Where it lives
The form editor, and the Forms list when Send is pressed there. Who can send a form doesn't change.

## Layout
The form editor as built. The empty question gets the field error SPEC § 12 has: red border, the message under the field.

## States
| State | What the reader sees |
|---|---|
| A question has no text | the Send window doesn't open; the editor scrolls to the first empty question and marks it (FX1) |
| Several are empty | all are marked; the scroll goes to the first |
| Send pressed in the Forms list | the editor opens at that question, marked the same way |
| Text is typed | the mark goes at once |
| Every question has text | the Send window opens as today |
| Loading, error, no permission | those of the editor |

## Actions
| Action | What happens | Confirms? |
|---|---|---|
| Send | checks the form first, then opens the window | no |
| Cancel in the Send window | closes at once, with no question (CW-1 of the last package) | no |

## Words
Type the question · Add the question text, or delete this question

The banner "A question in this form is incomplete: question 6 has no text." goes. So does "Discard changes? · Keep editing · Discard".

## Changes to SPEC
None.

## New components
None.

## Frames
Drawn at 1710 × 1112. Every element is measured. Measurements win over the picture; this spec wins over the export. The sidebar, the AI tab and the page around the change are the approved ones and are not part of it.

- `FX1-EmptyQuestionShown`: picture `images/FX1-EmptyQuestionShown.png` (2×: `../../renders-2x/forms-send-empty-question/FX1-EmptyQuestionShown@2x.png`), page `export/FX1-EmptyQuestionShown.html`, values `../../measurements/forms-send-empty-question/FX1-EmptyQuestionShown.md`.

## Built
- **Where to see it:** a form with an empty question › Send, in the editor, on the Forms list and in the preview. Code: `components/modules/forms/shared/emptyQuestions.ts`, `components/modules/forms/editor/FormEditorContainer.tsx`.
- **Differs from the design:** Send in the preview does the same. A reader who may send the form and not change it still gets the Send window, which says what is wrong: they could not fix the question.
- **Images of the real screen:** none yet.
