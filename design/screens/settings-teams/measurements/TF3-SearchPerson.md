# settings-teams / TF3-SearchPerson

Board frame: Search by a person — the teams they are in, their face first

Rendered at 1710×1112 (the board frame size). x/y in page pixels from the frame's top-left; the sidebar is left out. Colours as rgb + the token they resolve to. Pictures: screens/settings-teams/images/TF3-SearchPerson.png (1×), renders-2x/settings-teams/TF3-SearchPerson@2x.png.

| # | element | text | x,y | w×h | font | colour | background | border | radius | padding | gap | shadow |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `main.ip > nav.trl > a` | Settings | 288,28 | 51×18 | Inter 13px/18px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 2 | `nav.trl > span.sep > svg` (icon: ArrowRightIcon) |  | 345,30 | 14×14 |  | rgb(107, 107, 112) (--text-tertiary) stroke 2 |  |  |  |  |  |  |
| 3 | `main.ip > nav.trl > b` | Teams | 365,28 | 41×18 | Inter 13px/18px 500 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 4 | `main.ip > div.ph1 > h1` | Teams | 913,66 | 123×48 | Inter Tight 40px/48px 600 ls -1px | rgb(110, 22, 48) (--accent) |  |  |  |  |  |  |
| 5 | `div.ph1 > div.act > span.ib.ex` |  | 1524,74 | 36×36 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 10px |  |  |  |
| 6 | `div.act > span.ib.ex > svg` (icon: Download04Icon) |  | 1533,83 | 18×18 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 7 | `div.ph1 > div.act > button.btn.pri` | Add team | 1568,74 | 94×36 | Inter 14px/20px 500 | rgb(255, 255, 255) (--text-inverse) | rgb(110, 22, 48) (--accent) | 1px solid rgba(0, 0, 0, 0) | 8px | 0px 14px | 8px |  |
| 8 | `main.ip > div.iw > div.ish.lsh` |  | 445,134 | 1060×230 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 24px |  |  | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px |
| 9 | `div.iw > div.ish.lsh > div.srow` | Peter | 446,135 | 1058×64 | Inter 16px/24px 400 | rgb(11, 11, 12) (--text-primary) |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 34px | 14px |  |
| 10 | `div.ish.lsh > div.srow > svg` (icon: SearchIcon) |  | 480,157 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 11 | `div.ish.lsh > div.srow > span.ib` |  | 1442,153 | 28×28 |  |  | rgb(255, 255, 255) (--surface-page) |  | 10px |  |  |  |
| 12 | `div.srow > span.ib > svg` (icon: CancelIcon) |  | 1447,158 | 18×18 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 13 | `div.iw > div.ish.lsh > div.th` |  | 446,199 | 1058×44 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 34px | 24px |  |
| 14 | `div.ish.lsh > div.th > span` | Team | 480,213 | 367×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 15 | `div.ish.lsh > div.th > span` | Members | 871,213 | 298×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 16 | `div.ish.lsh > div.th > span` | Lead | 1193,213 | 229×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 17 | `div.iw > div.ish.lsh > div.tr` |  | 446,243 | 1058×60 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 34px | 24px |  |
| 18 | `div.ish.lsh > div.tr > b` | Payments squad | 480,262 | 367×22 | Inter 15px/22px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 10px |  |
| 19 | `span.slot > span.stk > span.st.hit` |  | 871,260 | 26×26 |  |  |  |  | 50% |  |  | rgb(110, 22, 48) 0px 0px 0px 2px |
| 20 | `span.stk > span.st.hit > span.av` | PW | 871,260 | 26×26 | Inter 9px/20px 600 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 999px |  |  |  |
| 21 | `span.slot > span.stk > span.st` |  | 891,260 | 26×26 |  |  |  |  | 50% |  |  | rgb(255, 255, 255) 0px 0px 0px 2px |
| 22 | `span.stk > span.st > span.av` | SB | 891,260 | 26×26 | Inter 9px/20px 600 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 999px |  |  |  |
| 23 | `span.slot > span.stk > span.st` |  | 911,260 | 26×26 |  |  |  |  | 50% |  |  | rgb(255, 255, 255) 0px 0px 0px 2px |
| 24 | `span.stk > span.st > span.av` | RW | 911,260 | 26×26 | Inter 9px/20px 600 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 999px |  |  |  |
| 25 | `span.slot > span.stk > span.st` |  | 931,260 | 26×26 |  |  |  |  | 50% |  |  | rgb(255, 255, 255) 0px 0px 0px 2px |
| 26 | `span.stk > span.st > span.av` | EB | 931,260 | 26×26 | Inter 9px/20px 600 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 999px |  |  |  |
| 27 | `span.slot > span.stk > span.st.more` | +2 | 951,260 | 26×26 | Inter 10px/26px 600 | rgb(69, 69, 74) (--text-secondary) | rgb(243, 243, 245) (--surface-mist) |  | 50% |  |  | rgb(255, 255, 255) 0px 0px 0px 2px |
| 28 | `div.tr > span.mem > span.pc` | 6 people | 995,263 | 58×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 29 | `div.ish.lsh > div.tr > span.lead2` | Samira Bouzid | 1193,261 | 229×24 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 8px |  |
| 30 | `div.tr > span.lead2 > span.av` | SB | 1193,261 | 24×24 | Inter 9px/20px 600 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 999px |  |  |  |
| 31 | `div.tr > span.go > svg` (icon: ArrowRightIcon) |  | 1454,262 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 2 |  |  |  |  |  |  |
| 32 | `div.ish.lsh > div.tr > b` | Frontend guild | 480,322 | 367×22 | Inter 15px/22px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 10px |  |
| 33 | `span.slot > span.stk > span.st.hit` |  | 871,320 | 26×26 |  |  |  |  | 50% |  |  | rgb(110, 22, 48) 0px 0px 0px 2px |
| 34 | `span.stk > span.st.hit > span.av` | PW | 871,320 | 26×26 | Inter 9px/20px 600 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 999px |  |  |  |
| 35 | `span.slot > span.stk > span.st` |  | 891,320 | 26×26 |  |  |  |  | 50% |  |  | rgb(255, 255, 255) 0px 0px 0px 2px |
| 36 | `span.stk > span.st > span.av` | TH | 891,320 | 26×26 | Inter 9px/20px 600 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 999px |  |  |  |
| 37 | `span.slot > span.stk > span.st` |  | 911,320 | 26×26 |  |  |  |  | 50% |  |  | rgb(255, 255, 255) 0px 0px 0px 2px |
| 38 | `span.stk > span.st > span.av` | PS | 911,320 | 26×26 | Inter 9px/20px 600 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 999px |  |  |  |
| 39 | `span.slot > span.stk > span.st` |  | 931,320 | 26×26 |  |  |  |  | 50% |  |  | rgb(255, 255, 255) 0px 0px 0px 2px |
| 40 | `span.stk > span.st > span.av` | JW | 931,320 | 26×26 | Inter 9px/20px 600 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 999px |  |  |  |
| 41 | `span.slot > span.stk > span.st.more` | +5 | 951,320 | 26×26 | Inter 10px/26px 600 | rgb(69, 69, 74) (--text-secondary) | rgb(243, 243, 245) (--surface-mist) |  | 50% |  |  | rgb(255, 255, 255) 0px 0px 0px 2px |
| 42 | `div.tr > span.mem > span.pc` | 9 people | 995,323 | 58×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 43 | `div.ish.lsh > div.tr > span.lead2` | Tuva Haugen | 1193,321 | 229×24 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 8px |  |
| 44 | `div.tr > span.lead2 > span.av` | TH | 1193,321 | 24×24 | Inter 9px/20px 600 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 999px |  |  |  |
| 45 | `div.tr > span.go > svg` (icon: ArrowRightIcon) |  | 1454,323 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 2 |  |  |  |  |  |  |
| 46 | `button.ap-ear` |  | 1680,516 | 30×80 |  |  | rgb(255, 255, 255) (--surface-page) | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 1px solid rgb(234, 234, 236) (--border-divider) | 40px 0px 0px 40px |  |  | rgba(11, 11, 12, 0.06) -4px 0px 12px 0px |
| 47 | `button.ap-ear > svg` (icon: custom) |  | 1687,547 | 18×18 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 48 | `button.ap-sup` |  | 1642,1044 | 44×44 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 999px |  |  | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px |
| 49 | `button.ap-sup > svg` (icon: custom) |  | 1654,1056 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
