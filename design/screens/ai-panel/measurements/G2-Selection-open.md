# 4-ai-panel / G2-Selection-open

Board title: G2 · “Ask noddo” on a selection: the panel slides out from the right with “About: 3 people selected” and ideas that fit them

Rendered at 1710×1112 (the board frame). x/y are page pixels from the top-left of the frame; the sidebar is left out (see 1-sidebar). Colours are rgb with the token they resolve to. Picture: `images/G2-Selection-open.png`, 2×: `renders-2x/G2-Selection-open@2x.png`.

| # | element | text | x,y | w×h | font | colour | background | border | radius | padding | gap | shadow |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `main.mn` |  | 240,0 | 990×1112 |  |  | rgb(255, 255, 255) (--surface-card) |  |  | 32px 32px 0px |  |  |
| 2 | `div.pg-h > div.tt > h1` | People | 272,33 | 244×32 | Inter Tight 24px/32px 600 ls -0.48px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 3 | `div.pg-h > div.tt > p` | Everyone at Acme, past and present. | 272,67 | 244×20 | Inter 14px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 4 | `main.mn > div.pg-h > button.btn.sec` | Export | 965,42 | 96×36 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 14px | 6px |  |
| 5 | `div.pg-h > button.btn.sec > svg.i16` (icon: Download04Icon) |  | 980,52 | 16×16 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 6 | `main.mn > div.pg-h > button.btn.pri` | Add person | 1068,42 | 130×36 | Inter 14px/20px 500 | rgb(255, 255, 255) (--text-inverse) | rgb(110, 22, 48) (--accent) | 1px solid rgb(110, 22, 48) (--accent) | 8px | 0px 14px | 6px |  |
| 7 | `div.pg-h > button.btn.pri > svg.i16` (icon: AddIcon) |  | 1083,52 | 16×16 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
| 8 | `main.mn > div.tb > div.srch` |  | 272,112 | 260×36 |  |  |  | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 12px | 8px |  |
| 9 | `div.tb > div.srch > svg.i16` (icon: SearchIcon) |  | 285,122 | 16×16 |  | rgb(156, 156, 163) (--text-disabled) stroke 1.75 |  |  |  |  |  |  |
| 10 | `div.tb > div.srch > span` | Search | 309,120 | 46×20 | Inter 14px/20px 400 | rgb(156, 156, 163) (--text-disabled) |  |  |  |  |  |  |
| 11 | `main.mn > div.tb > button.btn.sec` | Filter | 540,112 | 86×36 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 14px | 6px |  |
| 12 | `div.tb > button.btn.sec > svg.i16` (icon: FilterHorizontalIcon) |  | 555,122 | 16×16 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 13 | `main.mn > div.tb > span.cnt` | 20 people | 1136,120 | 62×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 14 | `main.mn > div.selbar` |  | 272,164 | 926×48 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(234, 234, 236) (--border-divider) | 10px | 0px 8px 0px 14px | 4px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px |
| 15 | `main.mn > div.selbar > span.cb.on` |  | 287,180 | 16×16 |  |  | rgb(110, 22, 48) (--accent) | 1px solid rgb(110, 22, 48) (--accent) | 4px |  |  |  |
| 16 | `div.selbar > span.cb.on > svg.i12` (icon: Tick02Icon) |  | 289,182 | 12×12 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
| 17 | `main.mn > div.selbar > b` | 3 selected | 313,178 | 70×20 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 18 | `main.mn > div.selbar > button.btn.gh.sm` | Send email | 395,172 | 112×32 | Inter 13px/20px 500 | rgb(69, 69, 74) (--text-secondary) |  | 1px solid rgba(0, 0, 0, 0) | 8px | 0px 10px | 6px |  |
| 19 | `div.selbar > button.btn.gh.sm > svg.i16` (icon: MailIcon) |  | 406,180 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 20 | `main.mn > div.selbar > button.btn.gh.sm` | Export | 512,172 | 85×32 | Inter 13px/20px 500 | rgb(69, 69, 74) (--text-secondary) |  | 1px solid rgba(0, 0, 0, 0) | 8px | 0px 10px | 6px |  |
| 21 | `div.selbar > button.btn.gh.sm > svg.i16` (icon: Download04Icon) |  | 523,180 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 22 | `main.mn > div.selbar > button.btn.gh.sm` | Add to a process | 600,172 | 149×32 | Inter 13px/20px 500 | rgb(69, 69, 74) (--text-secondary) |  | 1px solid rgba(0, 0, 0, 0) | 8px | 0px 10px | 6px |  |
| 23 | `div.selbar > button.btn.gh.sm > svg.i16` (icon: Calendar03Icon) |  | 611,180 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 24 | `main.mn > div.selbar > span.vr` |  | 757,178 | 1×20 |  |  | rgb(234, 234, 236) (--border-divider) |  |  |  |  |  |
| 25 | `main.mn > div.selbar > button.btn.gh.sm.acc` | Ask noddo | 766,172 | 111×32 | Inter 13px/20px 500 | rgb(110, 22, 48) (--accent) |  | 1px solid rgba(0, 0, 0, 0) | 8px | 0px 10px | 6px |  |
| 26 | `div.selbar > button.btn.gh.sm.acc > svg.i16` (icon: AiMagicIcon) |  | 777,180 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 27 | `main.mn > div.selbar > button.ib` |  | 1157,172 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 28 | `div.selbar > button.ib > svg.i16` (icon: CancelIcon) |  | 1165,180 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 29 | `main.mn > div.pl > div.ph` |  | 272,220 | 926×36 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 30 | `div.pl > div.ph > span.c-name` | Name | 272,230 | 204×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px 0px 0px | 10px |  |
| 31 | `div.pl > div.ph > span.c-job` | Job title | 476,230 | 158×16 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 32 | `div.pl > div.ph > span.c-team` | Team | 635,230 | 108×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px 0px 0px |  |  |
| 33 | `div.pl > div.ph > span.c-office` | Office | 743,230 | 108×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px 0px 0px |  |  |
| 34 | `div.pl > div.ph > span.c-mgr` | Manager | 851,230 | 136×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px 0px 0px |  |  |
| 35 | `div.pl > div.ph > span.c-start` | Start date | 987,230 | 112×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px 0px 0px |  |  |
| 36 | `div.pl > div.ph > span.c-status` | Status | 1100,230 | 98×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px 0px 0px |  |  |
| 37 | `main.mn > div.pl > div.pr` |  | 272,256 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 38 | `div.pr > span.c-name > span.cb` |  | 272,270 | 16×16 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(201, 201, 206) (--illustration-support) | 4px |  |  |  |
| 39 | `div.pr > span.c-name > span.av.a24.t-ocean` | MA | 298,266 | 24×24 | Inter 10px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 9999px |  |  |  |
| 40 | `div.pr > span.c-name > b` | Meryem Alaoui | 332,268 | 101×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 41 | `div.pl > div.pr > span.c-job` | Senior product designer | 476,268 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 42 | `div.pl > div.pr > span.c-team` | Design | 635,268 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 43 | `div.pl > div.pr > span.c-office` | Vilnius | 743,268 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 44 | `div.pl > div.pr > span.c-mgr` | Karen Andersen | 851,268 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 45 | `div.pl > div.pr > span.c-start` | 3 Feb 2021 | 987,268 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 46 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,266 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 47 | `main.mn > div.pl > div.pr` |  | 272,300 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 48 | `div.pr > span.c-name > span.cb` |  | 272,314 | 16×16 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(201, 201, 206) (--illustration-support) | 4px |  |  |  |
| 49 | `div.pr > span.c-name > span.av.a24.t-plum` | KA | 298,310 | 24×24 | Inter 10px/20px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 9999px |  |  |  |
| 50 | `div.pr > span.c-name > b` | Karen Andersen | 332,312 | 108×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 51 | `div.pl > div.pr > span.c-job` | Head of people | 476,312 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 52 | `div.pl > div.pr > span.c-team` | People | 635,312 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 53 | `div.pl > div.pr > span.c-office` | Vilnius | 743,312 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 54 | `div.pl > div.pr > span.c-mgr.em` | — | 851,312 | 136×20 | Inter 14px/20px 400 | rgb(156, 156, 163) (--text-disabled) |  |  |  | 0px 12px 0px 0px |  |  |
| 55 | `div.pl > div.pr > span.c-start` | 12 Jan 2019 | 987,312 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 56 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,310 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 57 | `main.mn > div.pl > div.pr` |  | 272,344 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 58 | `div.pr > span.c-name > span.cb` |  | 272,358 | 16×16 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(201, 201, 206) (--illustration-support) | 4px |  |  |  |
| 59 | `div.pr > span.c-name > span.av.a24.t-teal` | LB | 298,354 | 24×24 | Inter 10px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 9999px |  |  |  |
| 60 | `div.pr > span.c-name > b` | Lucija Babić | 332,356 | 81×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 61 | `div.pl > div.pr > span.c-job` | Backend engineer | 476,356 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 62 | `div.pl > div.pr > span.c-team` | Platform | 635,356 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 63 | `div.pl > div.pr > span.c-office` | Zagreb | 743,356 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 64 | `div.pl > div.pr > span.c-mgr` | Thijs Jansen | 851,356 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 65 | `div.pl > div.pr > span.c-start` | 6 Sep 2022 | 987,356 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 66 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,354 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 67 | `main.mn > div.pl > div.pr` |  | 272,388 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 68 | `div.pr > span.c-name > span.cb` |  | 272,402 | 16×16 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(201, 201, 206) (--illustration-support) | 4px |  |  |  |
| 69 | `div.pr > span.c-name > span.av.a24.t-bronze` | AB | 298,398 | 24×24 | Inter 10px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 9999px |  |  |  |
| 70 | `div.pr > span.c-name > b` | Anouk Bakker | 332,400 | 93×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 71 | `div.pl > div.pr > span.c-job` | Account executive | 476,400 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 72 | `div.pl > div.pr > span.c-team` | Sales | 635,400 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 73 | `div.pl > div.pr > span.c-office` | Amsterdam | 743,400 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 74 | `div.pl > div.pr > span.c-mgr` | Priya Iyer | 851,400 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 75 | `div.pl > div.pr > span.c-start` | 1 Mar 2023 | 987,400 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 76 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,398 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 77 | `main.mn > div.pl > div.pr` |  | 272,432 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 78 | `div.pr > span.c-name > span.cb` |  | 272,446 | 16×16 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(201, 201, 206) (--illustration-support) | 4px |  |  |  |
| 79 | `div.pr > span.c-name > span.av.a24.t-ocean` | UB | 298,442 | 24×24 | Inter 10px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 9999px |  |  |  |
| 80 | `div.pr > span.c-name > b` | Urs Baumann | 332,444 | 90×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 81 | `div.pl > div.pr > span.c-job` | Finance lead | 476,444 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 82 | `div.pl > div.pr > span.c-team` | Finance | 635,444 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 83 | `div.pl > div.pr > span.c-office` | Zurich | 743,444 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 84 | `div.pl > div.pr > span.c-mgr` | Karen Andersen | 851,444 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 85 | `div.pl > div.pr > span.c-start` | 15 May 2020 | 987,444 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 86 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,442 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 87 | `main.mn > div.pl > div.pr` |  | 272,476 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 88 | `div.pr > span.c-name > span.cb` |  | 272,490 | 16×16 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(201, 201, 206) (--illustration-support) | 4px |  |  |  |
| 89 | `div.pr > span.c-name > span.av.a24.t-plum` | AB | 298,486 | 24×24 | Inter 10px/20px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 9999px |  |  |  |
| 90 | `div.pr > span.c-name > b` | Amel Belkacem | 332,488 | 103×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 91 | `div.pl > div.pr > span.c-job` | QA engineer | 476,488 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 92 | `div.pl > div.pr > span.c-team` | Platform | 635,488 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 93 | `div.pl > div.pr > span.c-office` | Remote | 743,488 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 94 | `div.pl > div.pr > span.c-mgr` | Thijs Jansen | 851,488 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 95 | `div.pl > div.pr > span.c-start` | 4 Apr 2024 | 987,488 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 96 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,486 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 97 | `main.mn > div.pl > div.pr` |  | 272,520 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 98 | `div.pr > span.c-name > span.cb` |  | 272,534 | 16×16 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(201, 201, 206) (--illustration-support) | 4px |  |  |  |
| 99 | `div.pr > span.c-name > span.av.a24.t-teal` | TC | 298,530 | 24×24 | Inter 10px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 9999px |  |  |  |
| 100 | `div.pr > span.c-name > b` | Tanvir Chowdhury | 332,532 | 122×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 101 | `div.pl > div.pr > span.c-job` | Frontend engineer | 476,532 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 102 | `div.pl > div.pr > span.c-team` | Web App Squad | 635,532 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 103 | `div.pl > div.pr > span.c-office` | Vilnius | 743,532 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 104 | `div.pl > div.pr > span.c-mgr` | Kavindi Fernando | 851,532 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 105 | `div.pl > div.pr > span.c-start` | 9 Oct 2023 | 987,532 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 106 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,530 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 107 | `main.mn > div.pl > div.pr` |  | 272,564 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 108 | `div.pr > span.c-name > span.cb` |  | 272,578 | 16×16 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(201, 201, 206) (--illustration-support) | 4px |  |  |  |
| 109 | `div.pr > span.c-name > span.av.a24.t-bronze` | FC | 298,574 | 24×24 | Inter 10px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 9999px |  |  |  |
| 110 | `div.pr > span.c-name > b` | Francesca Conti | 332,576 | 109×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 111 | `div.pl > div.pr > span.c-job` | Office manager | 476,576 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 112 | `div.pl > div.pr > span.c-team` | People | 635,576 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 113 | `div.pl > div.pr > span.c-office` | Vilnius | 743,576 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 114 | `div.pl > div.pr > span.c-mgr` | Karen Andersen | 851,576 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 115 | `div.pl > div.pr > span.c-start` | 2 Nov 2020 | 987,576 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 116 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,574 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 117 | `main.mn > div.pl > div.pr` |  | 272,608 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 118 | `div.pr > span.c-name > span.cb` |  | 272,622 | 16×16 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(201, 201, 206) (--illustration-support) | 4px |  |  |  |
| 119 | `div.pr > span.c-name > span.av.a24.t-ocean` | KF | 298,618 | 24×24 | Inter 10px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 9999px |  |  |  |
| 120 | `div.pr > span.c-name > b` | Kavindi Fernando | 332,620 | 117×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 121 | `div.pl > div.pr > span.c-job` | Engineering manager | 476,620 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 122 | `div.pl > div.pr > span.c-team` | Web App Squad | 635,620 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 123 | `div.pl > div.pr > span.c-office` | Vilnius | 743,620 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 124 | `div.pl > div.pr > span.c-mgr` | Thijs Jansen | 851,620 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 125 | `div.pl > div.pr > span.c-start` | 17 Jun 2021 | 987,620 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 126 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,618 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 127 | `main.mn > div.pl > div.pr.sel` |  | 272,652 | 926×44 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 128 | `div.pr.sel > span.c-name > span.cb.on` |  | 272,666 | 16×16 |  |  | rgb(110, 22, 48) (--accent) | 1px solid rgb(110, 22, 48) (--accent) | 4px |  |  |  |
| 129 | `span.c-name > span.cb.on > svg.i12` (icon: Tick02Icon) |  | 274,668 | 12×12 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
| 130 | `div.pr.sel > span.c-name > span.av.a24.t-plum` | RJ | 298,662 | 24×24 | Inter 10px/20px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 9999px |  |  |  |
| 131 | `div.pr.sel > span.c-name > b` | Rūta Jonaitė | 332,664 | 83×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 132 | `div.pl > div.pr.sel > span.c-job` | Product designer | 476,664 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 133 | `div.pl > div.pr.sel > span.c-team` | Design | 635,664 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 134 | `div.pl > div.pr.sel > span.c-office` | Vilnius | 743,664 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 135 | `div.pl > div.pr.sel > span.c-mgr` | Meryem Alaoui | 851,664 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 136 | `div.pl > div.pr.sel > span.c-start` | 22 Jun 2023 | 987,664 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 137 | `div.pr.sel > span.c-status > span.pill.p-ok` | Active | 1100,662 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 138 | `main.mn > div.pl > div.pr` |  | 272,696 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 139 | `div.pr > span.c-name > span.cb` |  | 272,710 | 16×16 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(201, 201, 206) (--illustration-support) | 4px |  |  |  |
| 140 | `div.pr > span.c-name > span.av.a24.t-teal` | JK | 298,706 | 24×24 | Inter 10px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 9999px |  |  |  |
| 141 | `div.pr > span.c-name > b` | Jonas Kim | 332,708 | 70×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 142 | `div.pl > div.pr > span.c-job` | Data analyst | 476,708 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 143 | `div.pl > div.pr > span.c-team` | Finance | 635,708 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 144 | `div.pl > div.pr > span.c-office` | Remote | 743,708 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 145 | `div.pl > div.pr > span.c-mgr` | Urs Baumann | 851,708 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 146 | `div.pl > div.pr > span.c-start` | 1 Dec 2026 | 987,708 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 147 | `div.pr > span.c-status > span.pill.p-sch` | Starts 1 Dec | 1100,706 | 88×24 | Inter 12px/16px 500 | rgb(11, 82, 87) (--status-scheduled-text) | rgb(227, 243, 243) (--status-scheduled-bg) |  | 9999px | 0px 10px |  |  |
| 148 | `main.mn > div.pl > div.pr` |  | 272,740 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 149 | `div.pr > span.c-name > span.cb` |  | 272,754 | 16×16 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(201, 201, 206) (--illustration-support) | 4px |  |  |  |
| 150 | `div.pr > span.c-name > span.av.a24.t-bronze` | LN | 298,750 | 24×24 | Inter 10px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 9999px |  |  |  |
| 151 | `div.pr > span.c-name > b` | Lena Novak | 332,752 | 79×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 152 | `div.pl > div.pr > span.c-job` | People partner | 476,752 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 153 | `div.pl > div.pr > span.c-team` | People | 635,752 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 154 | `div.pl > div.pr > span.c-office` | Vilnius | 743,752 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 155 | `div.pl > div.pr > span.c-mgr` | Karen Andersen | 851,752 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 156 | `div.pl > div.pr > span.c-start` | 8 Aug 2022 | 987,752 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 157 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,750 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 158 | `main.mn > div.pl > div.pr` |  | 272,784 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 159 | `div.pr > span.c-name > span.cb` |  | 272,798 | 16×16 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(201, 201, 206) (--illustration-support) | 4px |  |  |  |
| 160 | `div.pr > span.c-name > span.av.a24.t-ocean` | TP | 298,794 | 24×24 | Inter 10px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 9999px |  |  |  |
| 161 | `div.pr > span.c-name > b` | Tomas Petrauskas | 332,796 | 123×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 162 | `div.pl > div.pr > span.c-job` | Support specialist | 476,796 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 163 | `div.pl > div.pr > span.c-team` | Support | 635,796 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 164 | `div.pl > div.pr > span.c-office` | Kaunas | 743,796 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 165 | `div.pl > div.pr > span.c-mgr` | Álvaro Fernández | 851,796 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 166 | `div.pl > div.pr > span.c-start` | 14 Feb 2024 | 987,796 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 167 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,794 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 168 | `main.mn > div.pl > div.pr.sel` |  | 272,828 | 926×44 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 169 | `div.pr.sel > span.c-name > span.cb.on` |  | 272,842 | 16×16 |  |  | rgb(110, 22, 48) (--accent) | 1px solid rgb(110, 22, 48) (--accent) | 4px |  |  |  |
| 170 | `span.c-name > span.cb.on > svg.i12` (icon: Tick02Icon) |  | 274,844 | 12×12 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
| 171 | `div.pr.sel > span.c-name > span.av.a24.t-plum` | IR | 298,838 | 24×24 | Inter 10px/20px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 9999px |  |  |  |
| 172 | `div.pr.sel > span.c-name > b` | Inga Ruiz | 332,840 | 61×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 173 | `div.pl > div.pr.sel > span.c-job` | Content designer | 476,840 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 174 | `div.pl > div.pr.sel > span.c-team` | Design | 635,840 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 175 | `div.pl > div.pr.sel > span.c-office` | Madrid | 743,840 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 176 | `div.pl > div.pr.sel > span.c-mgr` | Meryem Alaoui | 851,840 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 177 | `div.pl > div.pr.sel > span.c-start` | 5 Jan 2022 | 987,840 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 178 | `div.pr.sel > span.c-status > span.pill.p-ok` | Active | 1100,838 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 179 | `main.mn > div.pl > div.pr` |  | 272,872 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 180 | `div.pr > span.c-name > span.cb` |  | 272,886 | 16×16 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(201, 201, 206) (--illustration-support) | 4px |  |  |  |
| 181 | `div.pr > span.c-name > span.av.a24.t-teal` | MV | 298,882 | 24×24 | Inter 10px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 9999px |  |  |  |
| 182 | `div.pr > span.c-name > b` | Marius Vaitkus | 332,884 | 99×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 183 | `div.pl > div.pr > span.c-job` | Mobile engineer | 476,884 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 184 | `div.pl > div.pr > span.c-team` | Web App Squad | 635,884 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 185 | `div.pl > div.pr > span.c-office` | Vilnius | 743,884 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 186 | `div.pl > div.pr > span.c-mgr` | Kavindi Fernando | 851,884 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 187 | `div.pl > div.pr > span.c-start` | 11 Jul 2022 | 987,884 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 188 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,882 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 189 | `main.mn > div.pl > div.pr` |  | 272,916 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 190 | `div.pr > span.c-name > span.cb` |  | 272,930 | 16×16 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(201, 201, 206) (--illustration-support) | 4px |  |  |  |
| 191 | `div.pr > span.c-name > span.av.a24.t-bronze` | PI | 298,926 | 24×24 | Inter 10px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 9999px |  |  |  |
| 192 | `div.pr > span.c-name > b` | Priya Iyer | 332,928 | 63×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 193 | `div.pl > div.pr > span.c-job` | Sales manager | 476,928 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 194 | `div.pl > div.pr > span.c-team` | Sales | 635,928 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 195 | `div.pl > div.pr > span.c-office` | London | 743,928 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 196 | `div.pl > div.pr > span.c-mgr` | Karen Andersen | 851,928 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 197 | `div.pl > div.pr > span.c-start` | 20 Sep 2021 | 987,928 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 198 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,926 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 199 | `main.mn > div.pl > div.pr` |  | 272,960 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 200 | `div.pr > span.c-name > span.cb` |  | 272,974 | 16×16 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(201, 201, 206) (--illustration-support) | 4px |  |  |  |
| 201 | `div.pr > span.c-name > span.av.a24.t-ocean` | TJ | 298,970 | 24×24 | Inter 10px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 9999px |  |  |  |
| 202 | `div.pr > span.c-name > b` | Thijs Jansen | 332,972 | 85×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 203 | `div.pl > div.pr > span.c-job` | DevOps engineer | 476,972 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 204 | `div.pl > div.pr > span.c-team` | Platform | 635,972 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 205 | `div.pl > div.pr > span.c-office` | Amsterdam | 743,972 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 206 | `div.pl > div.pr > span.c-mgr` | Karen Andersen | 851,972 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 207 | `div.pl > div.pr > span.c-start` | 3 Mar 2020 | 987,972 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 208 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,970 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 209 | `main.mn > div.pl > div.pr.sel` |  | 272,1004 | 926×44 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 210 | `div.pr.sel > span.c-name > span.cb.on` |  | 272,1018 | 16×16 |  |  | rgb(110, 22, 48) (--accent) | 1px solid rgb(110, 22, 48) (--accent) | 4px |  |  |  |
| 211 | `span.c-name > span.cb.on > svg.i12` (icon: Tick02Icon) |  | 274,1020 | 12×12 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
| 212 | `div.pr.sel > span.c-name > span.av.a24.t-plum` | EY | 298,1014 | 24×24 | Inter 10px/20px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 9999px |  |  |  |
| 213 | `div.pr.sel > span.c-name > b` | Elif Yılmaz | 332,1016 | 69×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 214 | `div.pl > div.pr.sel > span.c-job` | Designer | 476,1016 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 215 | `div.pl > div.pr.sel > span.c-team` | Design | 635,1016 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 216 | `div.pl > div.pr.sel > span.c-office` | Remote | 743,1016 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 217 | `div.pl > div.pr.sel > span.c-mgr` | Meryem Alaoui | 851,1016 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 218 | `div.pl > div.pr.sel > span.c-start` | 16 Oct 2025 | 987,1016 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 219 | `div.pr.sel > span.c-status > span.pill.p-ok` | Active | 1100,1014 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 220 | `main.mn > div.pl > div.pr` |  | 272,1048 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 221 | `div.pr > span.c-name > span.cb` |  | 272,1062 | 16×16 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(201, 201, 206) (--illustration-support) | 4px |  |  |  |
| 222 | `div.pr > span.c-name > span.av.a24.t-teal` | ÁF | 298,1058 | 24×24 | Inter 10px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 9999px |  |  |  |
| 223 | `div.pr > span.c-name > b` | Álvaro Fernández | 332,1060 | 118×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 224 | `div.pl > div.pr > span.c-job` | Customer success | 476,1060 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 225 | `div.pl > div.pr > span.c-team` | Support | 635,1060 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 226 | `div.pl > div.pr > span.c-office` | Madrid | 743,1060 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 227 | `div.pl > div.pr > span.c-mgr` | Karen Andersen | 851,1060 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 228 | `div.pl > div.pr > span.c-start` | 7 Jan 2021 | 987,1060 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 229 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,1058 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 230 | `main.mn > div.pl > div.pr` |  | 272,1092 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 231 | `div.pr > span.c-name > span.cb` |  | 272,1106 | 16×16 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(201, 201, 206) (--illustration-support) | 4px |  |  |  |
| 232 | `div.pr > span.c-name > span.av.a24.t-bronze` | SA | 298,1102 | 24×24 | Inter 10px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 9999px |  |  |  |
| 233 | `div.pr > span.c-name > b` | Sana Ahmed | 332,1104 | 85×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 234 | `div.pl > div.pr > span.c-job` | Backend engineer | 476,1104 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 235 | `div.pl > div.pr > span.c-team` | Platform | 635,1104 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 236 | `div.pl > div.pr > span.c-office` | Vilnius | 743,1104 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 237 | `div.pl > div.pr > span.c-mgr` | Thijs Jansen | 851,1104 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 238 | `div.pl > div.pr > span.c-start` | 26 May 2025 | 987,1104 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 239 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,1102 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 240 | `aside.ap.dock2.p4` |  | 1230,0 | 480×1112 |  |  | rgb(255, 255, 255) (--surface-card) | T 0 | R 0 | B 0 | L 1px solid rgb(234, 234, 236) (--border-divider) |  |  |  |  |
| 241 | `aside.ap.dock2.p4 > div.eh-tab` |  | 1201,516 | 30×80 |  |  | rgb(246, 241, 243) | T 1px solid rgb(235, 221, 226) | R 0 | B 1px solid rgb(235, 221, 226) | L 1px solid rgb(235, 221, 226) | 40px 0px 0px 40px | 0px 0px 0px 4px |  |  |
| 242 | `aside.ap.dock2.p4 > div.eh-tab > svg` (icon: ArrowRightIcon) |  | 1211,548 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 243 | `aside.ap.dock2.p4 > div.aph.p4` |  | 1231,0 | 479×56 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px 0px 20px | 4px |  |
| 244 | `aside.ap.dock2.p4 > div.aph.p4 > svg.i20.spk` (icon: AiMagicIcon) |  | 1251,18 | 20×20 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 245 | `aside.ap.dock2.p4 > div.aph.p4 > b.ttl` | New chat | 1281,17 | 297×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 246 | `aside.ap.dock2.p4 > div.aph.p4 > button.ib` |  | 1582,10 | 36×36 |  |  |  |  | 8px | 1px 6px |  |  |
| 247 | `div.aph.p4 > button.ib > svg.i20` (icon: HistoryIcon) |  | 1590,18 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 248 | `aside.ap.dock2.p4 > div.aph.p4 > button.ib` |  | 1622,10 | 36×36 |  |  |  |  | 8px | 1px 6px |  |  |
| 249 | `div.aph.p4 > button.ib > svg.i20` (icon: BubbleChatAddIcon) |  | 1630,18 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 250 | `aside.ap.dock2.p4 > div.aph.p4 > button.ib` |  | 1662,10 | 36×36 |  |  |  |  | 8px | 1px 6px |  |  |
| 251 | `div.aph.p4 > button.ib > svg.i20` (icon: ArrowUpRightIcon) |  | 1670,18 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 252 | `div.msgs.p4.empty4 > div.p4start > span.sbig` |  | 1255,732 | 56×56 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 16px |  |  |  |
| 253 | `div.p4start > span.sbig > svg.i32` (icon: AiMagicIcon) |  | 1267,744 | 32×32 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 254 | `div.msgs.p4.empty4 > div.p4start > h2` | What should noddo do with these 3 people? | 1255,804 | 431×60 | Inter Tight 22px/30px 600 ls -0.22px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 255 | `div.msgs.p4.empty4 > div.p4start > p` | noddo works only with the people you selected. | 1255,868 | 316×20 | Inter 14px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 256 | `div.p4start > div.sugg.p4c > button.chip` | When were they last reviewed? | 1255,904 | 219×32 | Inter 13px/normal 500 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(218, 218, 223) (--border-field) | 9999px | 0px 12px |  |  |
| 257 | `div.p4start > div.sugg.p4c > button.chip` | Who is their manager? | 1482,904 | 165×32 | Inter 13px/normal 500 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(218, 218, 223) (--border-field) | 9999px | 0px 12px |  |  |
| 258 | `div.p4start > div.sugg.p4c > button.chip` | Compare their time off this year | 1255,944 | 222×32 | Inter 13px/normal 500 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(218, 218, 223) (--border-field) | 9999px | 0px 12px |  |  |
| 259 | `aside.ap.dock2.p4 > div.apf > div.aib.p4` |  | 1247,1008 | 447×88 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(218, 218, 223) (--border-field) | 18px | 8px 8px 8px 14px |  |  |
| 260 | `div.aib.p4 > div.row1 > span.ctx` | About: 3 people selected | 1262,1017 | 173×24 | Inter 12px/16px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 6px | 0px 6px 0px 8px | 4px |  |
| 261 | `span.ctx > span.x > svg.i12` (icon: CancelIcon) |  | 1417,1023 | 12×12 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 262 | `div.aib.p4 > div.row2 > svg.i20.spk` (icon: AiMagicIcon) |  | 1262,1057 | 20×20 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 263 | `div.aib.p4 > div.row2 > span.plc` | Ask, search or tell noddo what to do | 1292,1057 | 238×20 | Inter 14px/20px 400 | rgb(156, 156, 163) (--text-disabled) |  |  |  |  |  |  |
| 264 | `div.aib.p4 > div.row2 > button.ib40` |  | 1550,1047 | 40×40 |  |  |  |  | 12px | 1px 6px |  |  |
| 265 | `div.row2 > button.ib40 > svg.i20` (icon: AddIcon) |  | 1560,1057 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 266 | `div.aib.p4 > div.row2 > button.ib40` |  | 1600,1047 | 40×40 |  |  |  |  | 12px | 1px 6px |  |  |
| 267 | `div.row2 > button.ib40 > svg.i20` (icon: MicIcon) |  | 1610,1057 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 268 | `div.aib.p4 > div.row2 > button.send` |  | 1650,1047 | 40×40 |  |  | rgb(110, 22, 48) (--accent) |  | 12px | 1px 6px |  |  |
| 269 | `div.row2 > button.send > svg.i20` (icon: ArrowUp02Icon) |  | 1660,1057 | 20×20 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
