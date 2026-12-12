# chat-folders / CF2-FolderMenu

Board title: CF2-FolderMenu · 2 · Chat folders — every folder row has ⋯ on hover: Rename (the name turns into the same field) · Delete folder (red). Delete moves its chats back to Recents, no confirm; toast "Folder deleted" with Undo

Rendered at 1710×1112 (the board frame). x/y are page pixels from the top-left of the frame; the sidebar is left out. Colours are shown as rgb and the token they resolve to. Picture: `renders-2x/chat-folders/CF2-FolderMenu@2x.png` and `screens/chat-folders/images/CF2-FolderMenu.png`.

| # | element | text | x,y | w×h | font | colour | background | border | radius | padding | gap | shadow |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `div.ccw > aside.kcol.k5` |  | 240,0 | 300×1112 |  |  | rgb(255, 255, 255) (--surface-page) | T 0 | R 1px solid rgb(234, 234, 236) (--border-divider) | B 0 | L 0 |  | 20px 10px 12px |  |  |
| 2 | `aside.kcol.k5 > div.k5top > div.k5a` | New chat | 250,20 | 243×36 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  | 8px | 0px 8px | 10px |  |
| 3 | `div.k5top > div.k5a > svg.i20` (icon: AddIcon) |  | 258,28 | 20×20 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 4 | `aside.kcol.k5 > div.k5top > button.ib` |  | 497,22 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 5 | `div.k5top > button.ib > svg.i16` (icon: SidebarLeftIcon) |  | 505,30 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 6 | `div.ccw > aside.kcol.k5 > div.k5a.q2` | Search chats | 250,58 | 279×36 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  | 8px | 0px 8px | 10px |  |
| 7 | `aside.kcol.k5 > div.k5a.q2 > svg.i20` (icon: SearchIcon) |  | 258,66 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 8 | `aside.kcol.k5 > div.k5s > span` | Pinned | 258,122 | 40×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 9 | `aside.kcol.k5 > div.k5s > svg.i12` (icon: ArrowDownIcon) |  | 302,124 | 12×12 |  | rgb(156, 156, 163) (--text-disabled) stroke 1.75 |  |  |  |  |  |  |
| 10 | `div.ccw > aside.kcol.k5 > div.k5r.on` |  | 250,148 | 279×36 |  |  | color(srgb 0.914706 0.862941 0.878235) (--accent-muted) |  | 8px | 0px 6px | 10px |  |
| 11 | `aside.kcol.k5 > div.k5r.on > span.k5i` |  | 256,154 | 24×24 |  |  | rgb(255, 255, 255) (--surface-page) |  | 50% |  |  |  |
| 12 | `div.k5r.on > span.k5i > svg.i14` (icon: UserGroupIcon) |  | 261,159 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 13 | `aside.kcol.k5 > div.k5r.on > span.q` | Design out next week | 290,156 | 233×20 | Inter 14px/20px 500 | rgb(110, 22, 48) (--accent) |  |  |  |  |  |  |
| 14 | `aside.kcol.k5 > div.k5r > span.k5i` |  | 256,190 | 24×24 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 50% |  |  |  |
| 15 | `div.k5r > span.k5i > svg.i14` (icon: ChartHistogramIcon) |  | 261,195 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 16 | `aside.kcol.k5 > div.k5r > span.q` | Headcount by team | 290,192 | 233×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 17 | `aside.kcol.k5 > div.k5s > span` | Folders | 258,248 | 42×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 18 | `aside.kcol.k5 > div.k5s > svg.i12` (icon: ArrowDownIcon) |  | 304,250 | 12×12 |  | rgb(156, 156, 163) (--text-disabled) stroke 1.75 |  |  |  |  |  |  |
| 19 | `aside.kcol.k5 > div.hov.k5f > svg.i12` (icon: ArrowDownIcon) |  | 258,286 | 12×12 |  | rgb(156, 156, 163) (--text-disabled) stroke 1.75 |  |  |  |  |  |  |
| 20 | `aside.kcol.k5 > div.hov.k5f > svg.i16` (icon: FolderIcon) |  | 278,284 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 21 | `aside.kcol.k5 > div.hov.k5f > span.q` | Onboarding Ben | 302,282 | 204×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 22 | `aside.kcol.k5 > div.hov.k5f > span.n` | 2 | 514,282 | 7×20 | Inter 12px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 23 | `aside.kcol.k5 > div.k5r.ind > span.k5i` |  | 284,316 | 24×24 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 50% |  |  |  |
| 24 | `div.k5r.ind > span.k5i > svg.i14` (icon: HomeIcon) |  | 289,321 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 25 | `aside.kcol.k5 > div.k5r.ind > span.q` | Welcome plan | 318,318 | 205×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 26 | `aside.kcol.k5 > div.k5r.ind > span.k5i` |  | 284,352 | 24×24 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 50% |  |  |  |
| 27 | `div.k5r.ind > span.k5i > svg.i14` (icon: MegaphoneIcon) |  | 289,357 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 28 | `aside.kcol.k5 > div.k5r.ind > span.q` | Laptop for Data | 318,354 | 205×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 29 | `div.ccw > aside.kcol.k5 > div.k5f` |  | 250,382 | 279×36 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px | 0px 8px | 8px |  |
| 30 | `aside.kcol.k5 > div.k5f > svg.i12` (icon: ArrowRightIcon) |  | 258,394 | 12×12 |  | rgb(156, 156, 163) (--text-disabled) stroke 1.75 |  |  |  |  |  |  |
| 31 | `aside.kcol.k5 > div.k5f > svg.i16` (icon: FolderIcon) |  | 278,392 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 32 | `aside.kcol.k5 > div.k5f > span.q` | Year-end reports | 302,390 | 183×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 33 | `aside.kcol.k5 > div.k5f > button.k5mo` |  | 493,386 | 28×28 |  |  |  |  | 6px | 1px 6px |  |  |
| 34 | `div.k5f > button.k5mo > svg.i16` (icon: MoreHorizontalIcon) |  | 499,392 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 35 | `aside.kcol.k5 > div.k5s > span` | Recents | 258,446 | 46×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 36 | `aside.kcol.k5 > div.k5s > svg.i12` (icon: ArrowDownIcon) |  | 308,448 | 12×12 |  | rgb(156, 156, 163) (--text-disabled) stroke 1.75 |  |  |  |  |  |  |
| 37 | `aside.kcol.k5 > div.k5s > button.k5sort` | Newest | 450,445 | 71×19 | Inter 12px/normal 400 | rgb(107, 107, 112) (--text-tertiary) |  |  | 6px | 2px 6px | 4px |  |
| 38 | `div.k5s > button.k5sort > svg.i12` (icon: ArrowDownIcon) |  | 503,448 | 12×12 |  | rgb(156, 156, 163) (--text-disabled) stroke 1.75 |  |  |  |  |  |  |
| 39 | `aside.kcol.k5 > div.k5r > span.k5i` |  | 256,478 | 24×24 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 50% |  |  |  |
| 40 | `div.k5r > span.k5i > svg.i14` (icon: HomeIcon) |  | 261,483 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 41 | `aside.kcol.k5 > div.k5r > span.q` | Welcome email for Ben | 290,480 | 233×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 42 | `div.k5r > span.k5i.bare > svg.i16` (icon: AiMagicIcon) |  | 260,518 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 43 | `aside.kcol.k5 > div.k5r > span.q` | Ideas for the team offsite | 290,516 | 233×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 44 | `aside.kcol.k5 > div.k5r > span.k5i` |  | 256,550 | 24×24 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 50% |  |  |  |
| 45 | `div.k5r > span.k5i > svg.i14` (icon: UserGroupIcon) |  | 261,555 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 46 | `aside.kcol.k5 > div.k5r > span.q` | Platform joiners in December | 290,552 | 233×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 47 | `aside.kcol.k5 > div.k5r > span.k5i` |  | 256,586 | 24×24 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 50% |  |  |  |
| 48 | `div.k5r > span.k5i > svg.i14` (icon: FlashIcon) |  | 261,591 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 49 | `aside.kcol.k5 > div.k5r > span.q` | Probation reminders | 290,588 | 233×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 50 | `aside.kcol.k5 > div.k5r > span.k5i` |  | 256,622 | 24×24 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 50% |  |  |  |
| 51 | `div.k5r > span.k5i > svg.i14` (icon: MegaphoneIcon) |  | 261,627 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 52 | `aside.kcol.k5 > div.k5r > span.q` | Parental leave in Spain | 290,624 | 233×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 53 | `aside.kcol.k5 > div.k5r > span.k5i` |  | 256,658 | 24×24 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 50% |  |  |  |
| 54 | `div.k5r > span.k5i > svg.i14` (icon: FileIcon) |  | 261,663 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 55 | `aside.kcol.k5 > div.k5r > span.q` | Who hasn’t signed the new handbook in the London office | 290,660 | 233×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 56 | `aside.kcol.k5 > div.k5r > span.k5i` |  | 256,694 | 24×24 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 50% |  |  |  |
| 57 | `div.k5r > span.k5i > svg.i14` (icon: ChartHistogramIcon) |  | 261,699 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 58 | `aside.kcol.k5 > div.k5r > span.q` | Support sick days | 290,696 | 233×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 59 | `aside.kcol.k5 > div.k5r > span.k5i` |  | 256,730 | 24×24 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 50% |  |  |  |
| 60 | `div.k5r > span.k5i > svg.i14` (icon: UserGroupIcon) |  | 261,735 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 61 | `aside.kcol.k5 > div.k5r > span.q` | Move Tom to Web app | 290,732 | 233×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 62 | `div.k5r > span.k5i.bare > svg.i16` (icon: AiMagicIcon) |  | 260,770 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 63 | `aside.kcol.k5 > div.k5r > span.q` | What’s new in December | 290,768 | 233×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 64 | `main.mn.chatpg.open` |  | 540,0 | 1170×1112 |  |  | rgb(255, 255, 255) (--surface-page) |  |  |  |  |  |
| 65 | `main.mn.chatpg.open > div.ctop > span.thov` | Design out next week | 554,14 | 198×36 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) | rgb(243, 243, 245) (--surface-mist) |  | 8px | 0px 10px | 8px |  |
| 66 | `div.ctop > span.thov > svg.i14` (icon: PencilEdit02Icon) |  | 728,25 | 14×14 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 67 | `main.mn.chatpg.open > div.ctop > span.tag` | People | 762,21 | 55×22 | Inter 12px/20px 400 | rgb(69, 69, 74) (--text-secondary) | rgb(234, 234, 236) (--border-divider) |  | 6px | 0px 8px |  |  |
| 68 | `main.mn.chatpg.open > div.ctop > button.ib` |  | 1654,16 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 69 | `div.ctop > button.ib > svg.i20` (icon: MoreHorizontalIcon) |  | 1660,22 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 70 | `div.cwrap.c2 > div.msgs.wide > div.me-msg` | Who in Design is out next week? | 1262,88 | 243×40 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) | rgb(243, 243, 245) (--surface-mist) |  | 16px 16px 4px | 10px 14px |  |  |
| 71 | `div.msgs.wide > div.ai-msg > span.ai-av` |  | 745,144 | 28×28 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 9999px |  |  |  |
| 72 | `div.ai-msg > span.ai-av > svg.i14` (icon: AiMagicIcon) |  | 752,151 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 73 | `div.ai-msg > div.bd > p` | Three people in Design are out next week, 7–11 Dec. | 783,148 | 722×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 74 | `div.bd > div.plist > div.pline` |  | 783,176 | 722×53 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 6px 0px | 2px 10px |  |
| 75 | `div.plist > div.pline > span.av.t-plum` | AL | 783,188 | 28×28 | Inter 11px/20px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 9999px |  |  |  |
| 76 | `div.plist > div.pline > b` | Anna Lee | 821,182 | 684×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 77 | `div.plist > div.pline > span.pol` | Annual leave | 821,203 | 114×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 6px |  |
| 78 | `div.plist > div.pline > span.pol::after` | content: "·" | left auto top auto right auto bottom auto · 3.75px×20px · position static |  |  |  |  |  |  |  |  |  |
| 79 | `div.pline > span.pol > span.pm.m-ocean` |  | 821,205 | 16×16 |  |  | rgb(217, 232, 255) |  | 50% |  |  |  |
| 80 | `div.pline > span.pol > span.pm.m-ocean::after` |  | left auto top auto right auto bottom auto · 8px×8px · position static |  |  |  | rgb(91, 143, 224) |  | 50% |  |  |  |
| 81 | `div.plist > div.pline > span.dt` | Mon 7 – Fri 11 Dec | 945,203 | 560×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 82 | `div.bd > div.plist > div.pline` |  | 783,229 | 722×53 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 6px 0px | 2px 10px |  |
| 83 | `div.plist > div.pline > span.av.t-teal` | EB | 783,241 | 28×28 | Inter 11px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 9999px |  |  |  |
| 84 | `div.plist > div.pline > b` | Emma Brown | 821,235 | 684×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 85 | `div.plist > div.pline > span.pol` | Annual leave | 821,256 | 114×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 6px |  |
| 86 | `div.plist > div.pline > span.pol::after` | content: "·" | left auto top auto right auto bottom auto · 3.75px×20px · position static |  |  |  |  |  |  |  |  |  |
| 87 | `div.pline > span.pol > span.pm.m-ocean` |  | 821,258 | 16×16 |  |  | rgb(217, 232, 255) |  | 50% |  |  |  |
| 88 | `div.pline > span.pol > span.pm.m-ocean::after` |  | left auto top auto right auto bottom auto · 8px×8px · position static |  |  |  | rgb(91, 143, 224) |  | 50% |  |  |  |
| 89 | `div.plist > div.pline > span.dt` | from Tue 8 Dec · back 4 Jan | 945,256 | 560×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 90 | `div.plist > div.pline > span.av.t-bronze` | LG | 783,294 | 28×28 | Inter 11px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 9999px |  |  |  |
| 91 | `div.plist > div.pline > b` | Lucy Green | 821,288 | 684×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 92 | `div.plist > div.pline > span.pol` | Personal day | 821,309 | 115×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 6px |  |
| 93 | `div.plist > div.pline > span.pol::after` | content: "·" | left auto top auto right auto bottom auto · 3.75px×20px · position static |  |  |  |  |  |  |  |  |  |
| 94 | `div.pline > span.pol > span.pm.m-bronze` |  | 821,311 | 16×16 |  |  | rgb(252, 231, 191) |  | 50% |  |  |  |
| 95 | `div.pline > span.pol > span.pm.m-bronze::after` |  | left auto top auto right auto bottom auto · 8px×8px · position static |  |  |  | rgb(217, 154, 43) |  | 50% |  |  |  |
| 96 | `div.plist > div.pline > span.dt` | Wed 9 Dec | 946,309 | 559×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 97 | `div.ai-msg > div.bd > button.lnk` | Open in Calendar | 783,342 | 152×32 | Inter 13px/normal 500 | rgb(110, 22, 48) (--accent) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 10px | 6px |  |
| 98 | `div.bd > button.lnk > svg.i16` (icon: ArrowRight02Icon) |  | 908,350 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 99 | `div.cwrap.c2 > div.msgs.wide > div.me-msg` | Ask Anna’s manager to plan cover for the Atlas launch | 1121,390 | 384×40 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) | rgb(243, 243, 245) (--surface-mist) |  | 16px 16px 4px | 10px 14px |  |  |
| 100 | `div.msgs.wide > div.ai-msg > span.ai-av` |  | 745,446 | 28×28 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 9999px |  |  |  |
| 101 | `div.ai-msg > span.ai-av > svg.i14` (icon: AiMagicIcon) |  | 752,453 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 102 | `div.ai-msg > div.bd > p` | Here’s a message to Sarah Wilson, Anna’s manager. Nothing is sent until you press Send. | 783,450 | 722×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 103 | `div.ai-msg > div.bd > div.draft` |  | 783,478 | 722×170 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 16px | 14px 16px |  | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px |
| 104 | `div.bd > div.draft > div.dl` | Drafted by AI — review before sending | 800,493 | 688×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 105 | `div.draft > div.dl > svg.i14` (icon: AiMagicIcon) |  | 800,494 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 106 | `div.bd > div.draft > div.to` | Sarah Wilson | 800,519 | 688×20 | Inter 13px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 8px |  |
| 107 | `div.draft > div.to > span.lb` | To | 800,519 | 20×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 108 | `div.draft > div.to > span.av.a20.t-ocean` | SW | 828,519 | 20×20 | Inter 9px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 9999px |  |  |  |
| 109 | `div.bd > div.draft > p` | Hi Sarah, Anna is on annual leave 7–11 Dec, the week of the Atlas launch. Could you plan who covers her design reviews that week? Thanks, Ka | 800,549 | 688×40 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 110 | `div.draft > div.ft > button.btn.sec.sm` | Edit | 800,601 | 68×32 | Inter 13px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 10px | 6px |  |
| 111 | `div.ft > button.btn.sec.sm > svg.i16` (icon: PencilEdit02Icon) |  | 811,609 | 16×16 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 112 | `div.draft > div.ft > button.btn.pri.sm` | Send | 1412,601 | 76×32 | Inter 13px/20px 500 | rgb(255, 255, 255) (--text-inverse) | rgb(110, 22, 48) (--accent) | 1px solid rgb(110, 22, 48) (--accent) | 8px | 0px 10px | 6px |  |
| 113 | `div.ft > button.btn.pri.sm > svg.i16` (icon: Sent02Icon) |  | 1423,609 | 16×16 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
| 114 | `main.mn.chatpg.open > div.cbox > div.aib` |  | 745,1000 | 760×88 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 18px | 8px 8px 8px 14px |  |  |
| 115 | `div.aib > div.row1 > span.ctx` | About: People · 20 | 760,1009 | 136×24 | Inter 12px/16px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 6px | 0px 6px 0px 8px | 4px |  |
| 116 | `span.ctx > span.x > svg.i12` (icon: CancelIcon) |  | 878,1015 | 12×12 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 117 | `div.aib > div.row2 > svg.i20.spk` (icon: AiMagicIcon) |  | 760,1049 | 20×20 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 118 | `div.aib > div.row2 > span.plc` | Ask, search or tell noddo what to do | 790,1049 | 238×20 | Inter 14px/20px 400 | rgb(156, 156, 163) (--text-disabled) |  |  |  |  |  |  |
| 119 | `div.aib > div.row2 > button.ib40` |  | 1356,1039 | 40×40 |  |  |  |  | 12px | 1px 6px |  |  |
| 120 | `div.row2 > button.ib40 > svg.i20` (icon: AddIcon) |  | 1366,1049 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 121 | `div.aib > div.row2 > button.ib40` |  | 1406,1039 | 40×40 |  |  |  |  | 12px | 1px 6px |  |  |
| 122 | `div.row2 > button.ib40 > svg.i20` (icon: MicIcon) |  | 1416,1049 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 123 | `div.aib > div.row2 > button.send` |  | 1456,1039 | 40×40 |  |  | rgb(110, 22, 48) (--accent) |  | 12px | 1px 6px |  |  |
| 124 | `div.row2 > button.send > svg.i20` (icon: ArrowUp02Icon) |  | 1466,1049 | 20×20 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
| 125 | `div.cmenu.rm` |  | 330,420 | 200×99 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 10px | 4px |  | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px |
| 126 | `div.cmenu.rm > div.cmi.act` | Rename | 335,425 | 190×40 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  | 8px | 0px 10px | 10px |  |
| 127 | `div.cmenu.rm > div.cmi.act > svg.i16` (icon: PencilEdit02Icon) |  | 345,437 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 128 | `div.cmenu.rm > div.cms` |  | 335,469 | 190×1 |  |  | rgb(234, 234, 236) (--border-divider) |  |  |  |  |  |
| 129 | `div.cmenu.rm > div.cmi.act.red` | Delete folder | 335,474 | 190×40 | Inter 14px/20px 400 | rgb(196, 43, 28) (--danger) |  |  | 8px | 0px 10px | 10px |  |
| 130 | `div.cmenu.rm > div.cmi.act.red > svg.i16` (icon: Delete02Icon) |  | 345,486 | 16×16 |  | rgb(196, 43, 28) (--danger) stroke 1.75 |  |  |  |  |  |  |
