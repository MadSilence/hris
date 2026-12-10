# noddo — for Petya, 10 Dec 2026: the Org chart

Start here: `1-org-chart/FIXES-org-chart.md` (now → must be), then `1-org-chart/screens/org-chart/spec.md` (status: ready).

## The 1:1 rule
Build it so that a screenshot of the real page at the board's size, laid over the board PNG (`tools/overlay.html`), shows no difference. Boards are 1710 × 1112 (OC20: 1440 × 932). Check every state at 1440 × 932 and 1470 × 956 too.

- Measurements win over pictures: `measurements/org-chart/<board>.md` lists every element — position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon by Hugeicons name.
- The spec wins over the export; the export is a reference picture, never a source of values.
- `components/` — every part cropped at 2× with its computed values and CSS (`components/index.html`).
- `renders-2x/` — every board at 2×.
- `icons/` — every icon used, Hugeicons by name (21). `illustrations/` — something-broke, policies, team-and-org from the package.
- `tokens.css` / `tokens.json` — the current package tokens.
- Ulia's checker re-tests the org chart live after you build it.

## Inside
```
1-org-chart/
  FIXES-org-chart.md
  screens/org-chart/   spec.md · words.md · export/*.html (+ assets) · images/*.png
  measurements/org-chart/  components/  renders-2x/  icons/  illustrations/  tokens.css  tokens.json
tools/  overlay.html · measure.js · components.js · shots.js
```

## Rules everywhere (also outside the org chart)
- Anything dragged in noddo is level 4 and tilted −1.5° (documents between folders, profile, org chart) — check every drag.
- Toasts: white card, bottom left, round status icon (green tick), no period — never black.
- No sharp corners on lines: every turn and fork is rounded.
- The AI edge tab is on every screen; with the panel open a canvas only gets narrower from the right.

## Not in this package
People list (sent 1 Dec), everything else.
