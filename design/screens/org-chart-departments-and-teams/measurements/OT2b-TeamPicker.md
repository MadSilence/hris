# org-chart / OT2b-TeamPicker

Board frame: 2 · “Show a team” opened — the button is not shown when the company has no teams

Rendered at 1710×1112 (the board frame size). x/y in page pixels from the frame's top-left; the sidebar is left out. Colours as rgb + the token they resolve to. Pictures: screens/org-chart/images/OT2b-TeamPicker.png (1×), renders-2x/org-chart/OT2b-TeamPicker@2x.png.

| # | element | text | x,y | w×h | font | colour | background | border | radius | padding | gap | shadow |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `div.oh > div.ohr > h1` | Organization | 288,28 | 179×38 | Inter Tight 30px/38px 600 ls -0.6px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 2 | `div.act > span.ib > svg` (icon: Download04Icon) |  | 1506,36 | 18×18 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 3 | `div.ohr > div.act > button.btn.pri` | Add person | 1532,29 | 130×36 | Inter 14px/20px 500 | rgb(255, 255, 255) (--text-inverse) | rgb(110, 22, 48) (--accent) | 1px solid rgba(0, 0, 0, 0) | 8px | 0px 14px | 6px |  |
| 4 | `div.act > button.btn.pri > svg` (icon: PlusSignIcon) |  | 1547,39 | 16×16 |  | rgb(255, 255, 255) (--text-inverse) stroke 2 |  |  |  |  |  |  |
| 5 | `main.oc > div.oh > div.otabs` |  | 288,80 | 209×36 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px | 3px | 2px |  |
| 6 | `div.oh > div.otabs > span` | People | 291,83 | 92×30 | Inter 14px/20px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px | 0px 12px | 6px |  |
| 7 | `div.otabs > span > svg` (icon: UserGroupIcon) |  | 303,90 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 8 | `div.oh > div.otabs > span.on` | Org chart | 385,83 | 109×30 | Inter 14px/20px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.914706 0.862941 0.878235) (--accent-muted) |  | 999px | 0px 12px | 6px |  |
| 9 | `div.otabs > span.on > svg` (icon: HierarchySquare02Icon) |  | 397,90 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 10 | `main.oc > div.cvs > div.rail` |  | 264,152 | 52×149 |  |  | rgb(255, 255, 255) (--surface-page) |  | 14px | 6px | 4px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 11 | `div.rail > span.rb > span.av` | LN | 276,164 | 28×28 | Inter 11px/20px 600 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 999px |  |  |  |
| 12 | `div.rail > span.rb > svg` (icon: ArrowExpandIcon) |  | 280,212 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 13 | `div.cvs > div.rail > span.rdiv` |  | 276,248 | 28×1 |  |  | rgb(234, 234, 236) (--border-divider) |  |  |  |  |  |
| 14 | `div.rail > span.rb > svg` (icon: PencilEdit02Icon) |  | 280,265 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 15 | `main.oc > div.cvs > div.by` |  | 328,152 | 120×40 |  |  | rgb(255, 255, 255) (--surface-page) |  | 12px | 0px 14px | 8px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 16 | `div.cvs > div.by > svg` (icon: UserGroupIcon) |  | 342,164 | 16×16 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 17 | `div.cvs > div.by > span` | People | 366,162 | 46×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 18 | `div.cvs > div.by > svg` (icon: ArrowDownIcon) |  | 420,165 | 14×14 |  | rgb(11, 11, 12) (--text-primary) stroke 2 |  |  |  |  |  |  |
| 19 | `main.oc > div.cvs > div.tsel.off` | Show a team | 1530,152 | 156×40 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) |  | 12px | 0px 10px 0px 14px | 8px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 20 | `div.cvs > div.tsel.off > svg` (icon: UserGroupIcon) |  | 1544,164 | 16×16 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 21 | `div.cvs > div.tsel.off > svg` (icon: ArrowDownIcon) |  | 1662,165 | 14×14 |  | rgb(11, 11, 12) (--text-primary) stroke 2 |  |  |  |  |  |  |
| 22 | `main.oc > div.cvs > div.tpop` |  | 1406,200 | 280×274 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 12px | 0px 6px 6px |  | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px |
| 23 | `div.cvs > div.tpop > div.ps` | Find a team | 1407,201 | 278×44 | Inter 14px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 8px 0px 14px | 10px |  |
| 24 | `div.tpop > div.ps > svg` (icon: SearchIcon) |  | 1421,214 | 18×18 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 25 | `div.cvs > div.tpop > div.po2.on` |  | 1413,251 | 266×36 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 8px | 0px 10px |  |  |
| 26 | `div.tpop > div.po2.on > span` | Payments squad | 1423,259 | 111×20 | Inter 14px/20px 500 | rgb(110, 22, 48) (--accent) |  |  |  |  |  |  |
| 27 | `div.tpop > div.po2.on > span.pc2` | 6 | 1661,261 | 8×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 28 | `div.tpop > div.po2 > span` | Onboarding squad | 1423,295 | 122×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 29 | `div.tpop > div.po2 > span.pc2` | 4 | 1661,297 | 8×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 30 | `div.tpop > div.po2 > span` | Spring launch | 1423,331 | 91×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 31 | `div.tpop > div.po2 > span.pc2` | 7 | 1662,333 | 7×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 32 | `div.tpop > div.po2 > span` | Frontend guild | 1423,367 | 95×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 33 | `div.tpop > div.po2 > span.pc2` | 9 | 1661,369 | 8×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 34 | `div.tpop > div.po2 > span` | First aid | 1423,403 | 53×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 35 | `div.tpop > div.po2 > span.pc2` | 3 | 1661,405 | 8×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 36 | `div.tpop > div.po2 > span` | Support on duty | 1423,439 | 107×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 37 | `div.tpop > div.po2 > span.pc2` | 6 | 1661,441 | 8×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 38 | `main.oc > div.cvs > svg.lines` (icon: custom) |  | 240,128 | 1470×960 |  | rgb(11, 11, 12) (--text-primary) stroke 1.25 |  |  |  |  |  |  |
| 39 | `main.oc > div.cvs > svg.lines` (icon: custom) |  | 240,128 | 1470×960 |  | rgb(11, 11, 12) (--text-primary) stroke 1.25 |  |  |  |  |  |  |
| 40 | `main.oc > div.cvs > svg.lines` (icon: custom) |  | 240,128 | 1470×960 |  | rgb(11, 11, 12) (--text-primary) stroke 1.25 |  |  |  |  |  |  |
| 41 | `main.oc > div.cvs > div.pcd` |  | 855,218 | 230×96 |  |  | rgb(255, 255, 255) (--surface-page) |  | 16px | 12px 14px | 3px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 42 | `div.cvs > div.pcd > span.h` | Mia Fischer | 869,230 | 202×30 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 10px |  |
| 43 | `div.pcd > span.h > span.av` | MF | 869,230 | 30×30 | Inter 11px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  | 999px |  |  |  |
| 44 | `div.cvs > div.pcd > span.j` | Chief Executive Officer | 869,263 | 202×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 45 | `div.cvs > div.pcd > span.d` | Corporate | 869,284 | 202×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 4px |  |
| 46 | `div.pcd > span.d > svg` (icon: Building03Icon) |  | 869,286 | 12×12 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 47 | `main.oc > div.cvs > div.pcd` |  | 490,388 | 230×96 |  |  | rgb(255, 255, 255) (--surface-page) |  | 16px | 12px 14px | 3px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 48 | `div.cvs > div.pcd > span.h` | Lena Novak | 504,400 | 202×30 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 10px |  |
| 49 | `div.pcd > span.h > span.av` | LN | 504,400 | 30×30 | Inter 11px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  | 999px |  |  |  |
| 50 | `div.cvs > div.pcd > span.j` | Chief Operating Officer | 504,433 | 202×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 51 | `div.cvs > div.pcd > span.d` | Corporate | 504,454 | 202×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 4px |  |
| 52 | `div.pcd > span.d > svg` (icon: Building03Icon) |  | 504,456 | 12×12 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 53 | `div.cvs > div.pcd > span.ex` | 4 | 585,472 | 40×24 | Inter 12px/16px 600 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(180, 180, 186) (--border-strong) | 999px | 0px 8px | 2px |  |
| 54 | `div.pcd > span.ex > svg` (icon: ArrowDownIcon) |  | 604,478 | 12×12 |  | rgb(69, 69, 74) (--text-secondary) stroke 2 |  |  |  |  |  |  |
| 55 | `main.oc > div.cvs > div.pcd` |  | 855,388 | 230×96 |  |  | rgb(255, 255, 255) (--surface-page) |  | 16px | 12px 14px | 3px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 56 | `div.cvs > div.pcd > span.h` | Felix Becker | 869,400 | 202×30 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 10px |  |
| 57 | `div.pcd > span.h > span.av` | FB | 869,400 | 30×30 | Inter 11px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  | 999px |  |  |  |
| 58 | `div.cvs > div.pcd > span.j` | Chief Technology Officer | 869,433 | 202×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 59 | `div.cvs > div.pcd > span.d` | Technology | 869,454 | 202×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 4px |  |
| 60 | `div.pcd > span.d > svg` (icon: Building03Icon) |  | 869,456 | 12×12 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 61 | `main.oc > div.cvs > div.pcd` |  | 1220,388 | 230×96 |  |  | rgb(255, 255, 255) (--surface-page) |  | 16px | 12px 14px | 3px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 62 | `div.cvs > div.pcd > span.h` | Ella Carter | 1234,400 | 202×30 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 10px |  |
| 63 | `div.pcd > span.h > span.av` | EC | 1234,400 | 30×30 | Inter 11px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  | 999px |  |  |  |
| 64 | `div.cvs > div.pcd > span.j` | Chief Revenue Officer | 1234,433 | 202×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 65 | `div.cvs > div.pcd > span.d` | Go-to-Market | 1234,454 | 202×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 4px |  |
| 66 | `div.pcd > span.d > svg` (icon: Building03Icon) |  | 1234,456 | 12×12 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 67 | `main.oc > div.cvs > div.pcd` |  | 360,558 | 230×96 |  |  | rgb(255, 255, 255) (--surface-page) |  | 16px | 12px 14px | 3px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 68 | `div.cvs > div.pcd > span.h` | Peter Wolf | 374,570 | 202×30 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 10px |  |
| 69 | `div.pcd > span.h > span.av` | PW | 374,570 | 30×30 | Inter 11px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  | 999px |  |  |  |
| 70 | `div.cvs > div.pcd > span.j` | Engineering Manager | 374,603 | 202×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 71 | `div.cvs > div.pcd > span.d` | Engineering | 374,624 | 202×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 4px |  |
| 72 | `div.pcd > span.d > svg` (icon: Building03Icon) |  | 374,626 | 12×12 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 73 | `div.cvs > div.pcd > span.ex` | 8 | 455,642 | 40×24 | Inter 12px/16px 600 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(180, 180, 186) (--border-strong) | 999px | 0px 8px | 2px |  |
| 74 | `div.pcd > span.ex > svg` (icon: ArrowDownIcon) |  | 474,648 | 12×12 |  | rgb(69, 69, 74) (--text-secondary) stroke 2 |  |  |  |  |  |  |
| 75 | `main.oc > div.cvs > div.pcd` |  | 620,558 | 230×96 |  |  | rgb(255, 255, 255) (--surface-page) |  | 16px | 12px 14px | 3px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 76 | `div.cvs > div.pcd > span.h` | Emma Brown | 634,570 | 202×30 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 10px |  |
| 77 | `div.pcd > span.h > span.av` | EB | 634,570 | 30×30 | Inter 11px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  | 999px |  |  |  |
| 78 | `div.cvs > div.pcd > span.j` | Lead Product Designer | 634,603 | 202×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 79 | `div.cvs > div.pcd > span.d` | Design | 634,624 | 202×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 4px |  |
| 80 | `div.pcd > span.d > svg` (icon: Building03Icon) |  | 634,626 | 12×12 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 81 | `main.oc > div.cvs > div.pcd` |  | 880,558 | 230×96 |  |  | rgb(255, 255, 255) (--surface-page) |  | 16px | 12px 14px | 3px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 82 | `div.cvs > div.pcd > span.h` | Anna Schmidt | 894,570 | 202×30 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 10px |  |
| 83 | `div.pcd > span.h > span.av` | AS | 894,570 | 30×30 | Inter 11px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  | 999px |  |  |  |
| 84 | `div.cvs > div.pcd > span.j` | Head of Product | 894,603 | 202×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 85 | `div.cvs > div.pcd > span.d` | Product | 894,624 | 202×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 4px |  |
| 86 | `div.pcd > span.d > svg` (icon: Building03Icon) |  | 894,626 | 12×12 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 87 | `main.oc > div.cvs > div.pcd` |  | 1220,558 | 230×96 |  |  | rgb(255, 255, 255) (--surface-page) |  | 16px | 12px 14px | 3px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 88 | `div.cvs > div.pcd > span.h` | Noah Meyer | 1234,570 | 202×30 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 10px |  |
| 89 | `div.pcd > span.h > span.av` | NM | 1234,570 | 30×30 | Inter 11px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  | 999px |  |  |  |
| 90 | `div.cvs > div.pcd > span.j` | Head of Customer Success | 1234,603 | 202×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 91 | `div.cvs > div.pcd > span.d` | Customer Success | 1234,624 | 202×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 4px |  |
| 92 | `div.pcd > span.d > svg` (icon: Building03Icon) |  | 1234,626 | 12×12 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 93 | `div.cvs > div.pcd > span.ex` | 5 | 1315,642 | 40×24 | Inter 12px/16px 600 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(180, 180, 186) (--border-strong) | 999px | 0px 8px | 2px |  |
| 94 | `div.pcd > span.ex > svg` (icon: ArrowDownIcon) |  | 1334,648 | 12×12 |  | rgb(69, 69, 74) (--text-secondary) stroke 2 |  |  |  |  |  |  |
| 95 | `button.ap-ear` |  | 1680,516 | 30×80 |  |  | rgb(255, 255, 255) (--surface-page) | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 1px solid rgb(234, 234, 236) (--border-divider) | 40px 0px 0px 40px |  |  | rgba(11, 11, 12, 0.06) -4px 0px 12px 0px |
| 96 | `button.ap-ear > svg` (icon: custom) |  | 1687,547 | 18×18 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 97 | `button.ap-sup` |  | 1642,1044 | 44×44 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 999px |  |  | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px |
| 98 | `button.ap-sup > svg` (icon: custom) |  | 1654,1056 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
