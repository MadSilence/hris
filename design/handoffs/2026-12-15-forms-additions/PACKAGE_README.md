# noddo — design for Petya, 15 Dec 2026

A small package: what was added to Forms after the 14 Dec package, and the fixes queued since.

1. `1-forms-additions/` — start with its `README.md`, then `CHANGES-forms.md`.
2. `2-fixes/FIXES-2026-12-15.md` — archive the same everywhere, the email button.

## The rule: 1:1
A screenshot of the built screen at 1710 × 1112 laid over the board PNG shows no difference (`tools/overlay.html`: load both, slide the opacity or switch to Difference). Check 1470 × 956 too.

## Rules everywhere
- Measurements win over pictures; the spec wins over the export. The export's CSS is a reference, never a source of values: tokens come from `styles/noddo`.
- Icons: Hugeicons Stroke Rounded only, stroke 1.75, by the names in the measurements.
- Words: exactly as in `words.md` and the specs. US spelling, sentence case, toasts without a period, an approved wording reused word for word.
- Buttons are never disabled; an option that doesn't apply is left out. Windows open centred.
- If something is not in the design, it is not built: ask in `design/QUESTIONS.md`.
- Ulia's checker re-tests the built screens live after the round.

## Not in this package
- Lifecycle › Questionnaire task choosing a form — comes with Lifecycle.
- Slack messages for forms — later.
- Round buttons inside the product — not decided; only emails change (EM-1).
