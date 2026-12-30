# inbox / X9-AIList

Board: 3 · AI panel open — one column, list

Rendered at 1710×1112 (the board frame). x/y are page pixels from the top-left of the frame; the sidebar is left out. Colours are rgb and the token they resolve to. Picture: `renders-2x/inbox/X9-AIList@2x.png` and `screens/inbox/images/X9-AIList.png`.

| # | element | text | x,y | w×h | font | colour | background | border | radius | padding | gap | shadow |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `div.lc-pg` |  | 240,0 | 990×1112 |  |  | rgb(255, 255, 255) (--surface-page) |  |  | 32px 48px 0px | 20px |  |
| 2 | `div.lc-pg > div.lc-ph > h1` | Inbox | 288,32 | 82×40 | Inter Tight 32px/40px 600 ls -0.64px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 3 | `div.lc-pg > div.lc-ph > span.q-arch` | History | 969,42 | 72×20 | Inter 14px/20px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 6px |  |
| 4 | `div.lc-ph > span.q-arch > svg` (icon: HistoryIcon) |  | 969,43 | 18×18 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 5 | `div.lc-pg > div.lc-ph > button.btn.sec` | Settings | 1073,34 | 109×36 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 14px | 6px |  |
| 6 | `div.lc-ph > button.btn.sec > svg` (icon: SettingsIcon) |  | 1088,43 | 18×18 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 7 | `div.lc-pg > div > div.q-panel.w` |  | 288,96 | 894×828 |  |  | rgb(246, 241, 243) |  | 28px | 20px 12px 10px |  |  |
| 8 | `div > div.q-panel.w > div.q-pl` | Waiting on you | 300,116 | 870×42 | Inter Tight 16px/24px 600 ls -0.16px | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px 8px | 8px |  |
| 9 | `div.q-panel.w > div.q-pl > em` | 9 | 432,124 | 8×18 | Inter 13px/18px 400 ls -0.16px | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 10 | `div.q-panel.w > div.q-pl > span.q-sw` |  | 1082,116 | 76×34 |  |  | rgb(234, 223, 227) |  | 999px | 3px | 2px |  |
| 11 | `div.q-pl > span.q-sw > span.on` |  | 1085,119 | 34×28 |  |  | rgb(255, 255, 255) (--surface-page) |  | 999px |  |  | rgba(11, 11, 12, 0.08) 0px 1px 2px 0px |
| 12 | `span.q-sw > span.on > svg` (icon: LeftToRightListBulletIcon) |  | 1094,125 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 13 | `span.q-sw > span > svg` (icon: LayersIcon) |  | 1130,125 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 14 | `div > div.q-panel.w > div.v-w` |  | 300,158 | 870×76 |  |  | rgb(255, 255, 255) (--surface-page) |  | 18px | 16px 18px | 16px |  |
| 15 | `div.q-panel.w > div.v-w > span.q-a` | AP | 318,174 | 44×44 | Inter 14px/14px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 50% |  |  |  |
| 16 | `div.v-w > div.q-b > div` | wants 5 days of vacation | 378,176 | 591×22 | Inter 15px/22px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 17 | `div.q-b > div > b` | Anna Peters | 378,177 | 88×19 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 18 | `div.v-w > div.q-b > span` | Mon 14 → Fri 18 Dec | 378,199 | 591×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 19 | `div.v-w > div.nb-act > button.btn.sec.sm` | Decline | 985,180 | 69×32 | Inter 13px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 10px | 6px |  |
| 20 | `div.v-w > div.nb-act > button.btn.pri.sm` | Approve | 1061,180 | 91×32 | Inter 13px/20px 500 | rgb(255, 255, 255) (--text-inverse) | rgb(110, 22, 48) (--accent) | 1px solid rgb(110, 22, 48) (--accent) | 8px | 0px 10px | 6px |  |
| 21 | `div.nb-act > button.btn.pri.sm > span.nb-ring` |  | 1072,191 | 10×10 |  |  |  | 2px solid rgb(214, 190, 197) | 50% |  |  |  |
| 22 | `div > div.q-panel.w > div.v-w` |  | 300,242 | 870×76 |  |  | rgb(255, 255, 255) (--surface-page) |  | 18px | 16px 18px | 16px |  |
| 23 | `div.q-panel.w > div.v-w > span.q-a` | BT | 318,258 | 44×44 | Inter 14px/14px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 50% |  |  |  |
| 24 | `div.v-w > div.q-b > div` | wants to cancel a sick day | 378,260 | 591×22 | Inter 15px/22px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 25 | `div.q-b > div > b` | Ben Taylor | 378,261 | 77×19 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 26 | `div.v-w > div.q-b > span` | Thu, 3 Dec | 378,283 | 591×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 27 | `div.v-w > div.nb-act > button.btn.sec.sm` | Decline | 985,264 | 69×32 | Inter 13px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 10px | 6px |  |
| 28 | `div.v-w > div.nb-act > button.btn.pri.sm` | Approve | 1061,264 | 91×32 | Inter 13px/20px 500 | rgb(255, 255, 255) (--text-inverse) | rgb(110, 22, 48) (--accent) | 1px solid rgb(110, 22, 48) (--accent) | 8px | 0px 10px | 6px |  |
| 29 | `div.nb-act > button.btn.pri.sm > span.nb-ring` |  | 1072,275 | 10×10 |  |  |  | 2px solid rgb(214, 190, 197) | 50% |  |  |  |
| 30 | `div > div.q-panel.w > div.v-w` |  | 300,326 | 870×76 |  |  | rgb(255, 255, 255) (--surface-page) |  | 18px | 16px 18px | 16px |  |
| 31 | `div.q-panel.w > div.v-w > span.q-a` | AM | 318,342 | 44×44 | Inter 14px/14px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 50% |  |  |  |
| 32 | `div.v-w > div.q-b > div` | sent a document to sign | 378,344 | 708×22 | Inter 15px/22px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 33 | `div.q-b > div > b` | Alice Morgan | 378,345 | 96×19 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 34 | `div.v-w > div.q-b > span` | Employment contract amendment · sign by Thu, 17 Dec | 378,367 | 708×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 35 | `div.v-w > div.nb-act > button.btn.sec.sm` | Sign | 1102,348 | 50×32 | Inter 13px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 10px | 6px |  |
| 36 | `div > div.q-panel.w > div.v-w` |  | 300,410 | 870×76 |  |  | rgb(255, 255, 255) (--surface-page) |  | 18px | 16px 18px | 16px |  |
| 37 | `div.q-panel.w > div.v-w > span.q-t` |  | 318,426 | 44×44 |  |  | rgb(246, 241, 243) |  | 14px |  |  |  |
| 38 | `div.v-w > span.q-t > svg` (icon: BookOpenIcon) |  | 330,438 | 20×20 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 39 | `div.v-w > div.q-b > div` | was updated | 378,428 | 639×22 | Inter 15px/22px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 40 | `div.q-b > div > b` | Remote work policy | 378,429 | 143×19 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 41 | `div.v-w > div.q-b > span` | Agree by Fri, 18 Dec | 378,451 | 639×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 42 | `div.v-w > div.nb-act > button.btn.sec.sm` | Read and agree | 1033,432 | 119×32 | Inter 13px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 10px | 6px |  |
| 43 | `div > div.q-panel.w > div.v-w` |  | 300,494 | 870×76 |  |  | rgb(255, 255, 255) (--surface-page) |  | 18px | 16px 18px | 16px |  |
| 44 | `div.q-panel.w > div.v-w > span.q-a` | LW | 318,510 | 44×44 | Inter 14px/14px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 50% |  |  |  |
| 45 | `div.v-w > div.q-b > div` | wants 1 day of vacation | 378,512 | 591×22 | Inter 15px/22px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 46 | `div.q-b > div > b` | Lily Walker | 378,513 | 79×19 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 47 | `div.v-w > div.q-b > span` | Mon, 28 Dec | 378,535 | 591×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 48 | `div.v-w > div.nb-act > button.btn.sec.sm` | Decline | 985,516 | 69×32 | Inter 13px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 10px | 6px |  |
| 49 | `div.v-w > div.nb-act > button.btn.pri.sm` | Approve | 1061,516 | 91×32 | Inter 13px/20px 500 | rgb(255, 255, 255) (--text-inverse) | rgb(110, 22, 48) (--accent) | 1px solid rgb(110, 22, 48) (--accent) | 8px | 0px 10px | 6px |  |
| 50 | `div.nb-act > button.btn.pri.sm > span.nb-ring` |  | 1072,527 | 10×10 |  |  |  | 2px solid rgb(214, 190, 197) | 50% |  |  |  |
| 51 | `div > div.q-panel.w > div.v-w` |  | 300,578 | 870×76 |  |  | rgb(255, 255, 255) (--surface-page) |  | 18px | 16px 18px | 16px |  |
| 52 | `div.q-panel.w > div.v-w > span.q-t` |  | 318,594 | 44×44 |  |  | rgb(236, 230, 239) (--tag-plum-bg) |  | 14px |  |  |  |
| 53 | `div.v-w > span.q-t > svg` (icon: FlashIcon) |  | 330,606 | 20×20 |  | rgb(68, 31, 86) (--tag-plum-text) stroke 1.75 |  |  |  |  |  |  |
| 54 | `div.v-w > div.q-b > div` | needs approval | 378,596 | 591×22 | Inter 15px/22px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 55 | `div.q-b > div > b` | New laptop for Jack Turner | 378,597 | 197×19 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 56 | `div.v-w > div.q-b > span` | Flow “Equipment for new joiners” | 378,619 | 591×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 57 | `div.v-w > div.nb-act > button.btn.sec.sm` | Decline | 985,600 | 69×32 | Inter 13px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 10px | 6px |  |
| 58 | `div.v-w > div.nb-act > button.btn.pri.sm` | Approve | 1061,600 | 91×32 | Inter 13px/20px 500 | rgb(255, 255, 255) (--text-inverse) | rgb(110, 22, 48) (--accent) | 1px solid rgb(110, 22, 48) (--accent) | 8px | 0px 10px | 6px |  |
| 59 | `div.nb-act > button.btn.pri.sm > span.nb-ring` |  | 1072,611 | 10×10 |  |  |  | 2px solid rgb(214, 190, 197) | 50% |  |  |  |
| 60 | `div > div.q-panel.w > div.v-w` |  | 300,662 | 870×76 |  |  | rgb(255, 255, 255) (--surface-page) |  | 18px | 16px 18px | 16px |  |
| 61 | `div.q-panel.w > div.v-w > span.q-a` | PC | 318,678 | 44×44 | Inter 14px/14px 600 | rgb(42, 45, 121) (--tag-indigo-text) | rgb(231, 232, 245) (--tag-indigo-bg) |  | 50% |  |  |  |
| 62 | `div.v-w > div.q-b > div` | asked for a peer review | 378,680 | 658×22 | Inter 15px/22px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 63 | `div.q-b > div > b` | Peter Clark | 378,681 | 81×19 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 64 | `div.v-w > div.q-b > span` | Q4 review · write by Wed, 30 Dec | 378,703 | 658×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 65 | `div.v-w > div.nb-act > button.btn.sec.sm` | Write review | 1052,684 | 100×32 | Inter 13px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 10px | 6px |  |
| 66 | `div > div.q-panel.w > div.v-w` |  | 300,746 | 870×76 |  |  | rgb(255, 255, 255) (--surface-page) |  | 18px | 16px 18px | 16px |  |
| 67 | `div.q-panel.w > div.v-w > span.q-t` |  | 318,762 | 44×44 |  |  | rgb(226, 237, 238) (--tag-teal-bg) |  | 14px |  |  |  |
| 68 | `div.v-w > span.q-t > svg` (icon: ClockIcon) |  | 330,774 | 20×20 |  | rgb(10, 76, 81) (--tag-teal-text) stroke 1.75 |  |  |  |  |  |  |
| 69 | `div.v-w > div.q-b > div` | have no hours logged | 378,764 | 674×22 | Inter 15px/22px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 70 | `div.q-b > div > b` | 2 days | 378,765 | 48×19 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 71 | `div.v-w > div.q-b > span` | Mon, 21 Dec · Tue, 22 Dec | 378,787 | 674×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 72 | `div.v-w > div.nb-act > button.btn.sec.sm` | Log hours | 1068,768 | 84×32 | Inter 13px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 10px | 6px |  |
| 73 | `div > div.q-panel.w > div.v-w` |  | 300,830 | 870×76 |  |  | rgb(255, 255, 255) (--surface-page) |  | 18px | 16px 18px | 16px |  |
| 74 | `div.q-panel.w > div.v-w > span.q-a` | EB | 318,846 | 44×44 | Inter 14px/14px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 50% |  |  |  |
| 75 | `div.v-w > div.q-b > div` | asked for a document | 378,848 | 692×22 | Inter 15px/22px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 76 | `div.q-b > div > b` | Emma Brown | 378,849 | 95×19 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 77 | `div.v-w > div.q-b > span` | Passport copy · by Thu, 31 Dec | 378,871 | 692×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 78 | `div.v-w > div.nb-act > button.btn.sec.sm` | Upload | 1086,852 | 66×32 | Inter 13px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 10px | 6px |  |
| 79 | `div > div > div.v-day` | Today | 288,944 | 894×24 | Inter Tight 16px/24px 600 ls -0.16px | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 16px | 8px |  |
| 80 | `div > div.v-day > em` | 6 | 359,947 | 8×18 | Inter 13px/18px 400 ls -0.16px | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 81 | `div > div.v-day > a` | Clear all | 1095,947 | 71×18 | Inter 13px/18px 500 ls -0.16px | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 82 | `div.v-day > a > svg` (icon: TickDouble02Icon) |  | 1095,948 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 83 | `div > div.v-r.one.rd.q-r > span.q-t.v-gt` |  | 304,985 | 36×36 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 12px |  |  |  |
| 84 | `div.v-r.one.rd.q-r > span.q-t.v-gt > svg` (icon: Calendar03Icon) |  | 312,993 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 85 | `div.v-r.one.rd.q-r > div.q-b > div` | approved your time off | 354,993 | 230×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 86 | `div.q-b > div > b` | John Smith | 354,994 | 75×17 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 87 | `div.v-r.one.rd.q-r > div.q-b > span` | Tue 29 → Thu 31 Dec | 594,994 | 496×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 88 | `div > div.v-r.one.rd.q-r > span.q-tm` | 1h | 1104,995 | 12×16 | Inter 12px/16px 400 | rgb(138, 138, 144) |  |  |  |  |  |  |
| 89 | `div > div > div.v-r.hov.one.rd.q-r` |  | 288,1032 | 894×58 |  |  | rgb(247, 247, 248) (--surface-subtle) |  | 14px | 11px 16px | 14px |  |
| 90 | `div > div.v-r.hov.one.rd.q-r > span.q-t.v-gt` |  | 304,1043 | 36×36 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 12px |  |  |  |
| 91 | `div.v-r.hov.one.rd.q-r > span.q-t.v-gt > svg` (icon: MegaphoneIcon) |  | 312,1051 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 92 | `div.v-r.hov.one.rd.q-r > div.q-b > div` | posted in Company news | 354,1051 | 260×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 93 | `div.q-b > div > b` | Alice Morgan | 354,1052 | 88×17 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 94 | `div.v-r.hov.one.rd.q-r > div.q-b > span` | Office closed on 24 Dec | 624,1052 | 464×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 95 | `div > div.v-r.hov.one.rd.q-r > span.q-tm` | 2h | 1102,1053 | 14×16 | Inter 12px/16px 400 | rgb(138, 138, 144) |  |  |  |  |  |  |
| 96 | `div.v-r.hov.one.rd.q-r > span > button.q-x.hot` |  | 1130,1043 | 36×36 |  |  | rgb(255, 255, 255) (--surface-page) |  | 50% |  |  | rgba(11, 11, 12, 0.08) 0px 1px 2px 0px, rgb(234, 234, 236) 0px 0px 0px 1px |
| 97 | `span > button.q-x.hot > svg` (icon: Tick02Icon) |  | 1139,1052 | 18×18 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 98 | `div.v-r.hov.one.rd.q-r > span > span.v-tip` | Clear | 1118,1013 | 48×26 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 8px | 4px 8px |  | rgba(11, 11, 12, 0.08) 0px 4px 12px 0px |
| 99 | `div > div.v-r.one.rd.q-r > span.q-t.v-gt` |  | 304,1101 | 36×36 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 12px |  |  |  |
| 100 | `div.v-r.one.rd.q-r > span.q-t.v-gt > svg` (icon: StarIcon) |  | 312,1109 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 101 | `div.v-r.one.rd.q-r > div.q-b > div` | finished a self-review | 354,1109 | 215×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 102 | `div.q-b > div > b` | Grace Hall | 354,1110 | 69×17 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 103 | `div.v-r.one.rd.q-r > div.q-b > span` | Q4 review | 579,1110 | 508×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 104 | `div > div.v-r.one.rd.q-r > span.q-tm` | 3h | 1101,1111 | 15×16 | Inter 12px/16px 400 | rgb(138, 138, 144) |  |  |  |  |  |  |
| 105 | `div > div.v-r.one.rd.q-r > span.q-t.v-gt` |  | 304,1159 | 36×36 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 12px |  |  |  |
| 106 | `div.v-r.one.rd.q-r > span.q-t.v-gt > svg` (icon: UserGroupIcon) |  | 312,1167 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 107 | `div.v-r.one.rd.q-r > div.q-b > div` | joins your team | 354,1167 | 185×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 108 | `div.q-b > div > b` | Jack Turner | 354,1168 | 80×17 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 109 | `div.v-r.one.rd.q-r > div.q-b > span` | First day Mon, 28 Dec | 549,1168 | 538×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 110 | `div > div.v-r.one.rd.q-r > span.q-tm` | 4h | 1101,1169 | 15×16 | Inter 12px/16px 400 | rgb(138, 138, 144) |  |  |  |  |  |  |
| 111 | `div > div.v-r.one.rd.q-r > span.q-t.v-gt` |  | 304,1217 | 36×36 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 12px |  |  |  |
| 112 | `div.v-r.one.rd.q-r > span.q-t.v-gt > svg` (icon: Money03Icon) |  | 312,1225 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 113 | `div.v-r.one.rd.q-r > div.q-b > div` | is ready | 354,1225 | 177×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 114 | `div.q-b > div > b` | Payslip December | 354,1226 | 121×17 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 115 | `div.v-r.one.rd.q-r > div.q-b > span` | Your documents › Pay | 541,1226 | 546×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 116 | `div > div.v-r.one.rd.q-r > span.q-tm` | 5h | 1102,1227 | 14×16 | Inter 12px/16px 400 | rgb(138, 138, 144) |  |  |  |  |  |  |
| 117 | `div > div.v-r.one.rd.q-r > span.q-t.v-gt` |  | 304,1275 | 36×36 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 12px |  |  |  |
| 118 | `div.v-r.one.rd.q-r > span.q-t.v-gt > svg` (icon: Calendar03Icon) |  | 312,1283 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 119 | `div.v-r.one.rd.q-r > div.q-b > div` | canceled a vacation request | 354,1283 | 266×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 120 | `div.q-b > div > b` | Olivia Reed | 354,1284 | 75×17 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 121 | `div.v-r.one.rd.q-r > div.q-b > span` | Mon, 4 Jan | 630,1284 | 458×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 122 | `div > div.v-r.one.rd.q-r > span.q-tm` | 6h | 1101,1285 | 15×16 | Inter 12px/16px 400 | rgb(138, 138, 144) |  |  |  |  |  |  |
| 123 | `div > div > div.v-day` | Yesterday | 288,1350 | 894×24 | Inter Tight 16px/24px 600 ls -0.16px | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 16px | 8px |  |
| 124 | `div > div.v-day > em` | 5 | 388,1353 | 8×18 | Inter 13px/18px 400 ls -0.16px | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 125 | `div > div.v-day > a` | Clear all | 1095,1353 | 71×18 | Inter 13px/18px 500 ls -0.16px | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 126 | `div.v-day > a > svg` (icon: TickDouble02Icon) |  | 1095,1354 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 127 | `div > div.v-r.one.rd.q-r > span.q-t.v-gt` |  | 304,1391 | 36×36 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 12px |  |  |  |
| 128 | `div.v-r.one.rd.q-r > span.q-t.v-gt > svg` (icon: UserIcon) |  | 312,1399 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 129 | `div.v-r.one.rd.q-r > div.q-b > div` | is now your manager | 354,1399 | 238×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 130 | `div.q-b > div > b` | Mary Johnson | 354,1400 | 96×17 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 131 | `div.v-r.one.rd.q-r > div.q-b > span` | From Mon, 14 Dec | 602,1400 | 488×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 132 | `div > div.v-r.one.rd.q-r > span.q-tm` | 1d | 1104,1401 | 12×16 | Inter 12px/16px 400 | rgb(138, 138, 144) |  |  |  |  |  |  |
| 133 | `div > div.v-r.one.rd.q-r > span.q-t.v-gt` |  | 304,1449 | 36×36 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 12px |  |  |  |
| 134 | `div.v-r.one.rd.q-r > span.q-t.v-gt > svg` (icon: FileIcon) |  | 312,1457 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 135 | `div.v-r.one.rd.q-r > div.q-b > div` | added a document for you | 354,1457 | 266×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 136 | `div.q-b > div > b` | Emma Brown | 354,1458 | 88×17 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 137 | `div.v-r.one.rd.q-r > div.q-b > span` | Employment certificate | 630,1458 | 460×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 138 | `div > div.v-r.one.rd.q-r > span.q-tm` | 1d | 1104,1459 | 12×16 | Inter 12px/16px 400 | rgb(138, 138, 144) |  |  |  |  |  |  |
| 139 | `div > div.v-r.one.rd.q-r > span.q-t.v-gt` |  | 304,1507 | 36×36 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 12px |  |  |  |
| 140 | `div.v-r.one.rd.q-r > span.q-t.v-gt > svg` (icon: SignatureIcon) |  | 312,1515 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 141 | `div.v-r.one.rd.q-r > div.q-b > div` | Remote work agreement | 354,1515 | 278×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 142 | `div.q-b > div > b` | Everyone signed | 354,1516 | 112×17 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 143 | `div.v-r.one.rd.q-r > div.q-b > span` | 3 of 3 signatures | 642,1516 | 448×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 144 | `div > div.v-r.one.rd.q-r > span.q-tm` | 1d | 1104,1517 | 12×16 | Inter 12px/16px 400 | rgb(138, 138, 144) |  |  |  |  |  |  |
| 145 | `div > div.v-r.one.rd.q-r > span.q-t.v-gt` |  | 304,1565 | 36×36 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 12px |  |  |  |
| 146 | `div.v-r.one.rd.q-r > span.q-t.v-gt > svg` (icon: Calendar03Icon) |  | 312,1573 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 147 | `div.v-r.one.rd.q-r > div.q-b > div` | expire soon | 354,1573 | 186×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 148 | `div.q-b > div > b` | 5 vacation days | 354,1574 | 105×17 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 149 | `div.v-r.one.rd.q-r > div.q-b > span` | Use them by Thu, 31 Dec | 550,1574 | 539×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 150 | `div > div.v-r.one.rd.q-r > span.q-tm` | 1d | 1104,1575 | 12×16 | Inter 12px/16px 400 | rgb(138, 138, 144) |  |  |  |  |  |  |
| 151 | `div > div.v-r.one.rd.q-r > span.q-t.v-gt` |  | 304,1623 | 36×36 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 12px |  |  |  |
| 152 | `div.v-r.one.rd.q-r > span.q-t.v-gt > svg` (icon: TaskIcon) |  | 312,1631 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 153 | `div.v-r.one.rd.q-r > div.q-b > div` | finished “Order a laptop” | 354,1631 | 242×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 154 | `div.q-b > div > b` | Peter Clark | 354,1632 | 74×17 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 155 | `div.v-r.one.rd.q-r > div.q-b > span` | Onboarding of Jack Turner | 606,1632 | 484×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 156 | `div > div.v-r.one.rd.q-r > span.q-tm` | 1d | 1104,1633 | 12×16 | Inter 12px/16px 400 | rgb(138, 138, 144) |  |  |  |  |  |  |
| 157 | `div > div > div.v-day` | This week | 288,1698 | 894×24 | Inter Tight 16px/24px 600 ls -0.16px | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 16px | 8px |  |
| 158 | `div > div.v-day > em` | 3 | 389,1701 | 8×18 | Inter 13px/18px 400 ls -0.16px | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 159 | `div > div.v-day > a` | Clear all | 1095,1701 | 71×18 | Inter 13px/18px 500 ls -0.16px | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 160 | `div.v-day > a > svg` (icon: TickDouble02Icon) |  | 1095,1702 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 161 | `div > div.v-r.one.rd.q-r > span.q-t.v-gt` |  | 304,1739 | 36×36 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 12px |  |  |  |
| 162 | `div.v-r.one.rd.q-r > span.q-t.v-gt > svg` (icon: StarIcon) |  | 312,1747 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 163 | `div.v-r.one.rd.q-r > div.q-b > div` | shared a review with you | 354,1747 | 248×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 164 | `div.q-b > div > b` | Kate Wilson | 354,1748 | 80×17 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 165 | `div.v-r.one.rd.q-r > div.q-b > span` | Q4 review | 612,1748 | 465×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 166 | `div > div.v-r.one.rd.q-r > span.q-tm` | Mon | 1091,1749 | 25×16 | Inter 12px/16px 400 | rgb(138, 138, 144) |  |  |  |  |  |  |
| 167 | `div > div.v-r.one.rd.q-r > span.q-t.v-gt` |  | 304,1797 | 36×36 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 12px |  |  |  |
| 168 | `div.v-r.one.rd.q-r > span.q-t.v-gt > svg` (icon: MegaphoneIcon) |  | 312,1805 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 169 | `div.v-r.one.rd.q-r > div.q-b > div` | posted in Company news | 354,1805 | 260×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 170 | `div.q-b > div > b` | Alice Morgan | 354,1806 | 88×17 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 171 | `div.v-r.one.rd.q-r > div.q-b > span` | Winter party photos | 624,1806 | 453×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 172 | `div > div.v-r.one.rd.q-r > span.q-tm` | Mon | 1091,1807 | 25×16 | Inter 12px/16px 400 | rgb(138, 138, 144) |  |  |  |  |  |  |
| 173 | `div > div.v-r.one.rd.q-r > span.q-t.v-gt` |  | 304,1855 | 36×36 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 12px |  |  |  |
| 174 | `div.v-r.one.rd.q-r > span.q-t.v-gt > svg` (icon: FlashIcon) |  | 312,1863 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 175 | `div.v-r.one.rd.q-r > div.q-b > div` | flow was paused | 354,1863 | 217×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 176 | `div.q-b > div > b` | Welcome email | 354,1864 | 102×17 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 177 | `div.v-r.one.rd.q-r > div.q-b > span` | Step 2 has no recipient | 581,1864 | 496×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 178 | `div > div.v-r.one.rd.q-r > span.q-tm` | Mon | 1091,1865 | 25×16 | Inter 12px/16px 400 | rgb(138, 138, 144) |  |  |  |  |  |  |
| 179 | `aside.ap.dock2.p4` |  | 1230,0 | 480×1112 |  |  | rgb(255, 255, 255) (--surface-page) | T 0 | R 0 | B 0 | L 1px solid rgb(234, 234, 236) (--border-divider) |  |  |  |  |
| 180 | `aside.ap.dock2.p4 > div.aph.p4` |  | 1231,0 | 479×56 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px 0px 20px | 4px |  |
| 181 | `aside.ap.dock2.p4 > div.aph.p4 > svg.i20.spk` (icon: AiMagicIcon) |  | 1251,18 | 20×20 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 182 | `aside.ap.dock2.p4 > div.aph.p4 > b.ttl` | New chat | 1281,17 | 297×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 183 | `aside.ap.dock2.p4 > div.aph.p4 > button.ib` |  | 1582,10 | 36×36 |  |  |  |  | 8px | 1px 6px |  |  |
| 184 | `div.aph.p4 > button.ib > svg.i20` (icon: HistoryIcon) |  | 1590,18 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 185 | `aside.ap.dock2.p4 > div.aph.p4 > button.ib` |  | 1622,10 | 36×36 |  |  |  |  | 8px | 1px 6px |  |  |
| 186 | `div.aph.p4 > button.ib > svg.i20` (icon: BubbleChatAddIcon) |  | 1630,18 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 187 | `aside.ap.dock2.p4 > div.aph.p4 > button.ib` |  | 1662,10 | 36×36 |  |  |  |  | 8px | 1px 6px |  |  |
| 188 | `div.aph.p4 > button.ib > svg.i20` (icon: ArrowUpRightIcon) |  | 1670,18 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 189 | `aside.ap.dock2.p4 > div.apf > div.aib.p4` |  | 1247,1038 | 447×58 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 18px | 8px 8px 8px 14px |  |  |
| 190 | `div.aib.p4 > div.row2 > svg.i20.spk` (icon: AiMagicIcon) |  | 1262,1057 | 20×20 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 191 | `div.aib.p4 > div.row2 > span.plc` | Ask anything | 1292,1057 | 86×20 | Inter 14px/20px 400 | rgb(156, 156, 163) (--text-disabled) |  |  |  |  |  |  |
| 192 | `div.aib.p4 > div.row2 > button.ib40` |  | 1545,1047 | 40×40 |  |  |  |  | 12px | 1px 6px |  |  |
| 193 | `div.row2 > button.ib40 > svg.i20` (icon: AddIcon) |  | 1555,1057 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 194 | `div.aib.p4 > div.row2 > button.ib40` |  | 1595,1047 | 40×40 |  |  |  |  | 12px | 1px 6px |  |  |
| 195 | `div.row2 > button.ib40 > svg.i20` (icon: MicIcon) |  | 1605,1057 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 196 | `div.aib.p4 > div.row2 > button.send` |  | 1645,1047 | 40×40 |  |  | rgb(110, 22, 48) (--accent) |  | 12px | 1px 6px |  |  |
| 197 | `div.row2 > button.send > svg.i20` (icon: ArrowUp02Icon) |  | 1655,1057 | 20×20 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
