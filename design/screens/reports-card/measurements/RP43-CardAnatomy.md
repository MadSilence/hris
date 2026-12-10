# reports-card / RP43-CardAnatomy

Board: 43 · Report card — the base design: what is on it, and two ways to name it

Rendered at 1502×1720 (the board frame). x/y are page pixels from the top-left of the frame; the sidebar is left out. Colours are rgb and the token they resolve to. Picture: `renders-2x/reports-card/RP43-CardAnatomy@2x.png` and `screens/reports-card/images/RP43-CardAnatomy.png`.

| # | element | text | x,y | w×h | font | colour | background | border | radius | padding | gap | shadow |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `h1.h1` | Report card — the base design | 48,48 | 1406×40 | Inter Tight 32px/40px 600 ls -0.64px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 2 | `div.sec` | One card for every report: on Overview, in a category, in Mine and in Shared with me. A click anywhere on the card opens the report. Two in  | 48,96 | 1406×22 | Inter 15px/22px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 3 | `div > div > a.rc` |  | 88,182 | 693×390 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 4 | `div.between > span.col > span.wt` | Headcount by department | 112,204 | 224×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 5 | `div.between > span.col > span.hint` | A third of us are engineers · today | 112,230 | 224×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 6 | `div.between > span.row > svg.i16` (icon: PinIcon) |  | 650,212 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 7 | `div.between > span.row > span.row.hint` | Live | 676,212 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 8 | `span.row > span.row.hint > span.live` |  | 676,216 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 9 | `div.between > span.row > button.ib` |  | 725,204 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 10 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 733,212 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 11 | `div.col > div.row > span` | 180 | 705,270 | 52×20 | Inter Tight 16px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 12 | `div.col > div.row > span.sec` | Engineering | 112,302 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 13 | `div.col > div.row > span` |  | 274,306 | 419×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 14 | `div.row > span > span` |  | 274,306 | 419×12 |  |  | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 15 | `div.col > div.row > span.lb5` | 64 | 705,303 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 16 | `div.col > div.row > span.sec` | Sales | 112,334 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 17 | `div.col > div.row > span` |  | 274,338 | 419×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 18 | `div.row > span > span` |  | 274,338 | 247×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 19 | `div.col > div.row > span.lb5` | 38 | 705,335 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 20 | `div.col > div.row > span.sec` | Customer success | 112,366 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 21 | `div.col > div.row > span` |  | 274,370 | 419×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 22 | `div.row > span > span` |  | 274,370 | 159×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 23 | `div.col > div.row > span.lb5` | 24 | 705,367 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 24 | `div.col > div.row > span.sec` | Operations | 112,398 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 25 | `div.col > div.row > span` |  | 274,402 | 419×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 26 | `div.row > span > span` |  | 274,402 | 138×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 27 | `div.col > div.row > span.lb5` | 21 | 705,399 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 28 | `div.col > div.row > span.sec` | Finance | 112,430 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 29 | `div.col > div.row > span` |  | 274,434 | 419×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 30 | `div.row > span > span` |  | 274,434 | 92×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 31 | `div.col > div.row > span.lb5` | 14 | 705,431 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 32 | `div.col > div.row > span.sec` | Other · 3 | 112,462 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 33 | `div.col > div.row > span` |  | 274,466 | 419×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 34 | `div.row > span > span` |  | 274,466 | 126×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 35 | `div.col > div.row > span.lb5` | 19 | 705,463 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 36 | `div > div.hint > span.row` | legend, when the chart needs one | 112,496 | 213×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 37 | `div.hint > span.row > span` |  | 112,503 | 14×2 |  |  |  | T 2px dashed rgb(156, 156, 163) (--text-disabled) | R 0 | B 0 | L 0 |  |  |  |  |
| 38 | `a.rc > div.between.hint > span` | Shared with the People team | 594,536 | 163×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 39 | `div > div > span` | 1 | 54,204 | 22×22 | Inter 12px/20px 600 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 1px solid color(srgb 0.914706 0.862941 0.878235) (--accent-muted) | 6px |  |  |  |
| 40 | `div > div > span` | 2 | 54,230 | 22×22 | Inter 12px/20px 600 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 1px solid color(srgb 0.914706 0.862941 0.878235) (--accent-muted) | 6px |  |  |  |
| 41 | `div > div > span` | 3 | 639,152 | 22×22 | Inter 12px/20px 600 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 1px solid color(srgb 0.914706 0.862941 0.878235) (--accent-muted) | 6px |  |  |  |
| 42 | `div > div > span` | 4 | 689,152 | 22×22 | Inter 12px/20px 600 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 1px solid color(srgb 0.914706 0.862941 0.878235) (--accent-muted) | 6px |  |  |  |
| 43 | `div > div > span` | 5 | 732,152 | 22×22 | Inter 12px/20px 600 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 1px solid color(srgb 0.914706 0.862941 0.878235) (--accent-muted) | 6px |  |  |  |
| 44 | `div > div > span` | 6 | 54,352 | 22×22 | Inter 12px/20px 600 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 1px solid color(srgb 0.914706 0.862941 0.878235) (--accent-muted) | 6px |  |  |  |
| 45 | `div > div > span` | 7 | 54,490 | 22×22 | Inter 12px/20px 600 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 1px solid color(srgb 0.914706 0.862941 0.878235) (--accent-muted) | 6px |  |  |  |
| 46 | `div > div > span` | 8 | 793,532 | 22×22 | Inter 12px/20px 600 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 1px solid color(srgb 0.914706 0.862941 0.878235) (--accent-muted) | 6px |  |  |  |
| 47 | `div.col > div.row > span` | 1 | 853,182 | 22×22 | Inter 12px/20px 600 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 1px solid color(srgb 0.914706 0.862941 0.878235) (--accent-muted) | 6px |  |  |  |
| 48 | `div.row > span.col > b` | Title | 887,182 | 567×20 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 49 | `div.row > span.col > span.sec` | The report’s name: what is counted and how it is split — “Headcount by department”. Up to two lines, then “…”. | 887,204 | 567×36 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 50 | `div.col > div.row > span` | 2 | 853,254 | 22×22 | Inter 12px/20px 600 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 1px solid color(srgb 0.914706 0.862941 0.878235) (--accent-muted) | 6px |  |  |  |
| 51 | `div.row > span.col > b` | What the numbers show | 887,254 | 567×20 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 52 | `div.row > span.col > span.sec` | One short sentence, then the period: “A third of us are engineers · today”. One line. When there is nothing to say, only the period. | 887,276 | 567×36 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 53 | `div.col > div.row > span` | 3 | 853,326 | 22×22 | Inter 12px/20px 600 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 1px solid color(srgb 0.914706 0.862941 0.878235) (--accent-muted) | 6px |  |  |  |
| 54 | `div.row > span.col > b` | Pin | 887,326 | 149×20 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 55 | `div.row > span.col > span.sec` | Only on a pinned report. | 887,348 | 149×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 56 | `div.col > div.row > span` | 4 | 853,380 | 22×22 | Inter 12px/20px 600 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 1px solid color(srgb 0.914706 0.862941 0.878235) (--accent-muted) | 6px |  |  |  |
| 57 | `div.row > span.col > b` | Live or a date | 887,380 | 567×20 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 58 | `div.row > span.col > span.sec` | “Live” — today’s numbers, counted again each time the page opens. A date tag — the numbers of that day, they do not change. | 887,402 | 567×36 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 59 | `div.col > div.row > span` | 5 | 853,452 | 22×22 | Inter 12px/20px 600 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 1px solid color(srgb 0.914706 0.862941 0.878235) (--accent-muted) | 6px |  |  |  |
| 60 | `div.row > span.col > b` | Menu | 887,452 | 344×20 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 61 | `div.row > span.col > span.sec` | Pin to the top (or Unpin), Save a copy, Share, Download. | 887,474 | 344×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 62 | `div.col > div.row > span` | 6 | 853,506 | 22×22 | Inter 12px/20px 600 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 1px solid color(srgb 0.914706 0.862941 0.878235) (--accent-muted) | 6px |  |  |  |
| 63 | `div.row > span.col > b` | Chart | 887,506 | 567×20 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 64 | `div.row > span.col > span.sec` | One of the ten chart types, 200 high. The main value in the accent, the rest grey. Numbers are written on the chart. When the parts add up t | 887,528 | 567×54 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 65 | `div.col > div.row > span` | 7 | 853,596 | 22×22 | Inter 12px/20px 600 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 1px solid color(srgb 0.914706 0.862941 0.878235) (--accent-muted) | 6px |  |  |  |
| 66 | `div.row > span.col > b` | Legend | 887,596 | 567×20 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 67 | `div.row > span.col > span.sec` | Right under the chart, on the left — it belongs to the chart and moves with it. Only when the chart needs one. A scale (Less – More) sits un | 887,618 | 567×36 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 68 | `div.col > div.row > span` | 8 | 853,668 | 22×22 | Inter 12px/20px 600 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 1px solid color(srgb 0.914706 0.862941 0.878235) (--accent-muted) | 6px |  |  |  |
| 69 | `div.row > span.col > b` | Who sees it | 887,668 | 567×20 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 70 | `div.row > span.col > span.sec` | The bottom line of the card is kept for sharing and nothing else. Right: who sees it — one line, never a list of names, every case is below. | 887,690 | 567×54 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 71 | `h2.wt` | 8 · Who sees it — every case, always one line | 48,808 | 1406×28 | Inter Tight 22px/28px 600 ls -0.22px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 72 | `div.sec` | One name when there is one; a count when there are more. The names show on hover and in Share. A click on the line opens Share. | 48,842 | 1406×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 73 | `div > div.col > div.between` |  | 48,880 | 693×41 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  | 16px |  |
| 74 | `div.col > div.between > span.sec` | Nobody else | 48,890 | 78×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 75 | `div.col > div.between > span.hint.row` | Only you | 691,892 | 50×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 76 | `div > div.col > div.between` |  | 48,921 | 693×41 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  | 16px |  |
| 77 | `div.col > div.between > span.sec` | One team, role or person | 48,931 | 153×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 78 | `div.col > div.between > span.hint.row` | Shared with the People team | 578,933 | 163×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 79 | `div > div.col > div.between` |  | 48,962 | 693×41 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  | 16px |  |
| 80 | `div.col > div.between > span.sec` | Several of one kind | 48,972 | 118×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 81 | `div.col > div.between > span.hint.row` | Shared with 5 teams | 625,974 | 116×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 82 | `div > div.col > div.between` |  | 48,1003 | 693×41 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  | 16px |  |
| 83 | `div.col > div.between > span.sec` | Teams, roles and people mixed | 48,1013 | 191×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 84 | `div.col > div.between > span.hint.row` | Shared with 8 teams and people | 558,1015 | 183×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 85 | `div > div.col > div.between` |  | 48,1044 | 693×41 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  | 16px |  |
| 86 | `div.col > div.between > span.sec` | A public link is on | 48,1054 | 108×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 87 | `div.col > div.between > span.hint.row` | Public link · ends 12 Dec | 584,1056 | 157×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 88 | `div.between > span.hint.row > svg.i14` (icon: Link01Icon) |  | 584,1057 | 14×14 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 89 | `div > div.col > div.between` |  | 48,1085 | 693×41 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  | 16px |  |
| 90 | `div.col > div.between > span.sec` | A public link and people inside | 48,1095 | 187×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 91 | `div.col > div.between > span.hint.row` | Public link · shared with 5 teams | 539,1097 | 202×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 92 | `div.between > span.hint.row > svg.i14` (icon: Link01Icon) |  | 539,1098 | 14×14 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 93 | `div > div.col > div.between` |  | 48,1126 | 693×41 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  | 16px |  |
| 94 | `div.col > div.between > span.sec` | Someone shared it with you | 48,1136 | 171×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 95 | `div.col > div.between > span.hint.row` | Shared by Anna Lee | 601,1136 | 140×20 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 96 | `div.between > span.hint.row > span.av.a20.t-plum` | AL | 601,1136 | 20×20 | Inter 9px/16px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 9999px |  |  |  |
| 97 | `div > div > div.between.hint` |  | 813,886 | 460×44 |  |  |  |  | 16px | 14px 20px | 16px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 98 | `div > div.between.hint > span` | Shared with 5 teams | 1137,900 | 116×16 | Inter 12px/16px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 99 | `div > div > div` |  | 1063,938 | 140×122 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 10px | 10px 12px |  | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px |
| 100 | `div > div > div` | Customer success | 1076,949 | 114×20 | Inter 13px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 101 | `div > div > div` | Engineering | 1076,969 | 114×20 | Inter 13px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 102 | `div > div > div` | Finance | 1076,989 | 114×20 | Inter 13px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 103 | `div > div > div` | People team | 1076,1009 | 114×20 | Inter 13px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 104 | `div > div > div` | Sales | 1076,1029 | 114×20 | Inter 13px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 105 | `div > div > div.hint` | On hover: the names, A–Z, up to ten, then “and 4 more”. | 813,1080 | 420×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 106 | `h2.wt` | How the card is named — decided 9 Dec | 48,1231 | 1406×28 | Inter Tight 22px/28px 600 ls -0.22px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 107 | `div.col > div.col > b` | A report that comes with noddo | 48,1283 | 693×22 | Inter Tight 16px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 108 | `div.col > div.col > span.sec` | Title: the name of the report. Under it: what the numbers show, then the period. | 48,1307 | 693×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 109 | `div.g2 > div.col > a.rc` |  | 48,1337 | 693×390 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 110 | `div.between > span.col > span.wt` | Headcount by department | 72,1359 | 224×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 111 | `div.between > span.col > span.hint` | A third of us are engineers · today | 72,1385 | 224×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 112 | `div.between > span.row > span.row.hint` | Live | 636,1367 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 113 | `span.row > span.row.hint > span.live` |  | 636,1371 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 114 | `div.between > span.row > button.ib` |  | 685,1359 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 115 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 693,1367 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 116 | `div.col > div.row > span` | 180 | 665,1455 | 52×20 | Inter Tight 16px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 117 | `div.col > div.row > span.sec` | Engineering | 72,1487 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 118 | `div.col > div.row > span` |  | 234,1491 | 419×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 119 | `div.row > span > span` |  | 234,1491 | 419×12 |  |  | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 120 | `div.col > div.row > span.lb5` | 64 | 665,1488 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 121 | `div.col > div.row > span.sec` | Sales | 72,1519 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 122 | `div.col > div.row > span` |  | 234,1523 | 419×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 123 | `div.row > span > span` |  | 234,1523 | 247×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 124 | `div.col > div.row > span.lb5` | 38 | 665,1520 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 125 | `div.col > div.row > span.sec` | Customer success | 72,1551 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 126 | `div.col > div.row > span` |  | 234,1555 | 419×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 127 | `div.row > span > span` |  | 234,1555 | 159×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 128 | `div.col > div.row > span.lb5` | 24 | 665,1552 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 129 | `div.col > div.row > span.sec` | Operations | 72,1583 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 130 | `div.col > div.row > span` |  | 234,1587 | 419×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 131 | `div.row > span > span` |  | 234,1587 | 138×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 132 | `div.col > div.row > span.lb5` | 21 | 665,1584 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 133 | `div.col > div.row > span.sec` | Finance | 72,1615 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 134 | `div.col > div.row > span` |  | 234,1619 | 419×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 135 | `div.row > span > span` |  | 234,1619 | 92×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 136 | `div.col > div.row > span.lb5` | 14 | 665,1616 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 137 | `div.col > div.row > span.sec` | Other · 3 | 72,1647 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 138 | `div.col > div.row > span` |  | 234,1651 | 419×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 139 | `div.row > span > span` |  | 234,1651 | 126×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 140 | `div.col > div.row > span.lb5` | 19 | 665,1648 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 141 | `div.col > div.col > b` | Your own report | 761,1283 | 693×22 | Inter Tight 16px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 142 | `div.col > div.col > span.sec` | Title: the name you gave it. Under it: what is counted. The date tag says which day. | 761,1307 | 693×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 143 | `div.g2 > div.col > a.rc` |  | 761,1337 | 693×390 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 144 | `div.between > span.col > span.wt` | Board pack · Q3 | 785,1359 | 145×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 145 | `div.between > span.col > span.hint` | Headcount by legal entity | 785,1385 | 145×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 146 | `div.between > span.row > span.dtag` | 30 Sep 2026 | 1278,1363 | 110×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(243, 243, 245) (--surface-mist) |  | 6px | 0px 8px | 6px |  |
| 147 | `span.row > span.dtag > svg.i14` (icon: Calendar03Icon) |  | 1286,1368 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 148 | `div.between > span.row > button.ib` |  | 1398,1359 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 149 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 1406,1367 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 150 | `div.col > div.row > span.hero` | 174 | 785,1415 | 104×56 | Inter Tight 56px/56px 500 ls -1.68px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 151 | `div.row > span.col > span.sec` | people on 30 Sep 2026 | 903,1429 | 144×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 152 | `div.row > span.col > span.hint` | 180 today | 903,1449 | 144×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 153 | `div.col > div.row > span.sec` | Acme Sp. z o.o. | 785,1557 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 154 | `div.col > div.row > span` |  | 947,1561 | 419×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 155 | `div.row > span > span` |  | 947,1561 | 419×12 |  |  | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 156 | `div.col > div.row > span.lb5` | 112 | 1378,1558 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 157 | `div.col > div.row > span.sec` | Acme UAB | 785,1589 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 158 | `div.col > div.row > span` |  | 947,1593 | 419×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 159 | `div.row > span > span` |  | 947,1593 | 230×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 160 | `div.col > div.row > span.lb5` | 62 | 1378,1590 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 161 | `a.rc > div.between.hint > span` | Only you | 1380,1691 | 50×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
