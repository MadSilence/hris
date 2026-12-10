# reports-overview / RP02-OverviewPanel

Board: 2 · Overview, with the AI panel open: two cards in a row stay, captions go under the numbers

Rendered at 1710×1112 (the board frame). x/y are page pixels from the top-left of the frame; the sidebar is left out. Colours are rgb and the token they resolve to. Picture: `renders-2x/reports-overview/RP02-OverviewPanel@2x.png` and `screens/reports-overview/images/RP02-OverviewPanel.png`.

| # | element | text | x,y | w×h | font | colour | background | border | radius | padding | gap | shadow |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `main.mn` |  | 240,0 | 990×1112 |  |  | rgb(255, 255, 255) (--surface-page) |  |  | 32px 48px 0px |  |  |
| 2 | `main.mn > div.between > h1.h1` | Reports | 288,32 | 116×40 | Inter Tight 32px/40px 600 ls -0.64px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 3 | `main.mn > div.between > button.btn.pri` | New report | 1055,34 | 127×36 | Inter 14px/20px 500 | rgb(255, 255, 255) (--text-inverse) | rgb(110, 22, 48) (--accent) | 1px solid rgb(110, 22, 48) (--accent) | 8px | 0px 14px | 6px |  |
| 4 | `div.between > button.btn.pri > svg.i16` (icon: AddIcon) |  | 1070,44 | 16×16 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
| 5 | `main.mn > div.between > div.rtabs` |  | 288,100 | 320×36 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 9999px | 2px | 2px |  |
| 6 | `div.between > div.rtabs > span.rtab.on` | Overview | 290,102 | 92×32 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) |  | 9999px | 0px 14px | 6px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px |
| 7 | `div.between > div.rtabs > span.rtab` | Mine | 384,102 | 75×32 | Inter 14px/20px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 9999px | 0px 14px | 6px |  |
| 8 | `div.rtabs > span.rtab > span.n` | 4 | 437,108 | 8×20 | Inter 12px/20px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 9 | `div.between > div.rtabs > span.rtab` | Shared with me | 460,102 | 145×32 | Inter 14px/20px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 9999px | 0px 14px | 6px |  |
| 10 | `div.rtabs > span.rtab > span.n` | 2 | 584,108 | 7×20 | Inter 12px/20px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 11 | `main.mn > div.between > div.srch` |  | 982,100 | 200×36 |  |  |  | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 12px | 8px |  |
| 12 | `div.between > div.srch > svg.i16` (icon: SearchIcon) |  | 995,110 | 16×16 |  | rgb(156, 156, 163) (--text-disabled) stroke 1.75 |  |  |  |  |  |  |
| 13 | `div.between > div.srch > span` | Search reports | 1019,108 | 98×20 | Inter 14px/20px 400 | rgb(156, 156, 163) (--text-disabled) |  |  |  |  |  |  |
| 14 | `main.mn > div > div.plq` |  | 288,156 | 894×114 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 16px 12px 16px 24px |  | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 15 | `div.plq > a.col > span.hint` | Headcount | 312,175 | 181×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 16 | `div.plq > a.col > span.hero` | 180 | 312,193 | 181×40 | Inter Tight 36px/40px 500 ls -1.08px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 17 | `div.plq > a.col > span.hint` | +22 vs a year ago | 312,235 | 181×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 18 | `div > div.plq > span.sp1` |  | 509,181 | 1×64 |  |  | rgb(234, 234, 236) (--border-divider) |  |  |  |  |  |
| 19 | `div.plq > a.col > span.hint` | Hires / leavers · Q4 | 526,172 | 181×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 20 | `div.plq > a.col > span.hero` | 14 | 526,190 | 181×46 | Inter Tight 36px/40px 500 ls -1.08px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 21 | `a.col > span.hero > span` | / 8 | 579,203 | 25×26 | Inter Tight 22px/40px 500 ls -1.08px | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 22 | `div.plq > a.col > span.hint` | 5 left voluntarily | 526,238 | 181×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 23 | `div > div.plq > span.sp1` |  | 723,181 | 1×64 |  |  | rgb(234, 234, 236) (--border-divider) |  |  |  |  |  |
| 24 | `div.plq > a.col > span.hint` | Turnover · 12 months | 740,175 | 181×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 25 | `div.plq > a.col > span.hero` | 4.4% | 740,193 | 181×40 | Inter Tight 36px/40px 500 ls -1.08px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 26 | `div.plq > a.col > span.hint` | −1.2 pt | 740,235 | 181×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 27 | `div > div.plq > span.sp1` |  | 936,181 | 1×64 |  |  | rgb(234, 234, 236) (--border-divider) |  |  |  |  |  |
| 28 | `div.plq > a.col > span.hint` | Absence rate · 30 days | 953,175 | 181×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 29 | `div.plq > a.col > span.hero` | 2.1% | 953,193 | 181×40 | Inter Tight 36px/40px 500 ls -1.08px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 30 | `div.plq > a.col > span.hint` | +0.3 pt | 953,235 | 181×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 31 | `div > div.plq > button.ib` |  | 1138,172 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 32 | `div.plq > button.ib > svg.i16` (icon: FilterHorizontalIcon) |  | 1146,180 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 33 | `div > div.row > a.chip.cur` | Pinned | 288,290 | 89×32 | Inter 13px/20px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.914706 0.862941 0.878235) (--accent-muted) | 1px solid color(srgb 0.914706 0.862941 0.878235) (--accent-muted) | 9999px | 0px 12px | 6px |  |
| 34 | `div.row > a.chip.cur > svg.i14` (icon: PinIcon) |  | 301,299 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 35 | `div > div.row > a.chip` | People | 385,290 | 69×32 | Inter 13px/20px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 9999px | 0px 12px | 6px |  |
| 36 | `div > div.row > a.chip` | Hiring | 462,290 | 63×32 | Inter 13px/20px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 9999px | 0px 12px | 6px |  |
| 37 | `div > div.row > a.chip` | Leaving | 533,290 | 75×32 | Inter 13px/20px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 9999px | 0px 12px | 6px |  |
| 38 | `div > div.row > a.chip` | Time off | 616,290 | 78×32 | Inter 13px/20px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 9999px | 0px 12px | 6px |  |
| 39 | `div > div.row > a.chip` | Attendance | 701,290 | 97×32 | Inter 13px/20px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 9999px | 0px 12px | 6px |  |
| 40 | `div > div.row > a.chip` | Lifecycle | 807,290 | 82×32 | Inter 13px/20px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 9999px | 0px 12px | 6px |  |
| 41 | `div > div.row > a.chip` | Pay | 896,290 | 49×32 | Inter 13px/20px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 9999px | 0px 12px | 6px |  |
| 42 | `div.between > div.col > h2.wt` | Pinned | 288,350 | 359×28 | Inter Tight 22px/28px 600 ls -0.22px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 43 | `div.between > div.col > span.hint` | The reports you keep on top. Pin any report from its menu. | 288,380 | 359×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 44 | `main.mn > div.g2 > a.rc` |  | 288,414 | 437×348 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 45 | `div.between > span.col > span.wt` | Headcount by month | 312,436 | 221×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 46 | `div.between > span.col > span.hint` | We grew 14% this year · last 12 months | 312,462 | 221×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 47 | `div.between > span.row > svg.i16` (icon: PinIcon) |  | 594,444 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 48 | `div.between > span.row > span.row.hint` | Live | 620,444 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 49 | `span.row > span.row.hint > span.live` |  | 620,448 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 50 | `div.between > span.row > button.ib` |  | 669,436 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 51 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 677,444 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 52 | `a.rc > div > svg` (icon: chart) |  | 312,492 | 389×190 |  | rgb(11, 11, 12) (--text-primary) stroke 2.5 |  |  |  |  |  |  |
| 53 | `div > div.hint > span.row` | a year earlier | 312,696 | 94×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 54 | `div.hint > span.row > span` |  | 312,703 | 14×2 |  |  |  | T 2px dashed rgb(156, 156, 163) (--text-disabled) | R 0 | B 0 | L 0 |  |  |  |  |
| 55 | `a.rc > div.between.hint > span` | Shared with the People team | 538,726 | 163×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 56 | `main.mn > div.g2 > a.rc` |  | 745,414 | 437×348 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 57 | `div.between > span.col > span.wt` | Board pack · Q3 | 769,436 | 145×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 58 | `div.between > span.col > span.hint` | Headcount by legal entity | 769,462 | 145×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 59 | `div.between > span.row > svg.i16` (icon: PinIcon) |  | 980,444 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 60 | `div.between > span.row > span.dtag` | 30 Sep 2026 | 1006,440 | 110×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(243, 243, 245) (--surface-mist) |  | 6px | 0px 8px | 6px |  |
| 61 | `span.row > span.dtag > svg.i14` (icon: Calendar03Icon) |  | 1014,445 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 62 | `div.between > span.row > button.ib` |  | 1126,436 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 63 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 1134,444 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 64 | `div.col > div.row > span.hero` | 174 | 769,492 | 104×56 | Inter Tight 56px/56px 500 ls -1.68px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 65 | `div.row > span.col > span.sec` | people on 30 Sep 2026 | 887,506 | 144×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 66 | `div.row > span.col > span.hint` | 180 today | 887,526 | 144×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 67 | `div.col > div.row > span.sec` | Acme Sp. z o.o. | 769,613 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 68 | `div.col > div.row > span` |  | 931,617 | 163×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 69 | `div.row > span > span` |  | 931,617 | 163×12 |  |  | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 70 | `div.col > div.row > span.lb5` | 112 | 1106,614 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 71 | `div.col > div.row > span.sec` | Acme UAB | 769,645 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 72 | `div.col > div.row > span` |  | 931,649 | 163×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 73 | `div.row > span > span` |  | 931,649 | 90×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 74 | `div.col > div.row > span.lb5` | 62 | 1106,646 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 75 | `a.rc > div.between.hint > span` | 4 views | 769,726 | 44×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 76 | `a.rc > div.between.hint > span.row` | Public link · ends 12 Dec | 1001,726 | 157×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 77 | `div.between.hint > span.row > svg.i14` (icon: Link01Icon) |  | 1001,727 | 14×14 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 78 | `div.between > div.col > h2.wt` | People | 288,790 | 329×28 | Inter Tight 22px/28px 600 ls -0.22px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 79 | `div.between > div.col > span.hint` | Who works here today, and how the company is built. | 288,820 | 329×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 80 | `main.mn > div.between > a.row.lk` | All 12 reports | 1083,818 | 99×20 | Inter 13px/20px 500 | rgb(110, 22, 48) (--accent) |  |  |  |  | 4px |  |
| 81 | `div.between > a.row.lk > svg.i14` (icon: ArrowRightIcon) |  | 1168,821 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 82 | `main.mn > div.g2 > a.rc` |  | 288,854 | 437×348 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 83 | `div.between > span.col > span.wt` | Headcount by month | 312,876 | 221×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 84 | `div.between > span.col > span.hint` | We grew 14% this year · last 12 months | 312,902 | 221×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 85 | `div.between > span.row > span.row.hint` | Live | 620,884 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 86 | `span.row > span.row.hint > span.live` |  | 620,888 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 87 | `div.between > span.row > button.ib` |  | 669,876 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 88 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 677,884 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 89 | `a.rc > div > svg` (icon: chart) |  | 312,942 | 389×200 |  | rgb(11, 11, 12) (--text-primary) stroke 2.5 |  |  |  |  |  |  |
| 90 | `div > div.hint > span.row` | a year earlier | 312,1156 | 94×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 91 | `div.hint > span.row > span` |  | 312,1163 | 14×2 |  |  |  | T 2px dashed rgb(156, 156, 163) (--text-disabled) | R 0 | B 0 | L 0 |  |  |  |  |
| 92 | `main.mn > div.g2 > a.rc` |  | 745,854 | 437×348 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 93 | `div.between > span.col > span.wt` | Headcount by department | 769,876 | 224×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 94 | `div.between > span.col > span.hint` | A third of us are engineers · today | 769,902 | 224×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 95 | `div.between > span.row > span.row.hint` | Live | 1077,884 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 96 | `span.row > span.row.hint > span.live` |  | 1077,888 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 97 | `div.between > span.row > button.ib` |  | 1126,876 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 98 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 1134,884 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 99 | `div.col > div.row > span` | 180 | 1106,951 | 52×20 | Inter Tight 16px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 100 | `div.col > div.row > span.sec` | Engineering | 769,983 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 101 | `div.col > div.row > span` |  | 931,987 | 163×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 102 | `div.row > span > span` |  | 931,987 | 163×12 |  |  | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 103 | `div.col > div.row > span.lb5` | 64 | 1106,984 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 104 | `div.col > div.row > span.sec` | Sales | 769,1015 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 105 | `div.col > div.row > span` |  | 931,1019 | 163×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 106 | `div.row > span > span` |  | 931,1019 | 96×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 107 | `div.col > div.row > span.lb5` | 38 | 1106,1016 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 108 | `div.col > div.row > span.sec` | Customer success | 769,1047 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 109 | `div.col > div.row > span` |  | 931,1051 | 163×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 110 | `div.row > span > span` |  | 931,1051 | 62×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 111 | `div.col > div.row > span.lb5` | 24 | 1106,1048 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 112 | `div.col > div.row > span.sec` | Operations | 769,1079 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 113 | `div.col > div.row > span` |  | 931,1083 | 163×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 114 | `div.row > span > span` |  | 931,1083 | 54×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 115 | `div.col > div.row > span.lb5` | 21 | 1106,1080 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 116 | `div.col > div.row > span.sec` | Finance | 769,1111 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 117 | `div.col > div.row > span` |  | 931,1115 | 163×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 118 | `div.row > span > span` |  | 931,1115 | 36×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 119 | `div.col > div.row > span.lb5` | 14 | 1106,1112 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 120 | `div.col > div.row > span.sec` | Other · 3 | 769,1143 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 121 | `div.col > div.row > span` |  | 931,1147 | 163×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 122 | `div.row > span > span` |  | 931,1147 | 49×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 123 | `div.col > div.row > span.lb5` | 19 | 1106,1144 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 124 | `main.mn > div.g2 > a.rc` |  | 288,1222 | 437×348 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 125 | `div.between > span.col > span.wt` | People by tenure | 312,1244 | 251×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 126 | `div.between > span.col > span.hint` | Half of us joined in the last two years · today | 312,1270 | 251×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 127 | `div.between > span.row > span.row.hint` | Live | 620,1252 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 128 | `span.row > span.row.hint > span.live` |  | 620,1256 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 129 | `div.between > span.row > button.ib` |  | 669,1244 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 130 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 677,1252 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 131 | `a.rc > div > svg` (icon: chart) |  | 312,1325 | 389×200 |  | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 132 | `main.mn > div.g2 > a.rc` |  | 745,1222 | 437×348 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 133 | `div.between > span.col > span.wt` | People by age | 769,1244 | 237×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 134 | `div.between > span.col > span.hint` | Most of us are between 25 and 34 · today | 769,1270 | 237×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 135 | `div.between > span.row > span.row.hint` | Live | 1077,1252 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 136 | `span.row > span.row.hint > span.live` |  | 1077,1256 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 137 | `div.between > span.row > button.ib` |  | 1126,1244 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 138 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 1134,1252 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 139 | `a.rc > div > svg` (icon: chart) |  | 769,1325 | 389×200 |  | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 140 | `div.between > div.col > h2.wt` | Hiring | 288,1598 | 208×28 | Inter Tight 22px/28px 600 ls -0.22px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 141 | `div.between > div.col > span.hint` | Who joins, and whether they stay. | 288,1628 | 208×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 142 | `main.mn > div.between > a.row.lk` | All 6 reports | 1088,1626 | 94×20 | Inter 13px/20px 500 | rgb(110, 22, 48) (--accent) |  |  |  |  | 4px |  |
| 143 | `div.between > a.row.lk > svg.i14` (icon: ArrowRightIcon) |  | 1168,1629 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 144 | `main.mn > div.g2 > a.rc` |  | 288,1662 | 437×348 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 145 | `div.between > span.col > span.wt` | Hires and leavers by month | 312,1684 | 268×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 146 | `div.between > span.col > span.hint` | October was the busiest month · last 12 months | 312,1710 | 268×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 147 | `div.between > span.row > span.row.hint` | Live | 620,1692 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 148 | `span.row > span.row.hint > span.live` |  | 620,1696 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 149 | `div.between > span.row > button.ib` |  | 669,1684 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 150 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 677,1692 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 151 | `a.rc > div > svg` (icon: chart) |  | 312,1750 | 389×200 |  | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 152 | `div.hint > span.row > span.row` | joined | 312,1964 | 46×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 4px |  |
| 153 | `span.row > span.row > span.dot` |  | 312,1968 | 8×8 |  |  | rgb(47, 99, 196) (--chart-positive) |  | 50% |  |  |  |
| 154 | `div.hint > span.row > span.row` | left | 370,1964 | 30×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 4px |  |
| 155 | `span.row > span.row > span.dot` |  | 370,1968 | 8×8 |  |  | rgb(194, 84, 35) (--chart-negative) |  | 50% |  |  |  |
| 156 | `main.mn > div.g2 > a.rc` |  | 745,1662 | 437×348 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 157 | `div.between > span.col > span.wt` | New hires still here after a year | 769,1684 | 262×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 158 | `div.between > span.col > span.hint` | Nine in ten new hires stayed · hired in 2025 | 769,1710 | 262×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 159 | `div.between > span.row > span.row.hint` | Live | 1077,1692 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 160 | `span.row > span.row.hint > span.live` |  | 1077,1696 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 161 | `div.between > span.row > button.ib` |  | 1126,1684 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 162 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 1134,1692 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 163 | `div.row > div.row > span.hero` | 91% | 769,1825 | 176×80 | Inter Tight 80px/80px 500 ls -2.4px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 164 | `div.row > span.col > span.sec` | are still here | 959,1859 | 90×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 165 | `div.row > span.col > span.hint` | 43 of 47 people | 959,1879 | 90×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 166 | `main.mn > div.g2 > a.rc` |  | 288,2030 | 437×348 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 167 | `div.between > span.col > span.wt` | Hires by department | 312,2052 | 211×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 168 | `div.between > span.col > span.hint` | Engineering hired the most · this year | 312,2078 | 211×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 169 | `div.between > span.row > span.row.hint` | Live | 620,2060 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 170 | `span.row > span.row.hint > span.live` |  | 620,2064 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 171 | `div.between > span.row > button.ib` |  | 669,2052 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 172 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 677,2060 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 173 | `div.col > div.row > span` | 47 | 649,2159 | 52×20 | Inter Tight 16px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 174 | `div.col > div.row > span.sec` | Engineering | 312,2191 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 175 | `div.col > div.row > span` |  | 474,2195 | 163×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 176 | `div.row > span > span` |  | 474,2195 | 163×12 |  |  | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 177 | `div.col > div.row > span.lb5` | 19 | 649,2192 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 178 | `div.col > div.row > span.sec` | Sales | 312,2223 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 179 | `div.col > div.row > span` |  | 474,2227 | 163×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 180 | `div.row > span > span` |  | 474,2227 | 103×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 181 | `div.col > div.row > span.lb5` | 12 | 649,2224 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 182 | `div.col > div.row > span.sec` | Customer success | 312,2255 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 183 | `div.col > div.row > span` |  | 474,2259 | 163×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 184 | `div.row > span > span` |  | 474,2259 | 77×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 185 | `div.col > div.row > span.lb5` | 9 | 649,2256 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 186 | `div.col > div.row > span.sec` | Operations | 312,2287 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 187 | `div.col > div.row > span` |  | 474,2291 | 163×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 188 | `div.row > span > span` |  | 474,2291 | 60×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 189 | `div.col > div.row > span.lb5` | 7 | 649,2288 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 190 | `main.mn > div.g2 > a.rc` |  | 745,2030 | 437×348 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 191 | `div.between > span.col > span.wt` | Early leavers | 769,2052 | 264×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 192 | `div.between > span.col > span.hint` | 2 new hires left within 90 days · last 12 months | 769,2078 | 264×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 193 | `div.between > span.row > span.row.hint` | Live | 1077,2060 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 194 | `span.row > span.row.hint > span.live` |  | 1077,2064 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 195 | `div.between > span.row > button.ib` |  | 1126,2052 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 196 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 1134,2060 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 197 | `div.col > div.row > span.hero` | 2 | 769,2165 | 35×56 | Inter Tight 56px/56px 500 ls -1.68px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 198 | `div.row > span.col > span.sec` | of 47 people hired | 818,2179 | 112×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 199 | `div.row > span.col > span.hint` | 4% of new hires | 818,2199 | 112×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 200 | `div.col > div.row > span.sec` | Sales | 769,2249 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 201 | `div.col > div.row > span` |  | 931,2253 | 163×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 202 | `div.row > span > span` |  | 931,2253 | 163×12 |  |  | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 203 | `div.col > div.row > span.lb5` | 1 | 1106,2250 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 204 | `div.col > div.row > span.sec` | Customer success | 769,2281 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 205 | `div.col > div.row > span` |  | 931,2285 | 163×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 206 | `div.row > span > span` |  | 931,2285 | 163×12 |  |  | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 207 | `div.col > div.row > span.lb5` | 1 | 1106,2282 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 208 | `aside.ap.dock2.p4` |  | 1230,0 | 480×1112 |  |  | rgb(255, 255, 255) (--surface-page) | T 0 | R 0 | B 0 | L 1px solid rgb(234, 234, 236) (--border-divider) |  |  |  |  |
| 209 | `aside.ap.dock2.p4 > div.eh-tab` |  | 1201,516 | 30×80 |  |  | rgb(246, 241, 243) | T 1px solid rgb(235, 221, 226) | R 0 | B 1px solid rgb(235, 221, 226) | L 1px solid rgb(235, 221, 226) | 40px 0px 0px 40px | 0px 0px 0px 4px |  |  |
| 210 | `aside.ap.dock2.p4 > div.eh-tab > svg` (icon: ArrowRightIcon) |  | 1211,548 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 211 | `aside.ap.dock2.p4 > div.aph.p4` |  | 1231,0 | 479×56 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px 0px 20px | 4px |  |
| 212 | `aside.ap.dock2.p4 > div.aph.p4 > svg.i20.spk` (icon: AiMagicIcon) |  | 1251,18 | 20×20 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 213 | `aside.ap.dock2.p4 > div.aph.p4 > b.ttl` | Who in Design is out next week? | 1281,17 | 297×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 214 | `aside.ap.dock2.p4 > div.aph.p4 > button.ib` |  | 1582,10 | 36×36 |  |  |  |  | 8px | 1px 6px |  |  |
| 215 | `div.aph.p4 > button.ib > svg.i20` (icon: HistoryIcon) |  | 1590,18 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 216 | `aside.ap.dock2.p4 > div.aph.p4 > button.ib` |  | 1622,10 | 36×36 |  |  |  |  | 8px | 1px 6px |  |  |
| 217 | `div.aph.p4 > button.ib > svg.i20` (icon: BubbleChatAddIcon) |  | 1630,18 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 218 | `aside.ap.dock2.p4 > div.aph.p4 > button.ib` |  | 1662,10 | 36×36 |  |  |  |  | 8px | 1px 6px |  |  |
| 219 | `div.aph.p4 > button.ib > svg.i20` (icon: ArrowUpRightIcon) |  | 1670,18 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 220 | `aside.ap.dock2.p4 > div.msgs.p4 > div.me-msg` | Who in Design is out next week? | 1443,76 | 243×40 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) | rgb(243, 243, 245) (--surface-mist) |  | 16px 16px 4px | 10px 14px |  |  |
| 221 | `div.msgs.p4 > div.ai-msg > span.ai-av` |  | 1255,132 | 28×28 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 9999px |  |  |  |
| 222 | `div.ai-msg > span.ai-av > svg.i14` (icon: AiMagicIcon) |  | 1262,139 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 223 | `div.ai-msg > div.bd > p` | Three people in Design are out next week, 7–11 Dec. | 1293,136 | 393×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 224 | `div.bd > div.plist > div.pline` |  | 1293,164 | 393×53 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 6px 0px | 2px 10px |  |
| 225 | `div.plist > div.pline > span.av.t-plum` | AL | 1293,176 | 28×28 | Inter 11px/20px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 9999px |  |  |  |
| 226 | `div.plist > div.pline > b` | Anna Lee | 1331,170 | 355×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 227 | `div.plist > div.pline > span.pol` | Annual leave | 1331,191 | 114×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 6px |  |
| 228 | `div.pline > span.pol > span.pm.m-ocean` |  | 1331,193 | 16×16 |  |  | rgb(217, 232, 255) |  | 50% |  |  |  |
| 229 | `div.plist > div.pline > span.dt` | Mon 7 – Fri 11 Dec | 1455,191 | 231×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 230 | `div.bd > div.plist > div.pline` |  | 1293,217 | 393×53 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 6px 0px | 2px 10px |  |
| 231 | `div.plist > div.pline > span.av.t-teal` | EB | 1293,229 | 28×28 | Inter 11px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 9999px |  |  |  |
| 232 | `div.plist > div.pline > b` | Emma Brown | 1331,223 | 355×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 233 | `div.plist > div.pline > span.pol` | Annual leave | 1331,244 | 114×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 6px |  |
| 234 | `div.pline > span.pol > span.pm.m-ocean` |  | 1331,246 | 16×16 |  |  | rgb(217, 232, 255) |  | 50% |  |  |  |
| 235 | `div.plist > div.pline > span.dt` | from Tue 8 Dec · back 4 Jan | 1455,244 | 231×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 236 | `div.plist > div.pline > span.av.t-bronze` | LG | 1293,282 | 28×28 | Inter 11px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 9999px |  |  |  |
| 237 | `div.plist > div.pline > b` | Lucy Green | 1331,276 | 355×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 238 | `div.plist > div.pline > span.pol` | Personal day | 1331,297 | 115×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 6px |  |
| 239 | `div.pline > span.pol > span.pm.m-bronze` |  | 1331,299 | 16×16 |  |  | rgb(252, 231, 191) |  | 50% |  |  |  |
| 240 | `div.plist > div.pline > span.dt` | Wed 9 Dec | 1456,297 | 230×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 241 | `div.ai-msg > div.bd > button.lnk` | Open in Calendar | 1293,330 | 152×32 | Inter 13px/normal 500 | rgb(110, 22, 48) (--accent) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 10px | 6px |  |
| 242 | `div.bd > button.lnk > svg.i16` (icon: ArrowRight02Icon) |  | 1418,338 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 243 | `div.bd > div.acts.on > button` |  | 1293,372 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 244 | `div.acts.on > button > svg.i16` (icon: Copy01Icon) |  | 1301,380 | 16×16 |  | rgb(142, 142, 147) stroke 1.75 |  |  |  |  |  |  |
| 245 | `div.bd > div.acts.on > button` |  | 1327,372 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 246 | `div.acts.on > button > svg.i16` (icon: ArrowReloadHorizontalIcon) |  | 1335,380 | 16×16 |  | rgb(142, 142, 147) stroke 1.75 |  |  |  |  |  |  |
| 247 | `aside.ap.dock2.p4 > div.apf > div.aib.p4` |  | 1247,1008 | 447×88 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 18px | 8px 8px 8px 14px |  |  |
| 248 | `div.aib.p4 > div.row1 > span.ctx` | About: Reports | 1262,1017 | 116×24 | Inter 12px/16px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 6px | 0px 6px 0px 8px | 4px |  |
| 249 | `span.ctx > span.x > svg.i12` (icon: CancelIcon) |  | 1360,1023 | 12×12 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 250 | `div.aib.p4 > div.row2 > svg.i20.spk` (icon: AiMagicIcon) |  | 1262,1057 | 20×20 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 251 | `div.aib.p4 > div.row2 > span.plc` | Ask, search or tell noddo what to do | 1292,1057 | 238×20 | Inter 14px/20px 400 | rgb(156, 156, 163) (--text-disabled) |  |  |  |  |  |  |
| 252 | `div.aib.p4 > div.row2 > button.ib40` |  | 1550,1047 | 40×40 |  |  |  |  | 12px | 1px 6px |  |  |
| 253 | `div.row2 > button.ib40 > svg.i20` (icon: AddIcon) |  | 1560,1057 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 254 | `div.aib.p4 > div.row2 > button.ib40` |  | 1600,1047 | 40×40 |  |  |  |  | 12px | 1px 6px |  |  |
| 255 | `div.row2 > button.ib40 > svg.i20` (icon: MicIcon) |  | 1610,1057 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 256 | `div.aib.p4 > div.row2 > button.send` |  | 1650,1047 | 40×40 |  |  | rgb(110, 22, 48) (--accent) |  | 12px | 1px 6px |  |  |
| 257 | `div.row2 > button.send > svg.i20` (icon: ArrowUp02Icon) |  | 1660,1057 | 20×20 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
