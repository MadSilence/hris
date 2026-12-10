# reports-editor / RP97-Small1280

Board: 97 · Small screen · the editor: the window takes the whole screen; Settings keeps its 400, the report gets the rest

Rendered at 1280×832 (the board frame). x/y are page pixels from the top-left of the frame; the sidebar is left out. Colours are rgb and the token they resolve to. Picture: `renders-2x/reports-editor/RP97-Small1280@2x.png` and `screens/reports-editor/images/RP97-Small1280.png`.

| # | element | text | x,y | w×h | font | colour | background | border | radius | padding | gap | shadow |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `main.mn` |  | 240,0 | 1040×832 |  |  | rgb(255, 255, 255) (--surface-page) |  |  | 32px 48px 0px |  |  |
| 2 | `main.mn > div.between > h1.h1` | Reports | 288,32 | 116×40 | Inter Tight 32px/40px 600 ls -0.64px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 3 | `main.mn > div.between > button.btn.pri` | New report | 1105,34 | 127×36 | Inter 14px/20px 500 | rgb(255, 255, 255) (--text-inverse) | rgb(110, 22, 48) (--accent) | 1px solid rgb(110, 22, 48) (--accent) | 8px | 0px 14px | 6px |  |
| 4 | `div.between > button.btn.pri > svg.i16` (icon: AddIcon) |  | 1120,44 | 16×16 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
| 5 | `main.mn > div.between > div.rtabs` |  | 288,100 | 320×36 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 9999px | 2px | 2px |  |
| 6 | `div.between > div.rtabs > span.rtab.on` | Overview | 290,102 | 92×32 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) |  | 9999px | 0px 14px | 6px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px |
| 7 | `div.between > div.rtabs > span.rtab` | Mine | 384,102 | 75×32 | Inter 14px/20px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 9999px | 0px 14px | 6px |  |
| 8 | `div.rtabs > span.rtab > span.n` | 4 | 437,108 | 8×20 | Inter 12px/20px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 9 | `div.between > div.rtabs > span.rtab` | Shared with me | 460,102 | 145×32 | Inter 14px/20px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 9999px | 0px 14px | 6px |  |
| 10 | `div.rtabs > span.rtab > span.n` | 2 | 584,108 | 7×20 | Inter 12px/20px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 11 | `main.mn > div.between > div.srch` |  | 1032,100 | 200×36 |  |  |  | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 12px | 8px |  |
| 12 | `div.between > div.srch > svg.i16` (icon: SearchIcon) |  | 1045,110 | 16×16 |  | rgb(156, 156, 163) (--text-disabled) stroke 1.75 |  |  |  |  |  |  |
| 13 | `div.between > div.srch > span` | Search reports | 1069,108 | 98×20 | Inter 14px/20px 400 | rgb(156, 156, 163) (--text-disabled) |  |  |  |  |  |  |
| 14 | `main.mn > div > div.plq` |  | 288,156 | 944×114 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 16px 12px 16px 24px |  | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 15 | `div.plq > a.col > span.hint` | Headcount | 312,175 | 193×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 16 | `div.plq > a.col > span.hero` | 180 | 312,193 | 193×40 | Inter Tight 36px/40px 500 ls -1.08px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 17 | `div.plq > a.col > span.hint` | +22 vs a year ago | 312,235 | 193×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 18 | `div > div.plq > span.sp1` |  | 521,181 | 1×64 |  |  | rgb(234, 234, 236) (--border-divider) |  |  |  |  |  |
| 19 | `div.plq > a.col > span.hint` | Hires / leavers · Q4 | 538,172 | 193×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 20 | `div.plq > a.col > span.hero` | 14 | 538,190 | 193×46 | Inter Tight 36px/40px 500 ls -1.08px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 21 | `a.col > span.hero > span` | / 8 | 591,203 | 25×26 | Inter Tight 22px/40px 500 ls -1.08px | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 22 | `div.plq > a.col > span.hint` | 5 left voluntarily | 538,238 | 193×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 23 | `div > div.plq > span.sp1` |  | 748,181 | 1×64 |  |  | rgb(234, 234, 236) (--border-divider) |  |  |  |  |  |
| 24 | `div.plq > a.col > span.hint` | Turnover · 12 months | 765,175 | 193×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 25 | `div.plq > a.col > span.hero` | 4.4% | 765,193 | 193×40 | Inter Tight 36px/40px 500 ls -1.08px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 26 | `div.plq > a.col > span.hint` | −1.2 pt | 765,235 | 193×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 27 | `div > div.plq > span.sp1` |  | 974,181 | 1×64 |  |  | rgb(234, 234, 236) (--border-divider) |  |  |  |  |  |
| 28 | `div.plq > a.col > span.hint` | Absence rate · 30 days | 991,175 | 193×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 29 | `div.plq > a.col > span.hero` | 2.1% | 991,193 | 193×40 | Inter Tight 36px/40px 500 ls -1.08px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 30 | `div.plq > a.col > span.hint` | +0.3 pt | 991,235 | 193×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 31 | `div > div.plq > button.ib` |  | 1188,172 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 32 | `div.plq > button.ib > svg.i16` (icon: FilterHorizontalIcon) |  | 1196,180 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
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
| 44 | `main.mn > div.g2 > a.rc` |  | 288,414 | 462×348 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 45 | `div.between > span.col > span.wt` | Headcount by month | 312,436 | 221×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 46 | `div.between > span.col > span.hint` | We grew 14% this year · last 12 months | 312,462 | 221×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 47 | `div.between > span.row > svg.i16` (icon: PinIcon) |  | 619,444 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 48 | `div.between > span.row > span.row.hint` | Live | 645,444 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 49 | `span.row > span.row.hint > span.live` |  | 645,448 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 50 | `div.between > span.row > button.ib` |  | 694,436 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 51 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 702,444 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 52 | `a.rc > div > svg` (icon: chart) |  | 312,492 | 414×190 |  | rgb(11, 11, 12) (--text-primary) stroke 2.5 |  |  |  |  |  |  |
| 53 | `div > div.hint > span.row` | a year earlier | 312,696 | 94×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 54 | `div.hint > span.row > span` |  | 312,703 | 14×2 |  |  |  | T 2px dashed rgb(156, 156, 163) (--text-disabled) | R 0 | B 0 | L 0 |  |  |  |  |
| 55 | `a.rc > div.between.hint > span` | Shared with the People team | 563,726 | 163×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 56 | `main.mn > div.g2 > a.rc` |  | 770,414 | 462×348 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 57 | `div.between > span.col > span.wt` | Board pack · Q3 | 794,436 | 145×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 58 | `div.between > span.col > span.hint` | Headcount by legal entity | 794,462 | 145×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 59 | `div.between > span.row > svg.i16` (icon: PinIcon) |  | 1030,444 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 60 | `div.between > span.row > span.dtag` | 30 Sep 2026 | 1056,440 | 110×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(243, 243, 245) (--surface-mist) |  | 6px | 0px 8px | 6px |  |
| 61 | `span.row > span.dtag > svg.i14` (icon: Calendar03Icon) |  | 1064,445 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 62 | `div.between > span.row > button.ib` |  | 1176,436 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 63 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 1184,444 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 64 | `div.col > div.row > span.hero` | 174 | 794,492 | 104×56 | Inter Tight 56px/56px 500 ls -1.68px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 65 | `div.row > span.col > span.sec` | people on 30 Sep 2026 | 912,506 | 144×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 66 | `div.row > span.col > span.hint` | 180 today | 912,526 | 144×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 67 | `div.col > div.row > span.sec` | Acme Sp. z o.o. | 794,613 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 68 | `div.col > div.row > span` |  | 956,617 | 188×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 69 | `div.row > span > span` |  | 956,617 | 188×12 |  |  | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 70 | `div.col > div.row > span.lb5` | 112 | 1156,614 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 71 | `div.col > div.row > span.sec` | Acme UAB | 794,645 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 72 | `div.col > div.row > span` |  | 956,649 | 188×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 73 | `div.row > span > span` |  | 956,649 | 103×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 74 | `div.col > div.row > span.lb5` | 62 | 1156,646 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 75 | `a.rc > div.between.hint > span` | 4 views | 794,726 | 44×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 76 | `a.rc > div.between.hint > span.row` | Public link · ends 12 Dec | 1051,726 | 157×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 77 | `div.between.hint > span.row > svg.i14` (icon: Link01Icon) |  | 1051,727 | 14×14 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 78 | `div.between > div.col > h2.wt` | People | 288,790 | 329×28 | Inter Tight 22px/28px 600 ls -0.22px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 79 | `div.between > div.col > span.hint` | Who works here today, and how the company is built. | 288,820 | 329×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 80 | `main.mn > div.between > a.row.lk` | All 12 reports | 1133,818 | 99×20 | Inter 13px/20px 500 | rgb(110, 22, 48) (--accent) |  |  |  |  | 4px |  |
| 81 | `div.between > a.row.lk > svg.i14` (icon: ArrowRightIcon) |  | 1218,821 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 82 | `main.mn > div.g2 > a.rc` |  | 288,854 | 462×348 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 83 | `div.between > span.col > span.wt` | Headcount by month | 312,876 | 221×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 84 | `div.between > span.col > span.hint` | We grew 14% this year · last 12 months | 312,902 | 221×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 85 | `div.between > span.row > span.row.hint` | Live | 645,884 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 86 | `span.row > span.row.hint > span.live` |  | 645,888 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 87 | `div.between > span.row > button.ib` |  | 694,876 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 88 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 702,884 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 89 | `a.rc > div > svg` (icon: chart) |  | 312,942 | 414×200 |  | rgb(11, 11, 12) (--text-primary) stroke 2.5 |  |  |  |  |  |  |
| 90 | `div > div.hint > span.row` | a year earlier | 312,1156 | 94×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 91 | `div.hint > span.row > span` |  | 312,1163 | 14×2 |  |  |  | T 2px dashed rgb(156, 156, 163) (--text-disabled) | R 0 | B 0 | L 0 |  |  |  |  |
| 92 | `main.mn > div.g2 > a.rc` |  | 770,854 | 462×348 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 93 | `div.between > span.col > span.wt` | Headcount by department | 794,876 | 224×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 94 | `div.between > span.col > span.hint` | A third of us are engineers · today | 794,902 | 224×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 95 | `div.between > span.row > span.row.hint` | Live | 1127,884 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 96 | `span.row > span.row.hint > span.live` |  | 1127,888 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 97 | `div.between > span.row > button.ib` |  | 1176,876 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 98 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 1184,884 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 99 | `div.col > div.row > span` | 180 | 1156,951 | 52×20 | Inter Tight 16px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 100 | `div.col > div.row > span.sec` | Engineering | 794,983 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 101 | `div.col > div.row > span` |  | 956,987 | 188×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 102 | `div.row > span > span` |  | 956,987 | 188×12 |  |  | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 103 | `div.col > div.row > span.lb5` | 64 | 1156,984 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 104 | `div.col > div.row > span.sec` | Sales | 794,1015 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 105 | `div.col > div.row > span` |  | 956,1019 | 188×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 106 | `div.row > span > span` |  | 956,1019 | 111×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 107 | `div.col > div.row > span.lb5` | 38 | 1156,1016 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 108 | `div.col > div.row > span.sec` | Customer success | 794,1047 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 109 | `div.col > div.row > span` |  | 956,1051 | 188×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 110 | `div.row > span > span` |  | 956,1051 | 71×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 111 | `div.col > div.row > span.lb5` | 24 | 1156,1048 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 112 | `div.col > div.row > span.sec` | Operations | 794,1079 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 113 | `div.col > div.row > span` |  | 956,1083 | 188×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 114 | `div.row > span > span` |  | 956,1083 | 62×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 115 | `div.col > div.row > span.lb5` | 21 | 1156,1080 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 116 | `div.col > div.row > span.sec` | Finance | 794,1111 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 117 | `div.col > div.row > span` |  | 956,1115 | 188×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 118 | `div.row > span > span` |  | 956,1115 | 41×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 119 | `div.col > div.row > span.lb5` | 14 | 1156,1112 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 120 | `div.col > div.row > span.sec` | Other · 3 | 794,1143 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 121 | `div.col > div.row > span` |  | 956,1147 | 188×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 122 | `div.row > span > span` |  | 956,1147 | 56×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 123 | `div.col > div.row > span.lb5` | 19 | 1156,1144 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 124 | `main.mn > div.g2 > a.rc` |  | 288,1222 | 462×348 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 125 | `div.between > span.col > span.wt` | People by tenure | 312,1244 | 251×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 126 | `div.between > span.col > span.hint` | Half of us joined in the last two years · today | 312,1270 | 251×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 127 | `div.between > span.row > span.row.hint` | Live | 645,1252 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 128 | `span.row > span.row.hint > span.live` |  | 645,1256 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 129 | `div.between > span.row > button.ib` |  | 694,1244 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 130 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 702,1252 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 131 | `a.rc > div > svg` (icon: chart) |  | 312,1325 | 414×200 |  | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 132 | `main.mn > div.g2 > a.rc` |  | 770,1222 | 462×348 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 133 | `div.between > span.col > span.wt` | People by age | 794,1244 | 237×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 134 | `div.between > span.col > span.hint` | Most of us are between 25 and 34 · today | 794,1270 | 237×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 135 | `div.between > span.row > span.row.hint` | Live | 1127,1252 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 136 | `span.row > span.row.hint > span.live` |  | 1127,1256 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 137 | `div.between > span.row > button.ib` |  | 1176,1244 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 138 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 1184,1252 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 139 | `a.rc > div > svg` (icon: chart) |  | 794,1325 | 414×200 |  | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 140 | `div.between > div.col > h2.wt` | Hiring | 288,1598 | 208×28 | Inter Tight 22px/28px 600 ls -0.22px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 141 | `div.between > div.col > span.hint` | Who joins, and whether they stay. | 288,1628 | 208×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 142 | `main.mn > div.between > a.row.lk` | All 6 reports | 1138,1626 | 94×20 | Inter 13px/20px 500 | rgb(110, 22, 48) (--accent) |  |  |  |  | 4px |  |
| 143 | `div.between > a.row.lk > svg.i14` (icon: ArrowRightIcon) |  | 1218,1629 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 144 | `main.mn > div.g2 > a.rc` |  | 288,1662 | 462×348 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 145 | `div.between > span.col > span.wt` | Hires and leavers by month | 312,1684 | 268×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 146 | `div.between > span.col > span.hint` | October was the busiest month · last 12 months | 312,1710 | 268×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 147 | `div.between > span.row > span.row.hint` | Live | 645,1692 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 148 | `span.row > span.row.hint > span.live` |  | 645,1696 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 149 | `div.between > span.row > button.ib` |  | 694,1684 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 150 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 702,1692 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 151 | `a.rc > div > svg` (icon: chart) |  | 312,1750 | 414×200 |  | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 152 | `div.hint > span.row > span.row` | joined | 312,1964 | 46×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 4px |  |
| 153 | `span.row > span.row > span.dot` |  | 312,1968 | 8×8 |  |  | rgb(47, 99, 196) (--chart-positive) |  | 50% |  |  |  |
| 154 | `div.hint > span.row > span.row` | left | 370,1964 | 30×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 4px |  |
| 155 | `span.row > span.row > span.dot` |  | 370,1968 | 8×8 |  |  | rgb(194, 84, 35) (--chart-negative) |  | 50% |  |  |  |
| 156 | `main.mn > div.g2 > a.rc` |  | 770,1662 | 462×348 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 157 | `div.between > span.col > span.wt` | New hires still here after a year | 794,1684 | 262×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 158 | `div.between > span.col > span.hint` | Nine in ten new hires stayed · hired in 2025 | 794,1710 | 262×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 159 | `div.between > span.row > span.row.hint` | Live | 1127,1692 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 160 | `span.row > span.row.hint > span.live` |  | 1127,1696 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 161 | `div.between > span.row > button.ib` |  | 1176,1684 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 162 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 1184,1692 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 163 | `div.row > div.row > span.hero` | 91% | 794,1825 | 176×80 | Inter Tight 80px/80px 500 ls -2.4px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 164 | `div.row > span.col > span.sec` | are still here | 984,1859 | 90×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 165 | `div.row > span.col > span.hint` | 43 of 47 people | 984,1879 | 90×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 166 | `main.mn > div.g2 > a.rc` |  | 288,2030 | 462×348 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 167 | `div.between > span.col > span.wt` | Hires by department | 312,2052 | 211×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 168 | `div.between > span.col > span.hint` | Engineering hired the most · this year | 312,2078 | 211×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 169 | `div.between > span.row > span.row.hint` | Live | 645,2060 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 170 | `span.row > span.row.hint > span.live` |  | 645,2064 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 171 | `div.between > span.row > button.ib` |  | 694,2052 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 172 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 702,2060 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 173 | `div.col > div.row > span` | 47 | 674,2159 | 52×20 | Inter Tight 16px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 174 | `div.col > div.row > span.sec` | Engineering | 312,2191 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 175 | `div.col > div.row > span` |  | 474,2195 | 188×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 176 | `div.row > span > span` |  | 474,2195 | 188×12 |  |  | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 177 | `div.col > div.row > span.lb5` | 19 | 674,2192 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 178 | `div.col > div.row > span.sec` | Sales | 312,2223 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 179 | `div.col > div.row > span` |  | 474,2227 | 188×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 180 | `div.row > span > span` |  | 474,2227 | 118×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 181 | `div.col > div.row > span.lb5` | 12 | 674,2224 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 182 | `div.col > div.row > span.sec` | Customer success | 312,2255 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 183 | `div.col > div.row > span` |  | 474,2259 | 188×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 184 | `div.row > span > span` |  | 474,2259 | 88×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 185 | `div.col > div.row > span.lb5` | 9 | 674,2256 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 186 | `div.col > div.row > span.sec` | Operations | 312,2287 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 187 | `div.col > div.row > span` |  | 474,2291 | 188×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 188 | `div.row > span > span` |  | 474,2291 | 70×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 189 | `div.col > div.row > span.lb5` | 7 | 674,2288 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 190 | `main.mn > div.g2 > a.rc` |  | 770,2030 | 462×348 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 191 | `div.between > span.col > span.wt` | Early leavers | 794,2052 | 264×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 192 | `div.between > span.col > span.hint` | 2 new hires left within 90 days · last 12 months | 794,2078 | 264×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 193 | `div.between > span.row > span.row.hint` | Live | 1127,2060 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 194 | `span.row > span.row.hint > span.live` |  | 1127,2064 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 195 | `div.between > span.row > button.ib` |  | 1176,2052 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 196 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 1184,2060 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 197 | `div.col > div.row > span.hero` | 2 | 794,2165 | 35×56 | Inter Tight 56px/56px 500 ls -1.68px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 198 | `div.row > span.col > span.sec` | of 47 people hired | 843,2179 | 112×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 199 | `div.row > span.col > span.hint` | 4% of new hires | 843,2199 | 112×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 200 | `div.col > div.row > span.sec` | Sales | 794,2249 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 201 | `div.col > div.row > span` |  | 956,2253 | 188×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 202 | `div.row > span > span` |  | 956,2253 | 188×12 |  |  | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 203 | `div.col > div.row > span.lb5` | 1 | 1156,2250 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 204 | `div.col > div.row > span.sec` | Customer success | 794,2281 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 205 | `div.col > div.row > span` |  | 956,2285 | 188×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 206 | `div.row > span > span` |  | 956,2285 | 188×12 |  |  | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 207 | `div.col > div.row > span.lb5` | 1 | 1156,2282 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 208 | `div.scrim` |  | 0,0 | 1280×832 |  |  | rgba(11, 11, 12, 0.24) |  |  |  |  |  |
| 209 | `div.dlg` |  | 24,24 | 1232×784 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px |  |  | rgba(11, 11, 12, 0.14) 0px 8px 32px 0px |
| 210 | `div.between > div.row > h2.wt` | Headcount by office, end of 2025 | 52,45 | 286×26 | Inter Tight 18px/26px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 211 | `div.row > span > svg.i16` (icon: PencilEdit02Icon) |  | 346,50 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 212 | `div.between > div.row > button.btn.pri` | Save report | 1063,40 | 129×36 | Inter 14px/20px 500 | rgb(255, 255, 255) (--text-inverse) | rgb(110, 22, 48) (--accent) | 1px solid rgb(110, 22, 48) (--accent) | 8px | 0px 14px | 6px |  |
| 213 | `div.row > button.btn.pri > svg.i16` (icon: Tick02Icon) |  | 1078,50 | 16×16 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
| 214 | `div.between > div.row > button.ibg` |  | 1200,40 | 36×36 |  |  |  |  | 8px | 1px 6px |  |  |
| 215 | `div.row > button.ibg > svg.i20` (icon: CancelIcon) |  | 1208,48 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 216 | `div.dlg > div` |  | 24,92 | 1232×716 |  |  | rgb(247, 247, 248) (--surface-subtle) | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 0 | L 0 |  | 20px 20px 0px | 20px |  |
| 217 | `div > div > div` |  | 44,113 | 52×102 |  |  | rgb(255, 255, 255) (--surface-page) | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 1px solid rgb(234, 234, 236) (--border-divider) | 16px 0px 0px 16px | 6px | 8px | rgba(11, 11, 12, 0.14) 0px 8px 32px 0px |
| 218 | `div > span > svg.i20` (icon: AiMagicIcon) |  | 61,130 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 219 | `div > div > span` |  | 51,168 | 40×40 |  |  | color(srgb 0.914706 0.862941 0.878235) (--accent-muted) |  | 8px |  |  |  |
| 220 | `div > span > svg.i20` (icon: FilterHorizontalIcon) |  | 61,178 | 20×20 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 221 | `div > div > div` |  | 95,114 | 2×98 |  |  | rgb(255, 255, 255) (--surface-page) |  |  |  |  |  |
| 222 | `div > div > section` |  | 96,113 | 400×675 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 0px 16px 16px |  |  | rgba(11, 11, 12, 0.14) 0px 8px 32px 0px |
| 223 | `div > section > div` |  | 97,114 | 398×52 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 8px 0px 16px |  |  |
| 224 | `section > div > b` | Settings | 113,129 | 59×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 225 | `div > span > svg.i16` (icon: CancelIcon) |  | 463,132 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 226 | `div.col > div > div.flb` | What to count | 117,182 | 358×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 227 | `div.col > div > div.rfld` | Headcount | 117,206 | 358×36 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 12px | 8px |  |
| 228 | `div > div.rfld > svg.i16` (icon: ArrowDownIcon) |  | 446,216 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 229 | `div.col > div > div.flb` | Split by | 117,258 | 358×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 230 | `div.col > div > div.rfld` | Office | 117,282 | 358×36 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 12px | 8px |  |
| 231 | `div > div.rfld > svg.i16` (icon: ArrowDownIcon) |  | 446,292 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 232 | `div > div > div.flb` | People | 117,334 | 358×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 233 | `div > div > div.rfld` | Everyone | 117,358 | 358×36 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 12px | 8px |  |
| 234 | `div > div.rfld > svg.i16` (icon: ArrowDownIcon) |  | 446,368 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 235 | `div.col > div > div.flb` | When | 117,410 | 358×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 236 | `div.col > div > span.sg` |  | 117,434 | 358×36 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px | 2px |  |  |
| 237 | `div > span.sg > span.on` | One day | 119,436 | 177×32 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) |  | 6px | 0px 12px | 6px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 238 | `div > span.sg > span` | A period | 296,436 | 177×32 | Inter 13px/18px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 6px | 0px 12px | 6px |  |
| 239 | `div > div > div.rfld` | End of last year · 31 Dec 2025 | 117,478 | 358×36 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 12px | 8px |  |
| 240 | `div > div.rfld > svg.i16` (icon: Calendar03Icon) |  | 130,488 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 241 | `div > div.rfld > svg.i16` (icon: ArrowDownIcon) |  | 446,488 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 242 | `div.col > div > div.flb` | Chart | 117,530 | 358×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 243 | `div > div.row > span` | Bars | 117,554 | 84×68 | Inter 12px/16px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 1px solid rgb(110, 22, 48) (--accent) | 12px |  | 6px |  |
| 244 | `div.row > span > svg` (icon: custom) |  | 145,565 | 28×24 |  | rgb(110, 22, 48) (--accent) |  |  |  |  |  |  |
| 245 | `div > div.row > span` | Columns | 209,554 | 84×68 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  | 1px solid rgb(218, 218, 223) (--border-field) | 12px |  | 6px |  |
| 246 | `div.row > span > svg` (icon: custom) |  | 236,565 | 28×24 |  | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 247 | `div > div.row > span` | Donut | 300,554 | 84×68 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  | 1px solid rgb(218, 218, 223) (--border-field) | 12px |  | 6px |  |
| 248 | `div.row > span > svg` (icon: custom) |  | 328,565 | 28×24 |  | rgb(69, 69, 74) (--text-secondary) stroke 5 |  |  |  |  |  |  |
| 249 | `div > div.row > span` | Number | 392,554 | 84×68 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  | 1px solid rgb(218, 218, 223) (--border-field) | 12px |  | 6px |  |
| 250 | `div.row > span > svg` (icon: custom) |  | 419,565 | 28×24 |  | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 251 | `div.col > div > div.hint` | Only the charts that fit these numbers. | 117,630 | 358×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 252 | `div > div.col > div` |  | 516,113 | 720×514 |  |  | rgb(255, 255, 255) (--surface-page) |  | 16px | 24px | 24px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 253 | `div.col > div > div` | Show by for , . | 540,137 | 672×49 | Inter Tight 18px/28px 500 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 0px 20px |  |  |
| 254 | `div > div > span` | headcount | 592,139 | 102×23 | Inter Tight 18px/28px 500 ls -0.18px | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 6px | 1px 6px |  |  |
| 255 | `div > div > span` | office | 724,139 | 60×23 | Inter Tight 18px/28px 500 ls -0.18px | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 6px | 1px 6px |  |  |
| 256 | `div > div > span` | everyone | 817,139 | 91×23 | Inter Tight 18px/28px 500 ls -0.18px | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 6px | 1px 6px |  |  |
| 257 | `div > div > span` | as of 31 Dec 2025 | 918,139 | 163×23 | Inter Tight 18px/28px 500 ls -0.18px | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 6px | 1px 6px |  |  |
| 258 | `div.col > div.row > span` | 161 | 1176,210 | 36×20 | Inter Tight 16px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 259 | `div.col > div.row > span.sec` | Vilnius | 540,244 | 120×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 260 | `div.col > div.row > span` |  | 672,245 | 492×18 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 261 | `div.row > span > span` |  | 672,245 | 492×18 |  |  | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 262 | `div.col > div.row > span.lb5` | 58 | 1176,245 | 36×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 263 | `div.col > div.row > span.sec` | Warsaw | 540,278 | 120×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 264 | `div.col > div.row > span` |  | 672,279 | 492×18 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 265 | `div.row > span > span` |  | 672,279 | 399×18 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 266 | `div.col > div.row > span.lb5` | 47 | 1176,279 | 36×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 267 | `div.col > div.row > span.sec` | Remote | 540,312 | 120×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 268 | `div.col > div.row > span` |  | 672,313 | 492×18 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 269 | `div.row > span > span` |  | 672,313 | 305×18 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 270 | `div.col > div.row > span.lb5` | 36 | 1176,313 | 36×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 271 | `div.col > div.row > span.sec` | Tallinn | 540,346 | 120×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 272 | `div.col > div.row > span` |  | 672,347 | 492×18 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 273 | `div.row > span > span` |  | 672,347 | 167×18 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 274 | `div.col > div.row > span.lb5` | 20 | 1176,347 | 36×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 275 | `tbody > tr > th` | Office | 540,390 | 262×36 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 276 | `tbody > tr > th.r` | People | 802,390 | 216×36 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 277 | `tbody > tr > th.r` | Share | 1017,390 | 195×36 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 278 | `tbody > tr > td` | Vilnius | 540,426 | 262×44 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 279 | `tbody > tr > td.r` |  | 802,426 | 216×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 280 | `tr > td.r > a.lk` | 58 | 988,439 | 17×17 | Inter 14px/20px 500 | rgb(110, 22, 48) (--accent) |  |  |  |  |  |  |
| 281 | `tbody > tr > td.r.sec` | 36% | 1017,426 | 195×44 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 282 | `tbody > tr > td` | Warsaw | 540,470 | 262×44 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 283 | `tbody > tr > td.r` |  | 802,470 | 216×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 284 | `tr > td.r > a.lk` | 47 | 988,483 | 17×17 | Inter 14px/20px 500 | rgb(110, 22, 48) (--accent) |  |  |  |  |  |  |
| 285 | `tbody > tr > td.r.sec` | 29% | 1017,470 | 195×44 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 286 | `tbody > tr > td` | Remote | 540,514 | 262×44 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 287 | `tbody > tr > td.r` |  | 802,514 | 216×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 288 | `tr > td.r > a.lk` | 36 | 988,527 | 18×17 | Inter 14px/20px 500 | rgb(110, 22, 48) (--accent) |  |  |  |  |  |  |
| 289 | `tbody > tr > td.r.sec` | 22% | 1017,514 | 195×44 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 290 | `tbody > tr > td` | Tallinn | 540,558 | 262×44 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 291 | `tbody > tr > td.r` |  | 802,558 | 216×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 292 | `tr > td.r > a.lk` | 20 | 988,571 | 18×17 | Inter 14px/20px 500 | rgb(110, 22, 48) (--accent) |  |  |  |  |  |  |
| 293 | `tbody > tr > td.r.sec` | 12% | 1017,558 | 195×44 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px |  |  |
| 294 | `button.supp` |  | 1208,760 | 48×48 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 50% | 1px 6px |  | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px |
| 295 | `button.supp > svg.i20` (icon: CommentIcon) |  | 1222,774 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 296 | `div.eh-tab` |  | 1250,376 | 30×80 |  |  | rgb(255, 255, 255) (--surface-page) | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 1px solid rgb(234, 234, 236) (--border-divider) | 40px 0px 0px 40px | 0px 0px 0px 4px |  | rgba(11, 11, 12, 0.08) -4px 0px 14px 0px |
| 297 | `div.eh-tab > svg` (icon: AiMagicIcon) |  | 1259,407 | 18×18 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
