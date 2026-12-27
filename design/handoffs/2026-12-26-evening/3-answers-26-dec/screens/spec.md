---
status: ready
screen: answers-26-dec
owner: Ulia
updated: 2026-12-26
---

# Answers to your 19 questions of 26 Dec — the drawn ones

**Added 26 Dec 2026 — approved by Ulia.** Board "noddo · Ответы Пете 12 Dec" › page "Вопросы 26 Dec · нарисовать", every frame with Done. All 19 answers (drawn or not) are in `../FIXES.md` § C. This package replaces the separate answers zip, which was not sent.

| Frame | Question | Size |
|---|---|---|
| Q26-05b-RehireChoice | 5 · Re-hire, earlier service | 1710×1112 |
| Q26-05c-RehireChoicePart | 5 · the same, Part of it | 1710×1112 |
| Q26-13b-TaskAsProfile | 13 · fields in tasks and bulk edit | 1710×1112 |
| Q26-14a-ClearAfter | 14 · Clear on button fields | 1710×1112 |
| Q26-16-YourData | 16 · Your data in My preferences | 1710×1112 |
| Q26-19c-CountPlain | 19 · limit warning in the country drafts | 1710×1112 |

## 5 · Re-hire: earlier service (Q26-05b, Q26-05c)
- In the Re-hire window, under the fields, after a hairline: section "Earlier service that counts".
- Three buttons **None** (default) · **All {n} years** · **Part of it**. Part of it shows a years field next to the buttons.
- Hint: "{First name} worked here before, from {Mon YYYY} to {Mon YYYY}. What counts here adds to long service days".
- The section is shown only when the company has a policy with long service days. What is picked is added to the service used for long service days.

## 13 · Fields in tasks and bulk edit (Q26-13b)
Everywhere a profile field is filled in (a Fill in your details task, bulk edit), it looks as on the profile: long text in a big field; several choices as a list with chips; Yes / No as two buttons, nothing picked = not answered.

## 14 · Clear (Q26-14a)
For every optional field shown as buttons (Yes / No included): "Clear" right after the buttons, in accent text, shown only once something is picked. A field with nothing picked has no Clear.

## 16 · Your data (Q26-16)
As built: the last section of My preferences, "Your data": "What noddo keeps about you" / "One file, with your documents inside" / Download.

## 19 · Limit warning (Q26-19c)
Window title "Drafts that follow the law"; "Your policies are ready" stays. Under a rule whose new limit catches waiting requests, an amber note: "{n} request waiting for approval goes below {limit}" + "See request"; plural "{n} requests waiting for approval go below {limit}" + "See requests". No names.

## Words
words.md, frame by frame.

## Values
measurements/*.md and .json.

## Changes to SPEC
- **Leave colors** come from `design/screens/leave-colours/spec.md` in your repo (Ocean, Teal, Berry, Bronze, Gray…). They are not in tokens.css; keep them, don't move them to the nearest token. (Q26-19c)
- Card headers, the "How to" block and the picked days keep the pale accent tint, as drawn and approved by Ulia; keep the values, don't move them to the nearest token.

## Open questions
None.
