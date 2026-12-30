# noddo · design package, 30 December 2026

From Ulia. Every screen here is drawn and approved, 26–30 Dec. **Build it 1:1.**

Lines marked *(proposed)* fill a small gap in behavior. Claude wrote them, Ulia hasn't reviewed them: build them so, she looks at them live.

## Start here
1. `0-fixes-and-tasks/FIXES.md`: a rename, one login button, Undo, the ChatGPT task.
2. Folders 1–5, each with its own `spec.md`.
3. `6-answers-part-4/FIXES.md`: Ulia's answers to part 4 of QUESTIONS_FOR_ULIA_2026-12-28, B-1 … B-25.

| Folder | What | Frames |
|---|---|---|
| `1-first-login` | The welcome after the first login, computer and phone | 16 |
| `2-one-login-button` | Google or Microsoft, not both; the offer after a forgotten password | 23 |
| `3-field-requests-and-approval` | Ask a person for details; changes an admin approves; default rights; four emails | 31 |
| `4-hints` | First-time hints, one component, 30 places | 30 |
| `5-friendly-details` | What happens next, Welcome back, nothing typed is lost, Undo, celebrations | 13 |
| `6-answers-part-4` | Delete profile, request outside the policy, Logs values, drafts, balance history, overtime date, All requests, switching a policy; nine fixes without a drawing | 11 |

Suggested order: 0, 6, 2, 1, 3, 5, 4. Nothing depends on 4.

## In folders 1–5
- `spec.md`: rules, states, actions, tasks for the server.
- `words.md`: every string; the ones not in `messages/en` stand apart.
- `export/`: each frame as a page that opens on its own (styles, fonts and pictures are in `assets/`).
- `images/` 1×, `renders-2x/` 2×.
- `measurements/`: every element with position, size, font, color and its token, as `.md` and `.json`.
- `components/`: crops of windows, cards and toasts at 2×.

## In folder 6
The same set, one level deeper: `screens/<name>/` has `spec.md`, `words.md`, `export/` and `images/`; `renders-2x/`, `measurements/` and `components/` stand beside `screens/`. `ANSWERS-PART-4-2026-12-30.md` has all 26 answers in one table.

Shared: `icons/` (Hugeicons by name, stroke 1.75), `tokens.css`, `tokens.json`, `tools/overlay.html`.

## The 1:1 rule
A screenshot of the built screen at the frame's size, laid over the picture in `tools/overlay.html`, shows no difference in the parts that are new or changed. Most frames are 1710 × 1112 (MacBook Air 15). Check 1470 × 956 (Air 13) too.
- Where a picture and the spec disagree, the spec is right. Where a picture and the measurements disagree, the measurements are right.
- **The page around a new part is only its background.** If a background looks different from the product you have now, keep the product: only what the spec describes changes.
- Names, dates and numbers are samples.

## Rules everywhere
- Icons only from Hugeicons Stroke Rounded.
- Buttons are never disabled. What doesn't apply is left out.
- With a window open, the noddo AI tab stays white and clickable.
- A toast has no period at the end. A line of one sentence has no period anywhere.
- US spelling. "Log in", never "sign in".
- noddo never judges people: not how fast they answer, not their photo.

## Not in this package
- Ask for access from the no-access page: put off.
- Inbox notifications for field requests: they come with the Inbox design.
- Hints on phones: there are none.
- Notifications, the document template editor, the Logs page: not designed yet.
- Q-149 and Q-150: Ulia has not answered them yet.
- Nothing here was checked on the live product.
