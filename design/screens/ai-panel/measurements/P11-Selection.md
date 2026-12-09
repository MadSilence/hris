# 4-ai-panel / P11-Selection

Board title: P11 · You select rows: the box says “About: 3 people selected”; noddo works on exactly those

Rendered at 1710×1112 (the board frame). x/y are page pixels from the top-left of the frame; the sidebar is left out (see 1-sidebar). Colours are rgb with the token they resolve to. Picture: `images/P11-Selection.png`, 2×: `renders-2x/P11-Selection@2x.png`.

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
| 13 | `main.mn > div.tb > span.cnt` | · 20 people | 1060,120 | 138×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 14 | `div.tb > span.cnt > b` | 3 selected | 1060,122 | 65×16 | Inter 13px/20px 500 | rgb(110, 22, 48) (--accent) |  |  |  |  |  |  |
| 15 | `main.mn > div.pl > div.ph` |  | 272,164 | 926×36 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 16 | `div.ph > span.cbw > span.cb.part` |  | 272,174 | 16×16 |  |  | rgb(110, 22, 48) (--accent) | 1px solid rgb(110, 22, 48) (--accent) | 4px |  |  |  |
| 17 | `span.cbw > span.cb.part > svg.i12` (icon: MinusSignIcon) |  | 274,176 | 12×12 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
| 18 | `div.pl > div.ph > span.c-name` | Name | 304,174 | 200×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px 0px 0px | 10px |  |
| 19 | `div.pl > div.ph > span.c-job` | Job title | 504,174 | 154×16 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 20 | `div.pl > div.ph > span.c-team` | Team | 657,174 | 104×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px 0px 0px |  |  |
| 21 | `div.pl > div.ph > span.c-office` | Office | 761,174 | 104×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px 0px 0px |  |  |
| 22 | `div.pl > div.ph > span.c-mgr` | Manager | 865,174 | 132×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px 0px 0px |  |  |
| 23 | `div.pl > div.ph > span.c-start` | Start date | 997,174 | 108×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px 0px 0px |  |  |
| 24 | `div.pl > div.ph > span.c-status` | Status | 1104,174 | 94×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px 0px 0px |  |  |
| 25 | `main.mn > div.pl > div.pr` |  | 272,200 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 26 | `div.pr > span.cbw > span.cb` |  | 272,214 | 16×16 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(201, 201, 206) (--illustration-support) | 4px |  |  |  |
| 27 | `div.pr > span.c-name > span.av.a24.t-ocean` | SW | 304,210 | 24×24 | Inter 10px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 9999px |  |  |  |
| 28 | `div.pr > span.c-name > b` | Sarah Wilson | 338,212 | 88×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 29 | `div.pl > div.pr > span.c-job` | Head of design | 504,212 | 154×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 30 | `div.pl > div.pr > span.c-team` | Design | 657,212 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 31 | `div.pl > div.pr > span.c-office` | London | 761,212 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 32 | `div.pl > div.pr > span.c-mgr` | Mark Davis | 865,212 | 132×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 33 | `div.pl > div.pr > span.c-start` | 3 Feb 2021 | 997,212 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 34 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1104,210 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 35 | `main.mn > div.pl > div.pr` |  | 272,244 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 36 | `div.pr > span.cbw > span.cb` |  | 272,258 | 16×16 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(201, 201, 206) (--illustration-support) | 4px |  |  |  |
| 37 | `div.pr > span.c-name > span.av.a24.t-plum` | MD | 304,254 | 24×24 | Inter 10px/20px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 9999px |  |  |  |
| 38 | `div.pr > span.c-name > b` | Mark Davis | 338,256 | 75×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 39 | `div.pl > div.pr > span.c-job` | Head of people | 504,256 | 154×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 40 | `div.pl > div.pr > span.c-team` | People | 657,256 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 41 | `div.pl > div.pr > span.c-office` | London | 761,256 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 42 | `div.pl > div.pr > span.c-mgr.em` | — | 865,256 | 132×20 | Inter 14px/20px 400 | rgb(156, 156, 163) (--text-disabled) |  |  |  | 0px 12px 0px 0px |  |  |
| 43 | `div.pl > div.pr > span.c-start` | 12 Jan 2019 | 997,256 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 44 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1104,254 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 45 | `main.mn > div.pl > div.pr.sel` |  | 272,288 | 926×44 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 46 | `div.pr.sel > span.cbw > span.cb.on` |  | 272,302 | 16×16 |  |  | rgb(110, 22, 48) (--accent) | 1px solid rgb(110, 22, 48) (--accent) | 4px |  |  |  |
| 47 | `span.cbw > span.cb.on > svg.i12` (icon: Tick02Icon) |  | 274,304 | 12×12 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
| 48 | `div.pr.sel > span.c-name > span.av.a24.t-teal` | PB | 304,298 | 24×24 | Inter 10px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 9999px |  |  |  |
| 49 | `div.pr.sel > span.c-name > b` | Peter Brown | 338,300 | 82×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 50 | `div.pl > div.pr.sel > span.c-job` | Backend engineer | 504,300 | 154×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 51 | `div.pl > div.pr.sel > span.c-team` | Platform | 657,300 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 52 | `div.pl > div.pr.sel > span.c-office` | Berlin | 761,300 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 53 | `div.pl > div.pr.sel > span.c-mgr` | Chris Baker | 865,300 | 132×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 54 | `div.pl > div.pr.sel > span.c-start` | 6 Sep 2022 | 997,300 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 55 | `div.pr.sel > span.c-status > span.pill.p-ok` | Active | 1104,298 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 56 | `main.mn > div.pl > div.pr.sel` |  | 272,332 | 926×44 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 57 | `div.pr.sel > span.cbw > span.cb.on` |  | 272,346 | 16×16 |  |  | rgb(110, 22, 48) (--accent) | 1px solid rgb(110, 22, 48) (--accent) | 4px |  |  |  |
| 58 | `span.cbw > span.cb.on > svg.i12` (icon: Tick02Icon) |  | 274,348 | 12×12 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
| 59 | `div.pr.sel > span.c-name > span.av.a24.t-bronze` | OW | 304,342 | 24×24 | Inter 10px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 9999px |  |  |  |
| 60 | `div.pr.sel > span.c-name > b` | Olivia White | 338,344 | 80×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 61 | `div.pl > div.pr.sel > span.c-job` | Account executive | 504,344 | 154×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 62 | `div.pl > div.pr.sel > span.c-team` | Sales | 657,344 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 63 | `div.pl > div.pr.sel > span.c-office` | Amsterdam | 761,344 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 64 | `div.pl > div.pr.sel > span.c-mgr` | Grace Allen | 865,344 | 132×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 65 | `div.pl > div.pr.sel > span.c-start` | 1 Mar 2023 | 997,344 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 66 | `div.pr.sel > span.c-status > span.pill.p-ok` | Active | 1104,342 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 67 | `main.mn > div.pl > div.pr.sel` |  | 272,376 | 926×44 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 68 | `div.pr.sel > span.cbw > span.cb.on` |  | 272,390 | 16×16 |  |  | rgb(110, 22, 48) (--accent) | 1px solid rgb(110, 22, 48) (--accent) | 4px |  |  |  |
| 69 | `span.cbw > span.cb.on > svg.i12` (icon: Tick02Icon) |  | 274,392 | 12×12 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
| 70 | `div.pr.sel > span.c-name > span.av.a24.t-ocean` | JM | 304,386 | 24×24 | Inter 10px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 9999px |  |  |  |
| 71 | `div.pr.sel > span.c-name > b` | John Miller | 338,388 | 74×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 72 | `div.pl > div.pr.sel > span.c-job` | Finance lead | 504,388 | 154×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 73 | `div.pl > div.pr.sel > span.c-team` | Finance | 657,388 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 74 | `div.pl > div.pr.sel > span.c-office` | London | 761,388 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 75 | `div.pl > div.pr.sel > span.c-mgr` | Mark Davis | 865,388 | 132×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 76 | `div.pl > div.pr.sel > span.c-start` | 15 May 2020 | 997,388 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 77 | `div.pr.sel > span.c-status > span.pill.p-ok` | Active | 1104,386 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 78 | `main.mn > div.pl > div.pr` |  | 272,420 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 79 | `div.pr > span.cbw > span.cb` |  | 272,434 | 16×16 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(201, 201, 206) (--illustration-support) | 4px |  |  |  |
| 80 | `div.pr > span.c-name > span.av.a24.t-plum` | TC | 304,430 | 24×24 | Inter 10px/20px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 9999px |  |  |  |
| 81 | `div.pr > span.c-name > b` | Tom Clark | 338,432 | 68×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 82 | `div.pl > div.pr > span.c-job` | QA engineer | 504,432 | 154×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 83 | `div.pl > div.pr > span.c-team` | Platform | 657,432 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 84 | `div.pl > div.pr > span.c-office` | Remote | 761,432 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 85 | `div.pl > div.pr > span.c-mgr` | Chris Baker | 865,432 | 132×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 86 | `div.pl > div.pr > span.c-start` | 4 Apr 2024 | 997,432 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 87 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1104,430 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 88 | `main.mn > div.pl > div.pr` |  | 272,464 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 89 | `div.pr > span.cbw > span.cb` |  | 272,478 | 16×16 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(201, 201, 206) (--illustration-support) | 4px |  |  |  |
| 90 | `div.pr > span.c-name > span.av.a24.t-teal` | JH | 304,474 | 24×24 | Inter 10px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 9999px |  |  |  |
| 91 | `div.pr > span.c-name > b` | Jack Hill | 338,476 | 57×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 92 | `div.pl > div.pr > span.c-job` | Frontend engineer | 504,476 | 154×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 93 | `div.pl > div.pr > span.c-team` | Web app | 657,476 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 94 | `div.pl > div.pr > span.c-office` | London | 761,476 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 95 | `div.pl > div.pr > span.c-mgr` | David King | 865,476 | 132×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 96 | `div.pl > div.pr > span.c-start` | 9 Oct 2023 | 997,476 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 97 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1104,474 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 98 | `main.mn > div.pl > div.pr` |  | 272,508 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 99 | `div.pr > span.cbw > span.cb` |  | 272,522 | 16×16 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(201, 201, 206) (--illustration-support) | 4px |  |  |  |
| 100 | `div.pr > span.c-name > span.av.a24.t-bronze` | MS | 304,518 | 24×24 | Inter 10px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 9999px |  |  |  |
| 101 | `div.pr > span.c-name > b` | Mia Scott | 338,520 | 63×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 102 | `div.pl > div.pr > span.c-job` | Office manager | 504,520 | 154×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 103 | `div.pl > div.pr > span.c-team` | People | 657,520 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 104 | `div.pl > div.pr > span.c-office` | London | 761,520 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 105 | `div.pl > div.pr > span.c-mgr` | Mark Davis | 865,520 | 132×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 106 | `div.pl > div.pr > span.c-start` | 2 Nov 2020 | 997,520 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 107 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1104,518 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 108 | `main.mn > div.pl > div.pr` |  | 272,552 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 109 | `div.pr > span.cbw > span.cb` |  | 272,566 | 16×16 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(201, 201, 206) (--illustration-support) | 4px |  |  |  |
| 110 | `div.pr > span.c-name > span.av.a24.t-ocean` | DK | 304,562 | 24×24 | Inter 10px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 9999px |  |  |  |
| 111 | `div.pr > span.c-name > b` | David King | 338,564 | 72×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 112 | `div.pl > div.pr > span.c-job` | Engineering manager | 504,564 | 154×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 113 | `div.pl > div.pr > span.c-team` | Web app | 657,564 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 114 | `div.pl > div.pr > span.c-office` | London | 761,564 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 115 | `div.pl > div.pr > span.c-mgr` | Chris Baker | 865,564 | 132×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 116 | `div.pl > div.pr > span.c-start` | 17 Jun 2021 | 997,564 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 117 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1104,562 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 118 | `main.mn > div.pl > div.pr` |  | 272,596 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 119 | `div.pr > span.cbw > span.cb` |  | 272,610 | 16×16 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(201, 201, 206) (--illustration-support) | 4px |  |  |  |
| 120 | `div.pr > span.c-name > span.av.a24.t-plum` | AL | 304,606 | 24×24 | Inter 10px/20px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 9999px |  |  |  |
| 121 | `div.pr > span.c-name > b` | Anna Lee | 338,608 | 63×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 122 | `div.pl > div.pr > span.c-job` | Product designer | 504,608 | 154×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 123 | `div.pl > div.pr > span.c-team` | Design | 657,608 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 124 | `div.pl > div.pr > span.c-office` | London | 761,608 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 125 | `div.pl > div.pr > span.c-mgr` | Sarah Wilson | 865,608 | 132×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 126 | `div.pl > div.pr > span.c-start` | 22 Jun 2023 | 997,608 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 127 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1104,606 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 128 | `main.mn > div.pl > div.pr` |  | 272,640 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 129 | `div.pr > span.cbw > span.cb` |  | 272,654 | 16×16 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(201, 201, 206) (--illustration-support) | 4px |  |  |  |
| 130 | `div.pr > span.c-name > span.av.a24.t-teal` | BA | 304,650 | 24×24 | Inter 10px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 9999px |  |  |  |
| 131 | `div.pr > span.c-name > b` | Ben Adams | 338,652 | 76×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 132 | `div.pl > div.pr > span.c-job` | Data analyst | 504,652 | 154×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 133 | `div.pl > div.pr > span.c-team` | Finance | 657,652 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 134 | `div.pl > div.pr > span.c-office` | Remote | 761,652 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 135 | `div.pl > div.pr > span.c-mgr` | John Miller | 865,652 | 132×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 136 | `div.pl > div.pr > span.c-start` | 14 Dec 2026 | 997,652 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 137 | `div.pr > span.c-status > span.pill.p-sch` | Joining | 1104,650 | 62×24 | Inter 12px/16px 500 | rgb(11, 82, 87) (--status-scheduled-text) | rgb(227, 243, 243) (--status-scheduled-bg) |  | 9999px | 0px 10px |  |  |
| 138 | `main.mn > div.pl > div.pr` |  | 272,684 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 139 | `div.pr > span.cbw > span.cb` |  | 272,698 | 16×16 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(201, 201, 206) (--illustration-support) | 4px |  |  |  |
| 140 | `div.pr > span.c-name > span.av.a24.t-bronze` | KT | 304,694 | 24×24 | Inter 10px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 9999px |  |  |  |
| 141 | `div.pr > span.c-name > b` | Kate Taylor | 338,696 | 76×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 142 | `div.pl > div.pr > span.c-job` | People partner | 504,696 | 154×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 143 | `div.pl > div.pr > span.c-team` | People | 657,696 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 144 | `div.pl > div.pr > span.c-office` | London | 761,696 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 145 | `div.pl > div.pr > span.c-mgr` | Mark Davis | 865,696 | 132×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 146 | `div.pl > div.pr > span.c-start` | 8 Aug 2022 | 997,696 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 147 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1104,694 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 148 | `main.mn > div.pl > div.pr` |  | 272,728 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 149 | `div.pr > span.cbw > span.cb` |  | 272,742 | 16×16 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(201, 201, 206) (--illustration-support) | 4px |  |  |  |
| 150 | `div.pr > span.c-name > span.av.a24.t-ocean` | SY | 304,738 | 24×24 | Inter 10px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 9999px |  |  |  |
| 151 | `div.pr > span.c-name > b` | Sam Young | 338,740 | 76×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 152 | `div.pl > div.pr > span.c-job` | Support specialist | 504,740 | 154×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 153 | `div.pl > div.pr > span.c-team` | Support | 657,740 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 154 | `div.pl > div.pr > span.c-office` | Dublin | 761,740 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 155 | `div.pl > div.pr > span.c-mgr` | Ella Turner | 865,740 | 132×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 156 | `div.pl > div.pr > span.c-start` | 14 Feb 2024 | 997,740 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 157 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1104,738 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 158 | `main.mn > div.pl > div.pr` |  | 272,772 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 159 | `div.pr > span.cbw > span.cb` |  | 272,786 | 16×16 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(201, 201, 206) (--illustration-support) | 4px |  |  |  |
| 160 | `div.pr > span.c-name > span.av.a24.t-plum` | EB | 304,782 | 24×24 | Inter 10px/20px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 9999px |  |  |  |
| 161 | `div.pr > span.c-name > b` | Emma Brown | 338,784 | 88×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 162 | `div.pl > div.pr > span.c-job` | Content designer | 504,784 | 154×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 163 | `div.pl > div.pr > span.c-team` | Design | 657,784 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 164 | `div.pl > div.pr > span.c-office` | Madrid | 761,784 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 165 | `div.pl > div.pr > span.c-mgr` | Sarah Wilson | 865,784 | 132×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 166 | `div.pl > div.pr > span.c-start` | 5 Jan 2022 | 997,784 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 167 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1104,782 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 168 | `main.mn > div.pl > div.pr` |  | 272,816 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 169 | `div.pr > span.cbw > span.cb` |  | 272,830 | 16×16 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(201, 201, 206) (--illustration-support) | 4px |  |  |  |
| 170 | `div.pr > span.c-name > span.av.a24.t-teal` | RH | 304,826 | 24×24 | Inter 10px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 9999px |  |  |  |
| 171 | `div.pr > span.c-name > b` | Ryan Hall | 338,828 | 63×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 172 | `div.pl > div.pr > span.c-job` | Mobile engineer | 504,828 | 154×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 173 | `div.pl > div.pr > span.c-team` | Web app | 657,828 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 174 | `div.pl > div.pr > span.c-office` | London | 761,828 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 175 | `div.pl > div.pr > span.c-mgr` | David King | 865,828 | 132×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 176 | `div.pl > div.pr > span.c-start` | 11 Jul 2022 | 997,828 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 177 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1104,826 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 178 | `main.mn > div.pl > div.pr` |  | 272,860 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 179 | `div.pr > span.cbw > span.cb` |  | 272,874 | 16×16 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(201, 201, 206) (--illustration-support) | 4px |  |  |  |
| 180 | `div.pr > span.c-name > span.av.a24.t-bronze` | GA | 304,870 | 24×24 | Inter 10px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 9999px |  |  |  |
| 181 | `div.pr > span.c-name > b` | Grace Allen | 338,872 | 77×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 182 | `div.pl > div.pr > span.c-job` | Sales manager | 504,872 | 154×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 183 | `div.pl > div.pr > span.c-team` | Sales | 657,872 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 184 | `div.pl > div.pr > span.c-office` | London | 761,872 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 185 | `div.pl > div.pr > span.c-mgr` | Mark Davis | 865,872 | 132×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 186 | `div.pl > div.pr > span.c-start` | 20 Sep 2021 | 997,872 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 187 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1104,870 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 188 | `main.mn > div.pl > div.pr` |  | 272,904 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 189 | `div.pr > span.cbw > span.cb` |  | 272,918 | 16×16 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(201, 201, 206) (--illustration-support) | 4px |  |  |  |
| 190 | `div.pr > span.c-name > span.av.a24.t-ocean` | CB | 304,914 | 24×24 | Inter 10px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 9999px |  |  |  |
| 191 | `div.pr > span.c-name > b` | Chris Baker | 338,916 | 77×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 192 | `div.pl > div.pr > span.c-job` | DevOps engineer | 504,916 | 154×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 193 | `div.pl > div.pr > span.c-team` | Platform | 657,916 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 194 | `div.pl > div.pr > span.c-office` | Amsterdam | 761,916 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 195 | `div.pl > div.pr > span.c-mgr` | Mark Davis | 865,916 | 132×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 196 | `div.pl > div.pr > span.c-start` | 3 Mar 2020 | 997,916 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 197 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1104,914 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 198 | `main.mn > div.pl > div.pr` |  | 272,948 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 199 | `div.pr > span.cbw > span.cb` |  | 272,962 | 16×16 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(201, 201, 206) (--illustration-support) | 4px |  |  |  |
| 200 | `div.pr > span.c-name > span.av.a24.t-plum` | LG | 304,958 | 24×24 | Inter 10px/20px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 9999px |  |  |  |
| 201 | `div.pr > span.c-name > b` | Lucy Green | 338,960 | 76×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 202 | `div.pl > div.pr > span.c-job` | Designer | 504,960 | 154×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 203 | `div.pl > div.pr > span.c-team` | Design | 657,960 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 204 | `div.pl > div.pr > span.c-office` | Remote | 761,960 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 205 | `div.pl > div.pr > span.c-mgr` | Sarah Wilson | 865,960 | 132×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 206 | `div.pl > div.pr > span.c-start` | 16 Oct 2025 | 997,960 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 207 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1104,958 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 208 | `main.mn > div.pl > div.pr` |  | 272,992 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 209 | `div.pr > span.cbw > span.cb` |  | 272,1006 | 16×16 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(201, 201, 206) (--illustration-support) | 4px |  |  |  |
| 210 | `div.pr > span.c-name > span.av.a24.t-teal` | ET | 304,1002 | 24×24 | Inter 10px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 9999px |  |  |  |
| 211 | `div.pr > span.c-name > b` | Ella Turner | 338,1004 | 71×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 212 | `div.pl > div.pr > span.c-job` | Customer success | 504,1004 | 154×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 213 | `div.pl > div.pr > span.c-team` | Support | 657,1004 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 214 | `div.pl > div.pr > span.c-office` | Madrid | 761,1004 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 215 | `div.pl > div.pr > span.c-mgr` | Mark Davis | 865,1004 | 132×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 216 | `div.pl > div.pr > span.c-start` | 7 Jan 2021 | 997,1004 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 217 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1104,1002 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 218 | `main.mn > div.pl > div.pr` |  | 272,1036 | 926×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 219 | `div.pr > span.cbw > span.cb` |  | 272,1050 | 16×16 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(201, 201, 206) (--illustration-support) | 4px |  |  |  |
| 220 | `div.pr > span.c-name > span.av.a24.t-bronze` | NW | 304,1046 | 24×24 | Inter 10px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 9999px |  |  |  |
| 221 | `div.pr > span.c-name > b` | Noah Wright | 338,1048 | 84×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 222 | `div.pl > div.pr > span.c-job` | Backend engineer | 504,1048 | 154×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px 0px 0px |  |  |
| 223 | `div.pl > div.pr > span.c-team` | Platform | 657,1048 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 224 | `div.pl > div.pr > span.c-office` | Berlin | 761,1048 | 104×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 225 | `div.pl > div.pr > span.c-mgr` | Chris Baker | 865,1048 | 132×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 226 | `div.pl > div.pr > span.c-start` | 26 May 2025 | 997,1048 | 108×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 0px 0px |  |  |
| 227 | `div.pr > span.c-status > span.pill.p-ok` | Active | 1104,1046 | 56×24 | Inter 12px/16px 500 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 9999px | 0px 10px |  |  |
| 228 | `aside.ap.dock2.p4` |  | 1230,0 | 480×1112 |  |  | rgb(255, 255, 255) (--surface-card) | T 0 | R 0 | B 0 | L 1px solid rgb(234, 234, 236) (--border-divider) |  |  |  |  |
| 229 | `aside.ap.dock2.p4 > div.eh-tab` |  | 1201,516 | 30×80 |  |  | rgb(246, 241, 243) | T 1px solid rgb(235, 221, 226) | R 0 | B 1px solid rgb(235, 221, 226) | L 1px solid rgb(235, 221, 226) | 40px 0px 0px 40px | 0px 0px 0px 4px |  |  |
| 230 | `aside.ap.dock2.p4 > div.eh-tab > svg` (icon: ArrowRightIcon) |  | 1211,548 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 231 | `aside.ap.dock2.p4 > div.aph.p4` |  | 1231,0 | 479×56 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px 0px 20px | 4px |  |
| 232 | `aside.ap.dock2.p4 > div.aph.p4 > svg.i20.spk` (icon: AiMagicIcon) |  | 1251,18 | 20×20 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 233 | `aside.ap.dock2.p4 > div.aph.p4 > b.ttl` | Move 3 people to Web app | 1281,17 | 297×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 234 | `aside.ap.dock2.p4 > div.aph.p4 > button.ib` |  | 1582,10 | 36×36 |  |  |  |  | 8px | 1px 6px |  |  |
| 235 | `div.aph.p4 > button.ib > svg.i20` (icon: HistoryIcon) |  | 1590,18 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 236 | `aside.ap.dock2.p4 > div.aph.p4 > button.ib` |  | 1622,10 | 36×36 |  |  |  |  | 8px | 1px 6px |  |  |
| 237 | `div.aph.p4 > button.ib > svg.i20` (icon: BubbleChatAddIcon) |  | 1630,18 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 238 | `aside.ap.dock2.p4 > div.aph.p4 > button.ib` |  | 1662,10 | 36×36 |  |  |  |  | 8px | 1px 6px |  |  |
| 239 | `div.aph.p4 > button.ib > svg.i20` (icon: ArrowUpRightIcon) |  | 1670,18 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 240 | `aside.ap.dock2.p4 > div.msgs.p4 > div.me-msg` | Move them to the Web app team from 1 Jan | 1371,76 | 316×40 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) | rgb(243, 243, 245) (--surface-mist) |  | 16px 16px 4px | 10px 14px |  |  |
| 241 | `div.msgs.p4 > div.ai-msg > span.ai-av` |  | 1255,132 | 28×28 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 9999px |  |  |  |
| 242 | `div.ai-msg > span.ai-av > svg.i14` (icon: AiMagicIcon) |  | 1262,139 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 243 | `div.ai-msg > div.bd > p` | Here’s the change for 3 people. Nothing changes until you press Apply. | 1293,136 | 393×40 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 244 | `div.ai-msg > div.bd > div.draft` |  | 1293,184 | 393×212 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(234, 234, 236) (--border-divider) | 16px | 14px 16px |  | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px |
| 245 | `div.bd > div.draft > div.dl` | Drafted by AI — review before applying | 1310,199 | 359×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 246 | `div.draft > div.dl > svg.i14` (icon: AiMagicIcon) |  | 1310,200 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 247 | `div.bd > div.draft > div.chgl` | Peter Brown Platform → | 1310,215 | 359×32 | Inter 13px/20px 400 | rgb(11, 11, 12) (--text-primary) |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  | 8px |  |
| 248 | `div.draft > div.chgl > span.av.a20.t-ocean` | PB | 1310,221 | 20×20 | Inter 9px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 9999px |  |  |  |
| 249 | `div.draft > div.chgl > b` | Web app | 1614,221 | 55×20 | Inter 13px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 250 | `div.bd > div.draft > div.chgl` | Olivia White Sales → | 1310,247 | 359×32 | Inter 13px/20px 400 | rgb(11, 11, 12) (--text-primary) |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  | 8px |  |
| 251 | `div.draft > div.chgl > span.av.a20.t-teal` | OW | 1310,253 | 20×20 | Inter 9px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 9999px |  |  |  |
| 252 | `div.draft > div.chgl > b` | Web app | 1614,253 | 55×20 | Inter 13px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 253 | `div.bd > div.draft > div.chgl` | John Miller Finance → | 1310,279 | 359×32 | Inter 13px/20px 400 | rgb(11, 11, 12) (--text-primary) |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  | 8px |  |
| 254 | `div.draft > div.chgl > span.av.a20.t-bronze` | JM | 1310,285 | 20×20 | Inter 9px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 9999px |  |  |  |
| 255 | `div.draft > div.chgl > b` | Web app | 1614,285 | 55×20 | Inter 13px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 256 | `div.bd > div.draft > div.chgl.mut` | From Thu, 1 Jan | 1310,311 | 359×32 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 8px |  |
| 257 | `div.draft > div.ft > button.btn.sec.sm` | Edit | 1310,349 | 68×32 | Inter 13px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 10px | 6px |  |
| 258 | `div.ft > button.btn.sec.sm > svg.i16` (icon: PencilEdit02Icon) |  | 1321,357 | 16×16 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 259 | `div.draft > div.ft > button.btn.pri.sm` | Apply | 1589,349 | 80×32 | Inter 13px/20px 500 | rgb(255, 255, 255) (--text-inverse) | rgb(110, 22, 48) (--accent) | 1px solid rgb(110, 22, 48) (--accent) | 8px | 0px 10px | 6px |  |
| 260 | `div.ft > button.btn.pri.sm > svg.i16` (icon: Tick02Icon) |  | 1600,357 | 16×16 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
| 261 | `aside.ap.dock2.p4 > div.apf > div.aib.p4` |  | 1247,1008 | 447×88 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(218, 218, 223) (--border-field) | 18px | 8px 8px 8px 14px |  |  |
| 262 | `div.aib.p4 > div.row1 > span.ctx` | About: 3 people selected | 1262,1017 | 173×24 | Inter 12px/16px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 6px | 0px 6px 0px 8px | 4px |  |
| 263 | `span.ctx > span.x > svg.i12` (icon: CancelIcon) |  | 1417,1023 | 12×12 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 264 | `div.aib.p4 > div.row2 > svg.i20.spk` (icon: AiMagicIcon) |  | 1262,1057 | 20×20 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 265 | `div.aib.p4 > div.row2 > span.plc` | Ask, search or tell noddo what to do | 1292,1057 | 238×20 | Inter 14px/20px 400 | rgb(156, 156, 163) (--text-disabled) |  |  |  |  |  |  |
| 266 | `div.aib.p4 > div.row2 > button.ib40` |  | 1550,1047 | 40×40 |  |  |  |  | 12px | 1px 6px |  |  |
| 267 | `div.row2 > button.ib40 > svg.i20` (icon: AddIcon) |  | 1560,1057 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 268 | `div.aib.p4 > div.row2 > button.ib40` |  | 1600,1047 | 40×40 |  |  |  |  | 12px | 1px 6px |  |  |
| 269 | `div.row2 > button.ib40 > svg.i20` (icon: MicIcon) |  | 1610,1057 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 270 | `div.aib.p4 > div.row2 > button.send` |  | 1650,1047 | 40×40 |  |  | rgb(110, 22, 48) (--accent) |  | 12px | 1px 6px |  |  |
| 271 | `div.row2 > button.send > svg.i20` (icon: ArrowUp02Icon) |  | 1660,1057 | 20×20 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
