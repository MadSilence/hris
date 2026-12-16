# noddo — package for Petya, 16 Dec 2026: Lifecycle

Start here.

## The 1:1 rule
Build each screen so that a screenshot of the same state, at the frame's size, laid over the board PNG with `tools/overlay.html` (Difference on) shows no difference. Desktop frames are **1710×1112** (MacBook Air 15, the size Ulia draws at); A13-1 and A13-2 are **1470×956** (Air 13, check that everything fits there too); phones are 375 / 390 wide; the flows step frames are 1440×900.

Order of truth: **measurements win over pictures; the spec wins over the export.** Every frame has a measurement table (every element: position, size, font, colour with its SPEC token, background, border, radius, padding, gap, shadow, Hugeicons name).

## What's inside
```
1-lifecycle/
  README.md               — how this folder is laid out
  FIXES-lifecycle.md      — § 0 behaviour to fix first · § 1 changes to built screens · § 2 new screens · Changes to SPEC
  TASKS-lifecycle.md      — what the product must do (data and behaviour), T-1 … T-19
  screens/<folder>/       — spec.md (status: ready) · words.md · export/*.html · images/*.png
  measurements/<folder>/  — <frame>.md and .json for all 142 frames
  renders-2x/<folder>/    — every frame at 2×
  components/             — 40 component crops at 2× with computed values (index.html)
  icons/ICONS.md          — every Hugeicons icon used, and where
  illustrations/          — the illustrations these screens use (no baseline, see 2-fixes IL-1)
  tokens.css / tokens.json — the current SPEC tokens
2-fixes/
  FIXES-2026-12-16.md     — Appearance Save round 2 (AP-S1…S4), illustrations without baseline (IL-1), celebrations (IL-2)
  illustrations/          — the 43 changed SVG files, ready to replace
tools/overlay.html        — board PNG vs your screenshot: opacity and difference
```

## Rules everywhere
- Icons: **Hugeicons Stroke Rounded (free set), stroke 1.75 only**; never another set or a drawn icon. Names are in the measurements and `icons/ICONS.md`.
- Buttons are never disabled; dialogs open centred; no side panels; no ⋯ menu with one action.
- Toasts have no period; US spelling; sentence case; approved words reused word for word.
- People menus show avatars. Dates "Mon, 7 Dec" (no year in the current year).
- The AI tab stays on the right edge of every app screen; with the panel open a wide board scrolls sideways instead of squeezing (PR-AI-panel-open).
- Illustrations drawn inside the frames may still show the old baseline line under them — the files in `illustrations/` (no baseline) win.
- Check every state at the frame size and at 1470×956. Ulia's checker re-tests live after this round.

## Not in this package
- Profile: End employment fields, handover, "Regrettable" removal, Personal info, Public profile, Search "Go to" icons and Skills — still being drawn on the Profile board; they come with the Profile package.
- Still to draw: the document template editor, Notifications (inbox, Needs action, settings, daily email), the Chat screen.
