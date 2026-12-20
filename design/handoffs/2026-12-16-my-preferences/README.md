# noddo for Petya — My preferences · 16 Dec 2026

One feature: the **My preferences** page, redesigned and approved by Ulia (51 frames). It replaces the current page.

## The 1:1 rule
A screenshot of the built page at the frame's size (1710 × 1112; MP30 at 1470 × 956), laid over the frame's PNG in
`tools/overlay.html`, shows no difference. Measurements win over pictures; the spec wins over the export.
Check every state at 1710 × 1112, 1470 × 956 and 1440 × 932. Ulia's checker re-tests live after the round.

## What's inside
- `1-my-preferences/` — README, spec, words, 51 frames (HTML + PNG + 2× + measurements), icons, tokens, TASKS-petya.md.
- `tools/overlay.html` — frame PNG vs your screenshot: opacity and difference.

## Rules everywhere
- Hugeicons Stroke Rounded only, stroke 1.75. Real, current brand logos as images.
- Buttons are never disabled; what doesn't apply is left out. Windows open centred. No ⋯ menu with one action.
- Every word as in words.md, sentence case, US spelling, toasts without a period; the product's existing wording is reused
  word for word.
- Russian is never in the product.

## Not in this package
Slack in Notifications (later); connecting a calendar by a button (later, TASKS T-9).
