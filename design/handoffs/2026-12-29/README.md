# noddo for Petya — 29 Dec 2026

Ulia's answers to QUESTIONS_FOR_ULIA_2026-12-28 and everything needed to build them. No link to a design board is needed.

1. `1-answers/ANSWERS-2026-12-28.md` — all 29 answers in one table.
2. `FIXES.md` — what to build, N-1 … N-23.
3. `2-screens/` — the drawn screens:
   - `screens/<name>/spec.md`, `words.md`, `export/` (standalone HTML with its fonts), `images/` (1×)
   - `renders-2x/` · `measurements/` (every element: position, size, font, color with its token, border, radius, padding, gap, shadow, Hugeicons name) · `components/` (crops at 2× with their values)
4. `tools/overlay.html` — lays your screenshot over a frame.

## Rules
- The spec wins over the export, the measurements win over the pictures.
- Desktop frames are 1710×1112, phone frames 390×844. Also check desktop at 1470×956.
- The sidebar, the AI tab and the icons are built as shipped. Some frames are older and show an earlier sidebar: do not copy it.
- In the phone frames the grey blocks stand for the page. They are not part of the design.

## Not in this package
- Questions 5–13: they come with the drawn Notifications and the document template editor.
- Part 4 of the questions file: Ulia has not reviewed it yet.
- Other work in progress: the welcome screens and hints, field rights with approval.
