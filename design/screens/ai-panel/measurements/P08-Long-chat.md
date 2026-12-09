# 4-ai-panel / P08-Long-chat

Board title: P08 · A long chat, scrolled up: the text fades out above the box, and a round arrow takes you back to the latest message

Rendered at 1710×1112 (the board frame). x/y are page pixels from the top-left of the frame; the sidebar is left out (see 1-sidebar). Colours are rgb with the token they resolve to. Picture: `images/P08-Long-chat.png`, 2×: `renders-2x/P08-Long-chat@2x.png`.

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
| 14 | `main.mn > div.pl > div.ph` |  | 272,164 | 926×36 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 15 | `div.pl > div.ph > span.c-name` | Name | 272,174 | 204×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px 0px 0px | 10px |  |
| 16 | `div.pl > div.ph > span.c-job` | Job title | 476,174 | 158×16 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 17 | `div.pl > div.ph > span.c-team` | Team | 635,174 | 108×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px 0px 0px |  |  |
| 18 | `div.pl > div.ph > span.c-office` | Office | 743,174 | 108×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px 0px 0px |  |  |
| 19 | `div.pl > div.ph > span.c-mgr` | Manager | 851,174 | 136×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px 0px 0px |  |  |
| 20 | `div.pl > div.ph > span.c-start` | Start date | 987,174 | 112×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px 0px 0px |  |  |
| 21 | `div.pl > div.ph > span.c-status` | Status | 1100,174 | 98×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px 0px 0px |  |  |
| 22 | `main.mn > div.pl > div.pr` |  | 272,200 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 23 | `div.pr > span.c-name > span.av.a24.t-ocean` | SW | 272,210 | 24×24 | Inter 10px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 9999px |  |  |  |
| 24 | `div.pr > span.c-name > b` | Sarah Wilson | 306,212 | 88×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 25 | `div.pl > div.pr > span.c-job` | Head of design | 476,212 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 26 | `div.pl > div.pr > span.c-team` | Design | 635,212 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 27 | `div.pl > div.pr > span.c-office` | London | 743,212 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 28 | `div.pl > div.pr > span.c-mgr` | Mark Davis | 851,212 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 29 | `div.pl > div.pr > span.c-start` | 3 Feb 2021 | 987,212 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 30 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,210 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 31 | `main.mn > div.pl > div.pr` |  | 272,244 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 32 | `div.pr > span.c-name > span.av.a24.t-plum` | MD | 272,254 | 24×24 | Inter 10px/20px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 9999px |  |  |  |
| 33 | `div.pr > span.c-name > b` | Mark Davis | 306,256 | 75×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 34 | `div.pl > div.pr > span.c-job` | Head of people | 476,256 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 35 | `div.pl > div.pr > span.c-team` | People | 635,256 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 36 | `div.pl > div.pr > span.c-office` | London | 743,256 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 37 | `div.pl > div.pr > span.c-mgr.em` | — | 851,256 | 136×20 | Inter 14px/20px 400 | rgb(156, 156, 163) (--text-disabled) |  |  |  | 0px 12px 0px 0px |  |  |
| 38 | `div.pl > div.pr > span.c-start` | 12 Jan 2019 | 987,256 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 39 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,254 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 40 | `main.mn > div.pl > div.pr` |  | 272,288 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 41 | `div.pr > span.c-name > span.av.a24.t-teal` | PB | 272,298 | 24×24 | Inter 10px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 9999px |  |  |  |
| 42 | `div.pr > span.c-name > b` | Peter Brown | 306,300 | 82×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 43 | `div.pl > div.pr > span.c-job` | Backend engineer | 476,300 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 44 | `div.pl > div.pr > span.c-team` | Platform | 635,300 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 45 | `div.pl > div.pr > span.c-office` | Berlin | 743,300 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 46 | `div.pl > div.pr > span.c-mgr` | Chris Baker | 851,300 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 47 | `div.pl > div.pr > span.c-start` | 6 Sep 2022 | 987,300 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 48 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,298 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 49 | `main.mn > div.pl > div.pr` |  | 272,332 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 50 | `div.pr > span.c-name > span.av.a24.t-bronze` | OW | 272,342 | 24×24 | Inter 10px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 9999px |  |  |  |
| 51 | `div.pr > span.c-name > b` | Olivia White | 306,344 | 80×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 52 | `div.pl > div.pr > span.c-job` | Account executive | 476,344 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 53 | `div.pl > div.pr > span.c-team` | Sales | 635,344 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 54 | `div.pl > div.pr > span.c-office` | Amsterdam | 743,344 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 55 | `div.pl > div.pr > span.c-mgr` | Grace Allen | 851,344 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 56 | `div.pl > div.pr > span.c-start` | 1 Mar 2023 | 987,344 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 57 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,342 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 58 | `main.mn > div.pl > div.pr` |  | 272,376 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 59 | `div.pr > span.c-name > span.av.a24.t-ocean` | JM | 272,386 | 24×24 | Inter 10px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 9999px |  |  |  |
| 60 | `div.pr > span.c-name > b` | John Miller | 306,388 | 74×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 61 | `div.pl > div.pr > span.c-job` | Finance lead | 476,388 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 62 | `div.pl > div.pr > span.c-team` | Finance | 635,388 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 63 | `div.pl > div.pr > span.c-office` | London | 743,388 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 64 | `div.pl > div.pr > span.c-mgr` | Mark Davis | 851,388 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 65 | `div.pl > div.pr > span.c-start` | 15 May 2020 | 987,388 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 66 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,386 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 67 | `main.mn > div.pl > div.pr` |  | 272,420 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 68 | `div.pr > span.c-name > span.av.a24.t-plum` | TC | 272,430 | 24×24 | Inter 10px/20px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 9999px |  |  |  |
| 69 | `div.pr > span.c-name > b` | Tom Clark | 306,432 | 68×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 70 | `div.pl > div.pr > span.c-job` | QA engineer | 476,432 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 71 | `div.pl > div.pr > span.c-team` | Platform | 635,432 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 72 | `div.pl > div.pr > span.c-office` | Remote | 743,432 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 73 | `div.pl > div.pr > span.c-mgr` | Chris Baker | 851,432 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 74 | `div.pl > div.pr > span.c-start` | 4 Apr 2024 | 987,432 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 75 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,430 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 76 | `main.mn > div.pl > div.pr` |  | 272,464 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 77 | `div.pr > span.c-name > span.av.a24.t-teal` | JH | 272,474 | 24×24 | Inter 10px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 9999px |  |  |  |
| 78 | `div.pr > span.c-name > b` | Jack Hill | 306,476 | 57×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 79 | `div.pl > div.pr > span.c-job` | Frontend engineer | 476,476 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 80 | `div.pl > div.pr > span.c-team` | Web app | 635,476 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 81 | `div.pl > div.pr > span.c-office` | London | 743,476 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 82 | `div.pl > div.pr > span.c-mgr` | David King | 851,476 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 83 | `div.pl > div.pr > span.c-start` | 9 Oct 2023 | 987,476 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 84 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,474 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 85 | `main.mn > div.pl > div.pr` |  | 272,508 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 86 | `div.pr > span.c-name > span.av.a24.t-bronze` | MS | 272,518 | 24×24 | Inter 10px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 9999px |  |  |  |
| 87 | `div.pr > span.c-name > b` | Mia Scott | 306,520 | 63×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 88 | `div.pl > div.pr > span.c-job` | Office manager | 476,520 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 89 | `div.pl > div.pr > span.c-team` | People | 635,520 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 90 | `div.pl > div.pr > span.c-office` | London | 743,520 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 91 | `div.pl > div.pr > span.c-mgr` | Mark Davis | 851,520 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 92 | `div.pl > div.pr > span.c-start` | 2 Nov 2020 | 987,520 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 93 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,518 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 94 | `main.mn > div.pl > div.pr` |  | 272,552 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 95 | `div.pr > span.c-name > span.av.a24.t-ocean` | DK | 272,562 | 24×24 | Inter 10px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 9999px |  |  |  |
| 96 | `div.pr > span.c-name > b` | David King | 306,564 | 72×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 97 | `div.pl > div.pr > span.c-job` | Engineering manager | 476,564 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 98 | `div.pl > div.pr > span.c-team` | Web app | 635,564 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 99 | `div.pl > div.pr > span.c-office` | London | 743,564 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 100 | `div.pl > div.pr > span.c-mgr` | Chris Baker | 851,564 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 101 | `div.pl > div.pr > span.c-start` | 17 Jun 2021 | 987,564 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 102 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,562 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 103 | `main.mn > div.pl > div.pr` |  | 272,596 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 104 | `div.pr > span.c-name > span.av.a24.t-plum` | AL | 272,606 | 24×24 | Inter 10px/20px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 9999px |  |  |  |
| 105 | `div.pr > span.c-name > b` | Anna Lee | 306,608 | 63×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 106 | `div.pl > div.pr > span.c-job` | Product designer | 476,608 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 107 | `div.pl > div.pr > span.c-team` | Design | 635,608 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 108 | `div.pl > div.pr > span.c-office` | London | 743,608 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 109 | `div.pl > div.pr > span.c-mgr` | Sarah Wilson | 851,608 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 110 | `div.pl > div.pr > span.c-start` | 22 Jun 2023 | 987,608 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 111 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,606 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 112 | `main.mn > div.pl > div.pr` |  | 272,640 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 113 | `div.pr > span.c-name > span.av.a24.t-teal` | BA | 272,650 | 24×24 | Inter 10px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 9999px |  |  |  |
| 114 | `div.pr > span.c-name > b` | Ben Adams | 306,652 | 76×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 115 | `div.pl > div.pr > span.c-job` | Data analyst | 476,652 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 116 | `div.pl > div.pr > span.c-team` | Finance | 635,652 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 117 | `div.pl > div.pr > span.c-office` | Remote | 743,652 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 118 | `div.pl > div.pr > span.c-mgr` | John Miller | 851,652 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 119 | `div.pl > div.pr > span.c-start` | 14 Dec 2026 | 987,652 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 120 | `div.pr > span.c-status > span.pill.p-sch` | Joining | 1100,650 | 62×24 | Inter 12px/16px 500 | rgb(11, 82, 87) (--status-scheduled-text) | rgb(227, 243, 243) (--status-scheduled-bg) |  | 9999px | 0px 10px |  |  |
| 121 | `main.mn > div.pl > div.pr` |  | 272,684 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 122 | `div.pr > span.c-name > span.av.a24.t-bronze` | KT | 272,694 | 24×24 | Inter 10px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 9999px |  |  |  |
| 123 | `div.pr > span.c-name > b` | Kate Taylor | 306,696 | 76×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 124 | `div.pl > div.pr > span.c-job` | People partner | 476,696 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 125 | `div.pl > div.pr > span.c-team` | People | 635,696 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 126 | `div.pl > div.pr > span.c-office` | London | 743,696 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 127 | `div.pl > div.pr > span.c-mgr` | Mark Davis | 851,696 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 128 | `div.pl > div.pr > span.c-start` | 8 Aug 2022 | 987,696 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 129 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,694 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 130 | `main.mn > div.pl > div.pr` |  | 272,728 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 131 | `div.pr > span.c-name > span.av.a24.t-ocean` | SY | 272,738 | 24×24 | Inter 10px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 9999px |  |  |  |
| 132 | `div.pr > span.c-name > b` | Sam Young | 306,740 | 76×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 133 | `div.pl > div.pr > span.c-job` | Support specialist | 476,740 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 134 | `div.pl > div.pr > span.c-team` | Support | 635,740 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 135 | `div.pl > div.pr > span.c-office` | Dublin | 743,740 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 136 | `div.pl > div.pr > span.c-mgr` | Ella Turner | 851,740 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 137 | `div.pl > div.pr > span.c-start` | 14 Feb 2024 | 987,740 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 138 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,738 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 139 | `main.mn > div.pl > div.pr` |  | 272,772 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 140 | `div.pr > span.c-name > span.av.a24.t-plum` | EB | 272,782 | 24×24 | Inter 10px/20px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 9999px |  |  |  |
| 141 | `div.pr > span.c-name > b` | Emma Brown | 306,784 | 88×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 142 | `div.pl > div.pr > span.c-job` | Content designer | 476,784 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 143 | `div.pl > div.pr > span.c-team` | Design | 635,784 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 144 | `div.pl > div.pr > span.c-office` | Madrid | 743,784 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 145 | `div.pl > div.pr > span.c-mgr` | Sarah Wilson | 851,784 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 146 | `div.pl > div.pr > span.c-start` | 5 Jan 2022 | 987,784 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 147 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,782 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 148 | `main.mn > div.pl > div.pr` |  | 272,816 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 149 | `div.pr > span.c-name > span.av.a24.t-teal` | RH | 272,826 | 24×24 | Inter 10px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 9999px |  |  |  |
| 150 | `div.pr > span.c-name > b` | Ryan Hall | 306,828 | 63×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 151 | `div.pl > div.pr > span.c-job` | Mobile engineer | 476,828 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 152 | `div.pl > div.pr > span.c-team` | Web app | 635,828 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 153 | `div.pl > div.pr > span.c-office` | London | 743,828 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 154 | `div.pl > div.pr > span.c-mgr` | David King | 851,828 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 155 | `div.pl > div.pr > span.c-start` | 11 Jul 2022 | 987,828 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 156 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,826 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 157 | `main.mn > div.pl > div.pr` |  | 272,860 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 158 | `div.pr > span.c-name > span.av.a24.t-bronze` | GA | 272,870 | 24×24 | Inter 10px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 9999px |  |  |  |
| 159 | `div.pr > span.c-name > b` | Grace Allen | 306,872 | 77×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 160 | `div.pl > div.pr > span.c-job` | Sales manager | 476,872 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 161 | `div.pl > div.pr > span.c-team` | Sales | 635,872 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 162 | `div.pl > div.pr > span.c-office` | London | 743,872 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 163 | `div.pl > div.pr > span.c-mgr` | Mark Davis | 851,872 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 164 | `div.pl > div.pr > span.c-start` | 20 Sep 2021 | 987,872 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 165 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,870 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 166 | `main.mn > div.pl > div.pr` |  | 272,904 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 167 | `div.pr > span.c-name > span.av.a24.t-ocean` | CB | 272,914 | 24×24 | Inter 10px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 9999px |  |  |  |
| 168 | `div.pr > span.c-name > b` | Chris Baker | 306,916 | 77×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 169 | `div.pl > div.pr > span.c-job` | DevOps engineer | 476,916 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 170 | `div.pl > div.pr > span.c-team` | Platform | 635,916 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 171 | `div.pl > div.pr > span.c-office` | Amsterdam | 743,916 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 172 | `div.pl > div.pr > span.c-mgr` | Mark Davis | 851,916 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 173 | `div.pl > div.pr > span.c-start` | 3 Mar 2020 | 987,916 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 174 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,914 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 175 | `main.mn > div.pl > div.pr` |  | 272,948 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 176 | `div.pr > span.c-name > span.av.a24.t-plum` | LG | 272,958 | 24×24 | Inter 10px/20px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 9999px |  |  |  |
| 177 | `div.pr > span.c-name > b` | Lucy Green | 306,960 | 76×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 178 | `div.pl > div.pr > span.c-job` | Designer | 476,960 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 179 | `div.pl > div.pr > span.c-team` | Design | 635,960 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 180 | `div.pl > div.pr > span.c-office` | Remote | 743,960 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 181 | `div.pl > div.pr > span.c-mgr` | Sarah Wilson | 851,960 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 182 | `div.pl > div.pr > span.c-start` | 16 Oct 2025 | 987,960 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 183 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,958 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 184 | `main.mn > div.pl > div.pr` |  | 272,992 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 185 | `div.pr > span.c-name > span.av.a24.t-teal` | ET | 272,1002 | 24×24 | Inter 10px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 9999px |  |  |  |
| 186 | `div.pr > span.c-name > b` | Ella Turner | 306,1004 | 71×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 187 | `div.pl > div.pr > span.c-job` | Customer success | 476,1004 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 188 | `div.pl > div.pr > span.c-team` | Support | 635,1004 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 189 | `div.pl > div.pr > span.c-office` | Madrid | 743,1004 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 190 | `div.pl > div.pr > span.c-mgr` | Mark Davis | 851,1004 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 191 | `div.pl > div.pr > span.c-start` | 7 Jan 2021 | 987,1004 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 192 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,1002 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 193 | `main.mn > div.pl > div.pr` |  | 272,1036 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 194 | `div.pr > span.c-name > span.av.a24.t-bronze` | NW | 272,1046 | 24×24 | Inter 10px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 9999px |  |  |  |
| 195 | `div.pr > span.c-name > b` | Noah Wright | 306,1048 | 84×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 196 | `div.pl > div.pr > span.c-job` | Backend engineer | 476,1048 | 158×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 197 | `div.pl > div.pr > span.c-team` | Platform | 635,1048 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 198 | `div.pl > div.pr > span.c-office` | Berlin | 743,1048 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 199 | `div.pl > div.pr > span.c-mgr` | Chris Baker | 851,1048 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 200 | `div.pl > div.pr > span.c-start` | 26 May 2025 | 987,1048 | 112×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 201 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1100,1046 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 202 | `aside.ap.dock2.p4.long` |  | 1230,0 | 480×1112 |  |  | rgb(255, 255, 255) (--surface-card) | T 0 | R 0 | B 0 | L 1px solid rgb(234, 234, 236) (--border-divider) |  |  |  |  |
| 203 | `aside.ap.dock2.p4.long > div.eh-tab` |  | 1201,516 | 30×80 |  |  | rgb(246, 241, 243) | T 1px solid rgb(235, 221, 226) | R 0 | B 1px solid rgb(235, 221, 226) | L 1px solid rgb(235, 221, 226) | 40px 0px 0px 40px | 0px 0px 0px 4px |  |  |
| 204 | `aside.ap.dock2.p4.long > div.eh-tab > svg` (icon: ArrowRightIcon) |  | 1211,548 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 205 | `aside.ap.dock2.p4.long > div.aph.p4` |  | 1231,0 | 479×56 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px 0px 20px | 4px |  |
| 206 | `aside.ap.dock2.p4.long > div.aph.p4 > svg.i20.spk` (icon: AiMagicIcon) |  | 1251,18 | 20×20 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 207 | `aside.ap.dock2.p4.long > div.aph.p4 > b.ttl` | Who in Design is out next week? | 1281,17 | 297×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 208 | `aside.ap.dock2.p4.long > div.aph.p4 > button.ib` |  | 1582,10 | 36×36 |  |  |  |  | 8px | 1px 6px |  |  |
| 209 | `div.aph.p4 > button.ib > svg.i20` (icon: HistoryIcon) |  | 1590,18 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 210 | `aside.ap.dock2.p4.long > div.aph.p4 > button.ib` |  | 1622,10 | 36×36 |  |  |  |  | 8px | 1px 6px |  |  |
| 211 | `div.aph.p4 > button.ib > svg.i20` (icon: BubbleChatAddIcon) |  | 1630,18 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 212 | `aside.ap.dock2.p4.long > div.aph.p4 > button.ib` |  | 1662,10 | 36×36 |  |  |  |  | 8px | 1px 6px |  |  |
| 213 | `div.aph.p4 > button.ib > svg.i20` (icon: ArrowUpRightIcon) |  | 1670,18 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 214 | `aside.ap.dock2.p4.long > button.jump` |  | 1453,944 | 36×36 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(234, 234, 236) (--border-divider) | 50% | 1px 6px |  | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px |
| 215 | `aside.ap.dock2.p4.long > button.jump > svg.i20` (icon: ArrowDown02Icon) |  | 1461,952 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 216 | `aside.ap.dock2.p4.long > div.msgs.p4 > div.me-msg` | Who in Design is out next week? | 1443,76 | 243×40 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) | rgb(243, 243, 245) (--surface-mist) |  | 16px 16px 4px | 10px 14px |  |  |
| 217 | `div.msgs.p4 > div.ai-msg > span.ai-av` |  | 1255,132 | 28×28 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 9999px |  |  |  |
| 218 | `div.ai-msg > span.ai-av > svg.i14` (icon: AiMagicIcon) |  | 1262,139 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 219 | `div.ai-msg > div.bd > p` | Three people in Design are out next week, 7–11 Dec. | 1293,136 | 393×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 220 | `div.bd > div.plist > div.pline` |  | 1293,164 | 393×53 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 6px 0px | 2px 10px |  |
| 221 | `div.plist > div.pline > span.av.t-plum` | AL | 1293,176 | 28×28 | Inter 11px/20px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 9999px |  |  |  |
| 222 | `div.plist > div.pline > b` | Anna Lee | 1331,170 | 355×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 223 | `div.plist > div.pline > span.pol` | Annual leave | 1331,191 | 114×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 6px |  |
| 224 | `div.pline > span.pol > span.pm.m-ocean` |  | 1331,193 | 16×16 |  |  | rgb(217, 232, 255) |  | 50% |  |  |  |
| 225 | `div.plist > div.pline > span.dt` | Mon 7 – Fri 11 Dec | 1455,191 | 231×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 226 | `div.bd > div.plist > div.pline` |  | 1293,217 | 393×53 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 6px 0px | 2px 10px |  |
| 227 | `div.plist > div.pline > span.av.t-teal` | EB | 1293,229 | 28×28 | Inter 11px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 9999px |  |  |  |
| 228 | `div.plist > div.pline > b` | Emma Brown | 1331,223 | 355×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 229 | `div.plist > div.pline > span.pol` | Annual leave | 1331,244 | 114×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 6px |  |
| 230 | `div.pline > span.pol > span.pm.m-ocean` |  | 1331,246 | 16×16 |  |  | rgb(217, 232, 255) |  | 50% |  |  |  |
| 231 | `div.plist > div.pline > span.dt` | from Tue 8 Dec · back 4 Jan | 1455,244 | 231×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 232 | `div.plist > div.pline > span.av.t-bronze` | LG | 1293,282 | 28×28 | Inter 11px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 9999px |  |  |  |
| 233 | `div.plist > div.pline > b` | Lucy Green | 1331,276 | 355×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 234 | `div.plist > div.pline > span.pol` | Personal day | 1331,297 | 115×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 6px |  |
| 235 | `div.pline > span.pol > span.pm.m-bronze` |  | 1331,299 | 16×16 |  |  | rgb(252, 231, 191) |  | 50% |  |  |  |
| 236 | `div.plist > div.pline > span.dt` | Wed 9 Dec | 1456,297 | 230×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 237 | `div.ai-msg > div.bd > button.lnk` | Open in Calendar | 1293,330 | 152×32 | Inter 13px/normal 500 | rgb(110, 22, 48) (--accent) | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 10px | 6px |  |
| 238 | `div.bd > button.lnk > svg.i16` (icon: ArrowRight02Icon) |  | 1418,338 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 239 | `aside.ap.dock2.p4.long > div.msgs.p4 > div.me-msg` | Ask Anna’s manager to plan cover for the Atlas launch | 1333,378 | 353×60 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) | rgb(243, 243, 245) (--surface-mist) |  | 16px 16px 4px | 10px 14px |  |  |
| 240 | `div.msgs.p4 > div.ai-msg > span.ai-av` |  | 1255,454 | 28×28 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 9999px |  |  |  |
| 241 | `div.ai-msg > span.ai-av > svg.i14` (icon: AiMagicIcon) |  | 1262,461 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 242 | `div.ai-msg > div.bd > p` | Sent. Sarah will see it in her Inbox. | 1293,458 | 393×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 243 | `div.ai-msg > div.bd > div.draft.sent` |  | 1293,486 | 393×160 |  |  | rgb(247, 247, 248) (--surface-canvas) | 1px solid rgb(234, 234, 236) (--border-divider) | 16px | 14px 16px |  |  |
| 244 | `div.bd > div.draft.sent > div.dl.ok` | Sent to Sarah Wilson · 14:32 | 1310,501 | 359×16 | Inter 12px/16px 400 | rgb(19, 92, 58) (--status-approved-text) |  |  |  |  | 6px |  |
| 245 | `div.draft.sent > div.dl.ok > svg.i14` (icon: CheckmarkCircle02Icon) |  | 1310,502 | 14×14 |  | rgb(30, 122, 79) (--success) stroke 1.75 |  |  |  |  |  |  |
| 246 | `div.bd > div.draft.sent > p` | Hi Sarah, Anna is on annual leave 7–11 Dec, the week of the Atlas launch. Could you plan who covers her design reviews that week? Thanks, Kate | 1310,527 | 359×60 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 247 | `div.draft.sent > div.ft > button.btn.sec.sm` | Open in Inbox | 1310,599 | 130×32 | Inter 13px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 10px | 6px |  |
| 248 | `div.ft > button.btn.sec.sm > svg.i16` (icon: InboxIcon) |  | 1321,607 | 16×16 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 249 | `aside.ap.dock2.p4.long > div.msgs.p4 > div.me-msg` | And who covers Emma? | 1499,662 | 187×40 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) | rgb(243, 243, 245) (--surface-mist) |  | 16px 16px 4px | 10px 14px |  |  |
| 250 | `div.msgs.p4 > div.ai-msg > span.ai-av` |  | 1255,718 | 28×28 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 9999px |  |  |  |
| 251 | `div.ai-msg > span.ai-av > svg.i14` (icon: AiMagicIcon) |  | 1262,725 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 252 | `div.ai-msg > div.bd > p` | Emma’s manager is Sarah Wilson too. Nobody is set to cover her yet. Do you want me to ask Sarah about Emma as well? | 1293,722 | 393×60 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 253 | `aside.ap.dock2.p4.long > div.msgs.p4 > div.me-msg` | Yes, the same message | 1502,806 | 184×40 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) | rgb(243, 243, 245) (--surface-mist) |  | 16px 16px 4px | 10px 14px |  |  |
| 254 | `div.msgs.p4 > div.ai-msg > span.ai-av` |  | 1255,862 | 28×28 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 9999px |  |  |  |
| 255 | `div.ai-msg > span.ai-av > svg.i14` (icon: AiMagicIcon) |  | 1262,869 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 256 | `div.ai-msg > div.bd > p` | Here’s a message to Sarah Wilson, Anna’s manager. Nothing is sent until you press Send. | 1293,866 | 393×40 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 257 | `div.ai-msg > div.bd > div.draft` |  | 1293,914 | 393×190 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(234, 234, 236) (--border-divider) | 16px | 14px 16px |  | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px |
| 258 | `div.bd > div.draft > div.dl` | Drafted by AI — review before sending | 1310,929 | 359×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 259 | `div.draft > div.dl > svg.i14` (icon: AiMagicIcon) |  | 1310,930 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 260 | `div.bd > div.draft > div.to` | Sarah Wilson | 1310,955 | 359×20 | Inter 13px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 8px |  |
| 261 | `div.draft > div.to > span.lb` | To | 1310,955 | 20×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 262 | `div.draft > div.to > span.av.a20.t-ocean` | SW | 1338,955 | 20×20 | Inter 9px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 9999px |  |  |  |
| 263 | `div.bd > div.draft > p` | Hi Sarah, Anna is on annual leave 7–11 Dec, the week of the Atlas launch. Could you plan who covers her design reviews that week? Thanks, Kate | 1310,985 | 359×60 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 264 | `div.draft > div.ft > button.btn.sec.sm` | Edit | 1310,1057 | 68×32 | Inter 13px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 10px | 6px |  |
| 265 | `div.ft > button.btn.sec.sm > svg.i16` (icon: PencilEdit02Icon) |  | 1321,1065 | 16×16 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 266 | `div.draft > div.ft > button.btn.pri.sm` | Send | 1593,1057 | 76×32 | Inter 13px/20px 500 | rgb(255, 255, 255) (--text-inverse) | rgb(110, 22, 48) (--accent) | 1px solid rgb(110, 22, 48) (--accent) | 8px | 0px 10px | 6px |  |
| 267 | `div.ft > button.btn.pri.sm > svg.i16` (icon: Sent02Icon) |  | 1604,1065 | 16×16 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
| 268 | `aside.ap.dock2.p4.long > div.apf > div.aib.p4` |  | 1247,1008 | 447×88 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(218, 218, 223) (--border-field) | 18px | 8px 8px 8px 14px |  |  |
| 269 | `div.aib.p4 > div.row1 > span.ctx` | About: People · 20 | 1262,1017 | 136×24 | Inter 12px/16px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 6px | 0px 6px 0px 8px | 4px |  |
| 270 | `span.ctx > span.x > svg.i12` (icon: CancelIcon) |  | 1380,1023 | 12×12 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 271 | `div.aib.p4 > div.row2 > svg.i20.spk` (icon: AiMagicIcon) |  | 1262,1057 | 20×20 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 272 | `div.aib.p4 > div.row2 > span.plc` | Ask, search or tell noddo what to do | 1292,1057 | 238×20 | Inter 14px/20px 400 | rgb(156, 156, 163) (--text-disabled) |  |  |  |  |  |  |
| 273 | `div.aib.p4 > div.row2 > button.ib40` |  | 1550,1047 | 40×40 |  |  |  |  | 12px | 1px 6px |  |  |
| 274 | `div.row2 > button.ib40 > svg.i20` (icon: AddIcon) |  | 1560,1057 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 275 | `div.aib.p4 > div.row2 > button.ib40` |  | 1600,1047 | 40×40 |  |  |  |  | 12px | 1px 6px |  |  |
| 276 | `div.row2 > button.ib40 > svg.i20` (icon: MicIcon) |  | 1610,1057 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 277 | `div.aib.p4 > div.row2 > button.send` |  | 1650,1047 | 40×40 |  |  | rgb(110, 22, 48) (--accent) |  | 12px | 1px 6px |  |  |
| 278 | `div.row2 > button.send > svg.i20` (icon: ArrowUp02Icon) |  | 1660,1057 | 20×20 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
