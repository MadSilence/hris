# 3-chat-screen / Q1-Search-open-W

Board title: Q1w · Both sidebars open — “Search chats” opens a search window over the screen (as in Claude), not a page: recent chats until you type

Rendered at 1710×1112 (the board frame). x/y are page pixels from the top-left of the frame; the sidebar is left out (see 1-sidebar). Colours are rgb with the token they resolve to. Picture: `images/Q1-Search-open-W.png`, 2×: `renders-2x/Q1-Search-open-W@2x.png`.

| # | element | text | x,y | w×h | font | colour | background | border | radius | padding | gap | shadow |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `div.ccw > aside.kcol.k5` |  | 240,0 | 300×1112 |  |  | rgb(255, 255, 255) (--surface-card) | T 0 | R 1px solid rgb(234, 234, 236) (--border-divider) | B 0 | L 0 |  | 20px 10px 12px |  |  |
| 2 | `aside.kcol.k5 > div.k5top > div.k5a` | New chat | 250,20 | 243×36 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  | 8px | 0px 8px | 10px |  |
| 3 | `div.k5top > div.k5a > svg.i20` (icon: AddIcon) |  | 258,28 | 20×20 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 4 | `aside.kcol.k5 > div.k5top > button.ib` |  | 497,22 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 5 | `div.k5top > button.ib > svg.i16` (icon: SidebarLeftIcon) |  | 505,30 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 6 | `div.ccw > aside.kcol.k5 > div.k5a.q2` | Search chats | 250,58 | 279×36 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  | 8px | 0px 8px | 10px |  |
| 7 | `aside.kcol.k5 > div.k5a.q2 > svg.i20` (icon: SearchIcon) |  | 258,66 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 8 | `aside.kcol.k5 > div.k5s > span` | Pinned | 258,122 | 40×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 9 | `aside.kcol.k5 > div.k5s > svg.i12` (icon: ArrowDownIcon) |  | 302,124 | 12×12 |  | rgb(156, 156, 163) (--text-disabled) stroke 1.75 |  |  |  |  |  |  |
| 10 | `div.ccw > aside.kcol.k5 > div.k5r.on` |  | 250,148 | 279×36 |  |  | color(srgb 0.914706 0.862941 0.878235) (--accent-muted) |  | 8px | 0px 6px | 10px |  |
| 11 | `aside.kcol.k5 > div.k5r.on > span.k5i` |  | 256,154 | 24×24 |  |  | rgb(255, 255, 255) (--surface-card) |  | 50% |  |  |  |
| 12 | `div.k5r.on > span.k5i > svg.i14` (icon: UserGroupIcon) |  | 261,159 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 13 | `aside.kcol.k5 > div.k5r.on > span.q` | Design out next week | 290,156 | 233×20 | Inter 14px/20px 500 | rgb(110, 22, 48) (--accent) |  |  |  |  |  |  |
| 14 | `aside.kcol.k5 > div.k5r > span.k5i` |  | 256,190 | 24×24 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 50% |  |  |  |
| 15 | `div.k5r > span.k5i > svg.i14` (icon: ChartHistogramIcon) |  | 261,195 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 16 | `aside.kcol.k5 > div.k5r > span.q` | Headcount by team | 290,192 | 233×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 17 | `aside.kcol.k5 > div.k5s > span` | Folders | 258,248 | 42×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 18 | `aside.kcol.k5 > div.k5s > svg.i12` (icon: ArrowDownIcon) |  | 304,250 | 12×12 |  | rgb(156, 156, 163) (--text-disabled) stroke 1.75 |  |  |  |  |  |  |
| 19 | `aside.kcol.k5 > div.k5f > svg.i12` (icon: ArrowDownIcon) |  | 258,286 | 12×12 |  | rgb(156, 156, 163) (--text-disabled) stroke 1.75 |  |  |  |  |  |  |
| 20 | `aside.kcol.k5 > div.k5f > svg.i16` (icon: FolderIcon) |  | 278,284 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 21 | `aside.kcol.k5 > div.k5f > span.q` | Onboarding Ben | 302,282 | 204×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 22 | `aside.kcol.k5 > div.k5f > span.n` | 2 | 514,282 | 7×20 | Inter 12px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 23 | `aside.kcol.k5 > div.k5r.ind > span.k5i` |  | 284,316 | 24×24 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 50% |  |  |  |
| 24 | `div.k5r.ind > span.k5i > svg.i14` (icon: HomeIcon) |  | 289,321 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 25 | `aside.kcol.k5 > div.k5r.ind > span.q` | Welcome plan | 318,318 | 205×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 26 | `aside.kcol.k5 > div.k5r.ind > span.k5i` |  | 284,352 | 24×24 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 50% |  |  |  |
| 27 | `div.k5r.ind > span.k5i > svg.i14` (icon: MegaphoneIcon) |  | 289,357 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 28 | `aside.kcol.k5 > div.k5r.ind > span.q` | Laptop for Data | 318,354 | 205×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 29 | `aside.kcol.k5 > div.k5f > svg.i12` (icon: ArrowRightIcon) |  | 258,394 | 12×12 |  | rgb(156, 156, 163) (--text-disabled) stroke 1.75 |  |  |  |  |  |  |
| 30 | `aside.kcol.k5 > div.k5f > svg.i16` (icon: FolderIcon) |  | 278,392 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 31 | `aside.kcol.k5 > div.k5f > span.q` | Year-end reports | 302,390 | 204×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 32 | `aside.kcol.k5 > div.k5f > span.n` | 5 | 514,390 | 7×20 | Inter 12px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 33 | `aside.kcol.k5 > div.k5s > span` | Recents | 258,446 | 46×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 34 | `aside.kcol.k5 > div.k5s > svg.i12` (icon: ArrowDownIcon) |  | 308,448 | 12×12 |  | rgb(156, 156, 163) (--text-disabled) stroke 1.75 |  |  |  |  |  |  |
| 35 | `aside.kcol.k5 > div.k5s > button.k5sort` | Newest | 450,445 | 71×19 | Inter 12px/normal 400 | rgb(107, 107, 112) (--text-tertiary) |  |  | 6px | 2px 6px | 4px |  |
| 36 | `div.k5s > button.k5sort > svg.i12` (icon: ArrowDownIcon) |  | 503,448 | 12×12 |  | rgb(156, 156, 163) (--text-disabled) stroke 1.75 |  |  |  |  |  |  |
| 37 | `aside.kcol.k5 > div.k5r > span.k5i` |  | 256,478 | 24×24 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 50% |  |  |  |
| 38 | `div.k5r > span.k5i > svg.i14` (icon: HomeIcon) |  | 261,483 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 39 | `aside.kcol.k5 > div.k5r > span.q` | Welcome email for Ben | 290,480 | 233×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 40 | `div.k5r > span.k5i.bare > svg.i16` (icon: AiMagicIcon) |  | 260,518 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 41 | `aside.kcol.k5 > div.k5r > span.q` | Ideas for the team offsite | 290,516 | 233×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 42 | `aside.kcol.k5 > div.k5r > span.k5i` |  | 256,550 | 24×24 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 50% |  |  |  |
| 43 | `div.k5r > span.k5i > svg.i14` (icon: UserGroupIcon) |  | 261,555 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 44 | `aside.kcol.k5 > div.k5r > span.q` | Platform joiners in December | 290,552 | 233×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 45 | `aside.kcol.k5 > div.k5r > span.k5i` |  | 256,586 | 24×24 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 50% |  |  |  |
| 46 | `div.k5r > span.k5i > svg.i14` (icon: FlashIcon) |  | 261,591 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 47 | `aside.kcol.k5 > div.k5r > span.q` | Probation reminders | 290,588 | 233×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 48 | `aside.kcol.k5 > div.k5r > span.k5i` |  | 256,622 | 24×24 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 50% |  |  |  |
| 49 | `div.k5r > span.k5i > svg.i14` (icon: MegaphoneIcon) |  | 261,627 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 50 | `aside.kcol.k5 > div.k5r > span.q` | Parental leave in Spain | 290,624 | 233×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 51 | `aside.kcol.k5 > div.k5r > span.k5i` |  | 256,658 | 24×24 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 50% |  |  |  |
| 52 | `div.k5r > span.k5i > svg.i14` (icon: FileIcon) |  | 261,663 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 53 | `aside.kcol.k5 > div.k5r > span.q` | Who hasn’t signed the new handbook in the London office | 290,660 | 233×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 54 | `aside.kcol.k5 > div.k5r > span.k5i` |  | 256,694 | 24×24 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 50% |  |  |  |
| 55 | `div.k5r > span.k5i > svg.i14` (icon: ChartHistogramIcon) |  | 261,699 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 56 | `aside.kcol.k5 > div.k5r > span.q` | Support sick days | 290,696 | 233×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 57 | `aside.kcol.k5 > div.k5r > span.k5i` |  | 256,730 | 24×24 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 50% |  |  |  |
| 58 | `div.k5r > span.k5i > svg.i14` (icon: UserGroupIcon) |  | 261,735 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 59 | `aside.kcol.k5 > div.k5r > span.q` | Move Tom to Web app | 290,732 | 233×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 60 | `div.k5r > span.k5i.bare > svg.i16` (icon: AiMagicIcon) |  | 260,770 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 61 | `aside.kcol.k5 > div.k5r > span.q` | What’s new in December | 290,768 | 233×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 62 | `main.mn.chatpg.open` |  | 540,0 | 1170×1112 |  |  | rgb(255, 255, 255) (--surface-card) |  |  |  |  |  |
| 63 | `main.mn.chatpg.open > div.ctop > b` | Design out next week | 564,21 | 156×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 64 | `main.mn.chatpg.open > div.ctop > span.tag` | People | 730,21 | 55×22 | Inter 12px/20px 400 | rgb(69, 69, 74) (--text-secondary) | rgb(234, 234, 236) (--border-divider) |  | 6px | 0px 8px |  |  |
| 65 | `main.mn.chatpg.open > div.ctop > button.ib` |  | 1654,16 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 66 | `div.ctop > button.ib > svg.i20` (icon: MoreHorizontalIcon) |  | 1660,22 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 67 | `div.cwrap.c2 > div.msgs.wide > div.me-msg` | Who in Design is out next week? | 1262,88 | 243×40 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) | rgb(243, 243, 245) (--surface-mist) |  | 16px 16px 4px | 10px 14px |  |  |
| 68 | `div.msgs.wide > div.ai-msg > span.ai-av` |  | 745,144 | 28×28 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 9999px |  |  |  |
| 69 | `div.ai-msg > span.ai-av > svg.i14` (icon: AiMagicIcon) |  | 752,151 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 70 | `div.ai-msg > div.bd > p` | Three people in Design are out next week, 7–11 Dec. | 783,148 | 722×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 71 | `div.bd > div.plist > div.pline` |  | 783,176 | 722×53 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 6px 0px | 2px 10px |  |
| 72 | `div.plist > div.pline > span.av.t-plum` | AL | 783,188 | 28×28 | Inter 11px/20px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 9999px |  |  |  |
| 73 | `div.plist > div.pline > b` | Anna Lee | 821,182 | 684×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 74 | `div.plist > div.pline > span.pol` | Annual leave | 821,203 | 114×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 6px |  |
| 75 | `div.pline > span.pol > span.pm.m-ocean` |  | 821,205 | 16×16 |  |  | rgb(217, 232, 255) |  | 50% |  |  |  |
| 76 | `div.plist > div.pline > span.dt` | Mon 7 – Fri 11 Dec | 945,203 | 560×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 77 | `div.bd > div.plist > div.pline` |  | 783,229 | 722×53 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 6px 0px | 2px 10px |  |
| 78 | `div.plist > div.pline > span.av.t-teal` | EB | 783,241 | 28×28 | Inter 11px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 9999px |  |  |  |
| 79 | `div.plist > div.pline > b` | Emma Brown | 821,235 | 684×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 80 | `div.plist > div.pline > span.pol` | Annual leave | 821,256 | 114×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 6px |  |
| 81 | `div.pline > span.pol > span.pm.m-ocean` |  | 821,258 | 16×16 |  |  | rgb(217, 232, 255) |  | 50% |  |  |  |
| 82 | `div.plist > div.pline > span.dt` | from Tue 8 Dec · back 4 Jan | 945,256 | 560×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 83 | `div.plist > div.pline > span.av.t-bronze` | LG | 783,294 | 28×28 | Inter 11px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 9999px |  |  |  |
| 84 | `div.plist > div.pline > b` | Lucy Green | 821,288 | 684×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 85 | `div.plist > div.pline > span.pol` | Personal day | 821,309 | 115×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 6px |  |
| 86 | `div.pline > span.pol > span.pm.m-bronze` |  | 821,311 | 16×16 |  |  | rgb(252, 231, 191) |  | 50% |  |  |  |
| 87 | `div.plist > div.pline > span.dt` | Wed 9 Dec | 946,309 | 559×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 88 | `div.ai-msg > div.bd > button.lnk` | Open in Calendar | 783,342 | 152×32 | Inter 13px/normal 500 | rgb(110, 22, 48) (--accent) | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 10px | 6px |  |
| 89 | `div.bd > button.lnk > svg.i16` (icon: ArrowRight02Icon) |  | 908,350 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 90 | `div.cwrap.c2 > div.msgs.wide > div.me-msg` | Ask Anna’s manager to plan cover for the Atlas launch | 1121,390 | 384×40 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) | rgb(243, 243, 245) (--surface-mist) |  | 16px 16px 4px | 10px 14px |  |  |
| 91 | `div.msgs.wide > div.ai-msg > span.ai-av` |  | 745,446 | 28×28 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 9999px |  |  |  |
| 92 | `div.ai-msg > span.ai-av > svg.i14` (icon: AiMagicIcon) |  | 752,453 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 93 | `div.ai-msg > div.bd > p` | Here’s a message to Sarah Wilson, Anna’s manager. Nothing is sent until you press Send. | 783,450 | 722×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 94 | `div.ai-msg > div.bd > div.draft` |  | 783,478 | 722×170 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(234, 234, 236) (--border-divider) | 16px | 14px 16px |  | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px |
| 95 | `div.bd > div.draft > div.dl` | Drafted by AI — review before sending | 800,493 | 688×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 96 | `div.draft > div.dl > svg.i14` (icon: AiMagicIcon) |  | 800,494 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 97 | `div.bd > div.draft > div.to` | Sarah Wilson | 800,519 | 688×20 | Inter 13px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 8px |  |
| 98 | `div.draft > div.to > span.lb` | To | 800,519 | 20×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 99 | `div.draft > div.to > span.av.a20.t-ocean` | SW | 828,519 | 20×20 | Inter 9px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 9999px |  |  |  |
| 100 | `div.bd > div.draft > p` | Hi Sarah, Anna is on annual leave 7–11 Dec, the week of the Atlas launch. Could you plan who covers her design reviews that week? Thanks, Kate | 800,549 | 688×40 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 101 | `div.draft > div.ft > button.btn.sec.sm` | Edit | 800,601 | 68×32 | Inter 13px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 10px | 6px |  |
| 102 | `div.ft > button.btn.sec.sm > svg.i16` (icon: PencilEdit02Icon) |  | 811,609 | 16×16 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 103 | `div.draft > div.ft > button.btn.pri.sm` | Send | 1412,601 | 76×32 | Inter 13px/20px 500 | rgb(255, 255, 255) (--text-inverse) | rgb(110, 22, 48) (--accent) | 1px solid rgb(110, 22, 48) (--accent) | 8px | 0px 10px | 6px |  |
| 104 | `div.ft > button.btn.pri.sm > svg.i16` (icon: Sent02Icon) |  | 1423,609 | 16×16 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
| 105 | `main.mn.chatpg.open > div.cbox > div.aib` |  | 745,1000 | 760×88 |  |  | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(218, 218, 223) (--border-field) | 18px | 8px 8px 8px 14px |  |  |
| 106 | `div.aib > div.row1 > span.ctx` | About: People · 20 | 760,1009 | 136×24 | Inter 12px/16px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 6px | 0px 6px 0px 8px | 4px |  |
| 107 | `span.ctx > span.x > svg.i12` (icon: CancelIcon) |  | 878,1015 | 12×12 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 108 | `div.aib > div.row2 > svg.i20.spk` (icon: AiMagicIcon) |  | 760,1049 | 20×20 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 109 | `div.aib > div.row2 > span.plc` | Ask, search or tell noddo what to do | 790,1049 | 238×20 | Inter 14px/20px 400 | rgb(156, 156, 163) (--text-disabled) |  |  |  |  |  |  |
| 110 | `div.aib > div.row2 > button.ib40` |  | 1356,1039 | 40×40 |  |  |  |  | 12px | 1px 6px |  |  |
| 111 | `div.row2 > button.ib40 > svg.i20` (icon: AddIcon) |  | 1366,1049 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 112 | `div.aib > div.row2 > button.ib40` |  | 1406,1039 | 40×40 |  |  |  |  | 12px | 1px 6px |  |  |
| 113 | `div.row2 > button.ib40 > svg.i20` (icon: MicIcon) |  | 1416,1049 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 114 | `div.aib > div.row2 > button.send` |  | 1456,1039 | 40×40 |  |  | rgb(110, 22, 48) (--accent) |  | 12px | 1px 6px |  |  |
| 115 | `div.row2 > button.send > svg.i20` (icon: ArrowUp02Icon) |  | 1466,1049 | 20×20 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
| 116 | `div.scrim` |  | 0,0 | 1710×1112 |  |  | rgba(11, 11, 12, 0.24) |  |  |  |  |  |
| 117 | `div.swin` |  | 535,96 | 640×360 |  |  | rgb(255, 255, 255) (--surface-card) |  | 20px | 0px 0px 8px |  | rgba(11, 11, 12, 0.14) 0px 8px 32px 0px |
| 118 | `div.swin > div.pin2` |  | 535,96 | 640×56 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 16px | 10px |  |
| 119 | `div.swin > div.pin2 > svg.i20` (icon: SearchIcon) |  | 551,114 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 120 | `div.swin > div.pin2 > span.plc` | Search chats | 581,114 | 99×20 | Inter 16px/20px 400 | rgb(156, 156, 163) (--text-disabled) |  |  |  |  |  |  |
| 121 | `div.swin > div.pin2 > span.kb` | esc | 1126,114 | 33×20 | Inter 11px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  | 1px solid rgb(218, 218, 223) (--border-field) | 6px | 1px 6px |  |  |
| 122 | `div.swin > div.sflt > span.chip.on` | All | 551,164 | 37×28 | Inter 12px/20px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 1px solid color(srgb 0.715686 0.543137 0.594118) (--accent-ring) | 9999px | 0px 10px |  |  |
| 123 | `div.swin > div.sflt > span.chip` | Chat | 594,164 | 49×28 | Inter 12px/20px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(218, 218, 223) (--border-field) | 9999px | 0px 10px |  |  |
| 124 | `div.swin > div.sflt > span.chip` | People | 648,164 | 61×28 | Inter 12px/20px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(218, 218, 223) (--border-field) | 9999px | 0px 10px |  |  |
| 125 | `div.swin > div.sflt > span.chip` | Reports | 716,164 | 67×28 | Inter 12px/20px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(218, 218, 223) (--border-field) | 9999px | 0px 10px |  |  |
| 126 | `div.swin > div.sflt > span.chip` | Documents | 789,164 | 87×28 | Inter 12px/20px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(218, 218, 223) (--border-field) | 9999px | 0px 10px |  |  |
| 127 | `div.swin > div.sflt > span.chip` | Home | 882,164 | 56×28 | Inter 12px/20px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-card) | 1px solid rgb(218, 218, 223) (--border-field) | 9999px | 0px 10px |  |  |
| 128 | `div.swin > div.sgl` | Recent | 535,196 | 640×32 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 12px 18px 4px |  |  |
| 129 | `div.swin > div.srow > span.q` | Headcount by team | 553,240 | 130×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 130 | `div.srow > span.apin > svg.i14` (icon: PinIcon) |  | 693,243 | 14×14 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 131 | `div.swin > div.srow > span.tpill` | Reports | 1012,238 | 83×24 | Inter 12px/20px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 9999px | 0px 10px 0px 8px | 6px |  |
| 132 | `div.srow > span.tpill > svg.i14` (icon: ChartHistogramIcon) |  | 1020,243 | 14×14 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 133 | `div.swin > div.srow > span.when` | Fri | 1105,240 | 52×20 | Inter 12px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 134 | `div.swin > div.srow > span.q` | Welcome email for Ben | 553,284 | 152×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 135 | `div.swin > div.srow > span.tpill` | Home | 1023,282 | 72×24 | Inter 12px/20px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 9999px | 0px 10px 0px 8px | 6px |  |
| 136 | `div.srow > span.tpill > svg.i14` (icon: HomeIcon) |  | 1031,287 | 14×14 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 137 | `div.swin > div.srow > span.when` | Today | 1105,284 | 52×20 | Inter 12px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 138 | `div.swin > div.srow > span.q` | Ideas for the team offsite | 553,328 | 165×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 139 | `div.swin > div.srow > span.tpill.chat` | Chat | 1030,326 | 65×24 | Inter 12px/20px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 9999px | 0px 10px 0px 8px | 6px |  |
| 140 | `div.srow > span.tpill.chat > svg.i14` (icon: AiMagicIcon) |  | 1038,331 | 14×14 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 141 | `div.swin > div.srow > span.when` | Today | 1105,328 | 52×20 | Inter 12px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 142 | `div.swin > div.srow > span.q` | Platform joiners in December | 553,372 | 192×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 143 | `div.swin > div.srow > span.tpill` | People | 1018,370 | 77×24 | Inter 12px/20px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 9999px | 0px 10px 0px 8px | 6px |  |
| 144 | `div.srow > span.tpill > svg.i14` (icon: UserGroupIcon) |  | 1026,375 | 14×14 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 145 | `div.swin > div.srow > span.when` | Today | 1105,372 | 52×20 | Inter 12px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 146 | `div.swin > div.srow > span.q` | Welcome plan | 553,416 | 94×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 147 | `div.swin > div.srow > span.afol` | Onboarding Ben | 657,416 | 110×20 | Inter 12px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 4px |  |
| 148 | `div.srow > span.afol > svg.i14` (icon: FolderIcon) |  | 657,419 | 14×14 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 149 | `div.swin > div.srow > span.tpill` | Home | 1023,414 | 72×24 | Inter 12px/20px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 9999px | 0px 10px 0px 8px | 6px |  |
| 150 | `div.srow > span.tpill > svg.i14` (icon: HomeIcon) |  | 1031,419 | 14×14 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 151 | `div.swin > div.srow > span.when` | Mon | 1105,416 | 52×20 | Inter 12px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
