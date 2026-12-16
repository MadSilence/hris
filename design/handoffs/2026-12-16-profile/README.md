# noddo for Petya — 16 Dec 2026

Personal info + Public profile (both tabs redrawn in full) and every fix queued since the 15 Dec packages. Ulia sends this archive herself.

## The 1:1 rule
Build each state so that a screenshot of it, taken at the board size, laid over the board PNG with `tools/overlay.html` shows no difference.
- **Board size is MacBook Air 15, 1710 × 1112** (files named `…Air13…` are 1440 × 932). Check every state at both sizes.
- **Measurements win over pictures; spec wins over export.** `measurements/<screen>/<frame>.md` gives every element: position, size, font, colour **with its token**, background, border, radius, padding, gap, shadow, Hugeicons name.
- `components/` has 2× crops of each component with its computed CSS and the board's CSS rules. `renders-2x/` has every frame at 2×.
- Ulia's checker re-tests everything live after the round.

## What's inside
```
README.md                 — this file
1-personal-info/          — Profile › Personal info: sections, view + edit, field kinds; Employment (new employment, planned, ending, handover, ended, re-hire); overtime in Payroll; every state  (62 frames)
2-public-profile/         — Profile › Public profile: the page, edit mode, every state; people by skill (People filter + Search "Skills"); header with several teams  (30 frames)
3-fixes/                  — FIXES-2026-12-16.md (start here for fixes), Search "Go to" icons (1 frame), 43 illustrations without the underline
tools/overlay.html        — board PNG vs your screenshot: opacity + difference
```
Each part: `README.md`, `screens/<screen>/{export, images, spec.md, words.md}`, `measurements/`, `components/`, `renders-2x/`, `icons/ICONS.md`, `illustrations/`, `tokens.css`, `tokens.json`.
- `export/*.html` — the board frames as standalone pages (open in a browser; CSS in `export/assets/`).
- `images/*.png` — the same frames at 1×.
- `spec.md` — from design/SCREEN_SPEC_TEMPLATE.md: layout, every state, actions, every word, values with SPEC §, "Changes to SPEC" (each approved by Ulia as drawn), new components, tasks for the code.
- `words.md` — every string, frame by frame (sample data included so you see where it sits; copy is fixed, sample data is not).

## Rules everywhere
- **Use the new sidebar shipped on 30 Nov** (with the Company order Organization · Calendar · Attendance · Company hub · Documents · Lifecycle · Salary · Reviews · Forms · Reports · Agents & flows). Some frames still show an older sidebar — it is not part of this package; the measurements leave the sidebar out.
- **The profile header** in these frames is the built one; the only change to it is several teams (PH-1). Its ⋯ menu item is now "End employment".
- Buttons are never disabled — an option that doesn't apply is left out.
- Toasts: bottom left, 24 from the sidebar's edge and the bottom, no period.
- Icons: only Hugeicons, Stroke Rounded free set, stroke **1.75** (`icons/ICONS.md` per part). No hand-drawn icons, no text characters as icons.
- Windows open centred; no side panels. Empty and error states sit in the page centre.
- Required fields: the Wine star (#6E1630), never red; no "Optional".
- Strings: English, sentence case, US spelling; the code translates them.

## Not in this package
- **Lifecycle** — its own package of 16 Dec (it also carries AP-S1…S4 and IL-1/IL-2; the same fixes are repeated here, identical).
- **Task window (TX) and "Add a task" with Title / Description (TY)** — already in the Lifecycle package of 16 Dec.
- **Settings**: merging and renaming skills; company settings incl. the overtime pay setting.
- Email button pill on the remaining email boards — build from rule EM-1 (15 Dec).
