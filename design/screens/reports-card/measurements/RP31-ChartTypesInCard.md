# reports-card / RP31-ChartTypesInCard

Board: 31 · Chart types · all ten as they look in a card

Rendered at 1502×2640 (the board frame). x/y are page pixels from the top-left of the frame; the sidebar is left out. Colours are rgb and the token they resolve to. Picture: `renders-2x/reports-card/RP31-ChartTypesInCard@2x.png` and `screens/reports-card/images/RP31-ChartTypesInCard.png`.

| # | element | text | x,y | w×h | font | colour | background | border | radius | padding | gap | shadow |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `h1.h1` | Chart types | 48,48 | 1406×40 | Inter Tight 32px/40px 600 ls -0.64px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 2 | `div.sec` | Every chart a report can be, as it looks in a card. noddo picks the chart from the data; a person can change it to another one that fits. | 48,96 | 1406×22 | Inter 15px/22px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 3 | `div.col > span.row > b` | 1 · Number | 48,150 | 82×22 | Inter Tight 16px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 4 | `div.col > span.row > span` | Approved | 140,150 | 72×22 | Inter 12px/22px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 6px | 0px 8px |  |  |
| 5 | `div.col > div.col > span.sec` | One number, with what it is compared to. | 48,174 | 693×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 6 | `div.g2 > div.col > a.rc` |  | 48,204 | 693×390 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 7 | `div.between > span.col > span.wt` | Headcount | 72,226 | 147×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 8 | `div.between > span.col > span.hint` | We are 180 people · today | 72,252 | 147×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 9 | `div.between > span.row > span.row.hint` | Live | 636,234 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 10 | `span.row > span.row.hint > span.live` |  | 636,238 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 11 | `div.between > span.row > button.ib` |  | 685,226 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 12 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 693,234 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 13 | `div.row > div.row > span.hero` | 180 | 72,388 | 148×80 | Inter Tight 80px/80px 500 ls -2.4px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 14 | `div.row > span.col > span.sec` | people today | 234,422 | 102×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 15 | `div.row > span.col > span.hint` | +22 vs a year ago | 234,442 | 102×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 16 | `div.col > div > svg` (icon: chart) |  | 412,355 | 305×124 |  | rgb(11, 11, 12) (--text-primary) stroke 2.5 |  |  |  |  |  |  |
| 17 | `div.col > div > span` |  | 631,365 | 1×106 |  |  | rgb(201, 201, 206) (--illustration-support) |  |  |  |  |  |
| 18 | `div.col > div > div` |  | 465,328 | 174×62 |  |  | rgb(255, 255, 255) (--surface-page) |  | 10px | 10px 12px | 6px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px |
| 19 | `div > div > b` | August 2026 | 477,338 | 150×18 | Inter 13px/18px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 20 | `div > div > span.sec` | Headcount | 477,362 | 67×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 21 | `div > div > b` | 174 | 564,362 | 25×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 22 | `div.col > div.between.hint > span` | Dec 2025 | 412,485 | 55×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 23 | `div.col > div.between.hint > span` | Nov 2026 | 661,485 | 56×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 24 | `div.col > span.row > b` | 2 · Bars | 761,150 | 58×22 | Inter Tight 16px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 25 | `div.col > span.row > span` | Approved | 829,150 | 72×22 | Inter 12px/22px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 6px | 0px 8px |  |  |
| 26 | `div.col > div.col > span.sec` | Names side by side: departments, offices, managers. Sorted from the biggest. | 761,174 | 693×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 27 | `div.g2 > div.col > a.rc` |  | 761,204 | 693×390 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 28 | `div.between > span.col > span.wt` | Headcount by department | 785,226 | 224×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 29 | `div.between > span.col > span.hint` | A third of us are engineers · today | 785,252 | 224×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 30 | `div.between > span.row > span.row.hint` | Live | 1349,234 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 31 | `span.row > span.row.hint > span.live` |  | 1349,238 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 32 | `div.between > span.row > button.ib` |  | 1398,226 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 33 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 1406,234 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 34 | `div.col > div.row > span` | 180 | 1378,322 | 52×20 | Inter Tight 16px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 35 | `div.col > div.row > span.sec` | Engineering | 785,354 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 36 | `div.col > div.row > span` |  | 947,358 | 419×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 37 | `div.row > span > span` |  | 947,358 | 419×12 |  |  | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 38 | `div.col > div.row > span.lb5` | 64 | 1378,355 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 39 | `div.col > div.row > span.sec` | Sales | 785,386 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 40 | `div.col > div.row > span` |  | 947,390 | 419×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 41 | `div.row > span > span` |  | 947,390 | 247×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 42 | `div.col > div.row > span.lb5` | 38 | 1378,387 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 43 | `div.col > div.row > span.sec` | Customer success | 785,418 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 44 | `div.col > div.row > span` |  | 947,422 | 419×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 45 | `div.row > span > span` |  | 947,422 | 159×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 46 | `div.col > div.row > span.lb5` | 24 | 1378,419 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 47 | `div.col > div.row > span.sec` | Operations | 785,450 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 48 | `div.col > div.row > span` |  | 947,454 | 419×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 49 | `div.row > span > span` |  | 947,454 | 138×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 50 | `div.col > div.row > span.lb5` | 21 | 1378,451 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 51 | `div.col > div.row > span.sec` | Finance | 785,482 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 52 | `div.col > div.row > span` |  | 947,486 | 419×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 53 | `div.row > span > span` |  | 947,486 | 92×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 54 | `div.col > div.row > span.lb5` | 14 | 1378,483 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 55 | `div.col > div.row > span.sec` | Other · 3 | 785,514 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 56 | `div.col > div.row > span` |  | 947,518 | 419×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 57 | `div.row > span > span` |  | 947,518 | 126×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 58 | `div.col > div.row > span.lb5` | 19 | 1378,515 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 59 | `div.col > span.row > b` | 3 · Columns | 48,626 | 92×22 | Inter Tight 16px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 60 | `div.col > span.row > span` | Approved | 150,626 | 72×22 | Inter 12px/22px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 6px | 0px 8px |  |  |
| 61 | `div.col > div.col > span.sec` | Groups that have an order: tenure, age, rating, weeks. | 48,650 | 693×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 62 | `div.g2 > div.col > a.rc` |  | 48,680 | 693×390 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 63 | `div.between > span.col > span.wt` | People by tenure | 72,702 | 251×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 64 | `div.between > span.col > span.hint` | Half of us joined in the last two years · today | 72,728 | 251×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 65 | `div.between > span.row > span.row.hint` | Live | 636,710 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 66 | `span.row > span.row.hint > span.live` |  | 636,714 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 67 | `div.between > span.row > button.ib` |  | 685,702 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 68 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 693,710 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 69 | `a.rc > div > svg` (icon: chart) |  | 72,804 | 645×200 |  | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 70 | `div.col > span.row > b` | 4 · Line | 761,626 | 56×22 | Inter Tight 16px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 71 | `div.col > span.row > span` | Approved | 827,626 | 72×22 | Inter 12px/22px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 6px | 0px 8px |  |  |
| 72 | `div.col > div.col > span.sec` | One number over time, with the same period a year earlier. | 761,650 | 693×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 73 | `div.g2 > div.col > a.rc` |  | 761,680 | 693×390 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 74 | `div.between > span.col > span.wt` | Headcount by month | 785,702 | 221×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 75 | `div.between > span.col > span.hint` | We grew 14% this year · last 12 months | 785,728 | 221×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 76 | `div.between > span.row > span.row.hint` | Live | 1349,710 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 77 | `span.row > span.row.hint > span.live` |  | 1349,714 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 78 | `div.between > span.row > button.ib` |  | 1398,702 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 79 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 1406,710 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 80 | `div > div > svg` (icon: chart) |  | 785,787 | 645×200 |  | rgb(11, 11, 12) (--text-primary) stroke 2.5 |  |  |  |  |  |  |
| 81 | `div > div > span` |  | 1258,801 | 1×156 |  |  | rgb(201, 201, 206) (--illustration-support) |  |  |  |  |  |
| 82 | `div > div > div` |  | 1272,859 | 174×86 |  |  | rgb(255, 255, 255) (--surface-page) |  | 10px | 10px 12px | 6px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px |
| 83 | `div > div > b` | August 2026 | 1284,869 | 150×18 | Inter 13px/18px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 84 | `div > div > span.sec` | Headcount | 1284,893 | 82×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 85 | `div > div > b` | 174 | 1386,893 | 25×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 86 | `div > div > span.sec` | A year earlier | 1284,917 | 82×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 87 | `div > div > b` | 153 | 1386,917 | 25×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 88 | `div > div.hint > span.row` | a year earlier | 785,1006 | 94×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 89 | `div.hint > span.row > span` |  | 785,1013 | 14×2 |  |  |  | T 2px dashed rgb(156, 156, 163) (--text-disabled) | R 0 | B 0 | L 0 |  |  |  |  |
| 90 | `div.col > span.row > b` | 5 · Several lines | 48,1102 | 121×22 | Inter Tight 16px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 91 | `div.col > span.row > span` | Approved | 179,1102 | 72×22 | Inter 12px/22px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 6px | 0px 8px |  |  |
| 92 | `div.col > div.col > span.sec` | Up to four groups over time. Each line is named at its end, no legend to look up. | 48,1126 | 693×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 93 | `div.g2 > div.col > a.rc` |  | 48,1156 | 693×390 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 94 | `div.between > span.col > span.wt` | Headcount by office and month | 72,1178 | 268×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 95 | `div.between > span.col > span.hint` | Remote grew the fastest · last 12 months | 72,1204 | 268×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 96 | `div.between > span.row > span.row.hint` | Live | 636,1186 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 97 | `span.row > span.row.hint > span.live` |  | 636,1190 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 98 | `div.between > span.row > button.ib` |  | 685,1178 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 99 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 693,1186 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 100 | `a.rc > div > svg` (icon: chart) |  | 72,1280 | 645×200 |  | rgb(11, 11, 12) (--text-primary) stroke 2.5 |  |  |  |  |  |  |
| 101 | `div.col > span.row > b` | 6 · Stacked bars | 761,1102 | 125×22 | Inter Tight 16px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 102 | `div.col > span.row > span` | Approved | 896,1102 | 72×22 | Inter 12px/22px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 6px | 0px 8px |  |  |
| 103 | `div.col > div.col > span.sec` | Names split by a second thing: department by employment type. A card shows the five biggest and folds the rest into “Other”; it never scroll | 761,1126 | 693×36 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 104 | `div.g2 > div.col > a.rc` |  | 761,1174 | 693×390 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 105 | `div.between > span.col > span.wt` | Headcount by department and employment type | 785,1196 | 414×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 106 | `div.between > span.col > span.hint` | Most contractors are in Engineering · today | 785,1222 | 414×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 107 | `div.between > span.row > span.row.hint` | Live | 1349,1204 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 108 | `span.row > span.row.hint > span.live` |  | 1349,1208 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 109 | `div.between > span.row > button.ib` |  | 1398,1196 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 110 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 1406,1204 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 111 | `div.col > div.row > span` | 180 | 1394,1277 | 36×20 | Inter Tight 16px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 112 | `div.col > div.row > span.sec` | Engineering | 785,1309 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 113 | `div.col > div.row > span` |  | 947,1313 | 435×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 114 | `div.row > span > span` |  | 947,1313 | 353×12 |  |  | rgb(110, 22, 48) (--accent) | T 0 | R 2px solid rgb(255, 255, 255) (--accent-on-dark) | B 0 | L 0 |  |  |  |  |
| 115 | `div.row > span > span` |  | 1300,1313 | 27×12 |  |  | rgb(47, 99, 196) (--chart-positive) | T 0 | R 2px solid rgb(255, 255, 255) (--accent-on-dark) | B 0 | L 0 |  |  |  |  |
| 116 | `div.row > span > span` |  | 1328,1313 | 54×12 |  |  | rgb(199, 125, 10) | T 0 | R 2px solid rgb(255, 255, 255) (--accent-on-dark) | B 0 | L 0 |  |  |  |  |
| 117 | `div.col > div.row > span.lb5` | 64 | 1394,1310 | 36×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 118 | `div.col > div.row > span.sec` | Sales | 785,1341 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 119 | `div.col > div.row > span` |  | 947,1345 | 435×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 120 | `div.row > span > span` |  | 947,1345 | 224×12 |  |  | rgb(110, 22, 48) (--accent) | T 0 | R 2px solid rgb(255, 255, 255) (--accent-on-dark) | B 0 | L 0 |  |  |  |  |
| 121 | `div.row > span > span` |  | 1171,1345 | 20×12 |  |  | rgb(47, 99, 196) (--chart-positive) | T 0 | R 2px solid rgb(255, 255, 255) (--accent-on-dark) | B 0 | L 0 |  |  |  |  |
| 122 | `div.row > span > span` |  | 1192,1345 | 14×12 |  |  | rgb(199, 125, 10) | T 0 | R 2px solid rgb(255, 255, 255) (--accent-on-dark) | B 0 | L 0 |  |  |  |  |
| 123 | `div.col > div.row > span.lb5` | 38 | 1394,1342 | 36×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 124 | `div.col > div.row > span.sec` | Customer success | 785,1373 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 125 | `div.col > div.row > span` |  | 947,1377 | 435×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 126 | `div.row > span > span` |  | 947,1377 | 129×12 |  |  | rgb(110, 22, 48) (--accent) | T 0 | R 2px solid rgb(255, 255, 255) (--accent-on-dark) | B 0 | L 0 |  |  |  |  |
| 127 | `div.row > span > span` |  | 1076,1377 | 27×12 |  |  | rgb(47, 99, 196) (--chart-positive) | T 0 | R 2px solid rgb(255, 255, 255) (--accent-on-dark) | B 0 | L 0 |  |  |  |  |
| 128 | `div.row > span > span` |  | 1103,1377 | 7×12 |  |  | rgb(199, 125, 10) | T 0 | R 2px solid rgb(255, 255, 255) (--accent-on-dark) | B 0 | L 0 |  |  |  |  |
| 129 | `div.col > div.row > span.lb5` | 24 | 1394,1374 | 36×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 130 | `div.col > div.row > span.sec` | Operations | 785,1405 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 131 | `div.col > div.row > span` |  | 947,1409 | 435×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 132 | `div.row > span > span` |  | 947,1409 | 116×12 |  |  | rgb(110, 22, 48) (--accent) | T 0 | R 2px solid rgb(255, 255, 255) (--accent-on-dark) | B 0 | L 0 |  |  |  |  |
| 133 | `div.row > span > span` |  | 1063,1409 | 20×12 |  |  | rgb(47, 99, 196) (--chart-positive) | T 0 | R 2px solid rgb(255, 255, 255) (--accent-on-dark) | B 0 | L 0 |  |  |  |  |
| 134 | `div.row > span > span` |  | 1083,1409 | 7×12 |  |  | rgb(199, 125, 10) | T 0 | R 2px solid rgb(255, 255, 255) (--accent-on-dark) | B 0 | L 0 |  |  |  |  |
| 135 | `div.col > div.row > span.lb5` | 21 | 1394,1406 | 36×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 136 | `div.col > div.row > span.sec` | Finance | 785,1437 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 137 | `div.col > div.row > span` |  | 947,1441 | 435×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 138 | `div.row > span > span` |  | 947,1441 | 82×12 |  |  | rgb(110, 22, 48) (--accent) | T 0 | R 2px solid rgb(255, 255, 255) (--accent-on-dark) | B 0 | L 0 |  |  |  |  |
| 139 | `div.row > span > span` |  | 1029,1441 | 14×12 |  |  | rgb(47, 99, 196) (--chart-positive) | T 0 | R 2px solid rgb(255, 255, 255) (--accent-on-dark) | B 0 | L 0 |  |  |  |  |
| 140 | `div.col > div.row > span.lb5` | 14 | 1394,1438 | 36×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 141 | `div.col > div.row > span.sec` | Other · 3 | 785,1469 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 142 | `div.col > div.row > span` |  | 947,1473 | 435×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 143 | `div.row > span > span` |  | 947,1473 | 102×12 |  |  | rgb(110, 22, 48) (--accent) | T 0 | R 2px solid rgb(255, 255, 255) (--accent-on-dark) | B 0 | L 0 |  |  |  |  |
| 144 | `div.row > span > span` |  | 1049,1473 | 20×12 |  |  | rgb(47, 99, 196) (--chart-positive) | T 0 | R 2px solid rgb(255, 255, 255) (--accent-on-dark) | B 0 | L 0 |  |  |  |  |
| 145 | `div.row > span > span` |  | 1069,1473 | 7×12 |  |  | rgb(199, 125, 10) | T 0 | R 2px solid rgb(255, 255, 255) (--accent-on-dark) | B 0 | L 0 |  |  |  |  |
| 146 | `div.col > div.row > span.lb5` | 19 | 1394,1470 | 36×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 147 | `div > div.col > div` |  | 1188,1263 | 178×86 |  |  | rgb(255, 255, 255) (--surface-page) |  | 10px | 10px 12px | 6px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px |
| 148 | `div.col > div > b` | Engineering · Contractor | 1200,1273 | 154×18 | Inter 13px/18px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 149 | `div > div > span.sec` | People | 1200,1297 | 92×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 150 | `div > div > b` | 8 | 1312,1297 | 30×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 151 | `div > div > span.sec` | Of Engineering | 1200,1321 | 92×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 152 | `div > div > b` | 13% | 1312,1321 | 30×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 153 | `div.hint > div.row.hint > span.row` | Full-time | 785,1503 | 63×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 154 | `div.row.hint > span.row > span.dot` |  | 785,1507 | 8×8 |  |  | rgb(110, 22, 48) (--accent) |  | 50% |  |  |  |
| 155 | `div.hint > div.row.hint > span.row` | Part-time | 864,1503 | 67×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 156 | `div.row.hint > span.row > span.dot` |  | 864,1507 | 8×8 |  |  | rgb(47, 99, 196) (--chart-positive) |  | 50% |  |  |  |
| 157 | `div.hint > div.row.hint > span.row` | Contractor | 947,1503 | 75×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 158 | `div.row.hint > span.row > span.dot` |  | 947,1507 | 8×8 |  |  | rgb(199, 125, 10) |  | 50% |  |  |  |
| 159 | `div.col > span.row > b` | 7 · Two-sided bars | 48,1596 | 143×22 | Inter Tight 16px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 160 | `div.col > span.row > span` | Approved | 201,1596 | 72×22 | Inter 12px/22px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 6px | 0px 8px |  |  |
| 161 | `div.col > div.col > span.sec` | Two opposite numbers over time: joined above the line, left below it. | 48,1620 | 693×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 162 | `div.g2 > div.col > a.rc` |  | 48,1650 | 693×390 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 163 | `div.between > span.col > span.wt` | Hires and leavers by month | 72,1672 | 268×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 164 | `div.between > span.col > span.hint` | October was the busiest month · last 12 months | 72,1698 | 268×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 165 | `div.between > span.row > span.row.hint` | Live | 636,1680 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 166 | `span.row > span.row.hint > span.live` |  | 636,1684 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 167 | `div.between > span.row > button.ib` |  | 685,1672 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 168 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 693,1680 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 169 | `a.rc > div > svg` (icon: chart) |  | 72,1759 | 645×200 |  | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 170 | `div.hint > span.row > span.row` | joined | 72,1973 | 46×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 4px |  |
| 171 | `span.row > span.row > span.dot` |  | 72,1977 | 8×8 |  |  | rgb(47, 99, 196) (--chart-positive) |  | 50% |  |  |  |
| 172 | `div.hint > span.row > span.row` | left | 130,1973 | 30×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 4px |  |
| 173 | `span.row > span.row > span.dot` |  | 130,1977 | 8×8 |  |  | rgb(194, 84, 35) (--chart-negative) |  | 50% |  |  |  |
| 174 | `div.col > span.row > b` | 8 · Donut | 761,1596 | 70×22 | Inter Tight 16px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 175 | `div.col > span.row > span` | Approved | 841,1596 | 72×22 | Inter 12px/22px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 6px | 0px 8px |  |  |
| 176 | `div.col > div.col > span.sec` | Parts of a whole — only when there are two or three parts. With more, noddo draws bars. Hovering a part shows its numbers. | 761,1620 | 693×36 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 177 | `div.g2 > div.col > a.rc` |  | 761,1668 | 693×390 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 178 | `div.between > span.col > span.wt` | Leavers by reason | 785,1690 | 263×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 179 | `div.between > span.col > span.hint` | Most people who left chose to · last 12 months | 785,1716 | 263×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 180 | `div.between > span.row > span.row.hint` | Live | 1349,1698 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 181 | `span.row > span.row.hint > span.live` |  | 1349,1702 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 182 | `div.between > span.row > button.ib` |  | 1398,1690 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 183 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 1406,1698 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 184 | `a.rc > div.row > svg` (icon: chart) |  | 871,1815 | 154×154 |  | rgb(11, 11, 12) (--text-primary) stroke 26 |  |  |  |  |  |  |
| 185 | `div.col > div.row.hint > span` | People | 1231,1836 | 56×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 186 | `div.col > div.row.hint > span` | Share | 1297,1836 | 48×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 187 | `div.col > div.row > span.dot` |  | 1065,1870 | 8×8 |  |  | rgb(110, 22, 48) (--accent) |  | 50% |  |  |  |
| 188 | `div.col > div.row > span` | Voluntary | 1083,1864 | 138×20 | Inter 13px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 189 | `div.col > div.row > span` | 9 | 1231,1864 | 56×20 | Inter 13px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 190 | `div.col > div.row > span.sec` | 64% | 1297,1864 | 48×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 191 | `div.col > div.row > span.dot` |  | 1065,1902 | 8×8 |  |  | rgb(47, 99, 196) (--chart-positive) |  | 50% |  |  |  |
| 192 | `div.col > div.row > span` | End of contract | 1083,1896 | 138×20 | Inter 13px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 193 | `div.col > div.row > span` | 3 | 1231,1896 | 56×20 | Inter 13px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 194 | `div.col > div.row > span.sec` | 21% | 1297,1896 | 48×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 195 | `div.col > div.row > span.dot` |  | 1065,1934 | 8×8 |  |  | rgb(199, 125, 10) |  | 50% |  |  |  |
| 196 | `div.col > div.row > span` | Involuntary | 1083,1928 | 138×20 | Inter 13px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 197 | `div.col > div.row > span` | 2 | 1231,1928 | 56×20 | Inter 13px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 198 | `div.col > div.row > span.sec` | 14% | 1297,1928 | 48×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 199 | `a.rc > div.row > div` |  | 955,1950 | 174×86 |  |  | rgb(255, 255, 255) (--surface-page) |  | 10px | 10px 12px | 6px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px |
| 200 | `div.row > div > b` | Voluntary | 967,1960 | 150×18 | Inter 13px/18px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 201 | `div > div > span.sec` | People | 967,1984 | 42×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 202 | `div > div > b` | 9 | 1029,1984 | 30×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 203 | `div > div > span.sec` | Share | 967,2008 | 42×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 204 | `div > div > b` | 64% | 1029,2008 | 30×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 205 | `div.col > span.row > b` | 9 · Heat map | 48,2090 | 97×22 | Inter Tight 16px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 206 | `div.col > span.row > span` | Approved | 155,2090 | 72×22 | Inter 12px/22px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 6px | 0px 8px |  |  |
| 207 | `div.col > div.col > span.sec` | Two things at once, when the pattern matters more than each number: department by month. | 48,2114 | 693×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 208 | `div.g2 > div.col > a.rc` |  | 48,2144 | 693×390 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 209 | `div.between > span.col > span.wt` | Absence rate by department and month | 72,2166 | 367×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 210 | `div.between > span.col > span.hint` | Absence peaks in August, most of all in Sales · last 12 months, % | 72,2192 | 367×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 211 | `div.between > span.row > span.row.hint` | Live | 636,2174 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 212 | `span.row > span.row.hint > span.live` |  | 636,2178 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 213 | `div.between > span.row > button.ib` |  | 685,2166 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 214 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 693,2174 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 215 | `div.col > div.row > span.hint` | Dec | 205,2273 | 40×16 | Inter 11px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 216 | `div.col > div.row > span.hint` | Jan | 248,2273 | 40×16 | Inter 11px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 217 | `div.col > div.row > span.hint` | Feb | 291,2273 | 40×16 | Inter 11px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 218 | `div.col > div.row > span.hint` | Mar | 334,2273 | 40×16 | Inter 11px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 219 | `div.col > div.row > span.hint` | Apr | 377,2273 | 40×16 | Inter 11px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 220 | `div.col > div.row > span.hint` | May | 420,2273 | 40×16 | Inter 11px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 221 | `div.col > div.row > span.hint` | Jun | 462,2273 | 40×16 | Inter 11px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 222 | `div.col > div.row > span.hint` | Jul | 505,2273 | 40×16 | Inter 11px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 223 | `div.col > div.row > span.hint` | Aug | 548,2273 | 40×16 | Inter 11px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 224 | `div.col > div.row > span.hint` | Sep | 591,2273 | 40×16 | Inter 11px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 225 | `div.col > div.row > span.hint` | Oct | 634,2273 | 40×16 | Inter 11px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 226 | `div.col > div.row > span.hint` | Nov | 677,2273 | 40×16 | Inter 11px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 227 | `div.col > div.row > span.sec` | Engineering | 72,2294 | 130×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 228 | `div.col > div.row > span` | 2.1 | 205,2292 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 229 | `div.col > div.row > span` | 1.4 | 248,2292 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.914706 0.862941 0.878235) (--accent-muted) |  | 6px |  |  |  |
| 230 | `div.col > div.row > span` | 1.6 | 291,2292 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 231 | `div.col > div.row > span` | 1.5 | 334,2292 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.914706 0.862941 0.878235) (--accent-muted) |  | 6px |  |  |  |
| 232 | `div.col > div.row > span` | 1.8 | 377,2292 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 233 | `div.col > div.row > span` | 1.9 | 420,2292 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 234 | `div.col > div.row > span` | 2.4 | 462,2292 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.715686 0.543137 0.594118) (--accent-ring) |  | 6px |  |  |  |
| 235 | `div.col > div.row > span` | 3.3 | 505,2292 | 40×24 | Inter 11px/24px 400 | rgb(255, 255, 255) (--text-inverse) | color(srgb 0.573529 0.314706 0.391176) (--chart-seq-4) |  | 6px |  |  |  |
| 236 | `div.col > div.row > span` | 4.0 | 548,2292 | 40×24 | Inter 11px/24px 400 | rgb(255, 255, 255) (--text-inverse) | color(srgb 0.573529 0.314706 0.391176) (--chart-seq-4) |  | 6px |  |  |  |
| 237 | `div.col > div.row > span` | 2.0 | 591,2292 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 238 | `div.col > div.row > span` | 1.7 | 634,2292 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 239 | `div.col > div.row > span` | 1.9 | 677,2292 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 240 | `div.col > div.row > span.sec` | Sales | 72,2321 | 130×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 241 | `div.col > div.row > span` | 2.9 | 205,2319 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.715686 0.543137 0.594118) (--accent-ring) |  | 6px |  |  |  |
| 242 | `div.col > div.row > span` | 1.9 | 248,2319 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 243 | `div.col > div.row > span` | 2.2 | 291,2319 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 244 | `div.col > div.row > span` | 2.0 | 334,2319 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 245 | `div.col > div.row > span` | 2.1 | 377,2319 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 246 | `div.col > div.row > span` | 2.4 | 420,2319 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.715686 0.543137 0.594118) (--accent-ring) |  | 6px |  |  |  |
| 247 | `div.col > div.row > span` | 3.1 | 462,2319 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.715686 0.543137 0.594118) (--accent-ring) |  | 6px |  |  |  |
| 248 | `div.col > div.row > span` | 4.0 | 505,2319 | 40×24 | Inter 11px/24px 400 | rgb(255, 255, 255) (--text-inverse) | color(srgb 0.573529 0.314706 0.391176) (--chart-seq-4) |  | 6px |  |  |  |
| 249 | `div.col > div.row > span` | 4.9 | 548,2319 | 40×24 | Inter 11px/24px 400 | rgb(255, 255, 255) (--text-inverse) | color(srgb 0.431373 0.0862745 0.188235) |  | 6px |  |  |  |
| 250 | `div.col > div.row > span` | 2.6 | 591,2319 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.715686 0.543137 0.594118) (--accent-ring) |  | 6px |  |  |  |
| 251 | `div.col > div.row > span` | 2.3 | 634,2319 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 252 | `div.col > div.row > span` | 2.5 | 677,2319 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.715686 0.543137 0.594118) (--accent-ring) |  | 6px |  |  |  |
| 253 | `div.col > div.row > span.sec` | Customer success | 72,2348 | 130×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 254 | `div.col > div.row > span` | 2.6 | 205,2346 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.715686 0.543137 0.594118) (--accent-ring) |  | 6px |  |  |  |
| 255 | `div.col > div.row > span` | 1.7 | 248,2346 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 256 | `div.col > div.row > span` | 1.9 | 291,2346 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 257 | `div.col > div.row > span` | 1.8 | 334,2346 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 258 | `div.col > div.row > span` | 2.0 | 377,2346 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 259 | `div.col > div.row > span` | 2.1 | 420,2346 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 260 | `div.col > div.row > span` | 2.7 | 462,2346 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.715686 0.543137 0.594118) (--accent-ring) |  | 6px |  |  |  |
| 261 | `div.col > div.row > span` | 3.5 | 505,2346 | 40×24 | Inter 11px/24px 400 | rgb(255, 255, 255) (--text-inverse) | color(srgb 0.573529 0.314706 0.391176) (--chart-seq-4) |  | 6px |  |  |  |
| 262 | `div.col > div.row > span` | 4.3 | 548,2346 | 40×24 | Inter 11px/24px 400 | rgb(255, 255, 255) (--text-inverse) | color(srgb 0.431373 0.0862745 0.188235) |  | 6px |  |  |  |
| 263 | `div.col > div.row > span` | 2.3 | 591,2346 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 264 | `div.col > div.row > span` | 2.0 | 634,2346 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 265 | `div.col > div.row > span` | 2.2 | 677,2346 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 266 | `div.col > div.row > span.sec` | Operations | 72,2375 | 130×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 267 | `div.col > div.row > span` | 2.2 | 205,2373 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 268 | `div.col > div.row > span` | 1.5 | 248,2373 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.914706 0.862941 0.878235) (--accent-muted) |  | 6px |  |  |  |
| 269 | `div.col > div.row > span` | 1.7 | 291,2373 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 270 | `div.col > div.row > span` | 1.6 | 334,2373 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 271 | `div.col > div.row > span` | 1.8 | 377,2373 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 272 | `div.col > div.row > span` | 1.9 | 420,2373 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 273 | `div.col > div.row > span` | 2.5 | 462,2373 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.715686 0.543137 0.594118) (--accent-ring) |  | 6px |  |  |  |
| 274 | `div.col > div.row > span` | 3.2 | 505,2373 | 40×24 | Inter 11px/24px 400 | rgb(255, 255, 255) (--text-inverse) | color(srgb 0.573529 0.314706 0.391176) (--chart-seq-4) |  | 6px |  |  |  |
| 275 | `div.col > div.row > span` | 3.9 | 548,2373 | 40×24 | Inter 11px/24px 400 | rgb(255, 255, 255) (--text-inverse) | color(srgb 0.573529 0.314706 0.391176) (--chart-seq-4) |  | 6px |  |  |  |
| 276 | `div.col > div.row > span` | 2.1 | 591,2373 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 277 | `div.col > div.row > span` | 1.8 | 634,2373 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 278 | `div.col > div.row > span` | 2.0 | 677,2373 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 279 | `div.col > div.row > span.sec` | Finance | 72,2402 | 130×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 280 | `div.col > div.row > span` | 1.9 | 205,2400 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 281 | `div.col > div.row > span` | 1.3 | 248,2400 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.914706 0.862941 0.878235) (--accent-muted) |  | 6px |  |  |  |
| 282 | `div.col > div.row > span` | 1.5 | 291,2400 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.914706 0.862941 0.878235) (--accent-muted) |  | 6px |  |  |  |
| 283 | `div.col > div.row > span` | 1.4 | 334,2400 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.914706 0.862941 0.878235) (--accent-muted) |  | 6px |  |  |  |
| 284 | `div.col > div.row > span` | 1.6 | 377,2400 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 285 | `div.col > div.row > span` | 1.7 | 420,2400 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 286 | `div.col > div.row > span` | 2.2 | 462,2400 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 287 | `div.col > div.row > span` | 2.9 | 505,2400 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.715686 0.543137 0.594118) (--accent-ring) |  | 6px |  |  |  |
| 288 | `div.col > div.row > span` | 3.6 | 548,2400 | 40×24 | Inter 11px/24px 400 | rgb(255, 255, 255) (--text-inverse) | color(srgb 0.573529 0.314706 0.391176) (--chart-seq-4) |  | 6px |  |  |  |
| 289 | `div.col > div.row > span` | 1.9 | 591,2400 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 290 | `div.col > div.row > span` | 1.6 | 634,2400 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 291 | `div.col > div.row > span` | 1.8 | 677,2400 | 40×24 | Inter 11px/24px 400 | rgb(11, 11, 12) (--text-primary) | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 6px |  |  |  |
| 292 | `a.rc > div.col > div.row.hint` | Less More | 72,2447 | 645×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 293 | `div.col > div.row.hint > span` |  | 578,2450 | 16×10 |  |  | color(srgb 0.914706 0.862941 0.878235) (--accent-muted) |  | 3px |  |  |  |
| 294 | `div.col > div.row.hint > span` |  | 600,2450 | 16×10 |  |  | color(srgb 0.829412 0.725882 0.756471) (--chart-seq-2) |  | 3px |  |  |  |
| 295 | `div.col > div.row.hint > span` |  | 622,2450 | 16×10 |  |  | color(srgb 0.715686 0.543137 0.594118) (--accent-ring) |  | 3px |  |  |  |
| 296 | `div.col > div.row.hint > span` |  | 644,2450 | 16×10 |  |  | color(srgb 0.573529 0.314706 0.391176) (--chart-seq-4) |  | 3px |  |  |  |
| 297 | `div.col > div.row.hint > span` |  | 666,2450 | 16×10 |  |  | color(srgb 0.431373 0.0862745 0.188235) |  | 3px |  |  |  |
| 298 | `div.col > span.row > b` | 10 · Table | 761,2090 | 73×22 | Inter Tight 16px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 299 | `div.col > span.row > span` | Approved | 844,2090 | 72×22 | Inter 12px/22px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 6px | 0px 8px |  |  |
| 300 | `div.col > div.col > span.sec` | A list of people, or numbers that are better read than drawn. Every report also has its table. | 761,2114 | 693×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 301 | `div.g2 > div.col > a.rc` |  | 761,2144 | 693×390 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 302 | `div.between > span.col > span.wt` | New in Engineering | 785,2166 | 362×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 303 | `div.between > span.col > span.hint` | 6 people joined since October 2023 · start date from 1 Oct 2023 | 785,2192 | 362×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 304 | `div.between > span.row > span.row.hint` | Live | 1349,2174 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 305 | `span.row > span.row.hint > span.live` |  | 1349,2178 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 306 | `div.between > span.row > button.ib` |  | 1398,2166 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 307 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 1406,2174 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 308 | `tbody > tr > th` | Name | 785,2222 | 236×37 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 309 | `tbody > tr > th` | Job title | 1021,2222 | 233×37 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 310 | `tbody > tr > th` | Start date | 1254,2222 | 176×37 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 311 | `tbody > tr > td` |  | 785,2259 | 236×45 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 312 | `td > span.row > span.av.a24.t-plum` | AL | 797,2269 | 24×24 | Inter 10px/20px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 9999px |  |  |  |
| 313 | `td > span.row > b` | Anna Lee | 831,2271 | 63×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 314 | `tbody > tr > td.sec` | Product designer | 1021,2259 | 233×45 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 315 | `tbody > tr > td.sec` | 12 Mar 2024 | 1254,2259 | 176×45 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 316 | `tbody > tr > td` |  | 785,2304 | 236×45 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 317 | `td > span.row > span.av.a24.t-ocean` | DM | 797,2314 | 24×24 | Inter 10px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 9999px |  |  |  |
| 318 | `td > span.row > b` | Daniel Moore | 831,2316 | 89×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 319 | `tbody > tr > td.sec` | Frontend engineer | 1021,2304 | 233×45 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 320 | `tbody > tr > td.sec` | 6 Jan 2025 | 1254,2304 | 176×45 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 321 | `tbody > tr > td` |  | 785,2349 | 236×45 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 322 | `td > span.row > span.av.a24.t-teal` | EB | 797,2359 | 24×24 | Inter 10px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 9999px |  |  |  |
| 323 | `td > span.row > b` | Emma Brown | 831,2361 | 88×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 324 | `tbody > tr > td.sec` | QA engineer | 1021,2349 | 233×45 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 325 | `tbody > tr > td.sec` | 21 Oct 2023 | 1254,2349 | 176×45 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 326 | `tbody > tr > td` |  | 785,2394 | 236×45 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 327 | `td > span.row > span.av.a24.t-bronze` | JS | 797,2404 | 24×24 | Inter 10px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 9999px |  |  |  |
| 328 | `td > span.row > b` | Jack Scott | 831,2406 | 70×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 329 | `tbody > tr > td.sec` | Backend engineer | 1021,2394 | 233×45 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 330 | `tbody > tr > td.sec` | 14 Aug 2025 | 1254,2394 | 176×45 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 331 | `tbody > tr > td` |  | 785,2439 | 236×45 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 332 | `td > span.row > span.av.a24.t-teal` | MC | 797,2449 | 24×24 | Inter 10px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 9999px |  |  |  |
| 333 | `td > span.row > b` | Mark Cooper | 831,2451 | 87×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 334 | `tbody > tr > td.sec` | Backend engineer | 1021,2439 | 233×45 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 335 | `tbody > tr > td.sec` | 27 Nov 2023 | 1254,2439 | 176×45 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 336 | `tbody > tr > td` |  | 785,2484 | 236×45 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 337 | `td > span.row > span.av.a24.t-plum` | NW | 797,2494 | 24×24 | Inter 10px/20px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 9999px |  |  |  |
| 338 | `td > span.row > b` | Nina Ward | 831,2496 | 69×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 339 | `tbody > tr > td.sec` | Frontend engineer | 1021,2484 | 233×45 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 340 | `tbody > tr > td.sec` | 1 Apr 2024 | 1254,2484 | 176×45 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
