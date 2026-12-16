# profile-header-teams / UV3-TeamsCount

Board title: 1 · Several teams in the profile header: the count — “3 teams” — and, on pointing at it, a small light tooltip with every team, one per line. One team is shown by its name, as now

Rendered at 1710×1112 (the board frame). x/y are page pixels from the top-left of the frame; the sidebar is left out (use the new sidebar shipped 30 Nov). Colours are shown as rgb and the token they resolve to. Picture: `renders-2x/profile-header-teams/UV3-TeamsCount@2x.png` and `screens/profile-header-teams/images/UV3-TeamsCount.png`.

| # | element | text | x,y | w×h | font | colour | background | border | radius | padding | gap | shadow |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `main.c-main > div.r0.r3 > span.av.t-teal` | KW | 272,32 | 96×96 | Inter 32px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 999px |  |  |  |
| 2 | `div.r0-id > div.q-nmE > h2` | Kate Wilson | 392,45 | 167×38 | Inter Tight 30px/38px 600 ls -0.6px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 3 | `div.r0.r3 > div.r0-id > span.r0-jt` | Product designer | 392,91 | 167×24 | Inter 16px/24px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 4 | `div.r0-fs > div.r0-f.r0-i > span.av.t-plum.r0-ia` | MJ | 1024,62 | 36×36 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) | rgb(236, 230, 239) (--tag-plum-bg) |  | 999px |  |  |  |
| 5 | `div.r0-f.r0-i > div > span` | Manager | 1072,61 | 96×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 6 | `div.r0-f.r0-i > div > b` | Mary Johnson | 1072,79 | 96×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 7 | `div.r0-fs > div.r0-f.r0-i > span.r0-ic` |  | 1216,62 | 36×36 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 8 | `div.r0-f.r0-i > span.r0-ic > svg.i16` (icon: UserMultipleIcon) |  | 1226,72 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 9 | `div.r0-f.r0-i > div > span` | Teams | 1264,61 | 53×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 10 | `div.r0-f.r0-i > div > b` | 3 teams | 1264,79 | 53×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 11 | `div > b > span` |  | 1264,105 | 218×82 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 10px | 10px 14px | 6px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px |
| 12 | `b > span > span` | Design systems and accessibility | 1279,116 | 188×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 13 | `b > span > span` | Brand | 1279,138 | 188×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 14 | `b > span > span` | Growth | 1279,160 | 188×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 15 | `div.r0-fs > div.r0-f.r0-i > span.r0-ic` |  | 1366,62 | 36×36 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px |  |  |  |
| 16 | `div.r0-f.r0-i > span.r0-ic > svg.i16` (icon: Calendar03Icon) |  | 1376,72 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 17 | `div.r0-f.r0-i > div > span` | With us | 1414,61 | 43×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 18 | `div.r0-f.r0-i > div > b` | 3y 5m | 1414,79 | 43×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 19 | `div.r0.r3 > div.r0-b > span.r0-sp.act` | Active | 1536,68 | 74×24 | Inter 12px/16px 600 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 999px | 0px 10px 0px 8px | 5px |  |
| 20 | `div.r0-b > span.r0-sp.act > svg.i14` (icon: CheckmarkCircle02Icon) |  | 1544,73 | 14×14 |  | rgb(30, 122, 79) (--success) stroke 1.75 |  |  |  |  |  |  |
| 21 | `div.r0.r3 > div.r0-b > button.btn.sec.ico` |  | 1642,62 | 36×36 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px |  | 8px |  |
| 22 | `div.r0-b > button.btn.sec.ico > svg.i16` (icon: MoreHorizontalIcon) |  | 1652,72 | 16×16 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 23 | `main.c-main > div.q-tabs` |  | 272,168 | 1406×36 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px | 4px | 4px |  |
| 24 | `main.c-main > div.q-tabs > span.on` | Public profile | 276,172 | 112×28 | Inter 14px/20px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.914706 0.862941 0.878235) (--accent-muted) |  | 999px | 0px 12px |  |  |
| 25 | `main.c-main > div.q-tabs > span` | Personal info | 392,172 | 112×28 | Inter 14px/20px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  | 999px | 0px 12px |  |  |
| 26 | `main.c-main > div.q-tabs > span` | Documents | 507,172 | 100×28 | Inter 14px/20px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  | 999px | 0px 12px |  |  |
| 27 | `main.c-main > div.q-tabs > span` | Time off | 612,172 | 80×28 | Inter 14px/20px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  | 999px | 0px 12px |  |  |
| 28 | `main.c-main > div.q-tabs > span` | Salary | 695,172 | 66×28 | Inter 14px/20px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  | 999px | 0px 12px |  |  |
| 29 | `main.c-main > div.q-tabs > span` | Attendance | 765,172 | 101×28 | Inter 14px/20px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  | 999px | 0px 12px |  |  |
| 30 | `main.c-main > div.q-tabs > span` | Forms | 870,172 | 66×28 | Inter 14px/20px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  | 999px | 0px 12px |  |  |
| 31 | `main.c-main > div.q-tabs > span` | Reviews | 940,172 | 80×28 | Inter 14px/20px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  | 999px | 0px 12px |  |  |
| 32 | `main.c-main > div.q-tabs > span` | Tasks | 1023,172 | 63×28 | Inter 14px/20px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  | 999px | 0px 12px |  |  |
| 33 | `main.c-main > div.q-tabs > span` | Notes | 1090,172 | 63×28 | Inter 14px/20px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  | 999px | 0px 12px |  |  |
| 34 | `div.q-body > div > div` |  | 315,252 | 1320×406 |  |  | color(srgb 0.971569 0.954314 0.959412) |  | 32px | 48px 56px | 64px |  |
| 35 | `div > div > span` |  | 1255,32 | 520×520 |  |  |  | 44px solid color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 999px |  |  |  |
| 36 | `div > div > span` |  | 1105,588 | 200×200 |  |  |  | 26px solid color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 999px |  |  |  |
| 37 | `div > div > div` |  | 371,300 | 560×310 |  |  | rgb(110, 22, 48) (--accent) |  | 24px | 30px 34px |  | color(srgb 0.431373 0.0862745 0.188235 / 0.55) 0px 34px 60px -22px, color(srgb 0.431373 0.0862745 0.188235 / 0.35) 0px 8px 18px -8px |
| 38 | `div > div > span` |  | 741,170 | 300×300 |  |  |  | 34px solid rgba(255, 255, 255, 0.07) | 999px |  |  |  |
| 39 | `div > div > b` | Kate Wilson | 405,330 | 189×40 | Inter Tight 34px/40px 600 ls -0.68px | rgb(255, 255, 255) (--text-inverse) |  |  |  |  |  |  |
| 40 | `div > div > span` | she/her | 604,347 | 51×20 | Inter 14px/20px 400 | rgb(255, 255, 255) (--text-inverse) |  |  |  |  |  |  |
| 41 | `div > div > span` | 0:02 | 665,336 | 67×28 | Inter 12px/16px 500 | rgb(255, 255, 255) (--text-inverse) |  | 1px solid rgba(255, 255, 255, 0.4) | 999px | 0px 10px 0px 8px | 6px |  |
| 42 | `div > span > svg` (icon: Volume02Icon) |  | 674,343 | 14×14 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
| 43 | `div > div > div` | Product designer · Design systems and accessibility, Brand, Growth | 405,374 | 420×40 | Inter 14px/20px 400 | rgb(255, 255, 255) (--text-inverse) |  |  |  |  |  |  |
| 44 | `div > div > span.uct` | kate.wilson@acme.com | 405,532 | 184×20 | Inter 14px/20px 500 | rgb(255, 255, 255) (--text-inverse) |  |  |  |  | 8px |  |
| 45 | `span.uct > span > svg` (icon: MailIcon) |  | 405,534 | 16×16 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
| 46 | `div > div > span.uct` | +370 612 34 567 | 617,532 | 137×20 | Inter 14px/20px 500 | rgb(255, 255, 255) (--text-inverse) |  |  |  |  | 8px |  |
| 47 | `span.uct > span > svg` (icon: Call02Icon) |  | 617,534 | 16×16 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
| 48 | `div > div > span.uct` | katewilson | 405,560 | 184×20 | Inter 14px/20px 500 | rgb(255, 255, 255) (--text-inverse) |  |  |  |  | 8px |  |
| 49 | `span.uct > span > svg` (icon: LinkedinIcon) |  | 405,562 | 16×16 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
| 50 | `div > div > span.uct` | katewilson | 617,560 | 137×20 | Inter 14px/20px 500 | rgb(255, 255, 255) (--text-inverse) |  |  |  |  | 8px |  |
| 51 | `span.uct > span > svg` (icon: DribbbleIcon) |  | 617,562 | 16×16 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
| 52 | `div > div > div` | Product designer who turns messy flows into calm screens. Ask me about design systems, type, or the best coffee in Vilnius. | 995,358 | 584×108 | Inter Tight 24px/36px 500 ls -0.24px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 53 | `div > div > div` | 14:32 in Vilnius | 995,506 | 584×24 | Inter 16px/24px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 10px |  |
| 54 | `div > div > span.udot` |  | 995,514 | 8×8 |  |  | rgb(30, 122, 79) (--success) |  | 8px |  |  |  |
| 55 | `div > div > div.uk` | 1 h ahead of you · works 9:00–17:30 | 1013,534 | 566×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 56 | `div > div > div` | Works with | 371,706 | 234×22 | Inter Tight 16px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 57 | `div > div > div.uk` | Design systems and accessibility · 9 people | 371,736 | 234×36 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 58 | `div > div > span.av.t-teal` | AM | 371,787 | 32×32 | Inter 11px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 999px |  |  |  |
| 59 | `div > div > div` | Anna Miller | 413,784 | 75×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 60 | `div > div > div.uk` | Design lead | 413,804 | 75×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 61 | `div > div > span.av.t-bronze` | DC | 371,837 | 32×32 | Inter 11px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 999px |  |  |  |
| 62 | `div > div > div` | David Clark | 413,834 | 105×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 63 | `div > div > div.uk` | Product designer | 413,854 | 105×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 64 | `div > div > div` | See all 9 | 371,884 | 234×18 | Inter 13px/18px 500 | rgb(110, 22, 48) (--accent) |  |  |  |  |  |  |
| 65 | `div > div > div.uk` | Brand · 5 people | 371,924 | 234×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 66 | `div > div > span.av.t-plum` | EB | 371,957 | 32×32 | Inter 11px/20px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 999px |  |  |  |
| 67 | `div > div > div` | Emma Brown | 413,954 | 89×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 68 | `div > div > div.uk` | UX researcher | 413,974 | 89×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 69 | `div > div > span.av.t-ocean` | TR | 371,1007 | 32×32 | Inter 11px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 999px |  |  |  |
| 70 | `div > div > div` | Tom Reed | 413,1004 | 94×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 71 | `div > div > div.uk` | Brand designer | 413,1024 | 94×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 72 | `div > div > div` | See all 5 | 371,1054 | 234×18 | Inter 13px/18px 500 | rgb(110, 22, 48) (--accent) |  |  |  |  |  |  |
| 73 | `div > div > div.uk` | Growth · 4 people | 371,1094 | 234×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 74 | `div > div > span.av.t-teal` | LS | 371,1127 | 32×32 | Inter 11px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 999px |  |  |  |
| 75 | `div > div > div` | Lucy Scott | 413,1124 | 71×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 76 | `div > div > div.uk` | UX writer | 413,1144 | 71×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 77 | `div > div > span.av.t-teal` | AM | 371,1177 | 32×32 | Inter 11px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 999px |  |  |  |
| 78 | `div > div > div` | Anna Miller | 413,1174 | 75×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 79 | `div > div > div.uk` | Design lead | 413,1194 | 75×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 80 | `div > div > div` | See all 4 | 371,1224 | 234×18 | Inter 13px/18px 500 | rgb(110, 22, 48) (--accent) |  |  |  |  |  |  |
| 81 | `div > div > div` | Good at | 669,706 | 315×22 | Inter Tight 16px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 82 | `div > div > span.ut` | Figma | 669,746 | 66×30 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 999px | 0px 13px |  |  |
| 83 | `div > div > span.ut` | Design systems | 740,746 | 127×30 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 999px | 0px 13px |  |  |
| 84 | `div > div > span.ut` | User research | 669,784 | 115×30 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 999px | 0px 13px |  |  |
| 85 | `div > div > span.ut` | Prototyping | 790,784 | 100×30 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 999px | 0px 13px |  |  |
| 86 | `div > div > span.ut` | Accessibility | 669,822 | 107×30 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 999px | 0px 13px |  |  |
| 87 | `div > div > span.ut` | Illustration | 782,822 | 93×30 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 999px | 0px 13px |  |  |
| 88 | `div > div > span.ut` | Motion | 881,822 | 71×30 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 999px | 0px 13px |  |  |
| 89 | `div > div > span.ut` | Workshops | 669,860 | 98×30 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 999px | 0px 13px |  |  |
| 90 | `div > div > span.ut` | UX writing | 773,860 | 93×30 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 999px | 0px 13px |  |  |
| 91 | `div > div > span.ut` | Usability testing | 669,898 | 128×30 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 999px | 0px 13px |  |  |
| 92 | `div > div > div` | Speaks | 1048,706 | 234×22 | Inter Tight 16px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 93 | `div > div > div` | Lithuanian | 1048,746 | 234×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 12px |  |
| 94 | `div > div > span` | Native or bilingual | 1171,746 | 110×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 95 | `div > div > span` |  | 1048,772 | 44×6 |  |  | rgb(110, 22, 48) (--accent) |  | 6px |  |  |  |
| 96 | `div > div > span` |  | 1095,772 | 44×6 |  |  | rgb(110, 22, 48) (--accent) |  | 6px |  |  |  |
| 97 | `div > div > span` |  | 1142,772 | 44×6 |  |  | rgb(110, 22, 48) (--accent) |  | 6px |  |  |  |
| 98 | `div > div > span` |  | 1190,772 | 44×6 |  |  | rgb(110, 22, 48) (--accent) |  | 6px |  |  |  |
| 99 | `div > div > span` |  | 1237,772 | 44×6 |  |  | rgb(110, 22, 48) (--accent) |  | 6px |  |  |  |
| 100 | `div > div > div` | English | 1048,794 | 234×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 12px |  |
| 101 | `div > div > span` | Full professional | 1181,794 | 100×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 102 | `div > div > span` |  | 1048,820 | 44×6 |  |  | rgb(110, 22, 48) (--accent) |  | 6px |  |  |  |
| 103 | `div > div > span` |  | 1095,820 | 44×6 |  |  | rgb(110, 22, 48) (--accent) |  | 6px |  |  |  |
| 104 | `div > div > span` |  | 1142,820 | 44×6 |  |  | rgb(110, 22, 48) (--accent) |  | 6px |  |  |  |
| 105 | `div > div > span` |  | 1190,820 | 44×6 |  |  | rgb(110, 22, 48) (--accent) |  | 6px |  |  |  |
| 106 | `div > div > span` |  | 1237,820 | 44×6 |  |  | color(srgb 0.943137 0.908627 0.918824) |  | 6px |  |  |  |
| 107 | `div > div > div` | Russian | 1048,842 | 234×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 12px |  |
| 108 | `div > div > span` | Professional working | 1153,842 | 128×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 109 | `div > div > span` |  | 1048,868 | 44×6 |  |  | rgb(110, 22, 48) (--accent) |  | 6px |  |  |  |
| 110 | `div > div > span` |  | 1095,868 | 44×6 |  |  | rgb(110, 22, 48) (--accent) |  | 6px |  |  |  |
| 111 | `div > div > span` |  | 1142,868 | 44×6 |  |  | rgb(110, 22, 48) (--accent) |  | 6px |  |  |  |
| 112 | `div > div > span` |  | 1190,868 | 44×6 |  |  | color(srgb 0.943137 0.908627 0.918824) |  | 6px |  |  |  |
| 113 | `div > div > span` |  | 1237,868 | 44×6 |  |  | color(srgb 0.943137 0.908627 0.918824) |  | 6px |  |  |  |
| 114 | `div > div > div` | German | 1048,890 | 234×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 12px |  |
| 115 | `div > div > span` | Elementary | 1212,890 | 69×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 116 | `div > div > span` |  | 1048,916 | 44×6 |  |  | rgb(110, 22, 48) (--accent) |  | 6px |  |  |  |
| 117 | `div > div > span` |  | 1095,916 | 44×6 |  |  | color(srgb 0.943137 0.908627 0.918824) |  | 6px |  |  |  |
| 118 | `div > div > span` |  | 1142,916 | 44×6 |  |  | color(srgb 0.943137 0.908627 0.918824) |  | 6px |  |  |  |
| 119 | `div > div > span` |  | 1190,916 | 44×6 |  |  | color(srgb 0.943137 0.908627 0.918824) |  | 6px |  |  |  |
| 120 | `div > div > span` |  | 1237,916 | 44×6 |  |  | color(srgb 0.943137 0.908627 0.918824) |  | 6px |  |  |  |
| 121 | `div > div > div` | Dates | 1373,706 | 206×22 | Inter Tight 16px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 122 | `div > div > span` |  | 1373,754 | 40×40 |  |  | color(srgb 0.95451 0.926902 0.935059) |  | 999px |  |  |  |
| 123 | `div > span > svg` (icon: BirthdayCakeIcon) |  | 1383,764 | 20×20 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 124 | `div > div > div.uk` | Birthday | 1425,746 | 63×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 125 | `div > div > div` | 14 March | 1425,764 | 63×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 126 | `div > div > div.uk` | in 88 days | 1425,784 | 63×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 127 | `div > div > span` |  | 1373,830 | 40×40 |  |  | color(srgb 0.95451 0.926902 0.935059) |  | 999px |  |  |  |
| 128 | `div > span > svg` (icon: Calendar03Icon) |  | 1383,840 | 20×20 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 129 | `div > div > div.uk` | At Acme since | 1425,822 | 106×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 130 | `div > div > div` | 12 Jun 2023 | 1425,840 | 106×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 131 | `div > div > div.uk` | 3 years 5 months | 1425,860 | 106×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 132 | `main.c-main > div.q-body > div.ke-ed` | Edit | 1575,1036 | 95×48 | Inter 15px/22px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 999px | 0px 22px 0px 18px | 8px | rgba(11, 11, 12, 0.14) 0px 8px 32px 0px |
| 133 | `div.q-body > div.ke-ed > svg` (icon: PencilEdit02Icon) |  | 1594,1051 | 18×18 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
