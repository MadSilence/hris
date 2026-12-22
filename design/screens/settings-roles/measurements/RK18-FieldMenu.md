# settings-roles / RK18-FieldMenu

Board frame: 20 · A field’s box with icons: No access, Sees, Changes, Manages

Rendered at 1710×1500 (the board frame size). x/y in page pixels from the frame's top-left; the sidebar is left out. Colours as rgb + the token they resolve to. Pictures: screens/settings-roles/images/RK18-FieldMenu.png (1×), renders-2x/settings-roles/RK18-FieldMenu@2x.png.

| # | element | text | x,y | w×h | font | colour | background | border | radius | padding | gap | shadow |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `main.ip > nav.trl > a` | Settings | 288,28 | 51×18 | Inter 13px/18px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 2 | `nav.trl > span.sep > svg` (icon: ArrowRightIcon) |  | 345,30 | 14×14 |  | rgb(107, 107, 112) (--text-tertiary) stroke 2 |  |  |  |  |  |  |
| 3 | `main.ip > nav.trl > a` | Roles and access | 365,28 | 108×18 | Inter 13px/18px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 4 | `nav.trl > span.sep > svg` (icon: ArrowRightIcon) |  | 479,30 | 14×14 |  | rgb(107, 107, 112) (--text-tertiary) stroke 2 |  |  |  |  |  |  |
| 5 | `main.ip > nav.trl > b` | Manager | 499,28 | 55×18 | Inter 13px/18px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 6 | `main.ip > div.ph1 > h1` | Manager | 893,66 | 165×48 | Inter Tight 40px/48px 600 ls -1px | rgb(110, 22, 48) (--accent) |  |  |  |  |  |  |
| 7 | `div.ph1 > div.act > button.btn.sec` |  | 1422,74 | 125×36 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 14px | 8px |  |
| 8 | `div.act > button.btn.sec > svg` (icon: Copy01Icon) |  | 1437,83 | 18×18 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 9 | `div.act > button.btn.sec > span` | Duplicate | 1469,82 | 63×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 10 | `div.ph1 > div.act > button.btn.pri` | Add people | 1555,74 | 107×36 | Inter 14px/20px 500 | rgb(255, 255, 255) (--text-inverse) | rgb(110, 22, 48) (--accent) | 1px solid rgba(0, 0, 0, 0) | 8px | 0px 14px | 8px |  |
| 11 | `main.ip > div.tbs > span` | Access | 786,134 | 107×36 | Inter 14px/20px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px | 0px 16px | 8px |  |
| 12 | `div.tbs > span > svg` (icon: Shield02Icon) |  | 802,143 | 18×18 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 13 | `main.ip > div.tbs > span.on` | Profile fields | 897,134 | 142×36 | Inter 14px/20px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 999px | 0px 16px | 8px |  |
| 14 | `div.tbs > span.on > svg` (icon: UserAccountIcon) |  | 913,143 | 18×18 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 15 | `main.ip > div.tbs > span` | People | 1043,134 | 121×36 | Inter 14px/20px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px | 0px 16px | 8px |  |
| 16 | `div.tbs > span > svg` (icon: UserMultipleIcon) |  | 1059,143 | 18×18 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 17 | `div.tbs > span > i` | 6 | 1139,142 | 9×20 | Inter 14px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 18 | `main.ip > div.iw > div.ish.lsh` |  | 575,190 | 800×1474 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 24px | 0px 0px 12px |  | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px |
| 19 | `div.iw > div.ish.lsh > div.ftop` | Find a field | 576,191 | 798×64 | Inter 16px/24px 400 | rgb(107, 107, 112) (--text-tertiary) |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 34px | 14px |  |
| 20 | `div.ish.lsh > div.ftop > svg` (icon: SearchIcon) |  | 610,213 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 21 | `div.ish.lsh > div.ftop > span.seg2` |  | 1067,205 | 273×36 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px | 3px | 2px |  |
| 22 | `div.ftop > span.seg2 > span` | What Manager can see | 1070,208 | 171×30 | Inter 13px/18px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px | 0px 14px |  |  |
| 23 | `div.ftop > span.seg2 > span.on` | Every field | 1243,208 | 94×30 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) |  | 999px | 0px 14px |  | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 24 | `div.iw > div.ish.lsh > div.gr.gh` |  | 576,255 | 798×80 |  |  | rgb(255, 255, 255) (--surface-page) | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 4px 34px | normal 10px |  |
| 25 | `div.gr.gh > span.ghc > svg` (icon: UserIcon) |  | 1050,274 | 20×20 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 26 | `div.gr.gh > span.ghc > span` | Own | 1046,300 | 28×16 | Inter 13px/16px 500 ls -0.18px | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 27 | `div.gr.gh > span.ghc > svg` (icon: HierarchySquare02Icon) |  | 1164,274 | 20×20 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 28 | `div.gr.gh > span.ghc > span` | Direct reports | 1133,300 | 83×16 | Inter 13px/16px 500 ls -0.18px | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 29 | `div.gr.gh > span.ghc > svg` (icon: Building03Icon) |  | 1278,274 | 20×20 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 30 | `div.gr.gh > span.ghc > span` | Whole company | 1239,300 | 98×16 | Inter 13px/16px 500 ls -0.18px | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 31 | `div.iw > div.ish.lsh > div.gs` |  | 576,335 | 798×519 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 32 | `div.gs > div.gsn > span.rt` |  | 610,357 | 40×40 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 50% |  |  |  |
| 33 | `div.gsn > span.rt > svg` (icon: BriefcaseIcon) |  | 620,367 | 20×20 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 34 | `div.gs > div.gsn > h2.sh2` | Employment | 660,364 | 107×26 | Inter Tight 18px/26px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 35 | `div.gsn > span.gtog > svg` (icon: ArrowUpIcon) |  | 779,368 | 18×18 |  | rgb(107, 107, 112) (--text-tertiary) stroke 2 |  |  |  |  |  |  |
| 36 | `div.gs > div.gsn > span.gcnt` | 8 fields | 1295,368 | 45×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 37 | `div.ish.lsh > div.gs > div.gr` |  | 576,405 | 798×56 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 4px 34px | normal 10px |  |
| 38 | `div.gr > span > b.gn` | Work email | 610,422 | 388×22 | Inter 15px/22px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 6px |  |
| 39 | `div.gs > div.gr > span.gc.lv2.lk` | Sees | 1012,414 | 96×38 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(243, 243, 245) (--surface-mist) | 1px solid rgb(234, 234, 236) (--border-divider) | 10px | 0px 6px | 5px |  |
| 40 | `div.gr > span.gc.lv2.lk > svg` (icon: ViewIcon) |  | 1036,426 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 41 | `div.gs > div.gr > span.gc.lv2.lk` | Sees | 1126,414 | 96×38 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(243, 243, 245) (--surface-mist) | 1px solid rgb(234, 234, 236) (--border-divider) | 10px | 0px 6px | 5px |  |
| 42 | `div.gr > span.gc.lv2.lk > svg` (icon: ViewIcon) |  | 1150,426 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 43 | `div.gs > div.gr > span.gc.lv2.lk` | Sees | 1240,414 | 96×38 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(243, 243, 245) (--surface-mist) | 1px solid rgb(234, 234, 236) (--border-divider) | 10px | 0px 6px | 5px |  |
| 44 | `div.gr > span.gc.lv2.lk > svg` (icon: ViewIcon) |  | 1264,426 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 45 | `div.ish.lsh > div.gs > div.gr` |  | 576,461 | 798×56 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 4px 34px | normal 10px |  |
| 46 | `div.gr > span > b.gn` | Job, level, department, team | 610,478 | 388×22 | Inter 15px/22px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 6px |  |
| 47 | `div.gs > div.gr > span.gc.lv2.lk` | Sees | 1012,470 | 96×38 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(243, 243, 245) (--surface-mist) | 1px solid rgb(234, 234, 236) (--border-divider) | 10px | 0px 6px | 5px |  |
| 48 | `div.gr > span.gc.lv2.lk > svg` (icon: ViewIcon) |  | 1036,482 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 49 | `div.gs > div.gr > span.gc.lv2.on` | Sees | 1126,470 | 96×38 | Inter 12px/16px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 1px solid color(srgb 0.80098 0.680196 0.715882) | 10px | 0px 6px | 5px |  |
| 50 | `div.gr > span.gc.lv2.on > svg` (icon: ViewIcon) |  | 1150,482 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 51 | `div.gs > div.gr > span.gc.lv2.on` | Sees | 1240,470 | 96×38 | Inter 12px/16px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 1px solid color(srgb 0.80098 0.680196 0.715882) | 10px | 0px 6px | 5px |  |
| 52 | `div.gr > span.gc.lv2.on > svg` (icon: ViewIcon) |  | 1264,482 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 53 | `div.ish.lsh > div.gs > div.gr` |  | 576,517 | 798×56 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 4px 34px | normal 10px |  |
| 54 | `div.gr > span > b.gn` | Manager | 610,534 | 388×22 | Inter 15px/22px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 6px |  |
| 55 | `div.gs > div.gr > span.gc.lv2.lk` | Sees | 1012,526 | 96×38 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(243, 243, 245) (--surface-mist) | 1px solid rgb(234, 234, 236) (--border-divider) | 10px | 0px 6px | 5px |  |
| 56 | `div.gr > span.gc.lv2.lk > svg` (icon: ViewIcon) |  | 1036,538 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 57 | `div.gs > div.gr > span.gc.lv2.on` | Sees | 1126,526 | 96×38 | Inter 12px/16px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 1px solid color(srgb 0.80098 0.680196 0.715882) | 10px | 0px 6px | 5px |  |
| 58 | `div.gr > span.gc.lv2.on > svg` (icon: ViewIcon) |  | 1150,538 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 59 | `div.gs > div.gr > span.gc.lv2.on` | Sees | 1240,526 | 96×38 | Inter 12px/16px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 1px solid color(srgb 0.80098 0.680196 0.715882) | 10px | 0px 6px | 5px |  |
| 60 | `div.gr > span.gc.lv2.on > svg` (icon: ViewIcon) |  | 1264,538 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 61 | `div.ish.lsh > div.gs > div.gr` |  | 576,573 | 798×56 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 4px 34px | normal 10px |  |
| 62 | `div.gr > span > b.gn` | Start date | 610,590 | 388×22 | Inter 15px/22px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 6px |  |
| 63 | `div.gs > div.gr > span.gc.lv2.lk` | Sees | 1012,582 | 96×38 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(243, 243, 245) (--surface-mist) | 1px solid rgb(234, 234, 236) (--border-divider) | 10px | 0px 6px | 5px |  |
| 64 | `div.gr > span.gc.lv2.lk > svg` (icon: ViewIcon) |  | 1036,594 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 65 | `div.gs > div.gr > span.gc.lv2.on` | Sees | 1126,582 | 96×38 | Inter 12px/16px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 1px solid color(srgb 0.80098 0.680196 0.715882) | 10px | 0px 6px | 5px |  |
| 66 | `div.gr > span.gc.lv2.on > svg` (icon: ViewIcon) |  | 1150,594 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 67 | `div.gs > div.gr > span.gc.lv2.on` | Sees | 1240,582 | 96×38 | Inter 12px/16px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 1px solid color(srgb 0.80098 0.680196 0.715882) | 10px | 0px 6px | 5px |  |
| 68 | `div.gr > span.gc.lv2.on > svg` (icon: ViewIcon) |  | 1264,594 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 69 | `div.ish.lsh > div.gs > div.gr` |  | 576,629 | 798×56 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 4px 34px | normal 10px |  |
| 70 | `div.gr > span > b.gn` | Employee ID | 610,646 | 388×22 | Inter 15px/22px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 6px |  |
| 71 | `div.gs > div.gr > span.gc.lv2.lk` | Sees | 1012,638 | 96×38 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(243, 243, 245) (--surface-mist) | 1px solid rgb(234, 234, 236) (--border-divider) | 10px | 0px 6px | 5px |  |
| 72 | `div.gr > span.gc.lv2.lk > svg` (icon: ViewIcon) |  | 1036,650 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 73 | `div.gs > div.gr > span.gc.lv2.on` | Sees | 1126,638 | 96×38 | Inter 12px/16px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 1px solid color(srgb 0.80098 0.680196 0.715882) | 10px | 0px 6px | 5px |  |
| 74 | `div.gr > span.gc.lv2.on > svg` (icon: ViewIcon) |  | 1150,650 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 75 | `div.gs > div.gr > span.gc.lv2` |  | 1240,638 | 96×38 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 10px | 0px 6px |  |  |
| 76 | `div.ish.lsh > div.gs > div.gr.hv` |  | 576,685 | 798×56 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 4px 34px | normal 10px |  |
| 77 | `div.gr.hv > span > b.gn` | Probation end | 610,702 | 388×22 | Inter 15px/22px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 6px |  |
| 78 | `div.gs > div.gr.hv > span.gc.lv2.lk` | Sees | 1012,694 | 96×38 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(243, 243, 245) (--surface-mist) | 1px solid rgb(234, 234, 236) (--border-divider) | 10px | 0px 6px | 5px |  |
| 79 | `div.gr.hv > span.gc.lv2.lk > svg` (icon: ViewIcon) |  | 1036,706 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 80 | `div.gs > div.gr.hv > span.gc.lv2.on.op` | Changes | 1126,694 | 96×38 | Inter 12px/16px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 1px solid rgb(110, 22, 48) (--accent) | 10px | 0px 6px | 5px | color(srgb 0.431373 0.0862745 0.188235 / 0.22) 0px 0px 0px 3px |
| 81 | `div.gr.hv > span.gc.lv2.on.op > svg` (icon: PencilEdit02Icon) |  | 1139,706 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 82 | `div.gs > div.gr.hv > span.gc.lv2` |  | 1240,694 | 96×38 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 10px | 0px 6px |  |  |
| 83 | `div.gs > div.gr.hv > div.dd2` |  | 1106,735 | 200×158 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 14px | 6px |  | rgba(11, 11, 12, 0.14) 0px 8px 32px 0px |
| 84 | `div > span > b` | No access | 1151,750 | 70×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 85 | `div > span > svg` (icon: ViewIcon) |  | 1125,788 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 86 | `div > span > b` | Sees | 1151,786 | 33×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 87 | `div.gr.hv > div.dd2 > div.on` |  | 1113,814 | 186×36 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 10px | 8px 12px |  |  |
| 88 | `div.on > span > svg` (icon: PencilEdit02Icon) |  | 1125,824 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 89 | `div.on > span > b` | Changes | 1151,822 | 60×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 90 | `div.on > span > svg` (icon: Tick02Icon) |  | 1269,824 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 2 |  |  |  |  |  |  |
| 91 | `div > span > svg` (icon: Settings02Icon) |  | 1125,860 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 92 | `div > span > b` | Manages | 1151,858 | 62×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 93 | `div.ish.lsh > div.gs > div.gr` |  | 576,741 | 798×56 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 4px 34px | normal 10px |  |
| 94 | `div.gr > span > b.gn` | Contract end | 610,758 | 388×22 | Inter 15px/22px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 6px |  |
| 95 | `div.gs > div.gr > span.gc.lv2.lk` | Sees | 1012,750 | 96×38 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(243, 243, 245) (--surface-mist) | 1px solid rgb(234, 234, 236) (--border-divider) | 10px | 0px 6px | 5px |  |
| 96 | `div.gr > span.gc.lv2.lk > svg` (icon: ViewIcon) |  | 1036,762 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 97 | `div.gs > div.gr > span.gc.lv2.on` | Sees | 1126,750 | 96×38 | Inter 12px/16px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 1px solid color(srgb 0.80098 0.680196 0.715882) | 10px | 0px 6px | 5px |  |
| 98 | `div.gr > span.gc.lv2.on > svg` (icon: ViewIcon) |  | 1150,762 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 99 | `div.gs > div.gr > span.gc.lv2` |  | 1240,750 | 96×38 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 10px | 0px 6px |  |  |
| 100 | `div.gr > span > b.gn` | Notice period | 610,814 | 388×22 | Inter 15px/22px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 6px |  |
| 101 | `div.gs > div.gr > span.gc.lv2.lk` | Sees | 1012,806 | 96×38 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(243, 243, 245) (--surface-mist) | 1px solid rgb(234, 234, 236) (--border-divider) | 10px | 0px 6px | 5px |  |
| 102 | `div.gr > span.gc.lv2.lk > svg` (icon: ViewIcon) |  | 1036,818 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 103 | `div.gs > div.gr > span.gc.lv2.on` | Sees | 1126,806 | 96×38 | Inter 12px/16px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 1px solid color(srgb 0.80098 0.680196 0.715882) | 10px | 0px 6px | 5px |  |
| 104 | `div.gr > span.gc.lv2.on > svg` (icon: ViewIcon) |  | 1150,818 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 105 | `div.gs > div.gr > span.gc.lv2` |  | 1240,806 | 96×38 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 10px | 0px 6px |  |  |
| 106 | `div.iw > div.ish.lsh > div.gs` |  | 576,854 | 798×408 |  |  |  | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 107 | `div.gs > div.gsn > span.rt` |  | 610,877 | 40×40 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 50% |  |  |  |
| 108 | `div.gsn > span.rt > svg` (icon: UserIcon) |  | 620,887 | 20×20 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 109 | `div.gs > div.gsn > h2.sh2` | Personal | 660,884 | 75×26 | Inter Tight 18px/26px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 110 | `div.gsn > span.gtog > svg` (icon: ArrowUpIcon) |  | 747,888 | 18×18 |  | rgb(107, 107, 112) (--text-tertiary) stroke 2 |  |  |  |  |  |  |
| 111 | `div.gs > div.gsn > span.gcnt` | 6 fields | 1295,888 | 45×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 112 | `div.ish.lsh > div.gs > div.gr` |  | 576,925 | 798×56 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 4px 34px | normal 10px |  |
| 113 | `div.gr > span > b.gn` | Preferred name | 610,942 | 388×22 | Inter 15px/22px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 6px |  |
| 114 | `div.gs > div.gr > span.gc.lv2.lk` | Changes | 1012,934 | 96×38 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(243, 243, 245) (--surface-mist) | 1px solid rgb(234, 234, 236) (--border-divider) | 10px | 0px 6px | 5px |  |
| 115 | `div.gr > span.gc.lv2.lk > svg` (icon: PencilEdit02Icon) |  | 1025,946 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 116 | `div.gs > div.gr > span.gc.lv2.on` | Sees | 1126,934 | 96×38 | Inter 12px/16px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 1px solid color(srgb 0.80098 0.680196 0.715882) | 10px | 0px 6px | 5px |  |
| 117 | `div.gr > span.gc.lv2.on > svg` (icon: ViewIcon) |  | 1150,946 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 118 | `div.gs > div.gr > span.gc.lv2.on` | Sees | 1240,934 | 96×38 | Inter 12px/16px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 1px solid color(srgb 0.80098 0.680196 0.715882) | 10px | 0px 6px | 5px |  |
| 119 | `div.gr > span.gc.lv2.on > svg` (icon: ViewIcon) |  | 1264,946 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 120 | `div.ish.lsh > div.gs > div.gr` |  | 576,981 | 798×56 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 4px 34px | normal 10px |  |
| 121 | `div.gr > span > b.gn` | Pronouns | 610,998 | 388×22 | Inter 15px/22px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 6px |  |
| 122 | `div.gs > div.gr > span.gc.lv2.lk` | Changes | 1012,990 | 96×38 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(243, 243, 245) (--surface-mist) | 1px solid rgb(234, 234, 236) (--border-divider) | 10px | 0px 6px | 5px |  |
| 123 | `div.gr > span.gc.lv2.lk > svg` (icon: PencilEdit02Icon) |  | 1025,1002 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 124 | `div.gs > div.gr > span.gc.lv2.on` | Sees | 1126,990 | 96×38 | Inter 12px/16px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 1px solid color(srgb 0.80098 0.680196 0.715882) | 10px | 0px 6px | 5px |  |
| 125 | `div.gr > span.gc.lv2.on > svg` (icon: ViewIcon) |  | 1150,1002 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 126 | `div.gs > div.gr > span.gc.lv2.on` | Sees | 1240,990 | 96×38 | Inter 12px/16px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 1px solid color(srgb 0.80098 0.680196 0.715882) | 10px | 0px 6px | 5px |  |
| 127 | `div.gr > span.gc.lv2.on > svg` (icon: ViewIcon) |  | 1264,1002 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 128 | `div.ish.lsh > div.gs > div.gr` |  | 576,1037 | 798×56 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 4px 34px | normal 10px |  |
| 129 | `div.gr > span > b.gn` | Date of birth | 610,1054 | 388×22 | Inter 15px/22px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 6px |  |
| 130 | `div.gs > div.gr > span.gc.lv2.lk` | Changes | 1012,1046 | 96×38 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(243, 243, 245) (--surface-mist) | 1px solid rgb(234, 234, 236) (--border-divider) | 10px | 0px 6px | 5px |  |
| 131 | `div.gr > span.gc.lv2.lk > svg` (icon: PencilEdit02Icon) |  | 1025,1058 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 132 | `div.gs > div.gr > span.gc.lv2` |  | 1126,1046 | 96×38 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 10px | 0px 6px |  |  |
| 133 | `div.gs > div.gr > span.gc.lv2` |  | 1240,1046 | 96×38 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 10px | 0px 6px |  |  |
| 134 | `div.ish.lsh > div.gs > div.gr` |  | 576,1093 | 798×56 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 4px 34px | normal 10px |  |
| 135 | `div.gr > span > b.gn` | Personal email | 610,1110 | 388×22 | Inter 15px/22px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 6px |  |
| 136 | `div.gs > div.gr > span.gc.lv2.lk` | Changes | 1012,1102 | 96×38 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(243, 243, 245) (--surface-mist) | 1px solid rgb(234, 234, 236) (--border-divider) | 10px | 0px 6px | 5px |  |
| 137 | `div.gr > span.gc.lv2.lk > svg` (icon: PencilEdit02Icon) |  | 1025,1114 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 138 | `div.gs > div.gr > span.gc.lv2.on` | Sees | 1126,1102 | 96×38 | Inter 12px/16px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 1px solid color(srgb 0.80098 0.680196 0.715882) | 10px | 0px 6px | 5px |  |
| 139 | `div.gr > span.gc.lv2.on > svg` (icon: ViewIcon) |  | 1150,1114 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 140 | `div.gs > div.gr > span.gc.lv2` |  | 1240,1102 | 96×38 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 10px | 0px 6px |  |  |
| 141 | `div.ish.lsh > div.gs > div.gr` |  | 576,1149 | 798×56 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 4px 34px | normal 10px |  |
| 142 | `div.gr > span > b.gn` | Mobile phone | 610,1166 | 388×22 | Inter 15px/22px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 6px |  |
| 143 | `div.gs > div.gr > span.gc.lv2.lk` | Changes | 1012,1158 | 96×38 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(243, 243, 245) (--surface-mist) | 1px solid rgb(234, 234, 236) (--border-divider) | 10px | 0px 6px | 5px |  |
| 144 | `div.gr > span.gc.lv2.lk > svg` (icon: PencilEdit02Icon) |  | 1025,1170 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 145 | `div.gs > div.gr > span.gc.lv2.on` | Sees | 1126,1158 | 96×38 | Inter 12px/16px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) | 1px solid color(srgb 0.80098 0.680196 0.715882) | 10px | 0px 6px | 5px |  |
| 146 | `div.gr > span.gc.lv2.on > svg` (icon: ViewIcon) |  | 1150,1170 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 147 | `div.gs > div.gr > span.gc.lv2` |  | 1240,1158 | 96×38 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 10px | 0px 6px |  |  |
| 148 | `div.gr > span > b.gn` | Home address | 610,1222 | 388×22 | Inter 15px/22px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 6px |  |
| 149 | `div.gs > div.gr > span.gc.lv2.lk` | Changes | 1012,1214 | 96×38 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(243, 243, 245) (--surface-mist) | 1px solid rgb(234, 234, 236) (--border-divider) | 10px | 0px 6px | 5px |  |
| 150 | `div.gr > span.gc.lv2.lk > svg` (icon: PencilEdit02Icon) |  | 1025,1226 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 151 | `div.gs > div.gr > span.gc.lv2` |  | 1126,1214 | 96×38 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 10px | 0px 6px |  |  |
| 152 | `div.gs > div.gr > span.gc.lv2` |  | 1240,1214 | 96×38 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 10px | 0px 6px |  |  |
| 153 | `div.iw > div.ish.lsh > div.gs.shut` |  | 576,1262 | 798×78 |  |  |  | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 154 | `div.gs.shut > div.gsn > span.rt` |  | 610,1281 | 40×40 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 50% |  |  |  |
| 155 | `div.gsn > span.rt > svg` (icon: Call02Icon) |  | 620,1291 | 20×20 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 156 | `div.gs.shut > div.gsn > h2.sh2` | Emergency contacts | 660,1288 | 175×26 | Inter Tight 18px/26px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 157 | `div.gsn > span.gtog > svg` (icon: ArrowDownIcon) |  | 847,1292 | 18×18 |  | rgb(107, 107, 112) (--text-tertiary) stroke 2 |  |  |  |  |  |  |
| 158 | `div.gs.shut > div.gsn > span.gcnt` | 1 field | 1304,1292 | 36×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 159 | `div.iw > div.ish.lsh > div.gs.shut` |  | 576,1340 | 798×78 |  |  |  | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 160 | `div.gs.shut > div.gsn > span.rt` |  | 610,1359 | 40×40 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 50% |  |  |  |
| 161 | `div.gsn > span.rt > svg` (icon: Money03Icon) |  | 620,1369 | 20×20 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 162 | `div.gs.shut > div.gsn > h2.sh2` | Payroll | 660,1366 | 58×26 | Inter Tight 18px/26px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 163 | `div.gs.shut > div.gsn > svg` (icon: SquareLock02Icon) |  | 728,1371 | 16×16 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 164 | `div.gsn > span.gtog > svg` (icon: ArrowDownIcon) |  | 756,1370 | 18×18 |  | rgb(107, 107, 112) (--text-tertiary) stroke 2 |  |  |  |  |  |  |
| 165 | `div.gs.shut > div.gsn > span.gcnt` | 1 field | 1304,1370 | 36×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 166 | `div.iw > div.ish.lsh > div.gs.shut` |  | 576,1418 | 798×78 |  |  |  | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 167 | `div.gs.shut > div.gsn > span.rt` |  | 610,1437 | 40×40 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 50% |  |  |  |
| 168 | `div.gsn > span.rt > svg` (icon: BankIcon) |  | 620,1447 | 20×20 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 169 | `div.gs.shut > div.gsn > h2.sh2` | Bank details | 660,1444 | 104×26 | Inter Tight 18px/26px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 170 | `div.gs.shut > div.gsn > svg` (icon: SquareLock02Icon) |  | 774,1449 | 16×16 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 171 | `div.gsn > span.gtog > svg` (icon: ArrowDownIcon) |  | 802,1448 | 18×18 |  | rgb(107, 107, 112) (--text-tertiary) stroke 2 |  |  |  |  |  |  |
| 172 | `div.gs.shut > div.gsn > span.gcnt` | 1 field | 1304,1448 | 36×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 173 | `div.iw > div.ish.lsh > div.gs.shut` |  | 576,1496 | 798×78 |  |  |  | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  |  |  |  |
| 174 | `div.gs.shut > div.gsn > span.rt` |  | 610,1515 | 40×40 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 50% |  |  |  |
| 175 | `div.gsn > span.rt > svg` (icon: WorkHistoryIcon) |  | 620,1525 | 20×20 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 176 | `div.gs.shut > div.gsn > h2.sh2` | Qualifications | 660,1522 | 118×26 | Inter Tight 18px/26px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 177 | `div.gsn > span.gtog > svg` (icon: ArrowDownIcon) |  | 790,1526 | 18×18 |  | rgb(107, 107, 112) (--text-tertiary) stroke 2 |  |  |  |  |  |  |
| 178 | `div.gs.shut > div.gsn > span.gcnt` | 1 field | 1304,1526 | 36×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 179 | `div.iw > div.ish.lsh > div.gs.shut` |  | 576,1574 | 798×77 |  |  |  | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 0 | L 0 |  |  |  |  |
| 180 | `div.gs.shut > div.gsn > span.rt` |  | 610,1593 | 40×40 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 50% |  |  |  |
| 181 | `div.gsn > span.rt > svg` (icon: UserAccountIcon) |  | 620,1603 | 20×20 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 182 | `div.gs.shut > div.gsn > h2.sh2` | Public profile | 660,1600 | 112×26 | Inter Tight 18px/26px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 183 | `div.gsn > span.gtog > svg` (icon: ArrowDownIcon) |  | 784,1604 | 18×18 |  | rgb(107, 107, 112) (--text-tertiary) stroke 2 |  |  |  |  |  |  |
| 184 | `div.gs.shut > div.gsn > span.gcnt` | 1 field | 1304,1604 | 36×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 185 | `button.ap-ear` |  | 1680,516 | 30×80 |  |  | rgb(255, 255, 255) (--surface-page) | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 1px solid rgb(234, 234, 236) (--border-divider) | 40px 0px 0px 40px |  |  | rgba(11, 11, 12, 0.06) -4px 0px 12px 0px |
| 186 | `button.ap-ear > svg` (icon: custom) |  | 1687,547 | 18×18 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 187 | `button.ap-sup` |  | 1642,1432 | 44×44 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 999px |  |  | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px |
| 188 | `button.ap-sup > svg` (icon: custom) |  | 1654,1444 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
