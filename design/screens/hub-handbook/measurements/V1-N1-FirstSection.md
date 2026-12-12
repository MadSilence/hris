# hub-handbook / V1-N1-FirstSection

Board title: V1-N1-FirstSection · Variant 1 · From the empty handbook, “New section” opens the handbook as it will look: search, the new section card with its name field focused, “New page” at its end, and the “New section” card next to it. Enter saves the name, Esc drops the card

Rendered at 1710×1112 (the board frame). x/y are page pixels from the top-left of the frame; the sidebar is left out. Colours are shown as rgb and the token they resolve to. Picture: `renders-2x/hub-handbook/V1-N1-FirstSection@2x.png` and `screens/hub-handbook/images/V1-N1-FirstSection.png`.

| # | element | text | x,y | w×h | font | colour | background | border | radius | padding | gap | shadow |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `main.mn.hb` |  | 240,0 | 1470×1112 |  |  | rgb(255, 255, 255) (--surface-page) |  |  | 0px 48px |  |  |
| 2 | `div.ph2 > div.tt > div.bk` | Company hub | 288,32 | 105×18 | Inter 13px/18px 500 | rgb(110, 22, 48) (--accent) |  |  |  |  | 4px |  |
| 3 | `div.tt > div.bk > svg` (icon: ArrowLeftIcon) |  | 288,34 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 4 | `div.ph2 > div.tt > h1` | Handbook | 288,58 | 1104×40 | Inter Tight 32px/40px 600 ls -0.64px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 5 | `div.ph2 > div.tt > p` | How things work at Acme | 288,102 | 1104×20 | Inter 14px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 6 | `main.mn.hb > div.ph2 > button.btn.sec` | New section | 1400,32 | 135×36 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 14px | 6px |  |
| 7 | `div.ph2 > button.btn.sec > svg` (icon: AddIcon) |  | 1415,42 | 16×16 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 8 | `main.mn.hb > div.ph2 > button.btn.pri` | New page | 1542,32 | 120×36 | Inter 14px/20px 500 | rgb(255, 255, 255) (--text-inverse) | rgb(110, 22, 48) (--accent) | 1px solid rgb(110, 22, 48) (--accent) | 8px | 0px 14px | 6px |  |
| 9 | `div.ph2 > button.btn.pri > svg` (icon: AddIcon) |  | 1557,42 | 16×16 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
| 10 | `main.mn.hb > div.srch2` |  | 288,146 | 400×36 |  |  |  | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 12px | 8px |  |
| 11 | `main.mn.hb > div.srch2 > svg` (icon: SearchIcon) |  | 301,156 | 16×16 |  | rgb(156, 156, 163) (--text-disabled) stroke 1.75 |  |  |  |  |  |  |
| 12 | `main.mn.hb > div.srch2 > span` | Search pages | 325,154 | 91×20 | Inter 14px/20px 400 | rgb(156, 156, 163) (--text-disabled) |  |  |  |  |  |  |
| 13 | `main.mn.hb > div.sg > div.sc` |  | 288,206 | 447×123 |  |  | rgb(247, 247, 248) (--surface-subtle) |  | 20px | 16px | 4px |  |
| 14 | `div.sg > div.sc > div.sc-h` |  | 304,222 | 415×49 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 0px 12px | 12px |  |
| 15 | `div.sc > div.sc-h > span.sc-i` |  | 304,222 | 36×36 |  |  | rgb(246, 241, 243) |  | 10px |  |  |  |
| 16 | `div.sc-h > span.sc-i > svg` (icon: Book02Icon) |  | 313,231 | 18×18 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 17 | `div.sc > div.sc-h > span.sc-in` | Section name | 352,222 | 367×36 | Inter 14px/20px 400 | rgb(156, 156, 163) (--text-disabled) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(110, 22, 48) (--accent) | 8px | 0px 10px |  | color(srgb 0.914706 0.862941 0.878235) 0px 0px 0px 3px |
| 18 | `div.sc-h > span.sc-in > i.cur` |  | 363,231 | 2×18 |  |  | rgb(110, 22, 48) (--accent) |  |  |  |  |  |
| 19 | `div.sg > div.sc > div.sp.add` | New page | 304,281 | 415×32 | Inter 14px/20px 500 | rgb(110, 22, 48) (--accent) |  |  | 8px | 0px 6px | 8px |  |
| 20 | `div.sc > div.sp.add > svg` (icon: AddIcon) |  | 310,289 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 21 | `main.mn.hb > div.sg > div.sc.new` | New section | 751,206 | 447×123 | Inter 14px/20px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) | 1px dashed rgb(218, 218, 223) (--border-field) | 20px | 16px | 8px |  |
| 22 | `div.sg > div.sc.new > svg` (icon: AddIcon) |  | 922,260 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 23 | `div.eh-tab` |  | 1680,516 | 30×80 |  |  | rgb(255, 255, 255) (--surface-page) | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 1px solid rgb(234, 234, 236) (--border-divider) | 40px 0px 0px 40px | 0px 0px 0px 4px |  | rgba(11, 11, 12, 0.08) -4px 0px 14px 0px |
| 24 | `div.eh-tab > svg` (icon: AiMagicIcon) |  | 1689,547 | 18×18 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
