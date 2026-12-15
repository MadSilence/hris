# tasks-column-fade / C1-1-ColumnFade

Board title: C1.1 · b — the product rule: 24 px, the cards fade out fully at the edge (as every list)

Rendered at 1710×1900 (the board frame). x/y are page pixels from the top-left of the frame; the sidebar is left out. Colours are shown as rgb and the token they resolve to. Picture: `renders-2x/tasks-column-fade/C1-1-ColumnFade@2x.png` and `screens/tasks-column-fade/images/C1-1-ColumnFade.png`.

| # | element | text | x,y | w×h | font | colour | background | border | radius | padding | gap | shadow |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `main.c-main > div.tph > h1` | Tasks | 272,40 | 87×40 | Inter Tight 32px/40px 600 ls -0.64px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 2 | `main.c-main > div.q-tabs.tpt` |  | 272,108 | 220×36 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px | 4px | 4px |  |
| 3 | `main.c-main > div.q-tabs.tpt > span.on` | My tasks | 276,112 | 107×28 | Inter 14px/20px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.914706 0.862941 0.878235) (--accent-muted) |  | 999px | 0px 12px |  |  |
| 4 | `div.q-tabs.tpt > span.on > em` | 27 | 354,116 | 17×20 | Inter 14px/20px 500 | rgb(110, 22, 48) (--accent) |  |  |  |  |  |  |
| 5 | `main.c-main > div.q-tabs.tpt > span` | All tasks | 387,112 | 101×28 | Inter 14px/20px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  | 999px | 0px 12px |  |  |
| 6 | `div.q-tabs.tpt > span > em` | 31 | 461,116 | 15×20 | Inter 14px/20px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 7 | `div.tf-bar.tpnb > span.afw > button.afb` | Person: | 272,170 | 143×32 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  | 8px | 0px 8px | 4px |  |
| 8 | `span.afw > button.afb > b` | Everyone | 331,177 | 58×18 | Inter 13px/18px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 9 | `span.afw > button.afb > svg` (icon: ArrowDownIcon) |  | 393,179 | 14×14 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.5 |  |  |  |  |  |  |
| 10 | `div.tf > div.tf-bar.tpnb > button.btn.sec` | Completed | 1378,168 | 125×36 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 14px | 6px |  |
| 11 | `div.tf-bar.tpnb > button.btn.sec > svg` (icon: Tick02Icon) |  | 1393,178 | 16×16 |  | rgb(11, 11, 12) (--text-primary) stroke 1.5 |  |  |  |  |  |  |
| 12 | `div.tf > div.tf-bar.tpnb > button.btn.pri` | Add task | 1521,168 | 111×36 | Inter 14px/20px 500 | rgb(255, 255, 255) (--text-inverse) | rgb(110, 22, 48) (--accent) | 1px solid rgba(0, 0, 0, 0) | 8px | 0px 14px | 6px |  |
| 13 | `div.tf-bar.tpnb > button.btn.pri > svg` (icon: PlusSignIcon) |  | 1536,178 | 16×16 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
| 14 | `div.tf > div.tf4 > div.bcol.tfade` |  | 272,224 | 330×310 |  |  | rgb(247, 247, 248) (--surface-subtle) |  | 14px | 10px | 8px |  |
| 15 | `div.tf > div.tf4 > div.bcol.tfade::after` |  | left 0px top 286px right 0px bottom 0px · 329.5px×24px · position absolute |  |  |  |  |  | 0px 0px 14px 14px |  |  |  |
| 16 | `div.tf4 > div.bcol.tfade > h4.od` | Overdue | 286,236 | 302×18 | Inter 13px/18px 600 | rgb(122, 72, 0) (--status-pending-text) |  |  |  |  | 6px |  |
| 17 | `div.bcol.tfade > h4.od > em` | 5 | 346,236 | 8×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 18 | `div.tf4 > div.bcol.tfade > div.bcd` |  | 282,266 | 310×64 |  |  | rgb(255, 255, 255) (--surface-page) |  | 10px | 10px 12px | 10px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 19 | `div.bcol.tfade > div.bcd > span.cb2` |  | 294,276 | 20×20 |  |  |  | 1px solid rgb(180, 180, 186) (--border-strong) | 999px |  |  |  |
| 20 | `div.bcd > div.c > b` | Welcome meeting | 324,276 | 168×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 21 | `div.m > span.tpp > span.av.t-ocean` | AM | 324,302 | 18×18 | Inter 8px/16px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 999px |  |  |  |
| 22 | `div.m > span.tpp > span.tpnm` | Anna Miller | 348,303 | 64×16 | Inter 12px/16px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 23 | `div.c > div.m > span.mdot` | · | 416,303 | 3×16 | Inter 12px/16px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 24 | `div.c > div.m > span.od` | Tue, 24 Nov | 423,303 | 69×16 | Inter 12px/16px 400 | rgb(122, 72, 0) (--status-pending-text) |  |  |  |  |  |  |
| 25 | `div.tf4 > div.bcol.tfade > div.bcd` |  | 282,338 | 310×84 |  |  | rgb(255, 255, 255) (--surface-page) |  | 10px | 10px 12px | 10px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 26 | `div.bcol.tfade > div.bcd > span.cb2` |  | 294,348 | 20×20 |  |  |  | 1px solid rgb(180, 180, 186) (--border-strong) | 999px |  |  |  |
| 27 | `div.bcd > div.c > b` | Collect the laptop and the access card from the reception desk | 324,348 | 256×40 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 28 | `div.m > span.tpp > span.av.t-bronze` | DC | 324,394 | 18×18 | Inter 8px/16px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 999px |  |  |  |
| 29 | `div.m > span.tpp > span.tpnm` | David Clark | 348,395 | 65×16 | Inter 12px/16px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 30 | `div.c > div.m > span.mdot` | · | 417,395 | 3×16 | Inter 12px/16px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 31 | `div.c > div.m > span.od` | Mon, 23 Nov | 425,395 | 73×16 | Inter 12px/16px 400 | rgb(122, 72, 0) (--status-pending-text) |  |  |  |  |  |  |
| 32 | `div.tf4 > div.bcol.tfade > div.bcd` |  | 282,430 | 310×64 |  |  | rgb(255, 255, 255) (--surface-page) |  | 10px | 10px 12px | 10px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 33 | `div.bcol.tfade > div.bcd > span.cb2` |  | 294,440 | 20×20 |  |  |  | 1px solid rgb(180, 180, 186) (--border-strong) | 999px |  |  |  |
| 34 | `div.bcd > div.c > b` | Record the right to work | 324,440 | 256×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 35 | `div.m > span.tpp > span.av.t-plum` | MO | 324,466 | 18×18 | Inter 8px/16px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 999px |  |  |  |
| 36 | `div.m > span.tpp > span.tpnm` | Maximiliana Oberstrasse-Lindqvist | 348,467 | 151×16 | Inter 12px/16px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 37 | `div.c > div.m > span.mdot` | · | 503,467 | 3×16 | Inter 12px/16px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 38 | `div.c > div.m > span.od` | Tue, 24 Nov | 511,467 | 69×16 | Inter 12px/16px 400 | rgb(122, 72, 0) (--status-pending-text) |  |  |  |  |  |  |
| 39 | `div.tf4 > div.bcol.tfade > div.bcd` |  | 282,502 | 310×64 |  |  | rgb(255, 255, 255) (--surface-page) |  | 10px | 10px 12px | 10px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 40 | `div.bcol.tfade > div.bcd > span.cb2` |  | 294,512 | 20×20 |  |  |  | 1px solid rgb(180, 180, 186) (--border-strong) | 999px |  |  |  |
| 41 | `div.bcd > div.c > b` | Book the exit interview | 324,512 | 174×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 42 | `div.m > span.tpp > span.av.t-bronze` | DC | 324,538 | 18×18 | Inter 8px/16px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 999px |  |  |  |
| 43 | `div.m > span.tpp > span.tpnm` | David Clark | 348,539 | 65×16 | Inter 12px/16px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 44 | `div.c > div.m > span.mdot` | · | 417,539 | 3×16 | Inter 12px/16px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 45 | `div.c > div.m > span.od` | Mon, 23 Nov | 425,539 | 73×16 | Inter 12px/16px 400 | rgb(122, 72, 0) (--status-pending-text) |  |  |  |  |  |  |
| 46 | `div.tf4 > div.bcol.tfade > div.bcd` |  | 282,574 | 310×64 |  |  | rgb(255, 255, 255) (--surface-page) |  | 10px | 10px 12px | 10px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 47 | `div.bcol.tfade > div.bcd > span.cb2` |  | 294,584 | 20×20 |  |  |  | 1px solid rgb(180, 180, 186) (--border-strong) | 999px |  |  |  |
| 48 | `div.bcd > div.c > b` | Order a desk | 324,584 | 256×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 49 | `div.m > span.tpp > span.av.t-plum` | MO | 324,610 | 18×18 | Inter 8px/16px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 999px |  |  |  |
| 50 | `div.m > span.tpp > span.tpnm` | Maximiliana Oberstrasse-Lindqvist | 348,611 | 147×16 | Inter 12px/16px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 51 | `div.c > div.m > span.mdot` | · | 499,611 | 3×16 | Inter 12px/16px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 52 | `div.c > div.m > span.od` | Mon, 23 Nov | 507,611 | 73×16 | Inter 12px/16px 400 | rgb(122, 72, 0) (--status-pending-text) |  |  |  |  |  |  |
| 53 | `div.tf > div.tf4 > div.bcol.tfade` |  | 616,224 | 330×310 |  |  | rgb(247, 247, 248) (--surface-subtle) |  | 14px | 10px | 8px |  |
| 54 | `div.tf > div.tf4 > div.bcol.tfade::after` |  | left 0px top 286px right 0px bottom 0px · 329.5px×24px · position absolute |  |  |  |  |  | 0px 0px 14px 14px |  |  |  |
| 55 | `div.bcol.tfade > h4 > span.td` | Today | 630,236 | 51×18 | Inter 13px/18px 600 | rgb(255, 255, 255) (--text-inverse) | rgb(110, 22, 48) (--accent) |  | 6px | 0px 6px |  |  |
| 56 | `div.bcol.tfade > h4 > em` | 4 | 686,236 | 8×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 57 | `div.bcol.tfade > h4 > span.sub2` | Wed 25 | 887,237 | 44×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 58 | `div.tf4 > div.bcol.tfade > div.bcd` |  | 626,266 | 310×64 |  |  | rgb(255, 255, 255) (--surface-page) |  | 10px | 10px 12px | 10px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 59 | `div.bcol.tfade > div.bcd > span.cb2` |  | 638,276 | 20×20 |  |  |  | 1px solid rgb(180, 180, 186) (--border-strong) | 999px |  |  |  |
| 60 | `div.bcd > div.c > b` | Send the welcome pack | 668,276 | 220×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 61 | `div.m > span.tpp > span.av.t-plum` | MO | 668,302 | 18×18 | Inter 8px/16px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 999px |  |  |  |
| 62 | `div.m > span.tpp > span.tpnm` | Maximiliana Oberstrasse-Lindqvist | 692,303 | 196×16 | Inter 12px/16px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 63 | `div.tf4 > div.bcol.tfade > div.bcd` |  | 626,338 | 310×64 |  |  | rgb(255, 255, 255) (--surface-page) |  | 10px | 10px 12px | 10px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 64 | `div.bcol.tfade > div.bcd > span.cb2` |  | 638,348 | 20×20 |  |  |  | 1px solid rgb(180, 180, 186) (--border-strong) | 999px |  |  |  |
| 65 | `div.bcd > div.c > b` | Plan the handover | 668,348 | 120×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 66 | `div.m > span.tpp > span.av.t-bronze` | DC | 668,374 | 18×18 | Inter 8px/16px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 999px |  |  |  |
| 67 | `div.m > span.tpp > span.tpnm` | David Clark | 692,375 | 65×16 | Inter 12px/16px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 68 | `div.tf4 > div.bcol.tfade > div.bcd` |  | 626,410 | 310×64 |  |  | rgb(255, 255, 255) (--surface-page) |  | 10px | 10px 12px | 10px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 69 | `div.bcol.tfade > div.bcd > span.cb2` |  | 638,420 | 20×20 |  |  |  | 1px solid rgb(180, 180, 186) (--border-strong) | 999px |  |  |  |
| 70 | `div.bcd > div.c > b` | Introduce her to the team | 668,420 | 220×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 71 | `div.m > span.tpp > span.av.t-plum` | MO | 668,446 | 18×18 | Inter 8px/16px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 999px |  |  |  |
| 72 | `div.m > span.tpp > span.tpnm` | Maximiliana Oberstrasse-Lindqvist | 692,447 | 196×16 | Inter 12px/16px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 73 | `div.tf4 > div.bcol.tfade > div.bcd` |  | 626,482 | 310×64 |  |  | rgb(255, 255, 255) (--surface-page) |  | 10px | 10px 12px | 10px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 74 | `div.bcol.tfade > div.bcd > span.cb2` |  | 638,492 | 20×20 |  |  |  | 1px solid rgb(180, 180, 186) (--border-strong) | 999px |  |  |  |
| 75 | `div.bcd > div.c > b` | Check the payroll details | 668,492 | 163×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 76 | `div.m > span.tpp > span.av.t-ocean` | AM | 668,518 | 18×18 | Inter 8px/16px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 999px |  |  |  |
| 77 | `div.m > span.tpp > span.tpnm` | Anna Miller | 692,519 | 64×16 | Inter 12px/16px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 78 | `div.tf > div.tf4 > div.bcol` |  | 959,224 | 330×310 |  |  | rgb(247, 247, 248) (--surface-subtle) |  | 14px | 10px | 8px |  |
| 79 | `div.tf4 > div.bcol > h4` | Tomorrow | 973,236 | 302×18 | Inter 13px/18px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 6px |  |
| 80 | `div.bcol > h4 > em` | 1 | 1043,236 | 5×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 81 | `div.bcol > h4 > span.sub2` | Thu 26 | 1234,237 | 40×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 82 | `div.tf4 > div.bcol > div.bcd` |  | 969,266 | 310×84 |  |  | rgb(255, 255, 255) (--surface-page) |  | 10px | 10px 12px | 10px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 83 | `div.bcol > div.bcd > span.cb2` |  | 981,276 | 20×20 |  |  |  | 1px solid rgb(180, 180, 186) (--border-strong) | 999px |  |  |  |
| 84 | `div.bcd > div.c > b` | Read the employee handbook and sign that you have read it | 1011,276 | 256×40 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 85 | `div.m > span.tpp > span.av.t-plum` | MO | 1011,322 | 18×18 | Inter 8px/16px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 999px |  |  |  |
| 86 | `div.m > span.tpp > span.tpnm` | Maximiliana Oberstrasse-Lindqvist | 1035,323 | 196×16 | Inter 12px/16px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 87 | `div.tf > div.tf4 > div.bcol` |  | 1303,224 | 330×310 |  |  | rgb(247, 247, 248) (--surface-subtle) |  | 14px | 10px | 8px |  |
| 88 | `div.tf4 > div.bcol > h4` | This week | 1317,236 | 302×18 | Inter 13px/18px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 6px |  |
| 89 | `div.bcol > h4 > em` | 3 | 1386,236 | 8×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 90 | `div.bcol > h4 > span.sub2` | to Sun 29 | 1564,237 | 54×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 91 | `div.tf4 > div.bcol > div.bcd.thw` |  | 1313,266 | 310×64 |  |  | rgb(255, 255, 255) (--surface-page) |  | 10px | 10px 12px | 10px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 92 | `div.bcol > div.bcd.thw > span.thhg` |  | 1325,277 | 20×20 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 50% |  |  |  |
| 93 | `div.bcd.thw > span.thhg > svg` (icon: HourglassIcon) |  | 1327,279 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.5 |  |  |  |  |  |  |
| 94 | `div.bcd.thw > div.c > b` | End-of-first-week check-in | 1355,276 | 256×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 95 | `div.bcd.thw > div.c > div.m` | · after Welcome meeting | 1355,302 | 256×18 | Inter 12px/16px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 4px |  |
| 96 | `div.m > span.tpp > span.av.t-plum` | MO | 1355,302 | 18×18 | Inter 8px/16px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 999px |  |  |  |
| 97 | `div.m > span.tpp > span.tpnm` | Maximiliana Oberstrasse-Lindqvist | 1379,303 | 89×16 | Inter 12px/16px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 98 | `div.tf4 > div.bcol > div.bcd` |  | 1313,338 | 310×64 |  |  | rgb(255, 255, 255) (--surface-page) |  | 10px | 10px 12px | 10px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 99 | `div.bcol > div.bcd > span.cb2` |  | 1325,348 | 20×20 |  |  |  | 1px solid rgb(180, 180, 186) (--border-strong) | 999px |  |  |  |
| 100 | `div.bcd > div.c > b` | Order a second monitor | 1355,348 | 157×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 101 | `div.m > span.tpp > span.av.t-plum` | MJ | 1355,374 | 18×18 | Inter 8px/16px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 999px |  |  |  |
| 102 | `div.m > span.tpp > span.tpnm` | Mary Johnson | 1379,375 | 81×16 | Inter 12px/16px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 103 | `div.tf4 > div.bcol > div.bcd` |  | 1313,410 | 310×64 |  |  | rgb(255, 255, 255) (--surface-page) |  | 10px | 10px 12px | 10px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 104 | `div.bcol > div.bcd > span.cb2` |  | 1325,420 | 20×20 |  |  |  | 1px solid rgb(180, 180, 186) (--border-strong) | 999px |  |  |  |
| 105 | `div.bcd > div.c > b` | Write the handover notes | 1355,420 | 166×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 106 | `div.m > span.tpp > span.av.t-bronze` | DC | 1355,446 | 18×18 | Inter 8px/16px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 999px |  |  |  |
| 107 | `div.m > span.tpp > span.tpnm` | David Clark | 1379,447 | 65×16 | Inter 12px/16px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 108 | `div.cu2 > div.cuh > b` | Coming up | 272,562 | 73×20 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 109 | `div.cu2 > div.cuh > em` | 10 | 353,563 | 14×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 110 | `div > div.tlh > span.tltag` | Next week · 30 Nov – 6 Dec | 272,604 | 192×28 | Inter 13px/18px 600 | rgb(107, 107, 112) (--text-tertiary) |  |  | 999px | 0px 10px | 6px |  |
| 111 | `div.cu2 > div > div.tlc` |  | 272,640 | 1360×64 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 12px | 12px 14px | 12px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px |
| 112 | `div > div.tlc > span.cb2` |  | 287,662 | 20×20 |  |  |  | 1px solid rgb(180, 180, 186) (--border-strong) | 999px |  |  |  |
| 113 | `div > div.tlc > span.tlsic` |  | 319,656 | 32×32 |  |  | rgb(247, 247, 248) (--surface-subtle) |  | 10px |  |  |  |
| 114 | `div.tlc > span.tlsic > svg` (icon: Logout03Icon) |  | 327,664 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.5 |  |  |  |  |  |  |
| 115 | `div.tlc > div.tlt > b` | Turn off David’s accounts | 363,653 | 1035×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 116 | `div.tlc > div.tlt > span` | Offboarding | 363,675 | 1035×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 117 | `div.tlc > span.tlwho > span.av.t-bronze` | DC | 1410,661 | 22×22 | Inter 9px/18px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 999px |  |  |  |
| 118 | `div.tlc > span.tlwho > span.tpn` | David Clark | 1438,663 | 71×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 119 | `div > div.tlc > span.tldt` | Mon 30 Nov | 1521,663 | 96×18 | Inter 13px/18px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 120 | `div.cu2 > div > div.tlc` |  | 272,710 | 1360×64 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 12px | 12px 14px | 12px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px |
| 121 | `div > div.tlc > span.cb2` |  | 287,732 | 20×20 |  |  |  | 1px solid rgb(180, 180, 186) (--border-strong) | 999px |  |  |  |
| 122 | `div > div.tlc > span.tlsic` |  | 319,726 | 32×32 |  |  | rgb(247, 247, 248) (--surface-subtle) |  | 10px |  |  |  |
| 123 | `div.tlc > span.tlsic > svg.i14` (icon: Home01Icon) |  | 328,735 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 124 | `div.tlc > div.tlt > b` | Set up the pension for Maximiliana and send the forms to the provider | 363,723 | 906×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 125 | `div.tlc > div.tlt > span` | Onboarding | 363,745 | 906×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 126 | `div.tlc > span.tlwho > span.av.t-plum` | MO | 1281,731 | 22×22 | Inter 9px/18px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 999px |  |  |  |
| 127 | `div.tlc > span.tlwho > span.tpn` | Maximiliana Oberstrasse-Lindqvist | 1309,733 | 200×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 128 | `div > div.tlc > span.tldt` | Tue 1 Dec | 1521,733 | 96×18 | Inter 13px/18px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 129 | `div.cu2 > div > div.tlc` |  | 272,780 | 1360×64 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 12px | 12px 14px | 12px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px |
| 130 | `div > div.tlc > span.cb2` |  | 287,802 | 20×20 |  |  |  | 1px solid rgb(180, 180, 186) (--border-strong) | 999px |  |  |  |
| 131 | `div > div.tlc > span.tlsic` |  | 319,796 | 32×32 |  |  | rgb(247, 247, 248) (--surface-subtle) |  | 10px |  |  |  |
| 132 | `div.tlc > span.tlsic > svg` (icon: Logout03Icon) |  | 327,804 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.5 |  |  |  |  |  |  |
| 133 | `div.tlc > div.tlt > b` | Say goodbye to the team | 363,793 | 1035×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 134 | `div.tlc > div.tlt > span` | Offboarding | 363,815 | 1035×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 135 | `div.tlc > span.tlwho > span.av.t-bronze` | DC | 1410,801 | 22×22 | Inter 9px/18px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 999px |  |  |  |
| 136 | `div.tlc > span.tlwho > span.tpn` | David Clark | 1438,803 | 71×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 137 | `div > div.tlc > span.tldt` | Fri 4 Dec | 1521,803 | 96×18 | Inter 13px/18px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 138 | `div > div.tlh > span.tltag` | December | 272,866 | 85×28 | Inter 13px/18px 600 | rgb(107, 107, 112) (--text-tertiary) |  |  | 999px | 0px 10px | 6px |  |
| 139 | `div.cu2 > div > div.tlc` |  | 272,902 | 1360×64 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 12px | 12px 14px | 12px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px |
| 140 | `div > div.tlc > span.cb2` |  | 287,924 | 20×20 |  |  |  | 1px solid rgb(180, 180, 186) (--border-strong) | 999px |  |  |  |
| 141 | `div > div.tlc > span.tlsic` |  | 319,918 | 32×32 |  |  | rgb(247, 247, 248) (--surface-subtle) |  | 10px |  |  |  |
| 142 | `div.tlc > span.tlsic > svg.i14` (icon: Home01Icon) |  | 328,927 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 143 | `div.tlc > div.tlt > b` | Plan the 30-day check-in | 363,915 | 906×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 144 | `div.tlc > div.tlt > span` | Onboarding | 363,937 | 906×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 145 | `div.tlc > span.tlwho > span.av.t-plum` | MO | 1281,923 | 22×22 | Inter 9px/18px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 999px |  |  |  |
| 146 | `div.tlc > span.tlwho > span.tpn` | Maximiliana Oberstrasse-Lindqvist | 1309,925 | 200×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 147 | `div > div.tlc > span.tldt` | Fri 18 Dec | 1521,925 | 96×18 | Inter 13px/18px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 148 | `div.cu2 > div > div.tlc` |  | 272,972 | 1360×64 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 12px | 12px 14px | 12px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px |
| 149 | `div > div.tlc > span.cb2` |  | 287,994 | 20×20 |  |  |  | 1px solid rgb(180, 180, 186) (--border-strong) | 999px |  |  |  |
| 150 | `div > div.tlc > span.tlsic` |  | 319,988 | 32×32 |  |  | rgb(247, 247, 248) (--surface-subtle) |  | 10px |  |  |  |
| 151 | `div.tlc > span.tlsic > svg.i14` (icon: Home01Icon) |  | 328,997 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 152 | `div.tlc > div.tlt > b` | Plan the 30-day check-in | 363,985 | 1037×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 153 | `div.tlc > div.tlt > span` | Onboarding | 363,1007 | 1037×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 154 | `div.tlc > span.tlwho > span.av.t-ocean` | AM | 1412,993 | 22×22 | Inter 9px/18px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 999px |  |  |  |
| 155 | `div.tlc > span.tlwho > span.tpn` | Anna Miller | 1440,995 | 69×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 156 | `div > div.tlc > span.tldt` | Fri 18 Dec | 1521,995 | 96×18 | Inter 13px/18px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 157 | `div.cu2 > div > div.tlc` |  | 272,1042 | 1360×64 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 12px | 12px 14px | 12px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px |
| 158 | `div > div.tlc > span.cb2` |  | 287,1064 | 20×20 |  |  |  | 1px solid rgb(180, 180, 186) (--border-strong) | 999px |  |  |  |
| 159 | `div > div.tlc > span.tlsic` |  | 319,1058 | 32×32 |  |  | rgb(247, 247, 248) (--surface-subtle) |  | 10px |  |  |  |
| 160 | `div.tlc > span.tlsic > svg.i14` (icon: File02Icon) |  | 328,1067 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 161 | `div.tlc > div.tlt > b` | Renew the work permit | 363,1055 | 1034×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 162 | `div.tlc > div.tlt > span` | Documents | 363,1077 | 1034×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 163 | `div.tlc > span.tlwho > span.av.t-ocean` | JT | 1409,1063 | 22×22 | Inter 9px/18px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 999px |  |  |  |
| 164 | `div.tlc > span.tlwho > span.tpn` | John Taylor | 1437,1065 | 72×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 165 | `div > div.tlc > span.tldt` | Mon 21 Dec | 1521,1065 | 96×18 | Inter 13px/18px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 166 | `div.cu2 > div > div.tlc` |  | 272,1112 | 1360×64 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 12px | 12px 14px | 12px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px |
| 167 | `div > div.tlc > span.cb2` |  | 287,1134 | 20×20 |  |  |  | 1px solid rgb(180, 180, 186) (--border-strong) | 999px |  |  |  |
| 168 | `div > div.tlc > span.tlsic` |  | 319,1128 | 32×32 |  |  | rgb(247, 247, 248) (--surface-subtle) |  | 10px |  |  |  |
| 169 | `div.tlc > span.tlsic > svg.i14` (icon: Home01Icon) |  | 328,1137 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 170 | `div.tlc > div.tlt > b` | Send the holiday schedule | 363,1125 | 906×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 171 | `div.tlc > div.tlt > span` | Onboarding | 363,1147 | 906×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 172 | `div.tlc > span.tlwho > span.av.t-plum` | MO | 1281,1133 | 22×22 | Inter 9px/18px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 999px |  |  |  |
| 173 | `div.tlc > span.tlwho > span.tpn` | Maximiliana Oberstrasse-Lindqvist | 1309,1135 | 200×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 174 | `div > div.tlc > span.tldt` | Wed 23 Dec | 1521,1135 | 96×18 | Inter 13px/18px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 175 | `div > div.tlh > span.tltag` | January 2027 | 272,1198 | 107×28 | Inter 13px/18px 600 | rgb(107, 107, 112) (--text-tertiary) |  |  | 999px | 0px 10px | 6px |  |
| 176 | `div.cu2 > div > div.tlc` |  | 272,1234 | 1360×64 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 12px | 12px 14px | 12px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px |
| 177 | `div > div.tlc > span.cb2` |  | 287,1256 | 20×20 |  |  |  | 1px solid rgb(180, 180, 186) (--border-strong) | 999px |  |  |  |
| 178 | `div > div.tlc > span.tlsic` |  | 319,1250 | 32×32 |  |  | rgb(247, 247, 248) (--surface-subtle) |  | 10px |  |  |  |
| 179 | `div.tlc > span.tlsic > svg.i14` (icon: Home01Icon) |  | 328,1259 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 180 | `div.tlc > div.tlt > b` | Book the 60-day check-in | 363,1247 | 906×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 181 | `div.tlc > div.tlt > span` | Onboarding | 363,1269 | 906×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 182 | `div.tlc > span.tlwho > span.av.t-plum` | MO | 1281,1255 | 22×22 | Inter 9px/18px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 999px |  |  |  |
| 183 | `div.tlc > span.tlwho > span.tpn` | Maximiliana Oberstrasse-Lindqvist | 1309,1257 | 200×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 184 | `div > div.tlc > span.tldt` | Fri 29 Jan | 1521,1257 | 96×18 | Inter 13px/18px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 185 | `div.cu2 > div > div.tlc` |  | 272,1304 | 1360×64 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 12px | 12px 14px | 12px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px |
| 186 | `div > div.tlc > span.cb2` |  | 287,1326 | 20×20 |  |  |  | 1px solid rgb(180, 180, 186) (--border-strong) | 999px |  |  |  |
| 187 | `div > div.tlc > span.tlsic` |  | 319,1320 | 32×32 |  |  | rgb(247, 247, 248) (--surface-subtle) |  | 10px |  |  |  |
| 188 | `div.tlc > span.tlsic > svg.i14` (icon: Home01Icon) |  | 328,1329 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 189 | `div.tlc > div.tlt > b` | Book the 60-day check-in | 363,1317 | 1037×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 190 | `div.tlc > div.tlt > span` | Onboarding | 363,1339 | 1037×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 191 | `div.tlc > span.tlwho > span.av.t-ocean` | AM | 1412,1325 | 22×22 | Inter 9px/18px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 999px |  |  |  |
| 192 | `div.tlc > span.tlwho > span.tpn` | Anna Miller | 1440,1327 | 69×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 193 | `div > div.tlc > span.tldt` | Fri 29 Jan | 1521,1327 | 96×18 | Inter 13px/18px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 194 | `div > div.tlh > span.tltag` | February 2027 | 272,1390 | 112×28 | Inter 13px/18px 600 | rgb(107, 107, 112) (--text-tertiary) |  |  | 999px | 0px 10px | 6px |  |
| 195 | `div.cu2 > div > div.tlc` |  | 272,1426 | 1360×64 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 12px | 12px 14px | 12px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px |
| 196 | `div > div.tlc > span.cb2` |  | 287,1448 | 20×20 |  |  |  | 1px solid rgb(180, 180, 186) (--border-strong) | 999px |  |  |  |
| 197 | `div > div.tlc > span.tlsic` |  | 319,1442 | 32×32 |  |  | rgb(247, 247, 248) (--surface-subtle) |  | 10px |  |  |  |
| 198 | `div.tlc > span.tlsic > svg.i14` (icon: Home01Icon) |  | 328,1451 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 199 | `div.tlc > div.tlt > b` | Book the 90-day check-in | 363,1439 | 906×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 200 | `div.tlc > div.tlt > span` | Onboarding | 363,1461 | 906×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 201 | `div.tlc > span.tlwho > span.av.t-plum` | MO | 1281,1447 | 22×22 | Inter 9px/18px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 999px |  |  |  |
| 202 | `div.tlc > span.tlwho > span.tpn` | Maximiliana Oberstrasse-Lindqvist | 1309,1449 | 200×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 203 | `div > div.tlc > span.tldt` | Mon 22 Feb | 1521,1449 | 96×18 | Inter 13px/18px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 204 | `div.cu2 > div > div` | That’s everything planned. | 272,1496 | 1360×78 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 20px 8px 40px |  |  |
