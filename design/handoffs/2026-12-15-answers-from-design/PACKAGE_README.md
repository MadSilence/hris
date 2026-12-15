# noddo for Petya — 15 Dec 2026 (afternoon)

Start here. Answers to `QUESTIONS-2026-12-15.md` and the screens that go with them. Ulia reviewed and approved every item herself.

## Inside
- `1-answers/ANSWERS-2026-12-15.md` — one line per question id. Where an answer has a picture, the line points to its folder in `2-screens/`.
- `2-screens/` — 8 approved screens in 4 folders:
  - `handbook-ask-again/` — A1: Publish changes on a Must read page asks whether agreements stand.
  - `org-chart-remove-manager/` — A4: while dragging, a drop place pinned to the bottom of the chart.
  - `flow-send-a-form/` — B8: the Send a form step, the form list with each form's own icon, the Edit form button (opens a **copy** in a **new tab**), Wait until the form is answered.
  - `tasks-column-fade/` — C1.1: the product-wide 24 px fade on the Tasks columns.
  Each folder: `spec.md` (what to build, states, actions, words, backend), `words.md` (every string), `export/*.html` (the board frame as a page), `images/*.png` (1×). Next to them: `measurements/` (every element: position, size, font, colour with its token, border, radius, padding, gap, shadow, icon name), `renders-2x/`, `components/` (crops at 2× with values; `index.html` to browse), `icons.md`, `assets/` (CSS for the exports).
- `tools/overlay.html` — lay a screenshot of the build over the board picture (opacity + difference).

## The 1:1 rule
A screenshot of the build at the frame size, laid over the board PNG with `tools/overlay.html`, shows no difference. Measurements win over pictures; the spec wins over the export. Check at 1710 × 1112 and 1470 × 956 (step window frames: 1440 × 932).

## Rules everywhere
- Icons: Hugeicons Stroke Rounded, stroke 1.75, by name (`2-screens/icons.md`). A form's icon tile always uses that form's own icon and colour from Forms.
- Buttons are never disabled. Dialogs open centred. Toasts have no period. US spelling, sentence case. noddo holds no gender: first name or "their".
- **Edit form, product-wide (new):** from any place that uses a form (this step, the Lifecycle Questionnaire task), Edit form opens the Forms editor in a new browser tab on a copy that only that place uses. This replaces the 10 Dec "same tab, ‹ Back to {template}" rule.

## Not in this package
- C1.6 (Lifecycle task kinds) — comes with the Lifecycle round.
- D1 — a question back to you (in the answers file).
