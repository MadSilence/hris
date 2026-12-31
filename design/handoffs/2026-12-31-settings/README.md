# noddo — Settings package for Petya, 31 Dec 2026

Start here. Everything in this archive is approved by Ulia (each frame has a green Done on board "noddo · Settings"). Build it **1:1**: a screenshot of the built screen at the frame size over the frame's PNG (`tools/overlay.html`) shows no difference.

## What's inside
- `FIXES.md` — § 0 fix first (HUB-2), § 1 product-wide rules (WX-1 × only in windows, TA-1, BL-1, MW-1), § 2 remove Notifications, § 3 new work, § 4 screen list.
- `1-…` to `13-…` — one folder per page (list in FIXES § 4). 160 frames.
- `tokens.css`, `tokens.json` — design tokens (same as styles/noddo).
- `tools/overlay.html` — board PNG vs your screenshot: opacity + difference.

Each folder: `screens/<screen>/spec.md` (from SCREEN_SPEC_TEMPLATE; status), `words.md` (every string), `export/*.html` (standalone frames, open in a browser), `images/*.png` (1× at frame size); `renders-2x/`; `measurements/` (every element: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, Hugeicons name — `.md` + `.json`); `icons/ICONS.md`.

## Rules
- **Spec wins over the export; measurements win over pictures; FIXES rules win over older frames** (e.g. WX-1: frames that still show Cancel are built with × only).
- Frames are **1710×1112** (MacBook Air 15); check every state at 1710×1112, 1470×956 and 1440×932. Tall frames are whole pages.
- The **sidebar in the frames is a stand-in** — build with the real sidebar and its current order.
- Not icons to rebuild: the AI tab and help button on the right edge (the shipped 9 Dec design), empty-state / error illustrations, provider logos — measurements mark them "custom".
- Words: noddo voice & tone guide; US English; sentence case; toasts without a period; an approved string is reused word for word.
- Ulia's checker re-tests live after the round.
