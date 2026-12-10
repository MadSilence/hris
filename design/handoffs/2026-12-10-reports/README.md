# noddo — Reports (analytics), Salary in one currency, the 404 check — for Petya · 10 Dec 2026 (v2)

**This archive replaces the first Reports archive of 10 Dec.** The whole Reports feature as approved by Ulia on the
board "noddo · Analytics" (9–10 Dec 2026) — now with every state drawn — the Report widget for Home, the Salary
page in one currency (board "noddo · Profile"), and the 404 page to check against. Everything is in English; the code translates. You have no access to the board — every frame is
here as a standalone HTML page, a PNG, and a table of every element measured with its token; every new
component is cropped at 2×.

## Start here
1. `1-reports/README.md` — what is inside, screen by screen, and what to build first.
2. `1-reports/TASKS-reports.md` — four tasks: the data for ten ready reports (T-1), money converted at today's
   rate (T-2, shared with the Salary page), Download › Picture (T-3), the public link page (T-4).
3. `1-reports/QUESTIONS-reports.md` — technical questions only; nothing in design or words is left to decide.
4. Each `1-reports/screens/<screen>/spec.md` — from `design/SCREEN_SPEC_TEMPLATE.md`; **every screen is `ready`.**
5. `2-salary-one-currency/` — Convert on the Salary page (approved).
6. `1-reports/screens/page-404-check/` — not new: check the built 404 against RP140; if it matches, nothing to do.
7. `1-reports/toasts/TOASTS.md` — the eight toasts, cropped (they are not shipped as whole screens).

## The 1:1 rule
Build each state so that a screenshot of it, taken at the frame's own size, laid over the frame's PNG shows no
difference (`tools/overlay.html`: opacity and difference). **Frame sizes:** the Reports frames are drawn at
**1710 × 1112** (sidebar open, light theme, 100 % zoom); the whole-page frames are as tall as the page; the
"Small1280" frames are **1280 × 832**; the two Edit home frames are the built screen's own **1440 × 900**; the
public link pages **1440 × 900** and **390 × 844**. The
size of every frame is the first line of its `measurements/<screen>/<frame>.md`.

- **Measurements win over pictures.** `measurements/` has, for every element of every frame (as a table `.md` and as data `.json`): position, size, font,
  colour **with the token it resolves to**, background, border, radius, padding, gap, shadow, and the Hugeicons
  name of every icon.
- **The spec wins over the export.** The export is a reference picture, never a source of values.
- Charts are drawn as SVG on the boards; the numbers in them are **made up**. Shapes, sizes, colours and where the
  numbers stand are the design; the data is the engine's.
- The page seen dimmed behind a window is the Reports page as it is — not part of that frame's state.
- A frame that differed from another only by a toast is not shipped; the toast is in `toasts/` (RP92, RP93, RP110,
  RP111, RP114, RP115, RP119, RP120).

## What is inside
```
README.md                 this file
1-reports/
  README.md               screens, statuses, build order
  TASKS-reports.md        T-1 … T-4
  QUESTIONS-reports.md    technical questions
  SCREENS.md              every frame: board number · file · size · what it shows
  screens/<screen>/       spec.md · words.md · export/*.html (+ assets) · images/*.png
  screens/reports-card/READY-REPORTS.md   the 51 ready reports, their order, chart and period
  measurements/<screen>/  one .md (table) and one .json (the same values as data) per frame
  renders-2x/<screen>/    every frame at 2× — for small details (1 px lines, icons, text edges)
  components/             the new components cropped at 2×, with their computed values
  toasts/                 every toast cropped at 2×, with its words, trigger and action (TOASTS.md)
  product-wide/           four rules that reach beyond Reports
  icons/ICONS.md          every Hugeicons glyph used, by name, and where
  illustrations/          the scenes used (from styles/noddo/assets/illustrations)
  tokens.css · tokens.json  the tokens the frames were drawn with
2-salary-one-currency/    README · spec.md · words.md · export/ · images/ (SC01–SC09, PP14)
tools/overlay.html        board PNG against your screenshot
```

## Rules that hold everywhere in this package
- Nothing is ever disabled. A choice offers only what exists (sizes of a widget, charts that fit).
- No black fills; a selected chip is accent-muted with accent text.
- No side panels: every window opens in the centre. A window opened from a window takes its place.
- A dropdown's own field is its search; a menu never holds a single action; destructive actions are red.
- People are sorted A–Z by first name. Dates "9 Dec 2026", in the current year without the year where the frame
  shows none. Toasts: past tense, no period.
- Under an AI answer: Copy and Ask again only — never thumbs.
- One date picker (`DatePicker` / `DateRangePicker`), one Share window, one filter look (`AudienceBuilder`).
- A report shows what the reader may see; "You see the people you have access to." stands in every report window.

## Not in this package
- **Reviews reports** — designed together with the Reviews feature.
- A dark theme.
- Share window: loading, a change that did not save, and a long list are described in its spec (the product's
  standard skeleton / error toast / scroll fade), not drawn.

Ulia's checker walks the built screens against these frames after the round.
