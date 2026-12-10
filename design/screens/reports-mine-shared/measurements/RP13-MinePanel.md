# reports-mine-shared / RP13-MinePanel

Board: 13 · Mine, with the AI panel open

Rendered at 1710×1112 (the board frame). x/y are page pixels from the top-left of the frame; the sidebar is left out. Colours are rgb and the token they resolve to. Picture: `renders-2x/reports-mine-shared/RP13-MinePanel@2x.png` and `screens/reports-mine-shared/images/RP13-MinePanel.png`.

| # | element | text | x,y | w×h | font | colour | background | border | radius | padding | gap | shadow |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `main.mn` |  | 240,0 | 990×1112 |  |  | rgb(255, 255, 255) (--surface-page) |  |  | 32px 48px 0px |  |  |
| 2 | `main.mn > div.between > h1.h1` | Reports | 288,32 | 116×40 | Inter Tight 32px/40px 600 ls -0.64px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 3 | `main.mn > div.between > button.btn.pri` | New report | 1055,34 | 127×36 | Inter 14px/20px 500 | rgb(255, 255, 255) (--text-inverse) | rgb(110, 22, 48) (--accent) | 1px solid rgb(110, 22, 48) (--accent) | 8px | 0px 14px | 6px |  |
| 4 | `div.between > button.btn.pri > svg.i16` (icon: AddIcon) |  | 1070,44 | 16×16 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
| 5 | `main.mn > div.between > div.rtabs` |  | 288,100 | 320×36 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 9999px | 2px | 2px |  |
| 6 | `div.between > div.rtabs > span.rtab` | Overview | 290,102 | 92×32 | Inter 14px/20px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 9999px | 0px 14px | 6px |  |
| 7 | `div.between > div.rtabs > span.rtab.on` | Mine | 384,102 | 75×32 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) |  | 9999px | 0px 14px | 6px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px |
| 8 | `div.rtabs > span.rtab.on > span.n` | 4 | 437,108 | 8×20 | Inter 12px/20px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 9 | `div.between > div.rtabs > span.rtab` | Shared with me | 460,102 | 145×32 | Inter 14px/20px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 9999px | 0px 14px | 6px |  |
| 10 | `div.rtabs > span.rtab > span.n` | 2 | 584,108 | 7×20 | Inter 12px/20px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 11 | `main.mn > div.between > div.srch` |  | 982,100 | 200×36 |  |  |  | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 12px | 8px |  |
| 12 | `div.between > div.srch > svg.i16` (icon: SearchIcon) |  | 995,110 | 16×16 |  | rgb(156, 156, 163) (--text-disabled) stroke 1.75 |  |  |  |  |  |  |
| 13 | `div.between > div.srch > span` | Search reports | 1019,108 | 98×20 | Inter 14px/20px 400 | rgb(156, 156, 163) (--text-disabled) |  |  |  |  |  |  |
| 14 | `main.mn > div.g2 > a.rc` |  | 288,160 | 437×348 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 15 | `div.between > span.col > span.wt` | Headcount by month | 312,182 | 221×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 16 | `div.between > span.col > span.hint` | We grew 14% this year · last 12 months | 312,208 | 221×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 17 | `div.between > span.row > svg.i16` (icon: PinIcon) |  | 594,190 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 18 | `div.between > span.row > span.row.hint` | Live | 620,190 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 19 | `span.row > span.row.hint > span.live` |  | 620,194 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 20 | `div.between > span.row > button.ib` |  | 669,182 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 21 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 677,190 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 22 | `a.rc > div > svg` (icon: chart) |  | 312,238 | 389×190 |  | rgb(11, 11, 12) (--text-primary) stroke 2.5 |  |  |  |  |  |  |
| 23 | `div > div.hint > span.row` | a year earlier | 312,442 | 94×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 24 | `div.hint > span.row > span` |  | 312,449 | 14×2 |  |  |  | T 2px dashed rgb(156, 156, 163) (--text-disabled) | R 0 | B 0 | L 0 |  |  |  |  |
| 25 | `a.rc > div.between.hint > span` | Shared with the People team | 538,472 | 163×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 26 | `main.mn > div.g2 > a.rc` |  | 745,160 | 437×348 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 27 | `div.between > span.col > span.wt` | Board pack · Q3 | 769,182 | 145×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 28 | `div.between > span.col > span.hint` | Headcount by legal entity | 769,208 | 145×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 29 | `div.between > span.row > svg.i16` (icon: PinIcon) |  | 980,190 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 30 | `div.between > span.row > span.dtag` | 30 Sep 2026 | 1006,186 | 110×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(243, 243, 245) (--surface-mist) |  | 6px | 0px 8px | 6px |  |
| 31 | `span.row > span.dtag > svg.i14` (icon: Calendar03Icon) |  | 1014,191 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 32 | `div.between > span.row > button.ib` |  | 1126,182 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 33 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 1134,190 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 34 | `div.col > div.row > span.hero` | 174 | 769,238 | 104×56 | Inter Tight 56px/56px 500 ls -1.68px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 35 | `div.row > span.col > span.sec` | people on 30 Sep 2026 | 887,252 | 144×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 36 | `div.row > span.col > span.hint` | 180 today | 887,272 | 144×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 37 | `div.col > div.row > span.sec` | Acme Sp. z o.o. | 769,359 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 38 | `div.col > div.row > span` |  | 931,363 | 163×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 39 | `div.row > span > span` |  | 931,363 | 163×12 |  |  | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 40 | `div.col > div.row > span.lb5` | 112 | 1106,360 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 41 | `div.col > div.row > span.sec` | Acme UAB | 769,391 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 42 | `div.col > div.row > span` |  | 931,395 | 163×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 43 | `div.row > span > span` |  | 931,395 | 90×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 44 | `div.col > div.row > span.lb5` | 62 | 1106,392 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 45 | `a.rc > div.between.hint > span` | 4 views | 769,472 | 44×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 46 | `a.rc > div.between.hint > span.row` | Public link · ends 12 Dec | 1001,472 | 157×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 47 | `div.between.hint > span.row > svg.i14` (icon: Link01Icon) |  | 1001,473 | 14×14 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 48 | `main.mn > div.g2 > a.rc` |  | 288,528 | 437×348 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 49 | `div.between > span.col > span.wt` | Leavers by reason | 312,550 | 263×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 50 | `div.between > span.col > span.hint` | Most people who left chose to · last 12 months | 312,576 | 263×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 51 | `div.between > span.row > span.row.hint` | Live | 620,558 | 39×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 52 | `span.row > span.row.hint > span.live` |  | 620,562 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 50% |  |  | rgb(230, 244, 236) 0px 0px 0px 4px |
| 53 | `div.between > span.row > button.ib` |  | 669,550 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 54 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 677,558 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 55 | `div.col > div.row > span` | 14 | 649,658 | 52×20 | Inter Tight 16px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 56 | `div.col > div.row > span.sec` | Voluntary | 312,690 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 57 | `div.col > div.row > span` |  | 474,694 | 163×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 58 | `div.row > span > span` |  | 474,694 | 163×12 |  |  | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 59 | `div.col > div.row > span.lb5` | 9 | 649,691 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 60 | `div.col > div.row > span.sec` | End of contract | 312,722 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 61 | `div.col > div.row > span` |  | 474,726 | 163×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 62 | `div.row > span > span` |  | 474,726 | 54×12 |  |  | rgb(199, 125, 10) |  | 999px |  |  |  |
| 63 | `div.col > div.row > span.lb5` | 3 | 649,723 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 64 | `div.col > div.row > span.sec` | Involuntary | 312,754 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 65 | `div.col > div.row > span` |  | 474,758 | 163×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 66 | `div.row > span > span` |  | 474,758 | 36×12 |  |  | rgb(47, 99, 196) (--chart-positive) |  | 999px |  |  |  |
| 67 | `div.col > div.row > span.lb5` | 2 | 649,755 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 68 | `a.rc > div.between.hint > span` | Only you | 651,840 | 50×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 69 | `main.mn > div.g2 > a.rc` |  | 745,528 | 437×348 |  |  | rgb(255, 255, 255) (--surface-page) |  | 24px | 22px 24px 20px | 14px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 8px 24px 0px |
| 70 | `div.between > span.col > span.wt` | Year-end headcount | 769,550 | 175×24 | Inter Tight 18px/24px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 71 | `div.between > span.col > span.hint` | Headcount by office | 769,576 | 175×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 72 | `div.between > span.row > span.dtag` | 31 Dec 2025 | 1009,554 | 108×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(243, 243, 245) (--surface-mist) |  | 6px | 0px 8px | 6px |  |
| 73 | `span.row > span.dtag > svg.i14` (icon: Calendar03Icon) |  | 1017,559 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 74 | `div.between > span.row > button.ib` |  | 1126,550 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 75 | `span.row > button.ib > svg.i16` (icon: MoreHorizontalIcon) |  | 1134,558 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 76 | `div.col > div.row > span.hero` | 161 | 769,606 | 104×56 | Inter Tight 56px/56px 500 ls -1.68px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 77 | `div.row > span.col > span.sec` | people on 31 Dec 2025 | 887,620 | 142×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 78 | `div.row > span.col > span.hint` | 180 today | 887,640 | 142×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 79 | `div.col > div.row > span.sec` | Vilnius | 769,695 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 80 | `div.col > div.row > span` |  | 931,699 | 163×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 81 | `div.row > span > span` |  | 931,699 | 163×12 |  |  | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 82 | `div.col > div.row > span.lb5` | 58 | 1106,696 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 83 | `div.col > div.row > span.sec` | Warsaw | 769,727 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 84 | `div.col > div.row > span` |  | 931,731 | 163×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 85 | `div.row > span > span` |  | 931,731 | 132×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 86 | `div.col > div.row > span.lb5` | 47 | 1106,728 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 87 | `div.col > div.row > span.sec` | Remote | 769,759 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 88 | `div.col > div.row > span` |  | 931,763 | 163×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 89 | `div.row > span > span` |  | 931,763 | 101×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 90 | `div.col > div.row > span.lb5` | 36 | 1106,760 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 91 | `div.col > div.row > span.sec` | Tallinn | 769,791 | 150×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 92 | `div.col > div.row > span` |  | 931,795 | 163×12 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 93 | `div.row > span > span` |  | 931,795 | 55×12 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 94 | `div.col > div.row > span.lb5` | 20 | 1106,792 | 52×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 95 | `a.rc > div.between.hint > span` | Shared with 2 people | 1038,840 | 120×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 96 | `aside.ap.dock2.p4` |  | 1230,0 | 480×1112 |  |  | rgb(255, 255, 255) (--surface-page) | T 0 | R 0 | B 0 | L 1px solid rgb(234, 234, 236) (--border-divider) |  |  |  |  |
| 97 | `aside.ap.dock2.p4 > div.eh-tab` |  | 1201,516 | 30×80 |  |  | rgb(246, 241, 243) | T 1px solid rgb(235, 221, 226) | R 0 | B 1px solid rgb(235, 221, 226) | L 1px solid rgb(235, 221, 226) | 40px 0px 0px 40px | 0px 0px 0px 4px |  |  |
| 98 | `aside.ap.dock2.p4 > div.eh-tab > svg` (icon: ArrowRightIcon) |  | 1211,548 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 99 | `aside.ap.dock2.p4 > div.aph.p4` |  | 1231,0 | 479×56 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px 0px 20px | 4px |  |
| 100 | `aside.ap.dock2.p4 > div.aph.p4 > svg.i20.spk` (icon: AiMagicIcon) |  | 1251,18 | 20×20 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 101 | `aside.ap.dock2.p4 > div.aph.p4 > b.ttl` | Who in Design is out next week? | 1281,17 | 297×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 102 | `aside.ap.dock2.p4 > div.aph.p4 > button.ib` |  | 1582,10 | 36×36 |  |  |  |  | 8px | 1px 6px |  |  |
| 103 | `div.aph.p4 > button.ib > svg.i20` (icon: HistoryIcon) |  | 1590,18 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 104 | `aside.ap.dock2.p4 > div.aph.p4 > button.ib` |  | 1622,10 | 36×36 |  |  |  |  | 8px | 1px 6px |  |  |
| 105 | `div.aph.p4 > button.ib > svg.i20` (icon: BubbleChatAddIcon) |  | 1630,18 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 106 | `aside.ap.dock2.p4 > div.aph.p4 > button.ib` |  | 1662,10 | 36×36 |  |  |  |  | 8px | 1px 6px |  |  |
| 107 | `div.aph.p4 > button.ib > svg.i20` (icon: ArrowUpRightIcon) |  | 1670,18 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 108 | `aside.ap.dock2.p4 > div.msgs.p4 > div.me-msg` | Who in Design is out next week? | 1443,76 | 243×40 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) | rgb(243, 243, 245) (--surface-mist) |  | 16px 16px 4px | 10px 14px |  |  |
| 109 | `div.msgs.p4 > div.ai-msg > span.ai-av` |  | 1255,132 | 28×28 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 9999px |  |  |  |
| 110 | `div.ai-msg > span.ai-av > svg.i14` (icon: AiMagicIcon) |  | 1262,139 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 111 | `div.ai-msg > div.bd > p` | Three people in Design are out next week, 7–11 Dec. | 1293,136 | 393×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 112 | `div.bd > div.plist > div.pline` |  | 1293,164 | 393×53 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 6px 0px | 2px 10px |  |
| 113 | `div.plist > div.pline > span.av.t-plum` | AL | 1293,176 | 28×28 | Inter 11px/20px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 9999px |  |  |  |
| 114 | `div.plist > div.pline > b` | Anna Lee | 1331,170 | 355×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 115 | `div.plist > div.pline > span.pol` | Annual leave | 1331,191 | 114×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 6px |  |
| 116 | `div.pline > span.pol > span.pm.m-ocean` |  | 1331,193 | 16×16 |  |  | rgb(217, 232, 255) |  | 50% |  |  |  |
| 117 | `div.plist > div.pline > span.dt` | Mon 7 – Fri 11 Dec | 1455,191 | 231×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 118 | `div.bd > div.plist > div.pline` |  | 1293,217 | 393×53 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 6px 0px | 2px 10px |  |
| 119 | `div.plist > div.pline > span.av.t-teal` | EB | 1293,229 | 28×28 | Inter 11px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 9999px |  |  |  |
| 120 | `div.plist > div.pline > b` | Emma Brown | 1331,223 | 355×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 121 | `div.plist > div.pline > span.pol` | Annual leave | 1331,244 | 114×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 6px |  |
| 122 | `div.pline > span.pol > span.pm.m-ocean` |  | 1331,246 | 16×16 |  |  | rgb(217, 232, 255) |  | 50% |  |  |  |
| 123 | `div.plist > div.pline > span.dt` | from Tue 8 Dec · back 4 Jan | 1455,244 | 231×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 124 | `div.plist > div.pline > span.av.t-bronze` | LG | 1293,282 | 28×28 | Inter 11px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 9999px |  |  |  |
| 125 | `div.plist > div.pline > b` | Lucy Green | 1331,276 | 355×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 126 | `div.plist > div.pline > span.pol` | Personal day | 1331,297 | 115×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 6px |  |
| 127 | `div.pline > span.pol > span.pm.m-bronze` |  | 1331,299 | 16×16 |  |  | rgb(252, 231, 191) |  | 50% |  |  |  |
| 128 | `div.plist > div.pline > span.dt` | Wed 9 Dec | 1456,297 | 230×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 129 | `div.ai-msg > div.bd > button.lnk` | Open in Calendar | 1293,330 | 152×32 | Inter 13px/normal 500 | rgb(110, 22, 48) (--accent) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 10px | 6px |  |
| 130 | `div.bd > button.lnk > svg.i16` (icon: ArrowRight02Icon) |  | 1418,338 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 131 | `div.bd > div.acts.on > button` |  | 1293,372 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 132 | `div.acts.on > button > svg.i16` (icon: Copy01Icon) |  | 1301,380 | 16×16 |  | rgb(142, 142, 147) stroke 1.75 |  |  |  |  |  |  |
| 133 | `div.bd > div.acts.on > button` |  | 1327,372 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 134 | `div.acts.on > button > svg.i16` (icon: ArrowReloadHorizontalIcon) |  | 1335,380 | 16×16 |  | rgb(142, 142, 147) stroke 1.75 |  |  |  |  |  |  |
| 135 | `aside.ap.dock2.p4 > div.apf > div.aib.p4` |  | 1247,1008 | 447×88 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 18px | 8px 8px 8px 14px |  |  |
| 136 | `div.aib.p4 > div.row1 > span.ctx` | About: Reports | 1262,1017 | 116×24 | Inter 12px/16px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 6px | 0px 6px 0px 8px | 4px |  |
| 137 | `span.ctx > span.x > svg.i12` (icon: CancelIcon) |  | 1360,1023 | 12×12 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 138 | `div.aib.p4 > div.row2 > svg.i20.spk` (icon: AiMagicIcon) |  | 1262,1057 | 20×20 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 139 | `div.aib.p4 > div.row2 > span.plc` | Ask, search or tell noddo what to do | 1292,1057 | 238×20 | Inter 14px/20px 400 | rgb(156, 156, 163) (--text-disabled) |  |  |  |  |  |  |
| 140 | `div.aib.p4 > div.row2 > button.ib40` |  | 1550,1047 | 40×40 |  |  |  |  | 12px | 1px 6px |  |  |
| 141 | `div.row2 > button.ib40 > svg.i20` (icon: AddIcon) |  | 1560,1057 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 142 | `div.aib.p4 > div.row2 > button.ib40` |  | 1600,1047 | 40×40 |  |  |  |  | 12px | 1px 6px |  |  |
| 143 | `div.row2 > button.ib40 > svg.i20` (icon: MicIcon) |  | 1610,1057 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 144 | `div.aib.p4 > div.row2 > button.send` |  | 1650,1047 | 40×40 |  |  | rgb(110, 22, 48) (--accent) |  | 12px | 1px 6px |  |  |
| 145 | `div.row2 > button.send > svg.i20` (icon: ArrowUp02Icon) |  | 1660,1057 | 20×20 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
