# noddo — package for Petya, 31 Dec 2026 (second)

**This replaces `noddo-for-petya-2026-12-31-b.zip` and its add-on `-c-ai.zip`: use only this one.**

This comes after `noddo-for-petya-2026-12-31.zip` (Document templates), which you already have. It contains:
- the close of **module 1, Access and permissions**, of your `UX_REVIEW_MODULES.md`;
- Ulia's answers to the 31 Dec questions;
- full evals for noddo AI;
- the fixes queued since the morning.

## Start here
0. `FIXES.md` — every fix and task, in this order:
   - Rules that hold everywhere (new ones in bold);
   - § 0 Fix first: AC-23 (editing a field collapses the list), AC-18 (one no-access page), CW-1 (Cancel in a window);
   - § A the module 1 build fixes, with severity 4–1, and one question (AC-20);
   - § A2 the live check for bugs and against the boards (AC-24 … AC-36), including the product-wide rule: never ask for the password again inside the app;
   - § A3 the same pages measured in numbers against the frames (AC-37 … AC-47);
   - § B / § C the module 1 drawings and the New role window;
   - § D the queued fixes: the Settings archive as a list, the People selection bar;
   - § E the answers to the 31 Dec questions;
   - § F noddo AI: the prompt and the evals;
   - § G the new screens; § H what is not in this package.
1. `UX-REVIEW-MODULE-1-ACCESS.md` — the full audit: how it was checked, the score, every finding with its severity, what works well, Ulia's answers, and the noddo AI scenarios for this module.
2. `NODDO-AI-EVALS.md` — the prompt fixes against Ulia's AI voice file, and the full eval set. noddo AI is tested with evals only, on the live model.
3. `EVAL-RUN-MODULE-1.md` — the first live run of the module 1 cases, by hand, with what passed and what to fix.
4. `ANSWERS-2026-12-31.md` — Ulia's answers to Q-149 … Q-164 and the UX_REVIEW_MODULES §§, including the words to change.
4. `bugs/` — Ulia's screenshot for AC-23.
5. The numbered folders, one per area. Each has the full set:

| Folder | What |
|---|---|
| `1-roles-and-access` | the key at the bottom, Chosen people, a role shows what it adds, the New role window, the demo card for an employee |
| `2-settings-archive-list` | "Archived {n}" switches a Settings list to archived items, Unarchive with Undo |
| `3-people-selection-bar` | the selection bar with Ask noddo and Edit only |
| `4-answers-31-dec` | the phone bar on a colleague's profile (Q-149.3) |
| `5-settings-home` | air above the lower headings, the What’s new line, the dates back |
| `6-motion` | where noddo moves: seven moments, each once |
| `7-no-templates-page` | no Templates page in Settings; templates inside their feature |
| `8-ai-answers` | AI answers: text Chat 16/26 and panel 15/24, a visible edge on answer cards, short answers (with the eval run) |

In each folder:
- `screens/spec.md`: what each frame is, every rule and every word. Read it first.
- `screens/export/*.html`: the board frame as a standalone page (CSS in `export/assets/`).
- `screens/images/*.png`: the frame at its board size, 1×. `renders-2x/`: the same at 2×.
- `measurements/*.md` and `.json`: every element, with position, size, font, colour and its token, background, border, radius, padding, gap, shadow and Hugeicons name.
- `components/`: the new parts, cropped at 2×, with computed values.
- `screens/words.md`: every string on each frame.
- `icons/`: every Hugeicons icon used, as SVG (stroke 1.75).
- `FIXES-<area>.md`: which codes from `FIXES.md` belong here.

Also included:
- `tokens.css` / `tokens.json`: from `styles/noddo/`.
- `tools/overlay.html`: lays the board PNG over your screenshot.

## The 1:1 rule
Take a screenshot of your build in the same state, at the frame's size (1710×1112; the phone frames are 390×844). Lay it over the board PNG with `tools/overlay.html`. There should be no difference.
- Measurements win over pictures. The spec wins over the export.
- Check every state at 1710×1112, 1470×956 and 1440×932, with and without the AI panel.
- After your round, Ulia's checker re-tests everything live.

## Notes on the pictures
- **Combining frames.** The three role-page frames each show one decision; build them together (spec § "How the three role-page frames fit together"). Frame 30 shows the key under the search: that placement was rejected. The key goes at the bottom, as in 27.
- **Built parts.** The sidebar, the AI tab and the help button are as built. In the measurements their two icons read "custom": they are the shipped AI tab and help button.
- **Examples.** Sample people, names, numbers and the role templates are examples. The real templates come later.
- **Proposed strings.** Strings marked *(proposed)* are Claude's and were not reviewed by Ulia. Raise any that don't fit.
