# noddo for Petya — answers of 30 Dec 2026

Start here.

1. `1-answers/ANSWERS-2026-12-30.md` — Ulia's answers to your questions, each pointing to what to build.
2. `2-screens/` — two approved groups:
   - `finish-your-profile` — the Home card and its window (answer 4);
   - `password-12-characters` — every password field with the 12-character rule: invitation, reset, My preferences (answer 20).
   Each has `spec.md`, `words.md`, `export/` (the board page) and `images/`. Every element is measured in `measurements/`; 2× pictures in `renders-2x/`; changed parts cropped with computed values in `components/` (open `components/index.html`); `icons.md`, `tokens.css`, `tokens.json`.
3. `3-fixes/FIXES.md` — what changes without a new screen.
4. `tools/overlay.html` — your screenshot over the board picture (opacity and difference).

## Rules
- 1:1: a screenshot of the built screen over the board picture shows no difference. Measurements win over pictures; the spec wins over the export.
- Each frame is drawn at its own size (Home and My preferences 1710 × 1112, login pages 1280 × 800, phone 375 × 812, state sheets as drawn). Check every state at 1710 × 1112 and 1470 × 956 too.
- Only Hugeicons (Stroke Rounded, stroke 1.75); sentence case, US spelling, toasts without a period, a one-sentence line without a period.
- Sidebar, AI tab and page shells in the frames are the approved ones; they are not part of these changes.
