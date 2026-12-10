# reports-overview / RP03-OverviewScrolled

Board: 3 · Overview while scrolling: chips and the category name stay in place

Rendered at 1710×1112 (the board frame). x/y are page pixels from the top-left of the frame; the sidebar is left out. Colours are rgb and the token they resolve to. Picture: `renders-2x/reports-overview/RP03-OverviewScrolled@2x.png` and `screens/reports-overview/images/RP03-OverviewScrolled.png`.

| # | element | text | x,y | w×h | font | colour | background | border | radius | padding | gap | shadow |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `main.mn` |  | 240,0 | 1470×1112 |  |  | rgb(255, 255, 255) (--surface-page) |  |  | 32px 48px 0px |  |  |
| 2 | `main.mn > div` |  | 240,0 | 1470×98 |  |  | rgb(255, 255, 255) (--surface-page) |  |  | 20px 48px 0px |  |  |
| 3 | `div > div.row > a.chip` | Pinned | 288,20 | 89×32 | Inter 13px/20px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 9999px | 0px 12px | 6px |  |
| 4 | `div.row > a.chip > svg.i14` (icon: PinIcon) |  | 301,29 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 5 | `div > div.row > a.chip.cur` | People | 385,20 | 69×32 | Inter 13px/20px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.914706 0.862941 0.878235) (--accent-muted) | 1px solid color(srgb 0.914706 0.862941 0.878235) (--accent-muted) | 9999px | 0px 12px | 6px |  |
| 6 | `div > div.row > a.chip` | Hiring | 462,20 | 63×32 | Inter 13px/20px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 9999px | 0px 12px | 6px |  |
| 7 | `div > div.row > a.chip` | Leaving | 533,20 | 75×32 | Inter 13px/20px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 9999px | 0px 12px | 6px |  |
| 8 | `div > div.row > a.chip` | Time off | 616,20 | 78×32 | Inter 13px/20px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 9999px | 0px 12px | 6px |  |
| 9 | `div > div.row > a.chip` | Attendance | 701,20 | 97×32 | Inter 13px/20px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 9999px | 0px 12px | 6px |  |
| 10 | `div > div.row > a.chip` | Lifecycle | 807,20 | 82×32 | Inter 13px/20px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 9999px | 0px 12px | 6px |  |
| 11 | `div > div.row > a.chip` | Pay | 896,20 | 49×32 | Inter 13px/20px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 9999px | 0px 12px | 6px |  |
| 12 | `div.between > div.col > h2.wt` | People | 288,70 | 72×28 | Inter Tight 22px/28px 600 ls -0.22px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 13 | `div > div.between > a.row.lk` | All 12 reports | 1563,78 | 99×20 | Inter 13px/20px 500 | rgb(110, 22, 48) (--accent) |  |  |  |  | 4px |  |
| 14 | `div.between > a.row.lk > svg.i14` (icon: ArrowRightIcon) |  | 1648,81 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 15 | `main.mn > div.g2 > a.rc` |  | 288,-72 | 677×348 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 16 | `div.between > span.col > span.wt` | Headcount by month | 312,-50 | 221×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 17 | `div.between > span.col > span.hint` | We grew 14% this year · last 12 months | 312,-24 | 221×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 18 | `div.between > span.row > span.row.hint` | Live | 860,-42 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 19 | `span.row > span.row.hint > span.live` |  | 860,-38 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 20 | `div.between > span.row > button.ib` |  | 909,-50 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 21 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 917,-42 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 22 | `a.rc > div > svg` (icon: chart) |  | 312,16 | 629×200 |  | rgb(11, 11, 12) (--text-primary) stroke 2.5 |  |  |  |  |  |  |
| 23 | `div > div.hint > span.row` | a year earlier | 312,230 | 94×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 24 | `div.hint > span.row > span` |  | 312,237 | 14×2 |  |  |  | T 2px dashed rgb(156, 156, 163) (--text-disabled) | R 0 | B 0 | L 0 |  |  |  |  |
| 25 | `main.mn > div.g2 > a.rc` |  | 985,-72 | 677×348 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 26 | `div.between > span.col > span.wt` | Headcount by department | 1009,-50 | 224×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 27 | `div.between > span.col > span.hint` | A third of us are engineers · today | 1009,-24 | 224×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 28 | `div.between > span.row > span.row.hint` | Live | 1557,-42 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 29 | `span.row > span.row.hint > span.live` |  | 1557,-38 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 30 | `div.between > span.row > button.ib` |  | 1606,-50 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 31 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 1614,-42 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 32 | `div.col > div.row > span` | 180 | 1586,25 | 52×20 | Inter Tight 16px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 33 | `div.col > div.row > span.sec` | Engineering | 1009,57 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 34 | `div.col > div.row > span` |  | 1171,61 | 403×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 35 | `div.row > span > span` |  | 1171,61 | 403×12 |  |  | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 36 | `div.col > div.row > span.lb5` | 64 | 1586,58 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 37 | `div.col > div.row > span.sec` | Sales | 1009,89 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 38 | `div.col > div.row > span` |  | 1171,93 | 403×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 39 | `div.row > span > span` |  | 1171,93 | 238×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 40 | `div.col > div.row > span.lb5` | 38 | 1586,90 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 41 | `div.col > div.row > span.sec` | Customer success | 1009,121 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 42 | `div.col > div.row > span` |  | 1171,125 | 403×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 43 | `div.row > span > span` |  | 1171,125 | 153×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 44 | `div.col > div.row > span.lb5` | 24 | 1586,122 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 45 | `div.col > div.row > span.sec` | Operations | 1009,153 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 46 | `div.col > div.row > span` |  | 1171,157 | 403×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 47 | `div.row > span > span` |  | 1171,157 | 133×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 48 | `div.col > div.row > span.lb5` | 21 | 1586,154 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 49 | `div.col > div.row > span.sec` | Finance | 1009,185 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 50 | `div.col > div.row > span` |  | 1171,189 | 403×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 51 | `div.row > span > span` |  | 1171,189 | 89×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 52 | `div.col > div.row > span.lb5` | 14 | 1586,186 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 53 | `div.col > div.row > span.sec` | Other · 3 | 1009,217 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 54 | `div.col > div.row > span` |  | 1171,221 | 403×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 55 | `div.row > span > span` |  | 1171,221 | 121×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 56 | `div.col > div.row > span.lb5` | 19 | 1586,218 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 57 | `main.mn > div.g2 > a.rc` |  | 288,296 | 677×348 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 58 | `div.between > span.col > span.wt` | People by tenure | 312,318 | 251×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 59 | `div.between > span.col > span.hint` | Half of us joined in the last two years · today | 312,344 | 251×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 60 | `div.between > span.row > span.row.hint` | Live | 860,326 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 61 | `span.row > span.row.hint > span.live` |  | 860,330 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 62 | `div.between > span.row > button.ib` |  | 909,318 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 63 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 917,326 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 64 | `a.rc > div > svg` (icon: chart) |  | 312,399 | 629×200 |  | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 65 | `main.mn > div.g2 > a.rc` |  | 985,296 | 677×348 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 66 | `div.between > span.col > span.wt` | People by age | 1009,318 | 237×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 67 | `div.between > span.col > span.hint` | Most of us are between 25 and 34 · today | 1009,344 | 237×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 68 | `div.between > span.row > span.row.hint` | Live | 1557,326 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 69 | `span.row > span.row.hint > span.live` |  | 1557,330 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 70 | `div.between > span.row > button.ib` |  | 1606,318 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 71 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 1614,326 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 72 | `a.rc > div > svg` (icon: chart) |  | 1009,399 | 629×200 |  | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 73 | `div.between > div.col > h2.wt` | Hiring | 288,672 | 208×28 | Inter Tight 22px/28px 600 ls -0.22px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 74 | `div.between > div.col > span.hint` | Who joins, and whether they stay. | 288,702 | 208×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 75 | `main.mn > div.between > a.row.lk` | All 6 reports | 1568,700 | 94×20 | Inter 13px/20px 500 | rgb(110, 22, 48) (--accent) |  |  |  |  | 4px |  |
| 76 | `div.between > a.row.lk > svg.i14` (icon: ArrowRightIcon) |  | 1648,703 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 77 | `main.mn > div.g2 > a.rc` |  | 288,736 | 677×348 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 78 | `div.between > span.col > span.wt` | Hires and leavers by month | 312,758 | 268×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 79 | `div.between > span.col > span.hint` | October was the busiest month · last 12 months | 312,784 | 268×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 80 | `div.between > span.row > span.row.hint` | Live | 860,766 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 81 | `span.row > span.row.hint > span.live` |  | 860,770 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 82 | `div.between > span.row > button.ib` |  | 909,758 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 83 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 917,766 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 84 | `a.rc > div > svg` (icon: chart) |  | 312,824 | 629×200 |  | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 85 | `div.hint > span.row > span.row` | joined | 312,1038 | 46×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 4px |  |
| 86 | `span.row > span.row > span.dot` |  | 312,1042 | 8×8 |  |  | rgb(47, 99, 196) (--chart-positive) |  | 50% |  |  |  |
| 87 | `div.hint > span.row > span.row` | left | 370,1038 | 30×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 4px |  |
| 88 | `span.row > span.row > span.dot` |  | 370,1042 | 8×8 |  |  | rgb(194, 84, 35) (--chart-negative) |  | 50% |  |  |  |
| 89 | `main.mn > div.g2 > a.rc` |  | 985,736 | 677×348 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 90 | `div.between > span.col > span.wt` | New hires still here after a year | 1009,758 | 262×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 91 | `div.between > span.col > span.hint` | Nine in ten new hires stayed · hired in 2025 | 1009,784 | 262×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 92 | `div.between > span.row > span.row.hint` | Live | 1557,766 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 93 | `span.row > span.row.hint > span.live` |  | 1557,770 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 94 | `div.between > span.row > button.ib` |  | 1606,758 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 95 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 1614,766 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 96 | `div.row > div.row > span.hero` | 91% | 1009,899 | 176×80 | Inter Tight 80px/80px 500 ls -2.4px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 97 | `div.row > span.col > span.sec` | are still here | 1199,933 | 90×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 98 | `div.row > span.col > span.hint` | 43 of 47 people | 1199,953 | 90×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 99 | `div.row > div.col > svg` (icon: chart) |  | 1353,866 | 285×124 |  | rgb(11, 11, 12) (--text-primary) stroke 2.5 |  |  |  |  |  |  |
| 100 | `div.col > div.between.hint > span` | Hired Jan 2025 | 1353,996 | 87×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 101 | `div.col > div.between.hint > span` | Hired Dec 2025 | 1549,996 | 89×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 102 | `button.supp` |  | 1638,1040 | 48×48 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 50% | 1px 6px |  | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px |
| 103 | `button.supp > svg.i20` (icon: CommentIcon) |  | 1652,1054 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 104 | `div.eh-tab` |  | 1680,516 | 30×80 |  |  | rgb(255, 255, 255) (--surface-page) | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 1px solid rgb(234, 234, 236) (--border-divider) | 40px 0px 0px 40px | 0px 0px 0px 4px |  | rgba(11, 11, 12, 0.08) -4px 0px 14px 0px |
| 105 | `div.eh-tab > svg` (icon: AiMagicIcon) |  | 1689,547 | 18×18 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
