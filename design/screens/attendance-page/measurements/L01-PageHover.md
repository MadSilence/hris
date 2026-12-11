# attendance-page / L01-PageHover

Board: 1 · On the Attendance page (both tabs): a day with no hours can be clicked — the hint says “Log hours”. Only for people who may log for others

Rendered at 1710×1112 (the board frame). x/y are page pixels from the top-left of the frame; the sidebar is left out. Colours are rgb and the token they resolve to. Picture: `renders-2x/attendance-page/L01-PageHover@2x.png` and `screens/attendance-page/images/L01-PageHover.png`.

| # | element | text | x,y | w×h | font | colour | background | border | radius | padding | gap | shadow |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `div.k-top > div.dsh > h1` | Attendance | 288,30 | 129×32 | Inter Tight 24px/32px 600 ls -0.48px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 2 | `main.k-main > div.k-top > button.btn.sec` | Share | 1461,28 | 93×36 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 14px | 8px |  |
| 3 | `div.k-top > button.btn.sec > svg.i16` (icon: Link01Icon) |  | 1476,38 | 16×16 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 4 | `main.k-main > div.k-top > button.btn.sec` | Export | 1566,28 | 96×36 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 14px | 6px |  |
| 5 | `div.k-top > button.btn.sec > svg` (icon: custom) |  | 1581,38 | 16×16 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 6 | `main.k-main > div.ptabs > span.orgtabs` |  | 288,78 | 221×36 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px | 4px | 4px |  |
| 7 | `div.ptabs > span.orgtabs > span` | Hours | 292,82 | 68×28 | Inter 14px/20px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  | 999px | 0px 14px | 6px |  |
| 8 | `div.ptabs > span.orgtabs > span.on` | Missing hours | 364,82 | 141×28 | Inter 14px/20px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.914706 0.862941 0.878235) (--accent-muted) |  | 999px | 0px 14px | 6px |  |
| 9 | `span.orgtabs > span.on > i` | 4 | 482,86 | 9×20 | Inter 14px/20px 500 | rgb(110, 22, 48) (--accent) |  |  |  |  |  |  |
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
| 25 | `main.k-main > div.tbx > button.btn.gh` | Group | 1254,190 | 119×36 | Inter 14px/20px 500 | rgb(69, 69, 74) (--text-secondary) |  | 1px solid rgba(0, 0, 0, 0) | 8px | 0px 14px | 8px |  |
| 26 | `div.tbx > button.btn.gh > svg.i16` (icon: LayersIcon) |  | 1269,200 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 27 | `div.tbx > button.btn.gh > svg.i16` (icon: ArrowDownIcon) |  | 1342,200 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 28 | `main.k-main > div.tbx > span` | Pay period | 1389,199 | 66×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 29 | `main.k-main > div.tbx > span.spper` |  | 1463,190 | 199×36 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 10px | 0px 4px | 2px |  |
| 30 | `div.tbx > span.spper > button.btn.gh.ico.sm` |  | 1468,194 | 32×28 |  |  |  | 1px solid rgba(0, 0, 0, 0) | 8px |  | 8px |  |
| 31 | `span.spper > button.btn.gh.ico.sm > svg` (icon: ArrowRightIcon) |  | 1476,200 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.5 |  |  |  |  |  |  |
| 32 | `div.tbx > span.spper > b` | 15 Nov – 14 Dec | 1502,198 | 121×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 8px |  |  |
| 33 | `div.tbx > span.spper > button.btn.gh.ico.sm` |  | 1625,194 | 32×28 |  |  |  | 1px solid rgba(0, 0, 0, 0) | 8px |  | 8px |  |
| 34 | `span.spper > button.btn.gh.ico.sm > svg` (icon: ArrowRightIcon) |  | 1633,200 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.5 |  |  |  |  |  |  |
| 35 | `main.k-main > div.aq-lg > span` | No hours | 288,246 | 76×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 6px |  |
| 36 | `div.aq-lg > span > i` |  | 288,248 | 14×14 |  |  | rgb(255, 243, 223) (--status-pending-bg) | 1px solid color(srgb 0.687059 0.569412 0.4) | 5px |  |  |  |
| 37 | `main.k-main > div.aq-lg > span` | Logged | 384,246 | 67×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 6px |  |
| 38 | `div.aq-lg > span > i` |  | 384,248 | 14×14 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 5px |  |  |  |
| 39 | `main.k-main > div.aq-lg > span` | Time off | 471,246 | 71×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 6px |  |
| 40 | `div.aq-lg > span > i` |  | 471,248 | 14×14 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 5px |  |  |  |
| 41 | `main.k-main > div.aq-lg > span` | Today | 562,246 | 58×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 6px |  |
| 42 | `div.aq-lg > span > i` |  | 562,248 | 14×14 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(110, 22, 48) (--accent) | 5px |  |  |  |
| 43 | `div.cg > div.cg-r.h.nl2 > span` | November | 518,286 | 493×20 | Inter Tight 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 0px 0px 8px |  |  |
| 44 | `div.cg-r.h.nl2 > span > span` | 2026 | 602,287 | 35×17 | Inter Tight 14px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 45 | `div.cg > div.cg-r.h.nl2 > span` | December | 1011,286 | 431×20 | Inter Tight 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 0px 0px 8px |  | rgb(201, 201, 206) 1.5px 0px 0px 0px inset |
| 46 | `div.cg-r.h.nl2 > span > span` | 2026 | 1095,287 | 35×17 | Inter Tight 14px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 47 | `main.k-main > div.cg > div.cg-r.h.nl2` |  | 288,318 | 1374×46 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 48 | `div.cg > div.cg-r.h.nl2 > span` | Person | 288,340 | 230×26 | Inter 13px/18px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 0px 8px | 6px |  |
| 49 | `div.cg-r.h.nl2 > span > svg.i14` (icon: custom) |  | 288,342 | 14×14 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.5 |  |  |  |  |  |  |
| 50 | `div.cg-r.h.nl2 > div.k-dn.we > span.w` | S | 530,320 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 51 | `div.cg-r.h.nl2 > div.k-dn.we > span.n` | 15 | 521,334 | 24×24 | Inter 12px/16px 500 | rgb(156, 156, 163) (--text-disabled) |  |  | 999px |  |  |  |
| 52 | `div.cg-r.h.nl2 > div.k-dn > span.w` | M | 560,320 | 9×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 53 | `div.cg-r.h.nl2 > div.k-dn > span.n` | 16 | 552,334 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 54 | `div.cg-r.h.nl2 > div.k-dn > span.w` | T | 592,320 | 7×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 55 | `div.cg-r.h.nl2 > div.k-dn > span.n` | 17 | 583,334 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 56 | `div.cg-r.h.nl2 > div.k-dn > span.w` | W | 621,320 | 10×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 57 | `div.cg-r.h.nl2 > div.k-dn > span.n` | 18 | 614,334 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 58 | `div.cg-r.h.nl2 > div.k-dn > span.w` | T | 653,320 | 7×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 59 | `div.cg-r.h.nl2 > div.k-dn > span.n` | 19 | 645,334 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 60 | `div.cg-r.h.nl2 > div.k-dn > span.w` | F | 684,320 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 61 | `div.cg-r.h.nl2 > div.k-dn > span.n` | 20 | 675,334 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 62 | `div.cg-r.h.nl2 > div.k-dn.we > span.w` | S | 715,320 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 63 | `div.cg-r.h.nl2 > div.k-dn.we > span.n` | 21 | 706,334 | 24×24 | Inter 12px/16px 500 | rgb(156, 156, 163) (--text-disabled) |  |  | 999px |  |  |  |
| 64 | `div.cg-r.h.nl2 > div.k-dn.we > span.w` | S | 746,320 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 65 | `div.cg-r.h.nl2 > div.k-dn.we > span.n` | 22 | 737,334 | 24×24 | Inter 12px/16px 500 | rgb(156, 156, 163) (--text-disabled) |  |  | 999px |  |  |  |
| 66 | `div.cg-r.h.nl2 > div.k-dn > span.w` | M | 775,320 | 9×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 67 | `div.cg-r.h.nl2 > div.k-dn > span.n` | 23 | 768,334 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 68 | `div.cg-r.h.nl2 > div.k-dn > span.w` | T | 807,320 | 7×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 69 | `div.cg-r.h.nl2 > div.k-dn > span.n` | 24 | 799,334 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 70 | `div.cg-r.h.nl2 > div.k-dn > span.w` | W | 836,320 | 10×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 71 | `div.cg-r.h.nl2 > div.k-dn > span.n` | 25 | 829,334 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 72 | `div.cg-r.h.nl2 > div.k-dn > span.w` | T | 869,320 | 7×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 73 | `div.cg-r.h.nl2 > div.k-dn > span.n` | 26 | 860,334 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 74 | `div.cg-r.h.nl2 > div.k-dn > span.w` | F | 900,320 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 75 | `div.cg-r.h.nl2 > div.k-dn > span.n` | 27 | 891,334 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 76 | `div.cg-r.h.nl2 > div.k-dn.we > span.w` | S | 931,320 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 77 | `div.cg-r.h.nl2 > div.k-dn.we > span.n` | 28 | 922,334 | 24×24 | Inter 12px/16px 500 | rgb(156, 156, 163) (--text-disabled) |  |  | 999px |  |  |  |
| 78 | `div.cg-r.h.nl2 > div.k-dn.we > span.w` | S | 961,320 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 79 | `div.cg-r.h.nl2 > div.k-dn.we > span.n` | 29 | 953,334 | 24×24 | Inter 12px/16px 500 | rgb(156, 156, 163) (--text-disabled) |  |  | 999px |  |  |  |
| 80 | `div.cg-r.h.nl2 > div.k-dn > span.w` | M | 991,320 | 9×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 81 | `div.cg-r.h.nl2 > div.k-dn > span.n` | 30 | 983,334 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 82 | `div.cg-r.h.nl2 > div.k-dn > span.w` | T | 1023,320 | 7×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 83 | `div.cg-r.h.nl2 > div.k-dn > span.n` | 1 | 1014,334 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 84 | `div.cg-r.h.nl2 > div.k-dn > span.w` | W | 1052,320 | 10×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 85 | `div.cg-r.h.nl2 > div.k-dn > span.n` | 2 | 1045,334 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 86 | `div.cg-r.h.nl2 > div.k-dn > span.w` | T | 1085,320 | 7×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 87 | `div.cg-r.h.nl2 > div.k-dn > span.n` | 3 | 1076,334 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 88 | `div.cg-r.h.nl2 > div.k-dn > span.w` | F | 1116,320 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 89 | `div.cg-r.h.nl2 > div.k-dn > span.n` | 4 | 1107,334 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 90 | `div.cg-r.h.nl2 > div.k-dn.we > span.w` | S | 1146,320 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 91 | `div.cg-r.h.nl2 > div.k-dn.we > span.n` | 5 | 1137,334 | 24×24 | Inter 12px/16px 500 | rgb(156, 156, 163) (--text-disabled) |  |  | 999px |  |  |  |
| 92 | `div.cg-r.h.nl2 > div.k-dn.we > span.w` | S | 1177,320 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 93 | `div.cg-r.h.nl2 > div.k-dn.we > span.n` | 6 | 1168,334 | 24×24 | Inter 12px/16px 500 | rgb(156, 156, 163) (--text-disabled) |  |  | 999px |  |  |  |
| 94 | `div.cg-r.h.nl2 > div.k-dn > span.w` | M | 1206,320 | 9×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 95 | `div.cg-r.h.nl2 > div.k-dn > span.n` | 7 | 1199,334 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 96 | `div.cg-r.h.nl2 > div.k-dn > span.w` | T | 1239,320 | 7×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 97 | `div.cg-r.h.nl2 > div.k-dn > span.n` | 8 | 1230,334 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 98 | `div.cg-r.h.nl2 > div.k-dn > span.w` | W | 1268,320 | 10×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 99 | `div.cg-r.h.nl2 > div.k-dn > span.n` | 9 | 1261,334 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 100 | `div.cg-r.h.nl2 > div.k-dn.td > span.w` | T | 1300,320 | 7×12 | Inter 10px/12px 500 | rgb(110, 22, 48) (--accent) |  |  |  |  |  |  |
| 101 | `div.cg-r.h.nl2 > div.k-dn.td > span.n` | 10 | 1291,334 | 24×24 | Inter 12px/16px 600 | rgb(255, 255, 255) (--text-inverse) | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 102 | `div.cg-r.h.nl2 > div.k-dn > span.w` | F | 1331,320 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 103 | `div.cg-r.h.nl2 > div.k-dn > span.n` | 11 | 1322,334 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 104 | `div.cg-r.h.nl2 > div.k-dn.we > span.w` | S | 1362,320 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 105 | `div.cg-r.h.nl2 > div.k-dn.we > span.n` | 12 | 1353,334 | 24×24 | Inter 12px/16px 500 | rgb(156, 156, 163) (--text-disabled) |  |  | 999px |  |  |  |
| 106 | `div.cg-r.h.nl2 > div.k-dn.we > span.w` | S | 1393,320 | 6×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 107 | `div.cg-r.h.nl2 > div.k-dn.we > span.n` | 13 | 1384,334 | 24×24 | Inter 12px/16px 500 | rgb(156, 156, 163) (--text-disabled) |  |  | 999px |  |  |  |
| 108 | `div.cg-r.h.nl2 > div.k-dn > span.w` | M | 1422,320 | 9×12 | Inter 10px/12px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 109 | `div.cg-r.h.nl2 > div.k-dn > span.n` | 14 | 1415,334 | 24×24 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 110 | `div.cg-r.h.nl2 > span > button.btn.sec.sm` | Remind all | 1550,318 | 112×32 | Inter 13px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 12px | 6px |  |
| 111 | `span > button.btn.sec.sm > svg` (icon: custom) |  | 1563,326 | 16×16 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 112 | `main.k-main > div.cg > div.cg-r.x.b.na.nl2` |  | 288,376 | 1374×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 113 | `div.cg-r.x.b.na.nl2 > span.aq-p > span.av.t-bronze` | OH | 288,386 | 32×32 | Inter 11px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 999px |  |  |  |
| 114 | `div.cg-r.x.b.na.nl2 > span.aq-p > b` | Oliver Hill | 330,392 | 64×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 115 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 518,376 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 116 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 703,376 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 117 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 734,376 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 118 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 918,376 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 119 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 949,376 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 120 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 1134,376 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 121 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 1165,376 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 122 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 1350,376 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 123 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 1380,376 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 124 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 551,381 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 125 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 582,381 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 126 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 613,381 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 127 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 644,381 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 128 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 674,381 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 129 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 767,381 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 130 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 798,381 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 131 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 828,381 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 132 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 859,381 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 133 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 890,381 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 134 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ms` |  | 982,381 | 26×26 |  |  | rgb(255, 243, 223) (--status-pending-bg) | 1px solid color(srgb 0.687059 0.569412 0.4) | 8px |  |  |  |
| 135 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ms` |  | 1013,381 | 26×26 |  |  | rgb(255, 243, 223) (--status-pending-bg) | 1px solid color(srgb 0.687059 0.569412 0.4) | 8px |  |  |  |
| 136 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 1044,381 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 137 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 1075,381 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 138 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 1106,381 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 139 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 1198,381 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 140 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 1229,381 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 141 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ms` |  | 1260,381 | 26×26 |  |  | rgb(255, 243, 223) (--status-pending-bg) | 1px solid color(srgb 0.687059 0.569412 0.4) | 8px |  |  | rgb(110, 22, 48) 0px 0px 0px 2px |
| 142 | `div.cg-r.x.b.na.nl2 > span.c > span.cg-tip` | · No hours · Log hours | 1156,339 | 234×32 | Inter 13px/18px 400 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 8px | 6px 10px |  | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px |
| 143 | `span.c > span.cg-tip > b` | Wed, 9 Dec | 1167,347 | 72×16 | Inter 13px/18px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 144 | `div.cg-r.x.b.na.nl2 > span.c > i.s-today` |  | 1290,381 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(110, 22, 48) (--accent) | 8px |  |  |  |
| 145 | `div.cg > div.cg-r.x.b.na.nl2 > span.ws.w` | 24:00 | 980,407 | 154×19 | Inter 12px/16px 600 | rgb(122, 72, 0) (--status-pending-text) |  |  |  | 3px 0px 0px |  |  |
| 146 | `div.cg-r.x.b.na.nl2 > span.ws.w > span` | of 40:00 | 1048,410 | 52×15 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 147 | `div.cg > div.cg-r.x.b.na.nl2 > span.ws.w` | 16:00 | 1196,407 | 154×19 | Inter 12px/16px 600 | rgb(122, 72, 0) (--status-pending-text) |  |  |  | 3px 0px 0px |  |  |
| 148 | `div.cg-r.x.b.na.nl2 > span.ws.w > span` | of 24:00 | 1264,410 | 52×15 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 149 | `div.cg-r.x.b.na.nl2 > span.nlast > span.aq-t` | 120:00 | 1497,374 | 54×36 | Inter 15px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 150 | `span.nlast > span.aq-t > span` | of 144:00 | 1497,394 | 54×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 151 | `div.cg-r.x.b.na.nl2 > span.nlast > button.btn.sec.sm` | Remind | 1567,376 | 95×32 | Inter 13px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 12px | 6px |  |
| 152 | `span.nlast > button.btn.sec.sm > svg` (icon: custom) |  | 1580,384 | 16×16 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 153 | `div.cg-r.x.b.na.nl2 > span.aq-p > span.av.t-teal` | KW | 288,450 | 32×32 | Inter 11px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 999px |  |  |  |
| 154 | `div.cg-r.x.b.na.nl2 > span.aq-p > b` | Kate Wilson | 330,456 | 80×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 155 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 518,440 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 156 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 703,440 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 157 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 734,440 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 158 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 918,440 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 159 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 949,440 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 160 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 1134,440 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 161 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 1165,440 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 162 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 1350,440 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 163 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 1380,440 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 164 | `div.cg-r.x.b.na.nl2 > span.lvb > i` | Annual leave | 553,445 | 146×26 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 999px |  |  |  |
| 165 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 767,445 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 166 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 798,445 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 167 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 828,445 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 168 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 859,445 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 169 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 890,445 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 170 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 982,445 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 171 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 1013,445 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 172 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 1044,445 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 173 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ms` |  | 1075,445 | 26×26 |  |  | rgb(255, 243, 223) (--status-pending-bg) | 1px solid color(srgb 0.687059 0.569412 0.4) | 8px |  |  |  |
| 174 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ms` |  | 1106,445 | 26×26 |  |  | rgb(255, 243, 223) (--status-pending-bg) | 1px solid color(srgb 0.687059 0.569412 0.4) | 8px |  |  |  |
| 175 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 1198,445 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 176 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 1229,445 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 177 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 1260,445 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 178 | `div.cg-r.x.b.na.nl2 > span.c > i.s-today` |  | 1290,445 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(110, 22, 48) (--accent) | 8px |  |  |  |
| 179 | `div.cg > div.cg-r.x.b.na.nl2 > span.ws.w` | 24:00 | 980,471 | 154×19 | Inter 12px/16px 600 | rgb(122, 72, 0) (--status-pending-text) |  |  |  | 3px 0px 0px |  |  |
| 180 | `div.cg-r.x.b.na.nl2 > span.ws.w > span` | of 40:00 | 1048,474 | 52×15 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 181 | `div.cg-r.x.b.na.nl2 > span.nlast > span.aq-t` | 88:00 | 1498,438 | 54×36 | Inter 15px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 182 | `span.nlast > span.aq-t > span` | of 104:00 | 1498,458 | 54×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 183 | `div.cg-r.x.b.na.nl2 > span.nlast > button.btn.sec.sm` | Remind | 1567,440 | 95×32 | Inter 13px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 12px | 6px |  |
| 184 | `span.nlast > button.btn.sec.sm > svg` (icon: custom) |  | 1580,448 | 16×16 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 185 | `div.cg-r.x.b.na.nl2 > span.aq-p > span.av.t-ocean` | MV | 288,514 | 32×32 | Inter 11px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 999px |  |  |  |
| 186 | `div.cg-r.x.b.na.nl2 > span.aq-p > b` | Marius Vaitkus | 330,520 | 99×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 187 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 518,504 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 188 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 703,504 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 189 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 734,504 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 190 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 918,504 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 191 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 949,504 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 192 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 1134,504 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 193 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 1165,504 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 194 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 1350,504 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 195 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 1380,504 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 196 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 551,509 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 197 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 582,509 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 198 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 613,509 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 199 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 644,509 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 200 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 674,509 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 201 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 767,509 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 202 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 798,509 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 203 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 828,509 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 204 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ms` |  | 859,509 | 26×26 |  |  | rgb(255, 243, 223) (--status-pending-bg) | 1px solid color(srgb 0.687059 0.569412 0.4) | 8px |  |  |  |
| 205 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ms` |  | 890,509 | 26×26 |  |  | rgb(255, 243, 223) (--status-pending-bg) | 1px solid color(srgb 0.687059 0.569412 0.4) | 8px |  |  |  |
| 206 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 982,509 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 207 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 1013,509 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 208 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 1044,509 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 209 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 1075,509 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 210 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 1106,509 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 211 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 1198,509 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 212 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 1229,509 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 213 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 1260,509 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 214 | `div.cg-r.x.b.na.nl2 > span.c > i.s-today` |  | 1290,509 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(110, 22, 48) (--accent) | 8px |  |  |  |
| 215 | `div.cg > div.cg-r.x.b.na.nl2 > span.ws.w` | 24:00 | 764,535 | 154×19 | Inter 12px/16px 600 | rgb(122, 72, 0) (--status-pending-text) |  |  |  | 3px 0px 0px |  |  |
| 216 | `div.cg-r.x.b.na.nl2 > span.ws.w > span` | of 40:00 | 832,538 | 52×15 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 217 | `div.cg-r.x.b.na.nl2 > span.nlast > span.aq-t` | 128:00 | 1497,502 | 54×36 | Inter 15px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 218 | `span.nlast > span.aq-t > span` | of 144:00 | 1497,522 | 54×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 219 | `div.cg-r.x.b.na.nl2 > span.nlast > button.btn.sec.sm` | Remind | 1567,504 | 95×32 | Inter 13px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 12px | 6px |  |
| 220 | `span.nlast > button.btn.sec.sm > svg` (icon: custom) |  | 1580,512 | 16×16 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 221 | `div.cg-r.x.b.na.nl2 > span.aq-p > span.av.t-bronze` | DC | 288,578 | 32×32 | Inter 11px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 999px |  |  |  |
| 222 | `div.cg-r.x.b.na.nl2 > span.aq-p > b` | David Clark | 330,584 | 77×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 223 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 518,568 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 224 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 703,568 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 225 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 734,568 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 226 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 918,568 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 227 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 949,568 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 228 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 1134,568 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 229 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 1165,568 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 230 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 1350,568 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 231 | `div.cg > div.cg-r.x.b.na.nl2 > span.wkd` |  | 1380,568 | 31×52 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 232 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 551,573 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 233 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 582,573 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 234 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 613,573 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 235 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 644,573 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 236 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 674,573 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 237 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 767,573 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 238 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ms` |  | 798,573 | 26×26 |  |  | rgb(255, 243, 223) (--status-pending-bg) | 1px solid color(srgb 0.687059 0.569412 0.4) | 8px |  |  |  |
| 239 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 828,573 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 240 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 859,573 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 241 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 890,573 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 242 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 982,573 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 243 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 1013,573 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 244 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 1044,573 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 245 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 1075,573 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 246 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 1106,573 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 247 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 1198,573 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 248 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 1229,573 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 249 | `div.cg-r.x.b.na.nl2 > span.c > i.s-ok` |  | 1260,573 | 26×26 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 250 | `div.cg-r.x.b.na.nl2 > span.c > i.s-today` |  | 1290,573 | 26×26 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(110, 22, 48) (--accent) | 8px |  |  |  |
| 251 | `div.cg > div.cg-r.x.b.na.nl2 > span.ws.w` | 32:00 | 764,599 | 154×19 | Inter 12px/16px 600 | rgb(122, 72, 0) (--status-pending-text) |  |  |  | 3px 0px 0px |  |  |
| 252 | `div.cg-r.x.b.na.nl2 > span.ws.w > span` | of 40:00 | 832,602 | 52×15 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 253 | `div.cg-r.x.b.na.nl2 > span.nlast > span.aq-t` | 136:00 | 1497,566 | 54×36 | Inter 15px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 254 | `span.nlast > span.aq-t > span` | of 144:00 | 1497,586 | 54×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 255 | `div.cg-r.x.b.na.nl2 > span.nlast > button.btn.sec.sm` | Remind | 1567,568 | 95×32 | Inter 13px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 12px | 6px |  |
| 256 | `span.nlast > button.btn.sec.sm > svg` (icon: custom) |  | 1580,576 | 16×16 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 257 | `button.ap-ear` |  | 1680,516 | 30×80 |  |  | rgb(255, 255, 255) (--surface-page) | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 1px solid rgb(234, 234, 236) (--border-divider) | 40px 0px 0px 40px |  |  | rgba(11, 11, 12, 0.06) -4px 0px 12px 0px |
| 258 | `button.ap-ear > svg` (icon: custom) |  | 1687,547 | 18×18 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 259 | `button.ap-sup` |  | 1642,1044 | 44×44 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 999px |  |  | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px |
| 260 | `button.ap-sup > svg` (icon: custom) |  | 1654,1056 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
