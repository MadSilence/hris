# org-chart / OC3-DeptEdit

Board frame: 3 · Editing — Design dropped on Go-to-Market goes inside it

Rendered at 1710×1112 (the board frame size). x/y in page pixels from the frame's top-left; the sidebar is left out. Colours as rgb + the token they resolve to. Pictures: screens/org-chart/images/OC3-DeptEdit.png (1×), renders-2x/org-chart/OC3-DeptEdit@2x.png.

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
| 14 | `div.cvs > div.rail > span.rb.on` |  | 270,255 | 40×40 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 10px |  |  |  |
| 15 | `div.rail > span.rb.on > svg` (icon: PencilEdit02Icon) |  | 280,265 | 20×20 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 16 | `main.oc > div.cvs > div.by` | Departments | 328,152 | 161×40 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) |  | 12px | 0px 14px | 8px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 17 | `div.cvs > div.by > svg` (icon: Building03Icon) |  | 342,164 | 16×16 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 18 | `div.cvs > div.by > svg` (icon: ArrowDownIcon) |  | 461,165 | 14×14 |  | rgb(11, 11, 12) (--text-primary) stroke 2 |  |  |  |  |  |  |
| 19 | `main.oc > div.cvs > div.cbar` |  | 751,152 | 449×58 |  |  | rgb(255, 255, 255) (--surface-page) |  | 14px | 10px 10px 10px 16px | 12px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px |
| 20 | `div.cbar > span.ci > svg` (icon: DragDropVerticalIcon) |  | 767,172 | 18×18 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 21 | `div.cbar > div > b` | Editing departments | 797,162 | 306×20 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 22 | `div.cbar > div > span` | Drop a department on another one to put it inside. | 797,182 | 306×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 23 | `div.cvs > div.cbar > button.btn.pri` | Done | 1127,165 | 63×32 | Inter 13px/20px 500 | rgb(255, 255, 255) (--text-inverse) | rgb(110, 22, 48) (--accent) | 1px solid rgba(0, 0, 0, 0) | 8px | 0px 14px | 8px |  |
| 24 | `main.oc > div.cvs > div.uc` |  | 855,228 | 230×96 |  |  | rgb(255, 255, 255) (--surface-page) |  | 16px | 12px 14px | 4px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 25 | `div.cvs > div.uc > span.h` | Acme | 869,240 | 202×30 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 10px |  |
| 26 | `div.uc > span.h > i.co` | A | 869,240 | 30×30 | Inter 13px/13px 600 | rgb(255, 255, 255) (--text-inverse) | rgb(110, 22, 48) (--accent) |  | 8px |  |  |  |
| 27 | `div.cvs > div.uc > span.l` | Company | 869,274 | 202×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 6px |  |
| 28 | `div.cvs > div.uc > span.m` | 58 people | 869,296 | 202×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 29 | `div.cvs > div.uc > span.ex` |  | 955,312 | 30×24 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(180, 180, 186) (--border-strong) | 999px | 0px 8px | 2px |  |
| 30 | `div.uc > span.ex > svg` (icon: ArrowUpIcon) |  | 964,318 | 12×12 |  | rgb(69, 69, 74) (--text-secondary) stroke 2 |  |  |  |  |  |  |
| 31 | `main.oc > div.cvs > svg.lines` (icon: custom) |  | 240,128 | 1470×960 |  | rgb(11, 11, 12) (--text-primary) stroke 1.25 |  |  |  |  |  |  |
| 32 | `main.oc > div.cvs > div.uc` |  | 520,398 | 230×96 |  |  | rgb(255, 255, 255) (--surface-page) |  | 16px | 12px 14px | 4px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 33 | `div.cvs > div.uc > span.h` | Corporate | 534,410 | 202×30 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 10px |  |
| 34 | `div.uc > span.h > i` |  | 534,410 | 30×30 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 35 | `span.h > i > svg` (icon: Building03Icon) |  | 541,417 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 36 | `div.cvs > div.uc > span.l` | Lena Novak | 534,444 | 202×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 6px |  |
| 37 | `div.uc > span.l > span.av` | LN | 534,444 | 18×18 | Inter 8px/18px 600 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 38 | `div.cvs > div.uc > span.m` | Department · 10 people | 534,466 | 202×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 39 | `div.cvs > div.uc > span.ex` | 2 | 615,482 | 39×24 | Inter 12px/16px 600 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(180, 180, 186) (--border-strong) | 999px | 0px 8px | 2px |  |
| 40 | `div.uc > span.ex > svg` (icon: ArrowDownIcon) |  | 634,488 | 12×12 |  | rgb(69, 69, 74) (--text-secondary) stroke 2 |  |  |  |  |  |  |
| 41 | `div.uc > span.gr > svg` (icon: DragDropVerticalIcon) |  | 724,412 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 42 | `main.oc > div.cvs > div.uc.tgt` |  | 855,398 | 230×96 |  |  | rgb(255, 255, 255) (--surface-page) |  | 16px | 12px 14px | 4px | rgb(110, 22, 48) 0px 0px 0px 2px, rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px |
| 43 | `div.cvs > div.uc.tgt > span.h` | Go-to-Market | 869,410 | 202×30 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 10px |  |
| 44 | `div.uc.tgt > span.h > i` |  | 869,410 | 30×30 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 45 | `span.h > i > svg` (icon: Building03Icon) |  | 876,417 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 46 | `div.cvs > div.uc.tgt > span.l` | Ella Carter | 869,444 | 202×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 6px |  |
| 47 | `div.uc.tgt > span.l > span.av` | EC | 869,444 | 18×18 | Inter 8px/18px 600 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 48 | `div.cvs > div.uc.tgt > span.m` | Department · 21 people | 869,466 | 202×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 49 | `div.cvs > div.uc.tgt > span.ex` | 3 | 950,482 | 40×24 | Inter 12px/16px 600 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(180, 180, 186) (--border-strong) | 999px | 0px 8px | 2px |  |
| 50 | `div.uc.tgt > span.ex > svg` (icon: ArrowDownIcon) |  | 969,488 | 12×12 |  | rgb(69, 69, 74) (--text-secondary) stroke 2 |  |  |  |  |  |  |
| 51 | `div.uc.tgt > span.gr > svg` (icon: DragDropVerticalIcon) |  | 1059,412 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 52 | `main.oc > div.cvs > div.uc` |  | 1190,398 | 230×96 |  |  | rgb(255, 255, 255) (--surface-page) |  | 16px | 12px 14px | 4px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 53 | `div.cvs > div.uc > span.h` | Technology | 1204,410 | 202×30 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 10px |  |
| 54 | `div.uc > span.h > i` |  | 1204,410 | 30×30 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 55 | `span.h > i > svg` (icon: Building03Icon) |  | 1211,417 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 56 | `div.cvs > div.uc > span.l` | Felix Becker | 1204,444 | 202×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 6px |  |
| 57 | `div.uc > span.l > span.av` | FB | 1204,444 | 18×18 | Inter 8px/18px 600 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 58 | `div.cvs > div.uc > span.m` | Department · 35 people | 1204,466 | 202×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 59 | `div.cvs > div.uc > span.ex` |  | 1290,482 | 30×24 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(180, 180, 186) (--border-strong) | 999px | 0px 8px | 2px |  |
| 60 | `div.uc > span.ex > svg` (icon: ArrowUpIcon) |  | 1299,488 | 12×12 |  | rgb(69, 69, 74) (--text-secondary) stroke 2 |  |  |  |  |  |  |
| 61 | `div.uc > span.gr > svg` (icon: DragDropVerticalIcon) |  | 1394,412 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 62 | `main.oc > div.cvs > span.drophint` | Design goes inside Go-to-Market | 856,364 | 229×24 | Inter 12px/16px 500 | rgb(110, 22, 48) (--accent) | rgb(255, 255, 255) (--surface-page) |  | 999px | 4px 10px | 4px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 63 | `div.cvs > span.drophint > svg` (icon: ArrowDownIcon) |  | 866,369 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 2 |  |  |  |  |  |  |
| 64 | `main.oc > div.cvs > svg.lines` (icon: custom) |  | 240,128 | 1470×960 |  | rgb(11, 11, 12) (--text-primary) stroke 1.25 |  |  |  |  |  |  |
| 65 | `main.oc > div.cvs > div.uc` |  | 930,568 | 230×96 |  |  | rgb(255, 255, 255) (--surface-page) |  | 16px | 12px 14px | 4px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 66 | `div.cvs > div.uc > span.h` | Engineering | 944,580 | 202×30 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 10px |  |
| 67 | `div.uc > span.h > i` |  | 944,580 | 30×30 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 68 | `span.h > i > svg` (icon: Building03Icon) |  | 951,587 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 69 | `div.cvs > div.uc > span.l` | Peter Wolf | 944,614 | 202×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 6px |  |
| 70 | `div.uc > span.l > span.av` | PW | 944,614 | 18×18 | Inter 8px/18px 600 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 71 | `div.cvs > div.uc > span.m` | Department · 22 people | 944,636 | 202×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 72 | `div.cvs > div.uc > span.ex` | 3 | 1025,652 | 40×24 | Inter 12px/16px 600 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(180, 180, 186) (--border-strong) | 999px | 0px 8px | 2px |  |
| 73 | `div.uc > span.ex > svg` (icon: ArrowDownIcon) |  | 1044,658 | 12×12 |  | rgb(69, 69, 74) (--text-secondary) stroke 2 |  |  |  |  |  |  |
| 74 | `div.uc > span.gr > svg` (icon: DragDropVerticalIcon) |  | 1134,582 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 75 | `main.oc > div.cvs > div.uc` |  | 1185,568 | 230×96 |  |  | rgb(255, 255, 255) (--surface-page) |  | 16px | 12px 14px | 4px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 76 | `div.cvs > div.uc > span.h` | IT and Security | 1199,580 | 202×30 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 10px |  |
| 77 | `div.uc > span.h > i` |  | 1199,580 | 30×30 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 78 | `span.h > i > svg` (icon: Building03Icon) |  | 1206,587 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 79 | `div.cvs > div.uc > span.l` | Jonas Weber | 1199,614 | 202×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 6px |  |
| 80 | `div.uc > span.l > span.av` | JW | 1199,614 | 18×18 | Inter 8px/18px 600 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 81 | `div.cvs > div.uc > span.m` | Department · 2 people | 1199,636 | 202×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 82 | `div.uc > span.gr > svg` (icon: DragDropVerticalIcon) |  | 1389,582 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 83 | `main.oc > div.cvs > div.uc` |  | 1440,568 | 230×96 |  |  | rgb(255, 255, 255) (--surface-page) |  | 16px | 12px 14px | 4px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 84 | `div.cvs > div.uc > span.h` | Product Management | 1454,580 | 202×30 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 10px |  |
| 85 | `div.uc > span.h > i` |  | 1454,580 | 30×30 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 86 | `span.h > i > svg` (icon: Building03Icon) |  | 1461,587 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 87 | `div.cvs > div.uc > span.l` | Anna Schmidt | 1454,614 | 202×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 6px |  |
| 88 | `div.uc > span.l > span.av` | AS | 1454,614 | 18×18 | Inter 8px/18px 600 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 89 | `div.cvs > div.uc > span.m` | Department · 3 people | 1454,636 | 202×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 90 | `div.uc > span.gr > svg` (icon: DragDropVerticalIcon) |  | 1644,582 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 91 | `main.oc > div.cvs > div.uc.drg` |  | 998,474 | 233×104 |  |  | rgb(255, 255, 255) (--surface-page) |  | 16px | 12px 14px | 4px | rgba(11, 11, 12, 0.14) 0px 8px 32px 0px |
| 92 | `div.cvs > div.uc.drg > span.h` | Design | 1013,486 | 203×37 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 10px |  |
| 93 | `div.uc.drg > span.h > i` |  | 1013,492 | 31×31 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 94 | `span.h > i > svg` (icon: Building03Icon) |  | 1020,500 | 17×17 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 95 | `div.cvs > div.uc.drg > span.l` | Emma Brown | 1014,520 | 203×25 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  | 6px |  |
| 96 | `div.uc.drg > span.l > span.av` | EB | 1014,527 | 19×19 | Inter 8px/18px 600 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px |  |  |  |
| 97 | `div.cvs > div.uc.drg > span.m` | Department · 4 people | 1015,542 | 202×23 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 98 | `div.uc.drg > span.gr > svg` (icon: DragDropVerticalIcon) |  | 1203,488 | 17×17 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 99 | `main.oc > div.cvs > div.dz` | Drop here to make it a top-level department | 336,224 | 326×48 | Inter 13px/18px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 14px | 0px 16px | 8px |  |
| 100 | `div.cvs > div.dz > svg` (icon: Building03Icon) |  | 352,240 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 101 | `main.oc > div.cvs > div.mini` |  | 1456,932 | 170×104 |  |  | rgb(255, 255, 255) (--surface-page) |  | 14px |  |  | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 102 | `div.cvs > div.mini > i` |  | 1522,946 | 36×10 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 3px |  |  |  |
| 103 | `div.cvs > div.mini > i` |  | 1486,964 | 30×10 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 3px |  |  |  |
| 104 | `div.cvs > div.mini > i` |  | 1526,964 | 30×10 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 3px |  |  |  |
| 105 | `div.cvs > div.mini > i` |  | 1566,964 | 30×10 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 3px |  |  |  |
| 106 | `div.cvs > div.mini > i` |  | 1476,982 | 22×10 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 3px |  |  |  |
| 107 | `div.cvs > div.mini > i` |  | 1502,982 | 22×10 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 3px |  |  |  |
| 108 | `div.cvs > div.mini > span.vw` |  | 1470,940 | 142×58 |  |  | rgba(110, 22, 48, 0.06) | 1px solid rgb(110, 22, 48) (--accent) | 6px |  |  |  |
| 109 | `main.oc > div.cvs > div.zm` | 100% | 1504,1048 | 122×40 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) |  | 12px | 0px 14px | 14px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 110 | `div.cvs > div.zm > svg` (icon: MinusSignIcon) |  | 1518,1060 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 111 | `div.cvs > div.zm > svg` (icon: PlusSignIcon) |  | 1596,1060 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 112 | `button.ap-ear` |  | 1680,516 | 30×80 |  |  | rgb(255, 255, 255) (--surface-page) | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 1px solid rgb(234, 234, 236) (--border-divider) | 40px 0px 0px 40px |  |  | rgba(11, 11, 12, 0.06) -4px 0px 12px 0px |
| 113 | `button.ap-ear > svg` (icon: custom) |  | 1687,547 | 18×18 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 114 | `button.ap-sup` |  | 1642,1044 | 44×44 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 999px |  |  | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px |
| 115 | `button.ap-sup > svg` (icon: custom) |  | 1654,1056 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
