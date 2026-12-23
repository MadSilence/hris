# noddo for Petya — 23 Dec 2026

Start here. The answers to `QUESTIONS-2026-12-22.md` with every screen that goes with them, plus all fixes decided since the 22 Dec packages. Ulia reviewed and approved every item herself.

## Inside
- `1-answers/ANSWERS-2026-12-22.md` — one line per question id. Where an answer has screens, the line points to its folder in `2-screens/`.
- `2-screens/` — 43 approved screens in 11 folders:
  - `position-history/` — Q-103: History in the Employment card opens the position history window; loading, nothing changed (no link), long list, error, long names.
  - `team-lead/` — Q-116.2: the built-in Team lead role and the Team lead row in Employment.
  - `document-field/` — Q-117.1: the Document field type and its picker in the profile.
  - `hide-built-in-section/` — Q-117.8: Hide section / Hidden on a built-in section.
  - `probation-status/` — Q-117.12: In progress, Extended, Passed, Failed; set by hand.
  - `hub-delete-section/` — Q-120.2: delete a section with its pages, or move them.
  - `hub-archived-trash/` — Q-120.3–4: Archived and Trash on the Handbook page, restoring a page whose section was deleted.
  - `role-no-level/` — Q-123.3: the "No level" row.
  - `time-off-also-off/` — Q-124: Also off on these days in the request window.
  - `menu-item-why-window/` — Q-126: a menu item that can't be done opens a window saying why (product-wide).
  - `settings-archive-delete/` — Q-114: Archive / Delete in ⋯, Edit role, the Archived link and window, an archived item's page.
  Each folder: `spec.md` (what to build, states, actions, words, backend), `words.md` (every string), `export/*.html` (the board frame as a page), `images/*.png` (1×). Next to them: `measurements/` (every element: position, size, font, colour with its token, border, radius, padding, gap, shadow, icon name), `renders-2x/`, `components/` (21 crops at 2× with computed values; `index.html` to browse), `icons.md`, `tokens.css` / `tokens.json`, `assets/` (CSS for the exports).
- `3-fixes/FIXES.md` — fixes and tasks: org chart pinch zoom (§ 0), Time off window footers, filter values as chips, Login and SSO right, org chart team line, option lists, probation statuses, tokens. `3-fixes/screens/time-off-footers/` has the 10 fixed Time off frames with the same full set.
- `tools/overlay.html` — lay a screenshot of the build over the board picture (opacity + difference).

## The 1:1 rule
A screenshot of the build at the frame size, laid over the board PNG with `tools/overlay.html`, shows no difference. Measurements win over pictures; the spec wins over the export. Frames are drawn at 1710 × 1112 (MacBook Air 15); the two Air 13 frames at 1470 × 956. Check every state at both sizes and at 1440 × 932.

## Rules everywhere
- Icons: Hugeicons Stroke Rounded, stroke 1.75, by name (`icons.md`).
- Buttons and menu items are never disabled. Dialogs open centred; a window footer is "Cancel · {action}" together on the right.
- Toasts and one-sentence lines have no period. US spelling, sentence case.
- Sidebar, AI tab and page shell in the frames are the approved ones and are not part of these changes.
- Ulia's checker re-tests live after the round.

## Not in this package
- Q-71 Time off: already in `noddo-for-petya-2026-12-22-time-off.zip` and the Public holidays package.
- Review form templates (Q-119.2): decided when Reviews is designed.
- The inbox Archive (NOTIFICATIONS_BRIEF): comes with the Notifications round.
