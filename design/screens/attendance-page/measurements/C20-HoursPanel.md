# attendance-page / C20-HoursPanel

Board: 19 · Hours with the AI panel open (480): the header and toolbar stay one line; the days keep their width — fewer show, the grid scrolls sideways, the names stay pinned

Rendered at 1710×1112 (the board frame). x/y are page pixels from the top-left of the frame; the sidebar is left out. Colours are rgb and the token they resolve to. Picture: `renders-2x/attendance-page/C20-HoursPanel@2x.png` and `screens/attendance-page/images/C20-HoursPanel.png`.

| # | element | text | x,y | w×h | font | colour | background | border | radius | padding | gap | shadow |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `div.k-top > div.dsh > h1` | Attendance | 288,30 | 129×32 | Inter Tight 24px/32px 600 ls -0.48px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 2 | `main.k-main > div.k-top > button.btn.sec` | Share | 981,28 | 93×36 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 14px | 8px |  |
| 3 | `div.k-top > button.btn.sec > svg.i16` (icon: Link01Icon) |  | 996,38 | 16×16 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 4 | `main.k-main > div.k-top > button.btn.sec` | Export | 1086,28 | 96×36 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 14px | 6px |  |
| 5 | `div.k-top > button.btn.sec > svg` (icon: custom) |  | 1101,38 | 16×16 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 6 | `main.k-main > div.ptabs > span.orgtabs` |  | 288,78 | 221×36 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px | 4px | 4px |  |
| 7 | `div.ptabs > span.orgtabs > span.on` | Hours | 292,82 | 68×28 | Inter 14px/20px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.914706 0.862941 0.878235) (--accent-muted) |  | 999px | 0px 14px | 6px |  |
| 8 | `div.ptabs > span.orgtabs > span` | Missing hours | 364,82 | 141×28 | Inter 14px/20px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  | 999px | 0px 14px | 6px |  |
| 9 | `span.orgtabs > span > i` | 4 | 482,86 | 9×20 | Inter 14px/20px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 10 | `main.k-main > div.vtabs > span.vt.on` | Everyone | 288,138 | 106×32 | Inter 13px/18px 600 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 999px | 0px 12px | 6px |  |
| 11 | `div.vtabs > span.vt.on > span.vn` | 12 | 365,145 | 17×18 | Inter 13px/18px 400 | rgb(110, 22, 48) (--accent) |  |  |  |  |  |  |
| 12 | `main.k-main > div.vtabs > span.vt` | My team | 398,138 | 92×32 | Inter 13px/18px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(243, 243, 245) (--surface-mist) |  | 999px | 0px 12px | 6px |  |
| 13 | `div.vtabs > span.vt > span.vn` | 5 | 470,145 | 8×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 14 | `main.k-main > div.vtabs > span.vt` | Design | 494,138 | 82×32 | Inter 13px/18px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(243, 243, 245) (--surface-mist) |  | 999px | 0px 12px | 6px |  |
| 15 | `div.vtabs > span.vt > span.vn` | 3 | 556,145 | 8×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 16 | `main.k-main > div.vtabs > span.vt` | Part-time | 580,138 | 96×32 | Inter 13px/18px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(243, 243, 245) (--surface-mist) |  | 999px | 0px 12px | 6px |  |
| 17 | `div.vtabs > span.vt > span.vn` | 1 | 656,145 | 8×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 18 | `main.k-main > div.vtabs > span` |  | 689,144 | 1×20 |  |  | rgb(234, 234, 236) (--border-divider) |  |  |  |  |  |
| 19 | `main.k-main > div.vtabs > button.btn.gh.sm` | Save as a view | 702,138 | 142×32 | Inter 13px/20px 500 | rgb(110, 22, 48) (--accent) |  | 1px solid rgba(0, 0, 0, 0) | 8px | 0px 12px | 8px |  |
| 20 | `div.vtabs > button.btn.gh.sm > svg.i16` (icon: AddIcon) |  | 715,146 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 21 | `main.k-main > div.tbx > div.search2` | Search | 288,190 | 260×36 | Inter 14px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 12px | 8px |  |
| 22 | `div.tbx > div.search2 > svg.i16` (icon: SearchIcon) |  | 301,200 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 23 | `main.k-main > div.tbx > button.btn.sec.ftp` | Filter | 556,190 | 88×36 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 999px | 0px 14px | 8px |  |
| 24 | `div.tbx > button.btn.sec.ftp > svg.i16` (icon: FilterHorizontalIcon) |  | 571,200 | 16×16 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 25 | `main.k-main > div.tbx > button.btn.gh` | Group | 774,190 | 119×36 | Inter 14px/20px 500 | rgb(69, 69, 74) (--text-secondary) |  | 1px solid rgba(0, 0, 0, 0) | 8px | 0px 14px | 8px |  |
| 26 | `div.tbx > button.btn.gh > svg.i16` (icon: LayersIcon) |  | 789,200 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 27 | `div.tbx > button.btn.gh > svg.i16` (icon: ArrowDownIcon) |  | 862,200 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 28 | `main.k-main > div.tbx > span` | Pay period | 909,199 | 66×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 29 | `main.k-main > div.tbx > span.spper` |  | 983,190 | 199×36 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 10px | 0px 4px | 2px |  |
| 30 | `div.tbx > span.spper > button.btn.gh.ico.sm` |  | 988,194 | 32×28 |  |  |  | 1px solid rgba(0, 0, 0, 0) | 8px |  | 8px |  |
| 31 | `span.spper > button.btn.gh.ico.sm > svg` (icon: ArrowRightIcon) |  | 996,200 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.5 |  |  |  |  |  |  |
| 32 | `div.tbx > span.spper > b` | 15 Nov – 14 Dec | 1022,198 | 121×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 8px |  |  |
| 33 | `div.tbx > span.spper > button.btn.gh.ico.sm` |  | 1145,194 | 32×28 |  |  |  | 1px solid rgba(0, 0, 0, 0) | 8px |  | 8px |  |
| 34 | `span.spper > button.btn.gh.ico.sm > svg` (icon: ArrowRightIcon) |  | 1153,200 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.5 |  |  |  |  |  |  |
| 35 | `main.k-main > div.aq-lg > span` | Logged | 288,246 | 67×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 6px |  |
| 36 | `div.aq-lg > span > i` |  | 288,248 | 14×14 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 5px |  |  |  |
| 37 | `main.k-main > div.aq-lg > span` | Overtime | 375,246 | 76×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 6px |  |
| 38 | `div.aq-lg > span > i` |  | 375,248 | 14×14 |  |  | color(srgb 0.715686 0.543137 0.594118) (--accent-ring) |  | 5px |  |  |  |
| 39 | `main.k-main > div.aq-lg > span` | No hours | 471,246 | 76×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 6px |  |
| 40 | `div.aq-lg > span > i` |  | 471,248 | 14×14 |  |  | rgb(255, 255, 255) (--surface-page) | 1px dashed color(srgb 0.687059 0.569412 0.4) | 5px |  |  |  |
| 41 | `main.k-main > div.aq-lg > span` | Time off | 567,246 | 71×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 6px |  |
| 42 | `div.aq-lg > span > i` |  | 567,248 | 14×14 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 5px |  |  |  |
| 43 | `main.k-main > div.aq-lg > span` | Today | 658,246 | 58×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 6px |  |
| 44 | `div.aq-lg > span > i` |  | 658,248 | 14×14 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(110, 22, 48) (--accent) | 5px |  |  |  |
| 45 | `div.cg > div.cg-r.h > span` | November | 8,286 | 544×20 | Inter Tight 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 0px 0px 8px |  |  |
| 46 | `div.cg-r.h > span > span` | 2026 | 92,287 | 35×17 | Inter Tight 14px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 47 | `div.cg > div.cg-r.h > span` | December | 552,286 | 476×20 | Inter Tight 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 0px 0px 8px |  | rgb(201, 201, 206) 1.5px 0px 0px 0px inset |
| 48 | `div.cg-r.h > span > span` | 2026 | 636,287 | 35×17 | Inter Tight 14px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 49 | `div > div.cg > div.cg-r.h` |  | -222,318 | 1404×46 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 50 | `div.cg > div.cg-r.h > span` | Person | -222,338 | 230×26 | Inter 13px/18px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 0px 8px | 6px |  |
| 51 | `div.cg-r.h > span > svg.i14` (icon: custom) |  | -222,340 | 14×14 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.5 |  |  |  |  |  |  |
| 52 | `div.cg-r.h > div.k-dn.we > span.w` | S | 22,318 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 53 | `div.cg-r.h > div.k-dn.we > span.n` | 15 | 13,332 | 24×24 | Inter 12px/16px 500 | rgb(156, 156, 163) (--text-disabled) |  |  | 999px |  |  |  |
| 54 | `div.cg-r.h > div.k-dn > span.w` | M | 54,318 | 9×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 55 | `div.cg-r.h > div.k-dn > span.n` | 16 | 47,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 56 | `div.cg-r.h > div.k-dn > span.w` | T | 90,318 | 7×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 57 | `div.cg-r.h > div.k-dn > span.n` | 17 | 81,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 58 | `div.cg-r.h > div.k-dn > span.w` | W | 122,318 | 10×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 59 | `div.cg-r.h > div.k-dn > span.n` | 18 | 115,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 60 | `div.cg-r.h > div.k-dn > span.w` | T | 158,318 | 7×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 61 | `div.cg-r.h > div.k-dn > span.n` | 19 | 149,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 62 | `div.cg-r.h > div.k-dn > span.w` | F | 192,318 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 63 | `div.cg-r.h > div.k-dn > span.n` | 20 | 183,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 64 | `div.cg-r.h > div.k-dn.we > span.w` | S | 226,318 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 65 | `div.cg-r.h > div.k-dn.we > span.n` | 21 | 217,332 | 24×24 | Inter 12px/16px 500 | rgb(156, 156, 163) (--text-disabled) |  |  | 999px |  |  |  |
| 66 | `div.cg-r.h > div.k-dn.we > span.w` | S | 260,318 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 67 | `div.cg-r.h > div.k-dn.we > span.n` | 22 | 251,332 | 24×24 | Inter 12px/16px 500 | rgb(156, 156, 163) (--text-disabled) |  |  | 999px |  |  |  |
| 68 | `div.cg-r.h > div.k-dn > span.w` | M | 292,318 | 9×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 69 | `div.cg-r.h > div.k-dn > span.n` | 23 | 285,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 70 | `div.cg-r.h > div.k-dn > span.w` | T | 328,318 | 7×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 71 | `div.cg-r.h > div.k-dn > span.n` | 24 | 319,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 72 | `div.cg-r.h > div.k-dn > span.w` | W | 360,318 | 10×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 73 | `div.cg-r.h > div.k-dn > span.n` | 25 | 353,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 74 | `div.cg-r.h > div.k-dn > span.w` | T | 396,318 | 7×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 75 | `div.cg-r.h > div.k-dn > span.n` | 26 | 387,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 76 | `div.cg-r.h > div.k-dn > span.w` | F | 430,318 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 77 | `div.cg-r.h > div.k-dn > span.n` | 27 | 421,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 78 | `div.cg-r.h > div.k-dn.we > span.w` | S | 464,318 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 79 | `div.cg-r.h > div.k-dn.we > span.n` | 28 | 455,332 | 24×24 | Inter 12px/16px 500 | rgb(156, 156, 163) (--text-disabled) |  |  | 999px |  |  |  |
| 80 | `div.cg-r.h > div.k-dn.we > span.w` | S | 498,318 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 81 | `div.cg-r.h > div.k-dn.we > span.n` | 29 | 489,332 | 24×24 | Inter 12px/16px 500 | rgb(156, 156, 163) (--text-disabled) |  |  | 999px |  |  |  |
| 82 | `div.cg-r.h > div.k-dn > span.w` | M | 530,318 | 9×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 83 | `div.cg-r.h > div.k-dn > span.n` | 30 | 523,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 84 | `div.cg-r.h > div.k-dn > span.w` | T | 566,318 | 7×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 85 | `div.cg-r.h > div.k-dn > span.n` | 1 | 557,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 86 | `div.cg-r.h > div.k-dn > span.w` | W | 598,318 | 10×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 87 | `div.cg-r.h > div.k-dn > span.n` | 2 | 591,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 88 | `div.cg-r.h > div.k-dn > span.w` | T | 634,318 | 7×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 89 | `div.cg-r.h > div.k-dn > span.n` | 3 | 625,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 90 | `div.cg-r.h > div.k-dn > span.w` | F | 668,318 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 91 | `div.cg-r.h > div.k-dn > span.n` | 4 | 659,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 92 | `div.cg-r.h > div.k-dn.we > span.w` | S | 702,318 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 93 | `div.cg-r.h > div.k-dn.we > span.n` | 5 | 693,332 | 24×24 | Inter 12px/16px 500 | rgb(156, 156, 163) (--text-disabled) |  |  | 999px |  |  |  |
| 94 | `div.cg-r.h > div.k-dn.we > span.w` | S | 736,318 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 95 | `div.cg-r.h > div.k-dn.we > span.n` | 6 | 727,332 | 24×24 | Inter 12px/16px 500 | rgb(156, 156, 163) (--text-disabled) |  |  | 999px |  |  |  |
| 96 | `div.cg-r.h > div.k-dn > span.w` | M | 768,318 | 9×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 97 | `div.cg-r.h > div.k-dn > span.n` | 7 | 761,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 98 | `div.cg-r.h > div.k-dn > span.w` | T | 804,318 | 7×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 99 | `div.cg-r.h > div.k-dn > span.n` | 8 | 795,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 100 | `div.cg-r.h > div.k-dn > span.w` | W | 836,318 | 10×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 101 | `div.cg-r.h > div.k-dn > span.n` | 9 | 829,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 102 | `div.cg-r.h > div.k-dn.td > span.w` | T | 872,318 | 7×12 | Inter 10px/12px 500 | rgb(110, 22, 48) (--accent) |  |  |  |  |  |  |
| 103 | `div.cg-r.h > div.k-dn.td > span.n` | 10 | 863,332 | 24×24 | Inter 12px/16px 600 | rgb(255, 255, 255) (--text-inverse) | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 104 | `div.cg-r.h > div.k-dn > span.w` | F | 906,318 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 105 | `div.cg-r.h > div.k-dn > span.n` | 11 | 897,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 106 | `div.cg-r.h > div.k-dn.we > span.w` | S | 940,318 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 107 | `div.cg-r.h > div.k-dn.we > span.n` | 12 | 931,332 | 24×24 | Inter 12px/16px 500 | rgb(156, 156, 163) (--text-disabled) |  |  | 999px |  |  |  |
| 108 | `div.cg-r.h > div.k-dn.we > span.w` | S | 974,318 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 109 | `div.cg-r.h > div.k-dn.we > span.n` | 13 | 965,332 | 24×24 | Inter 12px/16px 500 | rgb(156, 156, 163) (--text-disabled) |  |  | 999px |  |  |  |
| 110 | `div.cg-r.h > div.k-dn > span.w` | M | 1006,318 | 9×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 111 | `div.cg-r.h > div.k-dn > span.n` | 14 | 999,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 112 | `div.cg > div.cg-r.h > span` | Logged | 1028,338 | 154×26 | Inter 13px/18px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 0px 8px |  |  |
| 113 | `div.cg-r.x.b > span.aq-p > span.av.t-ocean` | AM | -222,386 | 32×32 | Inter 11px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 999px |  |  |  |
| 114 | `div.cg-r.x.b > span.aq-p > b` | Anna Miller | -180,392 | 75×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 115 | `div.cg > div.cg-r.x.b > span.wkd` |  | 8,376 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 116 | `div.cg > div.cg-r.x.b > span.wkd` |  | 212,376 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 117 | `div.cg > div.cg-r.x.b > span.wkd` |  | 246,376 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 118 | `div.cg > div.cg-r.x.b > span.wkd` |  | 450,376 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 119 | `div.cg > div.cg-r.x.b > span.wkd` |  | 484,376 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 120 | `div.cg > div.cg-r.x.b > span.wkd` |  | 688,376 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 121 | `div.cg > div.cg-r.x.b > span.wkd` |  | 722,376 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 122 | `div.cg > div.cg-r.x.b > span.wkd` |  | 926,376 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 123 | `div.cg > div.cg-r.x.b > span.wkd` |  | 960,376 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 124 | `div.cg-r.x.b > span.c > i.s-ok` |  | 46,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 125 | `div.cg-r.x.b > span.c > i.s-ok` |  | 80,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 126 | `div.cg-r.x.b > span.c > i.s-ok` |  | 114,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 127 | `div.cg-r.x.b > span.c > i.s-ok` |  | 148,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 128 | `div.cg-r.x.b > span.c > i.s-ok` |  | 182,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 129 | `div.cg-r.x.b > span.c > i.s-ok` |  | 284,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 130 | `div.cg-r.x.b > span.c > i.s-ok` |  | 318,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 131 | `div.cg-r.x.b > span.c > i.s-ok` |  | 352,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 132 | `div.cg-r.x.b > span.c > i.s-ok` |  | 386,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 133 | `div.cg-r.x.b > span.c > i.s-ok` |  | 420,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 134 | `div.cg-r.x.b > span.c > i.s-ok` |  | 522,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 135 | `div.cg-r.x.b > span.c > i.s-ok` |  | 556,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 136 | `div.cg-r.x.b > span.c > i.s-ok` |  | 590,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 137 | `div.cg-r.x.b > span.c > i.s-ok` |  | 624,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 138 | `div.cg-r.x.b > span.c > i.s-ok` |  | 658,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 139 | `div.cg-r.x.b > span.c > i.s-ok` |  | 760,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 140 | `div.cg-r.x.b > span.c > i.s-ok` |  | 794,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 141 | `div.cg-r.x.b > span.c > i.s-ok` |  | 828,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 142 | `div.cg-r.x.b > span.c > i.s-today` |  | 862,381 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(110, 22, 48) (--accent) | 8px |  |  |  |
| 143 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 42,407 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 144 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 280,407 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 145 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 518,407 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 146 | `div.cg > div.cg-r.x.b > span.ws.cur` | 24:00 | 756,407 | 170×19 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 3px 0px 0px |  |  |
| 147 | `div.cg > div.cg-r.x.b > span.aq-t` | 144:00 | 1028,384 | 154×36 | Inter 15px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 148 | `div.cg-r.x.b > span.aq-t > span` | of 144:00 | 1128,404 | 54×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 149 | `div.cg-r.x.b > span.aq-p > span.av.t-plum` | AB | -222,450 | 32×32 | Inter 11px/20px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 999px |  |  |  |
| 150 | `div.cg-r.x.b > span.aq-p > b` | Anouk Bakker | -180,456 | 93×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 151 | `div.cg > div.cg-r.x.b > span.wkd` |  | 8,440 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 152 | `div.cg > div.cg-r.x.b > span.wkd` |  | 212,440 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 153 | `div.cg > div.cg-r.x.b > span.wkd` |  | 246,440 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 154 | `div.cg > div.cg-r.x.b > span.wkd` |  | 450,440 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 155 | `div.cg > div.cg-r.x.b > span.wkd` |  | 484,440 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 156 | `div.cg > div.cg-r.x.b > span.wkd` |  | 688,440 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 157 | `div.cg > div.cg-r.x.b > span.wkd` |  | 722,440 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 158 | `div.cg > div.cg-r.x.b > span.wkd` |  | 926,440 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 159 | `div.cg > div.cg-r.x.b > span.wkd` |  | 960,440 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 160 | `div.cg-r.x.b > span.c > i.s-ok` |  | 46,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 161 | `div.cg-r.x.b > span.c > i.s-ok` |  | 80,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 162 | `div.cg-r.x.b > span.c > i.s-ok` |  | 114,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 163 | `div.cg-r.x.b > span.c > i.s-ok` |  | 148,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 164 | `div.cg-r.x.b > span.c > i.s-ok` |  | 182,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 165 | `div.cg-r.x.b > span.c > i.s-ok` |  | 284,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 166 | `div.cg-r.x.b > span.c > i.s-ok` |  | 318,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 167 | `div.cg-r.x.b > span.c > i.s-ok` |  | 352,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 168 | `div.cg-r.x.b > span.c > i.s-ok` |  | 386,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 169 | `div.cg-r.x.b > span.c > i.s-ok` |  | 420,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 170 | `div.cg-r.x.b > span.c > i.s-ok` |  | 522,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 171 | `div.cg-r.x.b > span.c > i.s-ok` |  | 556,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 172 | `div.cg-r.x.b > span.c > i.s-ok` |  | 590,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 173 | `div.cg-r.x.b > span.c > i.s-ok` |  | 624,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 174 | `div.cg-r.x.b > span.c > i.s-ok` |  | 658,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 175 | `div.cg-r.x.b > span.c > i.s-ok` |  | 760,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 176 | `div.cg-r.x.b > span.c > i.s-ok` |  | 794,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 177 | `div.cg-r.x.b > span.c > i.s-ok` |  | 828,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 178 | `div.cg-r.x.b > span.c > i.s-today` |  | 862,445 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(110, 22, 48) (--accent) | 8px |  |  |  |
| 179 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 42,471 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 180 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 280,471 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 181 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 518,471 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 182 | `div.cg > div.cg-r.x.b > span.ws.cur` | 24:00 | 756,471 | 170×19 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 3px 0px 0px |  |  |
| 183 | `div.cg > div.cg-r.x.b > span.aq-t` | 144:00 | 1028,448 | 154×36 | Inter 15px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 184 | `div.cg-r.x.b > span.aq-t > span` | of 144:00 | 1128,468 | 54×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 185 | `div.cg-r.x.b > span.aq-p > span.av.t-bronze` | DC | -222,514 | 32×32 | Inter 11px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 999px |  |  |  |
| 186 | `div.cg-r.x.b > span.aq-p > b` | David Clark | -180,520 | 77×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 187 | `div.cg > div.cg-r.x.b > span.wkd` |  | 8,504 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 188 | `div.cg > div.cg-r.x.b > span.wkd` |  | 212,504 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 189 | `div.cg > div.cg-r.x.b > span.wkd` |  | 246,504 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 190 | `div.cg > div.cg-r.x.b > span.wkd` |  | 450,504 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 191 | `div.cg > div.cg-r.x.b > span.wkd` |  | 484,504 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 192 | `div.cg > div.cg-r.x.b > span.wkd` |  | 688,504 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 193 | `div.cg > div.cg-r.x.b > span.wkd` |  | 722,504 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 194 | `div.cg > div.cg-r.x.b > span.wkd` |  | 926,504 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 195 | `div.cg > div.cg-r.x.b > span.wkd` |  | 960,504 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 196 | `div.cg-r.x.b > span.c > i.s-ok` |  | 46,509 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 197 | `div.cg-r.x.b > span.c > i.s-ok` |  | 80,509 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 198 | `div.cg-r.x.b > span.c > i.s-ok` |  | 114,509 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 199 | `div.cg-r.x.b > span.c > i.s-ok` |  | 148,509 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 200 | `div.cg-r.x.b > span.c > i.s-ok` |  | 182,509 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 201 | `div.cg-r.x.b > span.c > i.s-ok` |  | 284,509 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 202 | `div.cg-r.x.b > span.c > i.s-ms` |  | 318,509 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px dashed color(srgb 0.687059 0.569412 0.4) | 8px |  |  |  |
| 203 | `div.cg-r.x.b > span.c > i.s-ok` |  | 352,509 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 204 | `div.cg-r.x.b > span.c > i.s-ok` |  | 386,509 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 205 | `div.cg-r.x.b > span.c > i.s-ok` |  | 420,509 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 206 | `div.cg-r.x.b > span.c > i.s-ok` |  | 522,509 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 207 | `div.cg-r.x.b > span.c > i.s-ok` |  | 556,509 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 208 | `div.cg-r.x.b > span.c > i.s-ok` |  | 590,509 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 209 | `div.cg-r.x.b > span.c > i.s-ok` |  | 624,509 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 210 | `div.cg-r.x.b > span.c > i.s-ok` |  | 658,509 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 211 | `div.cg-r.x.b > span.c > i.s-ok` |  | 760,509 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 212 | `div.cg-r.x.b > span.c > i.s-ok` |  | 794,509 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 213 | `div.cg-r.x.b > span.c > i.s-ok` |  | 828,509 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 214 | `div.cg-r.x.b > span.c > i.s-today` |  | 862,509 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(110, 22, 48) (--accent) | 8px |  |  |  |
| 215 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 42,535 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 216 | `div.cg > div.cg-r.x.b > span.ws.w` | 32:00 | 280,535 | 170×19 | Inter 12px/16px 500 | rgb(122, 72, 0) (--status-pending-text) |  |  |  | 3px 0px 0px |  |  |
| 217 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 518,535 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 218 | `div.cg > div.cg-r.x.b > span.ws.cur` | 24:00 | 756,535 | 170×19 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 3px 0px 0px |  |  |
| 219 | `div.cg > div.cg-r.x.b > span.aq-t` | 136:00 | 1028,512 | 154×36 | Inter 15px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 220 | `div.cg-r.x.b > span.aq-t > span.w` | 1 missing | 1130,532 | 52×16 | Inter 12px/16px 500 | rgb(122, 72, 0) (--status-pending-text) |  |  |  |  |  |  |
| 221 | `div.cg-r.x.b > span.aq-p > span.av.t-teal` | EB | -222,578 | 32×32 | Inter 11px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 999px |  |  |  |
| 222 | `div.cg-r.x.b > span.aq-p > b` | Emma Brown | -180,584 | 88×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 223 | `div.cg > div.cg-r.x.b > span.wkd` |  | 8,568 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 224 | `div.cg > div.cg-r.x.b > span.wkd` |  | 212,568 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 225 | `div.cg > div.cg-r.x.b > span.wkd` |  | 246,568 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 226 | `div.cg > div.cg-r.x.b > span.wkd` |  | 450,568 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 227 | `div.cg > div.cg-r.x.b > span.wkd` |  | 484,568 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 228 | `div.cg > div.cg-r.x.b > span.wkd` |  | 688,568 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 229 | `div.cg > div.cg-r.x.b > span.wkd` |  | 722,568 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 230 | `div.cg > div.cg-r.x.b > span.wkd` |  | 926,568 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 231 | `div.cg > div.cg-r.x.b > span.wkd` |  | 960,568 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 232 | `div.cg-r.x.b > span.c > i.s-ok` |  | 46,573 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 233 | `div.cg-r.x.b > span.c > i.s-ok` |  | 80,573 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 234 | `div.cg-r.x.b > span.c > i.s-ok` |  | 114,573 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 235 | `div.cg-r.x.b > span.c > i.s-ok` |  | 148,573 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 236 | `div.cg-r.x.b > span.c > i.s-ok` |  | 182,573 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 237 | `div.cg-r.x.b > span.c > i.s-ok` |  | 284,573 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 238 | `div.cg-r.x.b > span.c > i.s-ok` |  | 318,573 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 239 | `div.cg-r.x.b > span.c > i.s-ot` |  | 352,573 | 26×26 |  |  | color(srgb 0.715686 0.543137 0.594118) (--accent-ring) |  | 8px |  |  |  |
| 240 | `div.cg-r.x.b > span.c > i.s-ok` |  | 386,573 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 241 | `div.cg-r.x.b > span.c > i.s-ok` |  | 420,573 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 242 | `div.cg-r.x.b > span.c > i.s-ok` |  | 522,573 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 243 | `div.cg-r.x.b > span.c > i.s-ok` |  | 556,573 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 244 | `div.cg-r.x.b > span.c > i.s-ok` |  | 590,573 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 245 | `div.cg-r.x.b > span.c > i.s-ok` |  | 624,573 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 246 | `div.cg-r.x.b > span.c > i.s-ok` |  | 658,573 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 247 | `div.cg-r.x.b > span.c > i.s-ok` |  | 760,573 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 248 | `div.cg-r.x.b > span.c > i.s-ok` |  | 794,573 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 249 | `div.cg-r.x.b > span.c > i.s-ok` |  | 828,573 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 250 | `div.cg-r.x.b > span.c > i.s-today` |  | 862,573 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(110, 22, 48) (--accent) | 8px |  |  |  |
| 251 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 42,599 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 252 | `div.cg > div.cg-r.x.b > span.ws` | 41:30 | 280,599 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 253 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 518,599 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 254 | `div.cg > div.cg-r.x.b > span.ws.cur` | 24:00 | 756,599 | 170×19 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 3px 0px 0px |  |  |
| 255 | `div.cg > div.cg-r.x.b > span.aq-t` | 145:30 | 1028,576 | 154×36 | Inter 15px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 256 | `div.cg-r.x.b > span.aq-t > span.a` | +1:30 | 1150,596 | 32×16 | Inter 12px/16px 500 | rgb(110, 22, 48) (--accent) |  |  |  |  |  |  |
| 257 | `div.cg-r.x.b > span.aq-p > span.av.t-bronze` | IR | -222,642 | 32×32 | Inter 11px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 999px |  |  |  |
| 258 | `div.cg-r.x.b > span.aq-p > b` | Inga Ruiz | -180,648 | 61×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 259 | `div.cg > div.cg-r.x.b > span.wkd` |  | 8,632 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 260 | `div.cg > div.cg-r.x.b > span.wkd` |  | 212,632 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 261 | `div.cg > div.cg-r.x.b > span.wkd` |  | 246,632 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 262 | `div.cg > div.cg-r.x.b > span.wkd` |  | 450,632 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 263 | `div.cg > div.cg-r.x.b > span.wkd` |  | 484,632 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 264 | `div.cg > div.cg-r.x.b > span.wkd` |  | 688,632 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 265 | `div.cg > div.cg-r.x.b > span.wkd` |  | 722,632 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 266 | `div.cg > div.cg-r.x.b > span.wkd` |  | 926,632 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 267 | `div.cg > div.cg-r.x.b > span.wkd` |  | 960,632 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 268 | `div.cg-r.x.b > span.c > i.s-ok` |  | 46,637 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 269 | `div.cg-r.x.b > span.c > i.s-ok` |  | 80,637 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 270 | `div.cg-r.x.b > span.c > i.s-ok` |  | 114,637 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 271 | `div.cg-r.x.b > span.c > i.s-ok` |  | 148,637 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 272 | `div.cg-r.x.b > span.c > i.s-ok` |  | 182,637 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 273 | `div.cg-r.x.b > span.lvb > i` | Annual leave | 284,637 | 162×26 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 999px |  |  |  |
| 274 | `div.cg-r.x.b > span.c > i.s-ok` |  | 522,637 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 275 | `div.cg-r.x.b > span.c > i.s-ok` |  | 556,637 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 276 | `div.cg-r.x.b > span.c > i.s-ok` |  | 590,637 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 277 | `div.cg-r.x.b > span.c > i.s-ok` |  | 624,637 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 278 | `div.cg-r.x.b > span.c > i.s-ok` |  | 658,637 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 279 | `div.cg-r.x.b > span.c > i.s-ok` |  | 760,637 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 280 | `div.cg-r.x.b > span.c > i.s-ok` |  | 794,637 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 281 | `div.cg-r.x.b > span.c > i.s-ok` |  | 828,637 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 282 | `div.cg-r.x.b > span.c > i.s-today` |  | 862,637 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(110, 22, 48) (--accent) | 8px |  |  |  |
| 283 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 42,663 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 284 | `div.cg > div.cg-r.x.b > span.ws.cur` | — | 280,663 | 170×19 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 3px 0px 0px |  |  |
| 285 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 518,663 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 286 | `div.cg > div.cg-r.x.b > span.ws.cur` | 24:00 | 756,663 | 170×19 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 3px 0px 0px |  |  |
| 287 | `div.cg > div.cg-r.x.b > span.aq-t` | 104:00 | 1028,640 | 154×36 | Inter 15px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 288 | `div.cg-r.x.b > span.aq-t > span` | of 104:00 | 1128,660 | 54×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 289 | `div.cg-r.x.b > span.aq-p > span.av.t-ocean` | JT | -222,706 | 32×32 | Inter 11px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 999px |  |  |  |
| 290 | `div.cg-r.x.b > span.aq-p > b` | John Taylor | -180,712 | 78×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 291 | `div.cg > div.cg-r.x.b > span.wkd` |  | 8,696 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 292 | `div.cg > div.cg-r.x.b > span.wkd` |  | 212,696 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 293 | `div.cg > div.cg-r.x.b > span.wkd` |  | 246,696 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 294 | `div.cg > div.cg-r.x.b > span.wkd` |  | 450,696 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 295 | `div.cg > div.cg-r.x.b > span.wkd` |  | 484,696 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 296 | `div.cg > div.cg-r.x.b > span.wkd` |  | 688,696 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 297 | `div.cg > div.cg-r.x.b > span.wkd` |  | 722,696 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 298 | `div.cg > div.cg-r.x.b > span.wkd` |  | 926,696 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 299 | `div.cg > div.cg-r.x.b > span.wkd` |  | 960,696 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 300 | `div.cg-r.x.b > span.c > i.s-ok` |  | 46,701 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 301 | `div.cg-r.x.b > span.c > i.s-ok` |  | 80,701 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 302 | `div.cg-r.x.b > span.c > i.s-ok` |  | 114,701 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 303 | `div.cg-r.x.b > span.c > i.s-ok` |  | 148,701 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 304 | `div.cg-r.x.b > span.c > i.s-ok` |  | 182,701 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 305 | `div.cg-r.x.b > span.c > i.s-ok` |  | 284,701 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 306 | `div.cg-r.x.b > span.c > i.s-ok` |  | 318,701 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 307 | `div.cg-r.x.b > span.c > i.s-ok` |  | 352,701 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 308 | `div.cg-r.x.b > span.c > i.s-ok` |  | 386,701 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 309 | `div.cg-r.x.b > span.c > i.s-ok` |  | 420,701 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 310 | `div.cg-r.x.b > span.c > i.s-ok` |  | 522,701 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 311 | `div.cg-r.x.b > span.c > i.s-ok` |  | 556,701 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 312 | `div.cg-r.x.b > span.c > i.s-ok` |  | 590,701 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 313 | `div.cg-r.x.b > span.c > i.s-ok` |  | 624,701 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 314 | `div.cg-r.x.b > span.c > i.s-ok` |  | 658,701 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 315 | `div.cg-r.x.b > span.c > i.s-ot` |  | 760,701 | 26×26 |  |  | color(srgb 0.715686 0.543137 0.594118) (--accent-ring) |  | 8px |  |  |  |
| 316 | `div.cg-r.x.b > span.c > i.s-ok` |  | 794,701 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 317 | `div.cg-r.x.b > span.c > i.s-ok` |  | 828,701 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 318 | `div.cg-r.x.b > span.c > i.s-today` |  | 862,701 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(110, 22, 48) (--accent) | 8px |  |  |  |
| 319 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 42,727 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 320 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 280,727 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 321 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 518,727 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 322 | `div.cg > div.cg-r.x.b > span.ws.cur` | 25:30 | 756,727 | 170×19 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 3px 0px 0px |  |  |
| 323 | `div.cg > div.cg-r.x.b > span.aq-t` | 145:30 | 1028,704 | 154×36 | Inter 15px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 324 | `div.cg-r.x.b > span.aq-t > span.a` | +1:30 | 1150,724 | 32×16 | Inter 12px/16px 500 | rgb(110, 22, 48) (--accent) |  |  |  |  |  |  |
| 325 | `div.cg-r.x.b > span.aq-p > span.av.t-teal` | KW | -222,770 | 32×32 | Inter 11px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 999px |  |  |  |
| 326 | `div.cg-r.x.b > span.aq-p > b` | Kate Wilson | -180,776 | 80×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 327 | `div.cg > div.cg-r.x.b > span.wkd` |  | 8,760 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 328 | `div.cg > div.cg-r.x.b > span.wkd` |  | 212,760 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 329 | `div.cg > div.cg-r.x.b > span.wkd` |  | 246,760 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 330 | `div.cg > div.cg-r.x.b > span.wkd` |  | 450,760 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 331 | `div.cg > div.cg-r.x.b > span.wkd` |  | 484,760 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 332 | `div.cg > div.cg-r.x.b > span.wkd` |  | 688,760 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 333 | `div.cg > div.cg-r.x.b > span.wkd` |  | 722,760 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 334 | `div.cg > div.cg-r.x.b > span.wkd` |  | 926,760 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 335 | `div.cg > div.cg-r.x.b > span.wkd` |  | 960,760 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 336 | `div.cg-r.x.b > span.lvb > i` | Annual leave | 46,765 | 162×26 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 999px |  |  |  |
| 337 | `div.cg-r.x.b > span.c > i.s-ok` |  | 284,765 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 338 | `div.cg-r.x.b > span.c > i.s-ok` |  | 318,765 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 339 | `div.cg-r.x.b > span.c > i.s-ok` |  | 352,765 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 340 | `div.cg-r.x.b > span.c > i.s-ok` |  | 386,765 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 341 | `div.cg-r.x.b > span.c > i.s-ok` |  | 420,765 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 342 | `div.cg-r.x.b > span.c > i.s-ok` |  | 522,765 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 343 | `div.cg-r.x.b > span.c > i.s-ok` |  | 556,765 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 344 | `div.cg-r.x.b > span.c > i.s-ok` |  | 590,765 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 345 | `div.cg-r.x.b > span.c > i.s-ms` |  | 624,765 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px dashed color(srgb 0.687059 0.569412 0.4) | 8px |  |  |  |
| 346 | `div.cg-r.x.b > span.c > i.s-ms` |  | 658,765 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px dashed color(srgb 0.687059 0.569412 0.4) | 8px |  |  |  |
| 347 | `div.cg-r.x.b > span.c > i.s-ok` |  | 760,765 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 348 | `div.cg-r.x.b > span.c > i.s-ok` |  | 794,765 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 349 | `div.cg-r.x.b > span.c > i.s-ok` |  | 828,765 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 350 | `div.cg-r.x.b > span.c > i.s-today` |  | 862,765 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(110, 22, 48) (--accent) | 8px |  |  |  |
| 351 | `div.cg > div.cg-r.x.b > span.ws.cur` | — | 42,791 | 170×19 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 3px 0px 0px |  |  |
| 352 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 280,791 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 353 | `div.cg > div.cg-r.x.b > span.ws.w` | 24:00 | 518,791 | 170×19 | Inter 12px/16px 500 | rgb(122, 72, 0) (--status-pending-text) |  |  |  | 3px 0px 0px |  |  |
| 354 | `div.cg > div.cg-r.x.b > span.ws.cur` | 24:00 | 756,791 | 170×19 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 3px 0px 0px |  |  |
| 355 | `div.cg > div.cg-r.x.b > span.aq-t` | 88:00 | 1028,768 | 154×36 | Inter 15px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 356 | `div.cg-r.x.b > span.aq-t > span.w` | 2 missing | 1127,788 | 55×16 | Inter 12px/16px 500 | rgb(122, 72, 0) (--status-pending-text) |  |  |  |  |  |  |
| 357 | `div.cg-r.x.b > span.aq-p > span.av.t-ocean` | LB | -222,834 | 32×32 | Inter 11px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 999px |  |  |  |
| 358 | `div.cg-r.x.b > span.aq-p > b` | Lucija Babić | -180,840 | 81×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 359 | `div.cg > div.cg-r.x.b > span.wkd` |  | 8,824 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 360 | `div.cg > div.cg-r.x.b > span.wkd` |  | 212,824 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 361 | `div.cg > div.cg-r.x.b > span.wkd` |  | 246,824 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 362 | `div.cg > div.cg-r.x.b > span.wkd` |  | 450,824 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 363 | `div.cg > div.cg-r.x.b > span.wkd` |  | 484,824 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 364 | `div.cg > div.cg-r.x.b > span.wkd` |  | 688,824 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 365 | `div.cg > div.cg-r.x.b > span.wkd` |  | 722,824 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 366 | `div.cg > div.cg-r.x.b > span.wkd` |  | 926,824 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 367 | `div.cg > div.cg-r.x.b > span.wkd` |  | 960,824 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 368 | `div.cg-r.x.b > span.c > i.s-ok` |  | 46,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 369 | `div.cg-r.x.b > span.c > i.s-ok` |  | 80,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 370 | `div.cg-r.x.b > span.c > i.s-ok` |  | 114,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 371 | `div.cg-r.x.b > span.c > i.s-ok` |  | 148,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 372 | `div.cg-r.x.b > span.c > i.s-ok` |  | 182,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 373 | `div.cg-r.x.b > span.c > i.s-ok` |  | 284,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 374 | `div.cg-r.x.b > span.c > i.s-ok` |  | 318,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 375 | `div.cg-r.x.b > span.c > i.s-ok` |  | 352,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 376 | `div.cg-r.x.b > span.c > i.s-ok` |  | 386,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 377 | `div.cg-r.x.b > span.c > i.s-ok` |  | 420,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 378 | `div.cg-r.x.b > span.c > i.s-ok` |  | 522,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 379 | `div.cg-r.x.b > span.c > i.s-ok` |  | 556,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 380 | `div.cg-r.x.b > span.c > i.s-ok` |  | 590,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 381 | `div.cg-r.x.b > span.c > i.s-ok` |  | 624,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 382 | `div.cg-r.x.b > span.c > i.s-ok` |  | 658,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 383 | `div.cg-r.x.b > span.c > i.s-ok` |  | 760,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 384 | `div.cg-r.x.b > span.c > i.s-ok` |  | 794,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 385 | `div.cg-r.x.b > span.c > i.s-ok` |  | 828,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 386 | `div.cg-r.x.b > span.c > i.s-today` |  | 862,829 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(110, 22, 48) (--accent) | 8px |  |  |  |
| 387 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 42,855 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 388 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 280,855 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 389 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 518,855 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 390 | `div.cg > div.cg-r.x.b > span.ws.cur` | 24:00 | 756,855 | 170×19 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 3px 0px 0px |  |  |
| 391 | `div.cg > div.cg-r.x.b > span.aq-t` | 144:00 | 1028,832 | 154×36 | Inter 15px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 392 | `div.cg-r.x.b > span.aq-t > span` | of 144:00 | 1128,852 | 54×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 393 | `div.cg-r.x.b > span.aq-p > span.av.t-ocean` | MV | -222,898 | 32×32 | Inter 11px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 999px |  |  |  |
| 394 | `div.cg-r.x.b > span.aq-p > b` | Marius Vaitkus | -180,904 | 99×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 395 | `div.cg > div.cg-r.x.b > span.wkd` |  | 8,888 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 396 | `div.cg > div.cg-r.x.b > span.wkd` |  | 212,888 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 397 | `div.cg > div.cg-r.x.b > span.wkd` |  | 246,888 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 398 | `div.cg > div.cg-r.x.b > span.wkd` |  | 450,888 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 399 | `div.cg > div.cg-r.x.b > span.wkd` |  | 484,888 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 400 | `div.cg > div.cg-r.x.b > span.wkd` |  | 688,888 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 401 | `div.cg > div.cg-r.x.b > span.wkd` |  | 722,888 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 402 | `div.cg > div.cg-r.x.b > span.wkd` |  | 926,888 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 403 | `div.cg > div.cg-r.x.b > span.wkd` |  | 960,888 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 404 | `div.cg-r.x.b > span.c > i.s-ok` |  | 46,893 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 405 | `div.cg-r.x.b > span.c > i.s-ok` |  | 80,893 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 406 | `div.cg-r.x.b > span.c > i.s-ok` |  | 114,893 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 407 | `div.cg-r.x.b > span.c > i.s-ok` |  | 148,893 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 408 | `div.cg-r.x.b > span.c > i.s-ok` |  | 182,893 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 409 | `div.cg-r.x.b > span.c > i.s-ok` |  | 284,893 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 410 | `div.cg-r.x.b > span.c > i.s-ok` |  | 318,893 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 411 | `div.cg-r.x.b > span.c > i.s-ok` |  | 352,893 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 412 | `div.cg-r.x.b > span.c > i.s-ms` |  | 386,893 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px dashed color(srgb 0.687059 0.569412 0.4) | 8px |  |  |  |
| 413 | `div.cg-r.x.b > span.c > i.s-ms` |  | 420,893 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px dashed color(srgb 0.687059 0.569412 0.4) | 8px |  |  |  |
| 414 | `div.cg-r.x.b > span.c > i.s-ok` |  | 522,893 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 415 | `div.cg-r.x.b > span.c > i.s-ok` |  | 556,893 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 416 | `div.cg-r.x.b > span.c > i.s-ok` |  | 590,893 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 417 | `div.cg-r.x.b > span.c > i.s-ok` |  | 624,893 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 418 | `div.cg-r.x.b > span.c > i.s-ok` |  | 658,893 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 419 | `div.cg-r.x.b > span.c > i.s-ok` |  | 760,893 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 420 | `div.cg-r.x.b > span.c > i.s-ok` |  | 794,893 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 421 | `div.cg-r.x.b > span.c > i.s-ok` |  | 828,893 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 422 | `div.cg-r.x.b > span.c > i.s-today` |  | 862,893 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(110, 22, 48) (--accent) | 8px |  |  |  |
| 423 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 42,919 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 424 | `div.cg > div.cg-r.x.b > span.ws.w` | 24:00 | 280,919 | 170×19 | Inter 12px/16px 500 | rgb(122, 72, 0) (--status-pending-text) |  |  |  | 3px 0px 0px |  |  |
| 425 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 518,919 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 426 | `div.cg > div.cg-r.x.b > span.ws.cur` | 24:00 | 756,919 | 170×19 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 3px 0px 0px |  |  |
| 427 | `div.cg > div.cg-r.x.b > span.aq-t` | 128:00 | 1028,896 | 154×36 | Inter 15px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 428 | `div.cg-r.x.b > span.aq-t > span.w` | 2 missing | 1127,916 | 55×16 | Inter 12px/16px 500 | rgb(122, 72, 0) (--status-pending-text) |  |  |  |  |  |  |
| 429 | `div.cg-r.x.b > span.aq-p > span.av.t-plum` | MJ | -222,962 | 32×32 | Inter 11px/20px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 999px |  |  |  |
| 430 | `div.cg-r.x.b > span.aq-p > b` | Mary Johnson | -180,968 | 96×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 431 | `div.cg > div.cg-r.x.b > span.wkd` |  | 8,952 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 432 | `div.cg > div.cg-r.x.b > span.wkd` |  | 212,952 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 433 | `div.cg > div.cg-r.x.b > span.wkd` |  | 246,952 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 434 | `div.cg > div.cg-r.x.b > span.wkd` |  | 450,952 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 435 | `div.cg > div.cg-r.x.b > span.wkd` |  | 484,952 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 436 | `div.cg > div.cg-r.x.b > span.wkd` |  | 688,952 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 437 | `div.cg > div.cg-r.x.b > span.wkd` |  | 722,952 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 438 | `div.cg > div.cg-r.x.b > span.wkd` |  | 926,952 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 439 | `div.cg > div.cg-r.x.b > span.wkd` |  | 960,952 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 440 | `div.cg-r.x.b > span.c > i.s-ok` |  | 46,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 441 | `div.cg-r.x.b > span.c > i.s-ok` |  | 80,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 442 | `div.cg-r.x.b > span.c > i.s-ok` |  | 114,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 443 | `div.cg-r.x.b > span.c > i.s-ok` |  | 148,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 444 | `div.cg-r.x.b > span.c > i.s-ok` |  | 182,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 445 | `div.cg-r.x.b > span.c > i.s-ok` |  | 284,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 446 | `div.cg-r.x.b > span.c > i.s-ok` |  | 318,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 447 | `div.cg-r.x.b > span.c > i.s-ok` |  | 352,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 448 | `div.cg-r.x.b > span.c > i.s-ok` |  | 386,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 449 | `div.cg-r.x.b > span.c > i.s-ok` |  | 420,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 450 | `div.cg-r.x.b > span.c > i.s-ok` |  | 522,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 451 | `div.cg-r.x.b > span.c > i.s-ok` |  | 556,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 452 | `div.cg-r.x.b > span.c > i.s-ok` |  | 590,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 453 | `div.cg-r.x.b > span.c > i.s-ok` |  | 624,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 454 | `div.cg-r.x.b > span.c > i.s-ok` |  | 658,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 455 | `div.cg-r.x.b > span.c > i.s-ok` |  | 760,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 456 | `div.cg-r.x.b > span.c > i.s-ok` |  | 794,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 457 | `div.cg-r.x.b > span.c > i.s-ok` |  | 828,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 458 | `div.cg-r.x.b > span.c > i.s-today` |  | 862,957 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(110, 22, 48) (--accent) | 8px |  |  |  |
| 459 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 42,983 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 460 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 280,983 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 461 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 518,983 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 462 | `div.cg > div.cg-r.x.b > span.ws.cur` | 24:00 | 756,983 | 170×19 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 3px 0px 0px |  |  |
| 463 | `div.cg > div.cg-r.x.b > span.aq-t` | 144:00 | 1028,960 | 154×36 | Inter 15px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 464 | `div.cg-r.x.b > span.aq-t > span` | of 144:00 | 1128,980 | 54×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 465 | `div.cg-r.x.b > span.aq-p > span.av.t-bronze` | OH | -222,1026 | 32×32 | Inter 11px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 999px |  |  |  |
| 466 | `div.cg-r.x.b > span.aq-p > b` | Oliver Hill | -180,1032 | 64×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 467 | `div.cg > div.cg-r.x.b > span.wkd` |  | 8,1016 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 468 | `div.cg > div.cg-r.x.b > span.wkd` |  | 212,1016 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 469 | `div.cg > div.cg-r.x.b > span.wkd` |  | 246,1016 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 470 | `div.cg > div.cg-r.x.b > span.wkd` |  | 450,1016 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 471 | `div.cg > div.cg-r.x.b > span.wkd` |  | 484,1016 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 472 | `div.cg > div.cg-r.x.b > span.wkd` |  | 688,1016 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 473 | `div.cg > div.cg-r.x.b > span.wkd` |  | 722,1016 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 474 | `div.cg > div.cg-r.x.b > span.wkd` |  | 926,1016 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 475 | `div.cg > div.cg-r.x.b > span.wkd` |  | 960,1016 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 476 | `div.cg-r.x.b > span.c > i.s-ok` |  | 46,1021 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 477 | `div.cg-r.x.b > span.c > i.s-ok` |  | 80,1021 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 478 | `div.cg-r.x.b > span.c > i.s-ok` |  | 114,1021 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 479 | `div.cg-r.x.b > span.c > i.s-ok` |  | 148,1021 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 480 | `div.cg-r.x.b > span.c > i.s-ok` |  | 182,1021 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 481 | `div.cg-r.x.b > span.c > i.s-ok` |  | 284,1021 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 482 | `div.cg-r.x.b > span.c > i.s-ok` |  | 318,1021 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 483 | `div.cg-r.x.b > span.c > i.s-ok` |  | 352,1021 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 484 | `div.cg-r.x.b > span.c > i.s-ok` |  | 386,1021 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 485 | `div.cg-r.x.b > span.c > i.s-ok` |  | 420,1021 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 486 | `div.cg-r.x.b > span.c > i.s-ms` |  | 522,1021 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px dashed color(srgb 0.687059 0.569412 0.4) | 8px |  |  |  |
| 487 | `div.cg-r.x.b > span.c > i.s-ms` |  | 556,1021 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px dashed color(srgb 0.687059 0.569412 0.4) | 8px |  |  |  |
| 488 | `div.cg-r.x.b > span.c > i.s-ok` |  | 590,1021 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 489 | `div.cg-r.x.b > span.c > i.s-ok` |  | 624,1021 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 490 | `div.cg-r.x.b > span.c > i.s-ok` |  | 658,1021 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 491 | `div.cg-r.x.b > span.c > i.s-ok` |  | 760,1021 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 492 | `div.cg-r.x.b > span.c > i.s-ok` |  | 794,1021 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 493 | `div.cg-r.x.b > span.c > i.s-ms` |  | 828,1021 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px dashed color(srgb 0.687059 0.569412 0.4) | 8px |  |  |  |
| 494 | `div.cg-r.x.b > span.c > i.s-today` |  | 862,1021 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(110, 22, 48) (--accent) | 8px |  |  |  |
| 495 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 42,1047 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 496 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 280,1047 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 497 | `div.cg > div.cg-r.x.b > span.ws.w` | 24:00 | 518,1047 | 170×19 | Inter 12px/16px 500 | rgb(122, 72, 0) (--status-pending-text) |  |  |  | 3px 0px 0px |  |  |
| 498 | `div.cg > div.cg-r.x.b > span.ws.w` | 16:00 | 756,1047 | 170×19 | Inter 12px/16px 500 | rgb(122, 72, 0) (--status-pending-text) |  |  |  | 3px 0px 0px |  |  |
| 499 | `div.cg > div.cg-r.x.b > span.aq-t` | 120:00 | 1028,1024 | 154×36 | Inter 15px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 500 | `div.cg-r.x.b > span.aq-t > span.w` | 3 missing | 1127,1044 | 55×16 | Inter 12px/16px 500 | rgb(122, 72, 0) (--status-pending-text) |  |  |  |  |  |  |
| 501 | `div.cg-r.x.b > span.aq-p > span.av.t-ocean` | SL | -222,1090 | 32×32 | Inter 11px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 999px |  |  |  |
| 502 | `div.cg-r.x.b > span.aq-p > b` | Sofia Lind | -180,1096 | 67×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 503 | `div.cg > div.cg-r.x.b > span.wkd` |  | 8,1080 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 504 | `div.cg > div.cg-r.x.b > span.wkd` |  | 212,1080 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 505 | `div.cg > div.cg-r.x.b > span.wkd` |  | 246,1080 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 506 | `div.cg > div.cg-r.x.b > span.wkd` |  | 450,1080 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 507 | `div.cg > div.cg-r.x.b > span.wkd` |  | 484,1080 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 508 | `div.cg > div.cg-r.x.b > span.wkd` |  | 688,1080 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 509 | `div.cg > div.cg-r.x.b > span.wkd` |  | 722,1080 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 510 | `div.cg > div.cg-r.x.b > span.wkd` |  | 926,1080 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 511 | `div.cg > div.cg-r.x.b > span.wkd` |  | 960,1080 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 512 | `div.cg-r.x.b > span.c > i.s-ok` |  | 46,1085 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 513 | `div.cg-r.x.b > span.c > i.s-ok` |  | 80,1085 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 514 | `div.cg-r.x.b > span.c > i.s-ok` |  | 114,1085 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 515 | `div.cg-r.x.b > span.c > i.s-ok` |  | 148,1085 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 516 | `div.cg-r.x.b > span.c > i.s-ok` |  | 284,1085 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 517 | `div.cg-r.x.b > span.c > i.s-ok` |  | 318,1085 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 518 | `div.cg-r.x.b > span.c > i.s-ok` |  | 352,1085 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 519 | `div.cg-r.x.b > span.c > i.s-ok` |  | 386,1085 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 520 | `div.cg-r.x.b > span.c > i.s-ok` |  | 522,1085 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 521 | `div.cg-r.x.b > span.c > i.s-ok` |  | 556,1085 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 522 | `div.cg-r.x.b > span.c > i.s-ok` |  | 590,1085 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 523 | `div.cg-r.x.b > span.c > i.s-ok` |  | 624,1085 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 524 | `div.cg-r.x.b > span.c > i.s-ok` |  | 760,1085 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 525 | `div.cg-r.x.b > span.c > i.s-ok` |  | 794,1085 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 526 | `div.cg-r.x.b > span.c > i.s-ok` |  | 828,1085 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 527 | `div.cg-r.x.b > span.c > i.s-today` |  | 862,1085 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(110, 22, 48) (--accent) | 8px |  |  |  |
| 528 | `div.cg > div.cg-r.x.b > span.ws` | 32:00 | 42,1111 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 529 | `div.cg > div.cg-r.x.b > span.ws` | 32:00 | 280,1111 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 530 | `div.cg > div.cg-r.x.b > span.ws` | 32:00 | 518,1111 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 531 | `div.cg > div.cg-r.x.b > span.ws.cur` | 24:00 | 756,1111 | 170×19 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 3px 0px 0px |  |  |
| 532 | `div.cg > div.cg-r.x.b > span.aq-t` | 120:00 | 1028,1088 | 154×36 | Inter 15px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 533 | `div.cg-r.x.b > span.aq-t > span` | of 120:00 | 1129,1108 | 53×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 534 | `main.k-main > div.pw > div` |  | 288,276 | 230×836 |  |  | rgb(255, 255, 255) (--surface-page) |  |  |  |  |  |
| 535 | `div.cg > div.cg-r.h > span` | November | 518,286 | 544×20 | Inter Tight 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 0px 0px 8px |  |  |
| 536 | `div.cg-r.h > span > span` | 2026 | 602,287 | 35×17 | Inter Tight 14px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 537 | `div.cg > div.cg-r.h > span` | December | 1062,286 | 476×20 | Inter Tight 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 0px 0px 8px |  | rgb(201, 201, 206) 1.5px 0px 0px 0px inset |
| 538 | `div.cg-r.h > span > span` | 2026 | 1146,287 | 35×17 | Inter Tight 14px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 539 | `div > div.cg > div.cg-r.h` |  | 288,318 | 1404×46 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 540 | `div.cg > div.cg-r.h > span` | Person | 288,338 | 230×26 | Inter 13px/18px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 0px 8px | 6px |  |
| 541 | `div.cg-r.h > span > svg.i14` (icon: custom) |  | 288,340 | 14×14 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.5 |  |  |  |  |  |  |
| 542 | `div.cg-r.h > div.k-dn.we > span.w` | S | 532,318 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 543 | `div.cg-r.h > div.k-dn.we > span.n` | 15 | 523,332 | 24×24 | Inter 12px/16px 500 | rgb(156, 156, 163) (--text-disabled) |  |  | 999px |  |  |  |
| 544 | `div.cg-r.h > div.k-dn > span.w` | M | 564,318 | 9×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 545 | `div.cg-r.h > div.k-dn > span.n` | 16 | 557,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 546 | `div.cg-r.h > div.k-dn > span.w` | T | 600,318 | 7×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 547 | `div.cg-r.h > div.k-dn > span.n` | 17 | 591,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 548 | `div.cg-r.h > div.k-dn > span.w` | W | 632,318 | 10×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 549 | `div.cg-r.h > div.k-dn > span.n` | 18 | 625,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 550 | `div.cg-r.h > div.k-dn > span.w` | T | 668,318 | 7×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 551 | `div.cg-r.h > div.k-dn > span.n` | 19 | 659,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 552 | `div.cg-r.h > div.k-dn > span.w` | F | 702,318 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 553 | `div.cg-r.h > div.k-dn > span.n` | 20 | 693,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 554 | `div.cg-r.h > div.k-dn.we > span.w` | S | 736,318 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 555 | `div.cg-r.h > div.k-dn.we > span.n` | 21 | 727,332 | 24×24 | Inter 12px/16px 500 | rgb(156, 156, 163) (--text-disabled) |  |  | 999px |  |  |  |
| 556 | `div.cg-r.h > div.k-dn.we > span.w` | S | 770,318 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 557 | `div.cg-r.h > div.k-dn.we > span.n` | 22 | 761,332 | 24×24 | Inter 12px/16px 500 | rgb(156, 156, 163) (--text-disabled) |  |  | 999px |  |  |  |
| 558 | `div.cg-r.h > div.k-dn > span.w` | M | 802,318 | 9×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 559 | `div.cg-r.h > div.k-dn > span.n` | 23 | 795,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 560 | `div.cg-r.h > div.k-dn > span.w` | T | 838,318 | 7×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 561 | `div.cg-r.h > div.k-dn > span.n` | 24 | 829,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 562 | `div.cg-r.h > div.k-dn > span.w` | W | 870,318 | 10×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 563 | `div.cg-r.h > div.k-dn > span.n` | 25 | 863,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 564 | `div.cg-r.h > div.k-dn > span.w` | T | 906,318 | 7×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 565 | `div.cg-r.h > div.k-dn > span.n` | 26 | 897,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 566 | `div.cg-r.h > div.k-dn > span.w` | F | 940,318 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 567 | `div.cg-r.h > div.k-dn > span.n` | 27 | 931,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 568 | `div.cg-r.h > div.k-dn.we > span.w` | S | 974,318 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 569 | `div.cg-r.h > div.k-dn.we > span.n` | 28 | 965,332 | 24×24 | Inter 12px/16px 500 | rgb(156, 156, 163) (--text-disabled) |  |  | 999px |  |  |  |
| 570 | `div.cg-r.h > div.k-dn.we > span.w` | S | 1008,318 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 571 | `div.cg-r.h > div.k-dn.we > span.n` | 29 | 999,332 | 24×24 | Inter 12px/16px 500 | rgb(156, 156, 163) (--text-disabled) |  |  | 999px |  |  |  |
| 572 | `div.cg-r.h > div.k-dn > span.w` | M | 1040,318 | 9×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 573 | `div.cg-r.h > div.k-dn > span.n` | 30 | 1033,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 574 | `div.cg-r.h > div.k-dn > span.w` | T | 1076,318 | 7×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 575 | `div.cg-r.h > div.k-dn > span.n` | 1 | 1067,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 576 | `div.cg-r.h > div.k-dn > span.w` | W | 1108,318 | 10×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 577 | `div.cg-r.h > div.k-dn > span.n` | 2 | 1101,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 578 | `div.cg-r.h > div.k-dn > span.w` | T | 1144,318 | 7×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 579 | `div.cg-r.h > div.k-dn > span.n` | 3 | 1135,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 580 | `div.cg-r.h > div.k-dn > span.w` | F | 1178,318 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 581 | `div.cg-r.h > div.k-dn > span.n` | 4 | 1169,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 582 | `div.cg-r.h > div.k-dn.we > span.w` | S | 1212,318 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 583 | `div.cg-r.h > div.k-dn.we > span.n` | 5 | 1203,332 | 24×24 | Inter 12px/16px 500 | rgb(156, 156, 163) (--text-disabled) |  |  | 999px |  |  |  |
| 584 | `div.cg-r.h > div.k-dn.we > span.w` | S | 1246,318 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 585 | `div.cg-r.h > div.k-dn.we > span.n` | 6 | 1237,332 | 24×24 | Inter 12px/16px 500 | rgb(156, 156, 163) (--text-disabled) |  |  | 999px |  |  |  |
| 586 | `div.cg-r.h > div.k-dn > span.w` | M | 1278,318 | 9×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 587 | `div.cg-r.h > div.k-dn > span.n` | 7 | 1271,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 588 | `div.cg-r.h > div.k-dn > span.w` | T | 1314,318 | 7×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 589 | `div.cg-r.h > div.k-dn > span.n` | 8 | 1305,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 590 | `div.cg-r.h > div.k-dn > span.w` | W | 1346,318 | 10×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 591 | `div.cg-r.h > div.k-dn > span.n` | 9 | 1339,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 592 | `div.cg-r.h > div.k-dn.td > span.w` | T | 1382,318 | 7×12 | Inter 10px/12px 500 | rgb(110, 22, 48) (--accent) |  |  |  |  |  |  |
| 593 | `div.cg-r.h > div.k-dn.td > span.n` | 10 | 1373,332 | 24×24 | Inter 12px/16px 600 | rgb(255, 255, 255) (--text-inverse) | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 594 | `div.cg-r.h > div.k-dn > span.w` | F | 1416,318 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 595 | `div.cg-r.h > div.k-dn > span.n` | 11 | 1407,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 596 | `div.cg-r.h > div.k-dn.we > span.w` | S | 1450,318 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 597 | `div.cg-r.h > div.k-dn.we > span.n` | 12 | 1441,332 | 24×24 | Inter 12px/16px 500 | rgb(156, 156, 163) (--text-disabled) |  |  | 999px |  |  |  |
| 598 | `div.cg-r.h > div.k-dn.we > span.w` | S | 1484,318 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 599 | `div.cg-r.h > div.k-dn.we > span.n` | 13 | 1475,332 | 24×24 | Inter 12px/16px 500 | rgb(156, 156, 163) (--text-disabled) |  |  | 999px |  |  |  |
| 600 | `div.cg-r.h > div.k-dn > span.w` | M | 1516,318 | 9×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 601 | `div.cg-r.h > div.k-dn > span.n` | 14 | 1509,332 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 602 | `div.cg > div.cg-r.h > span` | Logged | 1538,338 | 154×26 | Inter 13px/18px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 0px 8px |  |  |
| 603 | `div.cg-r.x.b > span.aq-p > span.av.t-ocean` | AM | 288,386 | 32×32 | Inter 11px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 999px |  |  |  |
| 604 | `div.cg-r.x.b > span.aq-p > b` | Anna Miller | 330,392 | 75×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 605 | `div.cg > div.cg-r.x.b > span.wkd` |  | 518,376 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 606 | `div.cg > div.cg-r.x.b > span.wkd` |  | 722,376 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 607 | `div.cg > div.cg-r.x.b > span.wkd` |  | 756,376 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 608 | `div.cg > div.cg-r.x.b > span.wkd` |  | 960,376 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 609 | `div.cg > div.cg-r.x.b > span.wkd` |  | 994,376 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 610 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1198,376 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 611 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1232,376 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 612 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1436,376 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 613 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1470,376 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 614 | `div.cg-r.x.b > span.c > i.s-ok` |  | 556,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 615 | `div.cg-r.x.b > span.c > i.s-ok` |  | 590,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 616 | `div.cg-r.x.b > span.c > i.s-ok` |  | 624,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 617 | `div.cg-r.x.b > span.c > i.s-ok` |  | 658,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 618 | `div.cg-r.x.b > span.c > i.s-ok` |  | 692,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 619 | `div.cg-r.x.b > span.c > i.s-ok` |  | 794,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 620 | `div.cg-r.x.b > span.c > i.s-ok` |  | 828,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 621 | `div.cg-r.x.b > span.c > i.s-ok` |  | 862,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 622 | `div.cg-r.x.b > span.c > i.s-ok` |  | 896,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 623 | `div.cg-r.x.b > span.c > i.s-ok` |  | 930,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 624 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1032,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 625 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1066,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 626 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1100,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 627 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1134,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 628 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1168,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 629 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1270,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 630 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1304,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 631 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1338,381 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 632 | `div.cg-r.x.b > span.c > i.s-today` |  | 1372,381 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(110, 22, 48) (--accent) | 8px |  |  |  |
| 633 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 552,407 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 634 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 790,407 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 635 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 1028,407 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 636 | `div.cg > div.cg-r.x.b > span.ws.cur` | 24:00 | 1266,407 | 170×19 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 3px 0px 0px |  |  |
| 637 | `div.cg > div.cg-r.x.b > span.aq-t` | 144:00 | 1538,384 | 154×36 | Inter 15px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 638 | `div.cg-r.x.b > span.aq-t > span` | of 144:00 | 1638,404 | 54×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 639 | `div.cg-r.x.b > span.aq-p > span.av.t-plum` | AB | 288,450 | 32×32 | Inter 11px/20px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 999px |  |  |  |
| 640 | `div.cg-r.x.b > span.aq-p > b` | Anouk Bakker | 330,456 | 93×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 641 | `div.cg > div.cg-r.x.b > span.wkd` |  | 518,440 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 642 | `div.cg > div.cg-r.x.b > span.wkd` |  | 722,440 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 643 | `div.cg > div.cg-r.x.b > span.wkd` |  | 756,440 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 644 | `div.cg > div.cg-r.x.b > span.wkd` |  | 960,440 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 645 | `div.cg > div.cg-r.x.b > span.wkd` |  | 994,440 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 646 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1198,440 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 647 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1232,440 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 648 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1436,440 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 649 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1470,440 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 650 | `div.cg-r.x.b > span.c > i.s-ok` |  | 556,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 651 | `div.cg-r.x.b > span.c > i.s-ok` |  | 590,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 652 | `div.cg-r.x.b > span.c > i.s-ok` |  | 624,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 653 | `div.cg-r.x.b > span.c > i.s-ok` |  | 658,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 654 | `div.cg-r.x.b > span.c > i.s-ok` |  | 692,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 655 | `div.cg-r.x.b > span.c > i.s-ok` |  | 794,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 656 | `div.cg-r.x.b > span.c > i.s-ok` |  | 828,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 657 | `div.cg-r.x.b > span.c > i.s-ok` |  | 862,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 658 | `div.cg-r.x.b > span.c > i.s-ok` |  | 896,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 659 | `div.cg-r.x.b > span.c > i.s-ok` |  | 930,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 660 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1032,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 661 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1066,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 662 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1100,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 663 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1134,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 664 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1168,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 665 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1270,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 666 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1304,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 667 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1338,445 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 668 | `div.cg-r.x.b > span.c > i.s-today` |  | 1372,445 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(110, 22, 48) (--accent) | 8px |  |  |  |
| 669 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 552,471 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 670 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 790,471 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 671 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 1028,471 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 672 | `div.cg > div.cg-r.x.b > span.ws.cur` | 24:00 | 1266,471 | 170×19 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 3px 0px 0px |  |  |
| 673 | `div.cg > div.cg-r.x.b > span.aq-t` | 144:00 | 1538,448 | 154×36 | Inter 15px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 674 | `div.cg-r.x.b > span.aq-t > span` | of 144:00 | 1638,468 | 54×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 675 | `div.cg-r.x.b > span.aq-p > span.av.t-bronze` | DC | 288,514 | 32×32 | Inter 11px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 999px |  |  |  |
| 676 | `div.cg-r.x.b > span.aq-p > b` | David Clark | 330,520 | 77×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 677 | `div.cg > div.cg-r.x.b > span.wkd` |  | 518,504 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 678 | `div.cg > div.cg-r.x.b > span.wkd` |  | 722,504 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 679 | `div.cg > div.cg-r.x.b > span.wkd` |  | 756,504 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 680 | `div.cg > div.cg-r.x.b > span.wkd` |  | 960,504 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 681 | `div.cg > div.cg-r.x.b > span.wkd` |  | 994,504 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 682 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1198,504 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 683 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1232,504 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 684 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1436,504 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 685 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1470,504 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 686 | `div.cg-r.x.b > span.c > i.s-ok` |  | 556,509 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 687 | `div.cg-r.x.b > span.c > i.s-ok` |  | 590,509 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 688 | `div.cg-r.x.b > span.c > i.s-ok` |  | 624,509 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 689 | `div.cg-r.x.b > span.c > i.s-ok` |  | 658,509 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 690 | `div.cg-r.x.b > span.c > i.s-ok` |  | 692,509 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 691 | `div.cg-r.x.b > span.c > i.s-ok` |  | 794,509 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 692 | `div.cg-r.x.b > span.c > i.s-ms` |  | 828,509 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px dashed color(srgb 0.687059 0.569412 0.4) | 8px |  |  |  |
| 693 | `div.cg-r.x.b > span.c > i.s-ok` |  | 862,509 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 694 | `div.cg-r.x.b > span.c > i.s-ok` |  | 896,509 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 695 | `div.cg-r.x.b > span.c > i.s-ok` |  | 930,509 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 696 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1032,509 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 697 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1066,509 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 698 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1100,509 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 699 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1134,509 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 700 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1168,509 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 701 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1270,509 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 702 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1304,509 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 703 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1338,509 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 704 | `div.cg-r.x.b > span.c > i.s-today` |  | 1372,509 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(110, 22, 48) (--accent) | 8px |  |  |  |
| 705 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 552,535 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 706 | `div.cg > div.cg-r.x.b > span.ws.w` | 32:00 | 790,535 | 170×19 | Inter 12px/16px 500 | rgb(122, 72, 0) (--status-pending-text) |  |  |  | 3px 0px 0px |  |  |
| 707 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 1028,535 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 708 | `div.cg > div.cg-r.x.b > span.ws.cur` | 24:00 | 1266,535 | 170×19 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 3px 0px 0px |  |  |
| 709 | `div.cg > div.cg-r.x.b > span.aq-t` | 136:00 | 1538,512 | 154×36 | Inter 15px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 710 | `div.cg-r.x.b > span.aq-t > span.w` | 1 missing | 1640,532 | 52×16 | Inter 12px/16px 500 | rgb(122, 72, 0) (--status-pending-text) |  |  |  |  |  |  |
| 711 | `div.cg-r.x.b > span.aq-p > span.av.t-teal` | EB | 288,578 | 32×32 | Inter 11px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 999px |  |  |  |
| 712 | `div.cg-r.x.b > span.aq-p > b` | Emma Brown | 330,584 | 88×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 713 | `div.cg > div.cg-r.x.b > span.wkd` |  | 518,568 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 714 | `div.cg > div.cg-r.x.b > span.wkd` |  | 722,568 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 715 | `div.cg > div.cg-r.x.b > span.wkd` |  | 756,568 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 716 | `div.cg > div.cg-r.x.b > span.wkd` |  | 960,568 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 717 | `div.cg > div.cg-r.x.b > span.wkd` |  | 994,568 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 718 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1198,568 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 719 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1232,568 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 720 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1436,568 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 721 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1470,568 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 722 | `div.cg-r.x.b > span.c > i.s-ok` |  | 556,573 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 723 | `div.cg-r.x.b > span.c > i.s-ok` |  | 590,573 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 724 | `div.cg-r.x.b > span.c > i.s-ok` |  | 624,573 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 725 | `div.cg-r.x.b > span.c > i.s-ok` |  | 658,573 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 726 | `div.cg-r.x.b > span.c > i.s-ok` |  | 692,573 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 727 | `div.cg-r.x.b > span.c > i.s-ok` |  | 794,573 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 728 | `div.cg-r.x.b > span.c > i.s-ok` |  | 828,573 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 729 | `div.cg-r.x.b > span.c > i.s-ot` |  | 862,573 | 26×26 |  |  | color(srgb 0.715686 0.543137 0.594118) (--accent-ring) |  | 8px |  |  |  |
| 730 | `div.cg-r.x.b > span.c > i.s-ok` |  | 896,573 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 731 | `div.cg-r.x.b > span.c > i.s-ok` |  | 930,573 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 732 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1032,573 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 733 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1066,573 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 734 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1100,573 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 735 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1134,573 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 736 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1168,573 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 737 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1270,573 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 738 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1304,573 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 739 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1338,573 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 740 | `div.cg-r.x.b > span.c > i.s-today` |  | 1372,573 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(110, 22, 48) (--accent) | 8px |  |  |  |
| 741 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 552,599 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 742 | `div.cg > div.cg-r.x.b > span.ws` | 41:30 | 790,599 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 743 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 1028,599 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 744 | `div.cg > div.cg-r.x.b > span.ws.cur` | 24:00 | 1266,599 | 170×19 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 3px 0px 0px |  |  |
| 745 | `div.cg > div.cg-r.x.b > span.aq-t` | 145:30 | 1538,576 | 154×36 | Inter 15px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 746 | `div.cg-r.x.b > span.aq-t > span.a` | +1:30 | 1660,596 | 32×16 | Inter 12px/16px 500 | rgb(110, 22, 48) (--accent) |  |  |  |  |  |  |
| 747 | `div.cg-r.x.b > span.aq-p > span.av.t-bronze` | IR | 288,642 | 32×32 | Inter 11px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 999px |  |  |  |
| 748 | `div.cg-r.x.b > span.aq-p > b` | Inga Ruiz | 330,648 | 61×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 749 | `div.cg > div.cg-r.x.b > span.wkd` |  | 518,632 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 750 | `div.cg > div.cg-r.x.b > span.wkd` |  | 722,632 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 751 | `div.cg > div.cg-r.x.b > span.wkd` |  | 756,632 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 752 | `div.cg > div.cg-r.x.b > span.wkd` |  | 960,632 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 753 | `div.cg > div.cg-r.x.b > span.wkd` |  | 994,632 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 754 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1198,632 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 755 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1232,632 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 756 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1436,632 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 757 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1470,632 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 758 | `div.cg-r.x.b > span.c > i.s-ok` |  | 556,637 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 759 | `div.cg-r.x.b > span.c > i.s-ok` |  | 590,637 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 760 | `div.cg-r.x.b > span.c > i.s-ok` |  | 624,637 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 761 | `div.cg-r.x.b > span.c > i.s-ok` |  | 658,637 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 762 | `div.cg-r.x.b > span.c > i.s-ok` |  | 692,637 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 763 | `div.cg-r.x.b > span.lvb > i` | Annual leave | 794,637 | 162×26 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 999px |  |  |  |
| 764 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1032,637 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 765 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1066,637 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 766 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1100,637 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 767 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1134,637 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 768 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1168,637 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 769 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1270,637 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 770 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1304,637 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 771 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1338,637 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 772 | `div.cg-r.x.b > span.c > i.s-today` |  | 1372,637 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(110, 22, 48) (--accent) | 8px |  |  |  |
| 773 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 552,663 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 774 | `div.cg > div.cg-r.x.b > span.ws.cur` | — | 790,663 | 170×19 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 3px 0px 0px |  |  |
| 775 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 1028,663 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 776 | `div.cg > div.cg-r.x.b > span.ws.cur` | 24:00 | 1266,663 | 170×19 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 3px 0px 0px |  |  |
| 777 | `div.cg > div.cg-r.x.b > span.aq-t` | 104:00 | 1538,640 | 154×36 | Inter 15px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 778 | `div.cg-r.x.b > span.aq-t > span` | of 104:00 | 1638,660 | 54×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 779 | `div.cg-r.x.b > span.aq-p > span.av.t-ocean` | JT | 288,706 | 32×32 | Inter 11px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 999px |  |  |  |
| 780 | `div.cg-r.x.b > span.aq-p > b` | John Taylor | 330,712 | 78×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 781 | `div.cg > div.cg-r.x.b > span.wkd` |  | 518,696 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 782 | `div.cg > div.cg-r.x.b > span.wkd` |  | 722,696 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 783 | `div.cg > div.cg-r.x.b > span.wkd` |  | 756,696 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 784 | `div.cg > div.cg-r.x.b > span.wkd` |  | 960,696 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 785 | `div.cg > div.cg-r.x.b > span.wkd` |  | 994,696 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 786 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1198,696 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 787 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1232,696 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 788 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1436,696 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 789 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1470,696 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 790 | `div.cg-r.x.b > span.c > i.s-ok` |  | 556,701 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 791 | `div.cg-r.x.b > span.c > i.s-ok` |  | 590,701 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 792 | `div.cg-r.x.b > span.c > i.s-ok` |  | 624,701 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 793 | `div.cg-r.x.b > span.c > i.s-ok` |  | 658,701 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 794 | `div.cg-r.x.b > span.c > i.s-ok` |  | 692,701 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 795 | `div.cg-r.x.b > span.c > i.s-ok` |  | 794,701 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 796 | `div.cg-r.x.b > span.c > i.s-ok` |  | 828,701 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 797 | `div.cg-r.x.b > span.c > i.s-ok` |  | 862,701 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 798 | `div.cg-r.x.b > span.c > i.s-ok` |  | 896,701 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 799 | `div.cg-r.x.b > span.c > i.s-ok` |  | 930,701 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 800 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1032,701 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 801 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1066,701 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 802 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1100,701 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 803 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1134,701 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 804 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1168,701 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 805 | `div.cg-r.x.b > span.c > i.s-ot` |  | 1270,701 | 26×26 |  |  | color(srgb 0.715686 0.543137 0.594118) (--accent-ring) |  | 8px |  |  |  |
| 806 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1304,701 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 807 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1338,701 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 808 | `div.cg-r.x.b > span.c > i.s-today` |  | 1372,701 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(110, 22, 48) (--accent) | 8px |  |  |  |
| 809 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 552,727 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 810 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 790,727 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 811 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 1028,727 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 812 | `div.cg > div.cg-r.x.b > span.ws.cur` | 25:30 | 1266,727 | 170×19 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 3px 0px 0px |  |  |
| 813 | `div.cg > div.cg-r.x.b > span.aq-t` | 145:30 | 1538,704 | 154×36 | Inter 15px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 814 | `div.cg-r.x.b > span.aq-t > span.a` | +1:30 | 1660,724 | 32×16 | Inter 12px/16px 500 | rgb(110, 22, 48) (--accent) |  |  |  |  |  |  |
| 815 | `div.cg-r.x.b > span.aq-p > span.av.t-teal` | KW | 288,770 | 32×32 | Inter 11px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 999px |  |  |  |
| 816 | `div.cg-r.x.b > span.aq-p > b` | Kate Wilson | 330,776 | 80×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 817 | `div.cg > div.cg-r.x.b > span.wkd` |  | 518,760 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 818 | `div.cg > div.cg-r.x.b > span.wkd` |  | 722,760 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 819 | `div.cg > div.cg-r.x.b > span.wkd` |  | 756,760 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 820 | `div.cg > div.cg-r.x.b > span.wkd` |  | 960,760 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 821 | `div.cg > div.cg-r.x.b > span.wkd` |  | 994,760 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 822 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1198,760 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 823 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1232,760 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 824 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1436,760 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 825 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1470,760 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 826 | `div.cg-r.x.b > span.lvb > i` | Annual leave | 556,765 | 162×26 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 999px |  |  |  |
| 827 | `div.cg-r.x.b > span.c > i.s-ok` |  | 794,765 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 828 | `div.cg-r.x.b > span.c > i.s-ok` |  | 828,765 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 829 | `div.cg-r.x.b > span.c > i.s-ok` |  | 862,765 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 830 | `div.cg-r.x.b > span.c > i.s-ok` |  | 896,765 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 831 | `div.cg-r.x.b > span.c > i.s-ok` |  | 930,765 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 832 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1032,765 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 833 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1066,765 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 834 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1100,765 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 835 | `div.cg-r.x.b > span.c > i.s-ms` |  | 1134,765 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px dashed color(srgb 0.687059 0.569412 0.4) | 8px |  |  |  |
| 836 | `div.cg-r.x.b > span.c > i.s-ms` |  | 1168,765 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px dashed color(srgb 0.687059 0.569412 0.4) | 8px |  |  |  |
| 837 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1270,765 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 838 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1304,765 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 839 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1338,765 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 840 | `div.cg-r.x.b > span.c > i.s-today` |  | 1372,765 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(110, 22, 48) (--accent) | 8px |  |  |  |
| 841 | `div.cg > div.cg-r.x.b > span.ws.cur` | — | 552,791 | 170×19 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 3px 0px 0px |  |  |
| 842 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 790,791 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 843 | `div.cg > div.cg-r.x.b > span.ws.w` | 24:00 | 1028,791 | 170×19 | Inter 12px/16px 500 | rgb(122, 72, 0) (--status-pending-text) |  |  |  | 3px 0px 0px |  |  |
| 844 | `div.cg > div.cg-r.x.b > span.ws.cur` | 24:00 | 1266,791 | 170×19 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 3px 0px 0px |  |  |
| 845 | `div.cg > div.cg-r.x.b > span.aq-t` | 88:00 | 1538,768 | 154×36 | Inter 15px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 846 | `div.cg-r.x.b > span.aq-t > span.w` | 2 missing | 1637,788 | 55×16 | Inter 12px/16px 500 | rgb(122, 72, 0) (--status-pending-text) |  |  |  |  |  |  |
| 847 | `div.cg-r.x.b > span.aq-p > span.av.t-ocean` | LB | 288,834 | 32×32 | Inter 11px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 999px |  |  |  |
| 848 | `div.cg-r.x.b > span.aq-p > b` | Lucija Babić | 330,840 | 81×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 849 | `div.cg > div.cg-r.x.b > span.wkd` |  | 518,824 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 850 | `div.cg > div.cg-r.x.b > span.wkd` |  | 722,824 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 851 | `div.cg > div.cg-r.x.b > span.wkd` |  | 756,824 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 852 | `div.cg > div.cg-r.x.b > span.wkd` |  | 960,824 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 853 | `div.cg > div.cg-r.x.b > span.wkd` |  | 994,824 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 854 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1198,824 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 855 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1232,824 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 856 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1436,824 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 857 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1470,824 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 858 | `div.cg-r.x.b > span.c > i.s-ok` |  | 556,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 859 | `div.cg-r.x.b > span.c > i.s-ok` |  | 590,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 860 | `div.cg-r.x.b > span.c > i.s-ok` |  | 624,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 861 | `div.cg-r.x.b > span.c > i.s-ok` |  | 658,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 862 | `div.cg-r.x.b > span.c > i.s-ok` |  | 692,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 863 | `div.cg-r.x.b > span.c > i.s-ok` |  | 794,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 864 | `div.cg-r.x.b > span.c > i.s-ok` |  | 828,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 865 | `div.cg-r.x.b > span.c > i.s-ok` |  | 862,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 866 | `div.cg-r.x.b > span.c > i.s-ok` |  | 896,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 867 | `div.cg-r.x.b > span.c > i.s-ok` |  | 930,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 868 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1032,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 869 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1066,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 870 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1100,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 871 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1134,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 872 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1168,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 873 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1270,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 874 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1304,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 875 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1338,829 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 876 | `div.cg-r.x.b > span.c > i.s-today` |  | 1372,829 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(110, 22, 48) (--accent) | 8px |  |  |  |
| 877 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 552,855 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 878 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 790,855 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 879 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 1028,855 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 880 | `div.cg > div.cg-r.x.b > span.ws.cur` | 24:00 | 1266,855 | 170×19 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 3px 0px 0px |  |  |
| 881 | `div.cg > div.cg-r.x.b > span.aq-t` | 144:00 | 1538,832 | 154×36 | Inter 15px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 882 | `div.cg-r.x.b > span.aq-t > span` | of 144:00 | 1638,852 | 54×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 883 | `div.cg-r.x.b > span.aq-p > span.av.t-ocean` | MV | 288,898 | 32×32 | Inter 11px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 999px |  |  |  |
| 884 | `div.cg-r.x.b > span.aq-p > b` | Marius Vaitkus | 330,904 | 99×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 885 | `div.cg > div.cg-r.x.b > span.wkd` |  | 518,888 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 886 | `div.cg > div.cg-r.x.b > span.wkd` |  | 722,888 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 887 | `div.cg > div.cg-r.x.b > span.wkd` |  | 756,888 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 888 | `div.cg > div.cg-r.x.b > span.wkd` |  | 960,888 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 889 | `div.cg > div.cg-r.x.b > span.wkd` |  | 994,888 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 890 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1198,888 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 891 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1232,888 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 892 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1436,888 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 893 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1470,888 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 894 | `div.cg-r.x.b > span.c > i.s-ok` |  | 556,893 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 895 | `div.cg-r.x.b > span.c > i.s-ok` |  | 590,893 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 896 | `div.cg-r.x.b > span.c > i.s-ok` |  | 624,893 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 897 | `div.cg-r.x.b > span.c > i.s-ok` |  | 658,893 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 898 | `div.cg-r.x.b > span.c > i.s-ok` |  | 692,893 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 899 | `div.cg-r.x.b > span.c > i.s-ok` |  | 794,893 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 900 | `div.cg-r.x.b > span.c > i.s-ok` |  | 828,893 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 901 | `div.cg-r.x.b > span.c > i.s-ok` |  | 862,893 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 902 | `div.cg-r.x.b > span.c > i.s-ms` |  | 896,893 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px dashed color(srgb 0.687059 0.569412 0.4) | 8px |  |  |  |
| 903 | `div.cg-r.x.b > span.c > i.s-ms` |  | 930,893 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px dashed color(srgb 0.687059 0.569412 0.4) | 8px |  |  |  |
| 904 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1032,893 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 905 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1066,893 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 906 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1100,893 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 907 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1134,893 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 908 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1168,893 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 909 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1270,893 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 910 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1304,893 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 911 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1338,893 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 912 | `div.cg-r.x.b > span.c > i.s-today` |  | 1372,893 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(110, 22, 48) (--accent) | 8px |  |  |  |
| 913 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 552,919 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 914 | `div.cg > div.cg-r.x.b > span.ws.w` | 24:00 | 790,919 | 170×19 | Inter 12px/16px 500 | rgb(122, 72, 0) (--status-pending-text) |  |  |  | 3px 0px 0px |  |  |
| 915 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 1028,919 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 916 | `div.cg > div.cg-r.x.b > span.ws.cur` | 24:00 | 1266,919 | 170×19 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 3px 0px 0px |  |  |
| 917 | `div.cg > div.cg-r.x.b > span.aq-t` | 128:00 | 1538,896 | 154×36 | Inter 15px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 918 | `div.cg-r.x.b > span.aq-t > span.w` | 2 missing | 1637,916 | 55×16 | Inter 12px/16px 500 | rgb(122, 72, 0) (--status-pending-text) |  |  |  |  |  |  |
| 919 | `div.cg-r.x.b > span.aq-p > span.av.t-plum` | MJ | 288,962 | 32×32 | Inter 11px/20px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 999px |  |  |  |
| 920 | `div.cg-r.x.b > span.aq-p > b` | Mary Johnson | 330,968 | 96×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 921 | `div.cg > div.cg-r.x.b > span.wkd` |  | 518,952 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 922 | `div.cg > div.cg-r.x.b > span.wkd` |  | 722,952 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 923 | `div.cg > div.cg-r.x.b > span.wkd` |  | 756,952 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 924 | `div.cg > div.cg-r.x.b > span.wkd` |  | 960,952 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 925 | `div.cg > div.cg-r.x.b > span.wkd` |  | 994,952 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 926 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1198,952 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 927 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1232,952 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 928 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1436,952 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 929 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1470,952 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 930 | `div.cg-r.x.b > span.c > i.s-ok` |  | 556,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 931 | `div.cg-r.x.b > span.c > i.s-ok` |  | 590,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 932 | `div.cg-r.x.b > span.c > i.s-ok` |  | 624,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 933 | `div.cg-r.x.b > span.c > i.s-ok` |  | 658,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 934 | `div.cg-r.x.b > span.c > i.s-ok` |  | 692,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 935 | `div.cg-r.x.b > span.c > i.s-ok` |  | 794,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 936 | `div.cg-r.x.b > span.c > i.s-ok` |  | 828,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 937 | `div.cg-r.x.b > span.c > i.s-ok` |  | 862,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 938 | `div.cg-r.x.b > span.c > i.s-ok` |  | 896,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 939 | `div.cg-r.x.b > span.c > i.s-ok` |  | 930,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 940 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1032,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 941 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1066,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 942 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1100,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 943 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1134,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 944 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1168,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 945 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1270,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 946 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1304,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 947 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1338,957 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 948 | `div.cg-r.x.b > span.c > i.s-today` |  | 1372,957 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(110, 22, 48) (--accent) | 8px |  |  |  |
| 949 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 552,983 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 950 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 790,983 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 951 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 1028,983 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 952 | `div.cg > div.cg-r.x.b > span.ws.cur` | 24:00 | 1266,983 | 170×19 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 3px 0px 0px |  |  |
| 953 | `div.cg > div.cg-r.x.b > span.aq-t` | 144:00 | 1538,960 | 154×36 | Inter 15px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 954 | `div.cg-r.x.b > span.aq-t > span` | of 144:00 | 1638,980 | 54×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 955 | `div.cg-r.x.b > span.aq-p > span.av.t-bronze` | OH | 288,1026 | 32×32 | Inter 11px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 999px |  |  |  |
| 956 | `div.cg-r.x.b > span.aq-p > b` | Oliver Hill | 330,1032 | 64×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 957 | `div.cg > div.cg-r.x.b > span.wkd` |  | 518,1016 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 958 | `div.cg > div.cg-r.x.b > span.wkd` |  | 722,1016 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 959 | `div.cg > div.cg-r.x.b > span.wkd` |  | 756,1016 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 960 | `div.cg > div.cg-r.x.b > span.wkd` |  | 960,1016 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 961 | `div.cg > div.cg-r.x.b > span.wkd` |  | 994,1016 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 962 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1198,1016 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 963 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1232,1016 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 964 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1436,1016 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 965 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1470,1016 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 966 | `div.cg-r.x.b > span.c > i.s-ok` |  | 556,1021 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 967 | `div.cg-r.x.b > span.c > i.s-ok` |  | 590,1021 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 968 | `div.cg-r.x.b > span.c > i.s-ok` |  | 624,1021 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 969 | `div.cg-r.x.b > span.c > i.s-ok` |  | 658,1021 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 970 | `div.cg-r.x.b > span.c > i.s-ok` |  | 692,1021 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 971 | `div.cg-r.x.b > span.c > i.s-ok` |  | 794,1021 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 972 | `div.cg-r.x.b > span.c > i.s-ok` |  | 828,1021 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 973 | `div.cg-r.x.b > span.c > i.s-ok` |  | 862,1021 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 974 | `div.cg-r.x.b > span.c > i.s-ok` |  | 896,1021 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 975 | `div.cg-r.x.b > span.c > i.s-ok` |  | 930,1021 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 976 | `div.cg-r.x.b > span.c > i.s-ms` |  | 1032,1021 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px dashed color(srgb 0.687059 0.569412 0.4) | 8px |  |  |  |
| 977 | `div.cg-r.x.b > span.c > i.s-ms` |  | 1066,1021 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px dashed color(srgb 0.687059 0.569412 0.4) | 8px |  |  |  |
| 978 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1100,1021 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 979 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1134,1021 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 980 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1168,1021 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 981 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1270,1021 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 982 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1304,1021 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 983 | `div.cg-r.x.b > span.c > i.s-ms` |  | 1338,1021 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px dashed color(srgb 0.687059 0.569412 0.4) | 8px |  |  |  |
| 984 | `div.cg-r.x.b > span.c > i.s-today` |  | 1372,1021 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(110, 22, 48) (--accent) | 8px |  |  |  |
| 985 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 552,1047 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 986 | `div.cg > div.cg-r.x.b > span.ws` | 40:00 | 790,1047 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 987 | `div.cg > div.cg-r.x.b > span.ws.w` | 24:00 | 1028,1047 | 170×19 | Inter 12px/16px 500 | rgb(122, 72, 0) (--status-pending-text) |  |  |  | 3px 0px 0px |  |  |
| 988 | `div.cg > div.cg-r.x.b > span.ws.w` | 16:00 | 1266,1047 | 170×19 | Inter 12px/16px 500 | rgb(122, 72, 0) (--status-pending-text) |  |  |  | 3px 0px 0px |  |  |
| 989 | `div.cg > div.cg-r.x.b > span.aq-t` | 120:00 | 1538,1024 | 154×36 | Inter 15px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 990 | `div.cg-r.x.b > span.aq-t > span.w` | 3 missing | 1637,1044 | 55×16 | Inter 12px/16px 500 | rgb(122, 72, 0) (--status-pending-text) |  |  |  |  |  |  |
| 991 | `div.cg-r.x.b > span.aq-p > span.av.t-ocean` | SL | 288,1090 | 32×32 | Inter 11px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 999px |  |  |  |
| 992 | `div.cg-r.x.b > span.aq-p > b` | Sofia Lind | 330,1096 | 67×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 993 | `div.cg > div.cg-r.x.b > span.wkd` |  | 518,1080 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 994 | `div.cg > div.cg-r.x.b > span.wkd` |  | 722,1080 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 995 | `div.cg > div.cg-r.x.b > span.wkd` |  | 756,1080 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 996 | `div.cg > div.cg-r.x.b > span.wkd` |  | 960,1080 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 997 | `div.cg > div.cg-r.x.b > span.wkd` |  | 994,1080 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 998 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1198,1080 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 999 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1232,1080 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 1000 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1436,1080 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 1001 | `div.cg > div.cg-r.x.b > span.wkd` |  | 1470,1080 | 34×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 1002 | `div.cg-r.x.b > span.c > i.s-ok` |  | 556,1085 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 1003 | `div.cg-r.x.b > span.c > i.s-ok` |  | 590,1085 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 1004 | `div.cg-r.x.b > span.c > i.s-ok` |  | 624,1085 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 1005 | `div.cg-r.x.b > span.c > i.s-ok` |  | 658,1085 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 1006 | `div.cg-r.x.b > span.c > i.s-ok` |  | 794,1085 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 1007 | `div.cg-r.x.b > span.c > i.s-ok` |  | 828,1085 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 1008 | `div.cg-r.x.b > span.c > i.s-ok` |  | 862,1085 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 1009 | `div.cg-r.x.b > span.c > i.s-ok` |  | 896,1085 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 1010 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1032,1085 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 1011 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1066,1085 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 1012 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1100,1085 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 1013 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1134,1085 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 1014 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1270,1085 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 1015 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1304,1085 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 1016 | `div.cg-r.x.b > span.c > i.s-ok` |  | 1338,1085 | 26×26 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 8px |  |  |  |
| 1017 | `div.cg-r.x.b > span.c > i.s-today` |  | 1372,1085 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(110, 22, 48) (--accent) | 8px |  |  |  |
| 1018 | `div.cg > div.cg-r.x.b > span.ws` | 32:00 | 552,1111 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 1019 | `div.cg > div.cg-r.x.b > span.ws` | 32:00 | 790,1111 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 1020 | `div.cg > div.cg-r.x.b > span.ws` | 32:00 | 1028,1111 | 170×19 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 3px 0px 0px |  |  |
| 1021 | `div.cg > div.cg-r.x.b > span.ws.cur` | 24:00 | 1266,1111 | 170×19 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 3px 0px 0px |  |  |
| 1022 | `div.cg > div.cg-r.x.b > span.aq-t` | 120:00 | 1538,1088 | 154×36 | Inter 15px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 1023 | `div.cg-r.x.b > span.aq-t > span` | of 120:00 | 1639,1108 | 53×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 1024 | `button.ap-sup` |  | 1162,1044 | 44×44 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 999px |  |  | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px |
| 1025 | `button.ap-sup > svg.i20` (icon: CommentIcon) |  | 1163,1045 | 42×42 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 1026 | `aside.ap.dock2.p4` |  | 1230,0 | 480×1112 |  |  | rgb(255, 255, 255) (--surface-page) | T 0 | R 0 | B 0 | L 1px solid rgb(234, 234, 236) (--border-divider) |  |  |  |  |
| 1027 | `aside.ap.dock2.p4 > div.eh-tab` |  | 1201,516 | 30×80 |  |  | color(srgb 0.914706 0.862941 0.878235) (--accent-muted) | T 1px solid color(srgb 0.914706 0.862941 0.878235) (--accent-muted) | R 0 | B 1px solid color(srgb 0.914706 0.862941 0.878235) (--accent-muted) | L 1px solid color(srgb 0.914706 0.862941 0.878235) (--accent-muted) | 40px 0px 0px 40px | 0px 0px 0px 4px |  |  |
| 1028 | `aside.ap.dock2.p4 > div.eh-tab > svg` (icon: ArrowRightIcon) |  | 1211,548 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 1029 | `aside.ap.dock2.p4 > div.aph.p4` |  | 1231,0 | 479×56 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px 0px 20px | 4px |  |
| 1030 | `aside.ap.dock2.p4 > div.aph.p4 > svg.i20.spk` (icon: AiMagicIcon) |  | 1251,18 | 20×20 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 1031 | `aside.ap.dock2.p4 > div.aph.p4 > b.ttl` | Days with no hours | 1281,17 | 297×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 1032 | `aside.ap.dock2.p4 > div.aph.p4 > button.ib` |  | 1582,10 | 36×36 |  |  |  |  | 8px | 1px 6px |  |  |
| 1033 | `div.aph.p4 > button.ib > svg.i20` (icon: HistoryIcon) |  | 1590,18 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 1034 | `aside.ap.dock2.p4 > div.aph.p4 > button.ib` |  | 1622,10 | 36×36 |  |  |  |  | 8px | 1px 6px |  |  |
| 1035 | `div.aph.p4 > button.ib > svg.i20` (icon: BubbleChatAddIcon) |  | 1630,18 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 1036 | `aside.ap.dock2.p4 > div.aph.p4 > button.ib` |  | 1662,10 | 36×36 |  |  |  |  | 8px | 1px 6px |  |  |
| 1037 | `div.aph.p4 > button.ib > svg.i20` (icon: ArrowUpRightIcon) |  | 1670,18 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 1038 | `aside.ap.dock2.p4 > div.msgs.p4 > div.me-msg` | Who has days with no hours this pay period? | 1363,76 | 323×40 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) | rgb(243, 243, 245) (--surface-mist) |  | 16px 16px 4px | 10px 14px |  |  |
| 1039 | `div.msgs.p4 > div.ai-msg > span.ai-av` |  | 1255,132 | 28×28 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 9999px |  |  |  |
| 1040 | `div.ai-msg > span.ai-av > svg.i14` (icon: AiMagicIcon) |  | 1262,139 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 1041 | `div.ai-msg > div.bd > p` | Four people have days with no hours between 15 Nov and today. | 1293,136 | 393×40 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 1042 | `div.bd > div.plist > div.pline` |  | 1293,184 | 393×53 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 6px 0px | 2px 10px |  |
| 1043 | `div.plist > div.pline > span.av.t-bronze` | OH | 1293,196 | 28×28 | Inter 11px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 9999px |  |  |  |
| 1044 | `div.plist > div.pline > b` | Oliver Hill | 1331,190 | 355×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 1045 | `div.plist > div.pline > span.dt` | Mon, 30 Nov · Tue, 1 Dec · Wed, 9 Dec | 1341,211 | 345×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 1046 | `div.bd > div.plist > div.pline` |  | 1293,237 | 393×53 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 6px 0px | 2px 10px |  |
| 1047 | `div.plist > div.pline > span.av.t-teal` | KW | 1293,249 | 28×28 | Inter 11px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 9999px |  |  |  |
| 1048 | `div.plist > div.pline > b` | Kate Wilson | 1331,243 | 355×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 1049 | `div.plist > div.pline > span.dt` | Thu, 3 Dec · Fri, 4 Dec | 1341,264 | 345×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 1050 | `div.bd > div.plist > div.pline` |  | 1293,290 | 393×53 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 6px 0px | 2px 10px |  |
| 1051 | `div.plist > div.pline > span.av.t-ocean` | MV | 1293,302 | 28×28 | Inter 11px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 9999px |  |  |  |
| 1052 | `div.plist > div.pline > b` | Marius Vaitkus | 1331,296 | 355×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 1053 | `div.plist > div.pline > span.dt` | Thu, 26 Nov · Fri, 27 Nov | 1341,317 | 345×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 1054 | `div.plist > div.pline > span.av.t-bronze` | DC | 1293,355 | 28×28 | Inter 11px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 9999px |  |  |  |
| 1055 | `div.plist > div.pline > b` | David Clark | 1331,349 | 355×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 1056 | `div.plist > div.pline > span.dt` | Tue, 24 Nov | 1341,370 | 345×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 1057 | `div.ai-msg > div.bd > button.lnk` | Open Missing hours | 1293,403 | 160×32 | Arial 13px/normal 500 | rgb(110, 22, 48) (--accent) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 10px | 6px |  |
| 1058 | `div.bd > button.lnk > svg.i16` (icon: ArrowRight02Icon) |  | 1426,411 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 1059 | `div.bd > div.acts.on > button` |  | 1293,445 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 1060 | `div.acts.on > button > svg.i16` (icon: Copy01Icon) |  | 1301,453 | 16×16 |  | rgb(142, 142, 147) stroke 1.75 |  |  |  |  |  |  |
| 1061 | `div.bd > div.acts.on > button` |  | 1327,445 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 1062 | `div.acts.on > button > svg.i16` (icon: ArrowReloadHorizontalIcon) |  | 1335,453 | 16×16 |  | rgb(142, 142, 147) stroke 1.75 |  |  |  |  |  |  |
| 1063 | `aside.ap.dock2.p4 > div.apf > div.aib.p4` |  | 1247,1008 | 447×88 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 18px | 8px 8px 8px 14px |  |  |
| 1064 | `div.aib.p4 > div.row1 > span.ctx` | About: Attendance | 1262,1017 | 137×24 | Inter 12px/16px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 6px | 0px 6px 0px 8px | 4px |  |
| 1065 | `span.ctx > span.x > svg.i12` (icon: CancelIcon) |  | 1381,1023 | 12×12 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 1066 | `div.aib.p4 > div.row2 > svg.i20.spk` (icon: AiMagicIcon) |  | 1262,1057 | 20×20 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 1067 | `div.aib.p4 > div.row2 > span.plc` | Ask, search or tell noddo what to do | 1292,1057 | 243×20 | Inter 14px/20px 400 | rgb(156, 156, 163) (--text-disabled) |  |  |  |  |  |  |
| 1068 | `div.aib.p4 > div.row2 > button.ib40` |  | 1545,1047 | 40×40 |  |  |  |  | 12px | 1px 6px |  |  |
| 1069 | `div.row2 > button.ib40 > svg.i20` (icon: AddIcon) |  | 1555,1057 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 1070 | `div.aib.p4 > div.row2 > button.ib40` |  | 1595,1047 | 40×40 |  |  |  |  | 12px | 1px 6px |  |  |
| 1071 | `div.row2 > button.ib40 > svg.i20` (icon: MicIcon) |  | 1605,1057 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 1072 | `div.aib.p4 > div.row2 > button.send` |  | 1645,1047 | 40×40 |  |  | rgb(110, 22, 48) (--accent) |  | 12px | 1px 6px |  |  |
| 1073 | `div.row2 > button.send > svg.i20` (icon: ArrowUp02Icon) |  | 1655,1057 | 20×20 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
