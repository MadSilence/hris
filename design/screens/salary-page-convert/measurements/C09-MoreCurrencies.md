# salary-page-convert / C09-MoreCurrencies

Board: C09 · “25 more” opened: a search field on top (“Search currencies”), the rest of the currencies with their people, most people first; the list scrolls with a fade. Picking one filters the page to it, as a pill does

Rendered at 1710×1112 (the board frame). x/y are page pixels from the top-left of the frame; the sidebar is left out. Colours are rgb and the token they resolve to. Picture: `renders-2x/salary-page-convert/C09-MoreCurrencies@2x.png` and `screens/salary-page-convert/images/C09-MoreCurrencies.png`.

| # | element | text | x,y | w×h | font | colour | background | border | radius | padding | gap | shadow |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `div.k-top > div.dsh > h1` | Salary | 288,30 | 71×32 | Inter Tight 24px/32px 600 ls -0.48px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 2 | `main.k-main > div.k-top > span.sphide` | Hide amounts | 1446,30 | 130×32 | Inter 13px/18px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(247, 247, 248) (--surface-subtle) |  | 999px | 0px 12px 0px 10px | 6px |  |
| 3 | `div.k-top > span.sphide > svg` (icon: ViewOffSlashIcon) |  | 1456,38 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.5 |  |  |  |  |  |  |
| 4 | `main.k-main > div.k-top > button.btn.sec` | Export | 1588,28 | 74×36 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 14px | 8px |  |
| 5 | `main.k-main > div.ptabs > span.orgtabs` |  | 288,78 | 193×36 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px | 4px | 4px |  |
| 6 | `div.ptabs > span.orgtabs > span.on` | Pay period | 292,82 | 100×28 | Inter 14px/20px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.914706 0.862941 0.878235) (--accent-muted) |  | 999px | 0px 14px | 6px |  |
| 7 | `div.ptabs > span.orgtabs > span` | Salaries | 396,82 | 81×28 | Inter 14px/20px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  | 999px | 0px 14px | 6px |  |
| 8 | `main.k-main > div.tbx > div.search2` | Search | 288,142 | 260×36 | Inter 14px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 12px | 8px |  |
| 9 | `div.tbx > div.search2 > svg.i16` (icon: SearchIcon) |  | 301,152 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 10 | `main.k-main > div.tbx > button.btn.sec` | Filter | 556,142 | 88×36 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 14px | 8px |  |
| 11 | `div.tbx > button.btn.sec > svg.i16` (icon: FilterHorizontalIcon) |  | 571,152 | 16×16 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 12 | `main.k-main > div.tbx > button.btn.gh` | Group | 1380,142 | 119×36 | Inter 14px/20px 500 | rgb(69, 69, 74) (--text-secondary) |  | 1px solid rgba(0, 0, 0, 0) | 8px | 0px 14px | 8px |  |
| 13 | `div.tbx > button.btn.gh > svg.i16` (icon: LayersIcon) |  | 1395,152 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 14 | `div.tbx > button.btn.gh > svg.i16` (icon: ArrowDownIcon) |  | 1468,152 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 15 | `main.k-main > div.tbx > span.spper` |  | 1507,142 | 155×36 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 10px | 0px 4px | 2px |  |
| 16 | `div.tbx > span.spper > button.btn.gh.ico.sm` |  | 1512,146 | 32×28 |  |  |  | 1px solid rgba(0, 0, 0, 0) | 8px |  | 8px |  |
| 17 | `span.spper > button.btn.gh.ico.sm > svg` (icon: ArrowRightIcon) |  | 1520,152 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.5 |  |  |  |  |  |  |
| 18 | `div.tbx > span.spper > b` | 1–30 Nov | 1546,150 | 77×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 8px |  |  |
| 19 | `div.tbx > span.spper > button.btn.gh.ico.sm` |  | 1625,146 | 32×28 |  |  |  | 1px solid rgba(0, 0, 0, 0) | 8px |  | 8px |  |
| 20 | `span.spper > button.btn.gh.ico.sm > svg` (icon: ArrowRightIcon) |  | 1633,152 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.5 |  |  |  |  |  |  |
| 21 | `main.k-main > div.vtabs > span.vt.on` | All | 288,200 | 72×32 | Inter 13px/18px 600 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 999px | 0px 12px | 6px |  |
| 22 | `div.vtabs > span.vt.on > span.vn` | 412 | 322,207 | 25×18 | Inter 13px/18px 400 | rgb(110, 22, 48) (--accent) |  |  |  |  |  |  |
| 23 | `main.k-main > div.vtabs > span.vt` | EUR | 364,200 | 81×32 | Inter 13px/18px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(243, 243, 245) (--surface-mist) |  | 999px | 0px 12px | 6px |  |
| 24 | `div.vtabs > span.vt > span.vn` | 180 | 407,207 | 25×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 25 | `main.k-main > div.vtabs > span.vt` | USD | 449,200 | 74×32 | Inter 13px/18px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(243, 243, 245) (--surface-mist) |  | 999px | 0px 12px | 6px |  |
| 26 | `div.vtabs > span.vt > span.vn` | 96 | 494,207 | 17×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 27 | `main.k-main > div.vtabs > span.vt` | GBP | 527,200 | 73×32 | Inter 13px/18px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(243, 243, 245) (--surface-mist) |  | 999px | 0px 12px | 6px |  |
| 28 | `div.vtabs > span.vt > span.vn` | 41 | 572,207 | 17×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 29 | `main.k-main > div.vtabs > span.vt` | PLN | 604,200 | 72×32 | Inter 13px/18px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(243, 243, 245) (--surface-mist) |  | 999px | 0px 12px | 6px |  |
| 30 | `div.vtabs > span.vt > span.vn` | 28 | 648,207 | 17×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 31 | `main.k-main > div.vtabs > span.vt` | MDL | 681,200 | 75×32 | Inter 13px/18px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(243, 243, 245) (--surface-mist) |  | 999px | 0px 12px | 6px |  |
| 32 | `div.vtabs > span.vt > span.vn` | 17 | 727,207 | 17×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 33 | `main.k-main > div.vtabs > span.vt.vmore.open` | 25 more | 760,200 | 95×32 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) | rgb(243, 243, 245) (--surface-mist) |  | 999px | 0px 12px | 6px |  |
| 34 | `span.vt.vmore.open > span.vn > svg` (icon: ArrowDownIcon) |  | 830,209 | 14×14 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.5 |  |  |  |  |  |  |
| 35 | `div.vtabs > span.vt.vmore.open > div.c-menu.c-menut` |  | 760,236 | 260×308 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 10px | 4px |  | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px |
| 36 | `span.vt.vmore.open > div.c-menu.c-menut > div.search2` |  | 769,245 | 260×32 |  |  |  | 1px solid rgb(110, 22, 48) (--accent) | 8px | 0px 12px | 8px | color(srgb 0.914706 0.862941 0.878235) 0px 0px 0px 3px |
| 37 | `div.c-menu.c-menut > div.search2 > svg.i16` (icon: SearchIcon) |  | 782,253 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 38 | `div.c-menu.c-menut > div.search2 > span` | Search currencies | 806,252 | 32×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  | 6px |  |  |  |
| 39 | `div > div.c-mi > span` | RON · Romanian leu | 775,289 | 131×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 40 | `div > div.c-mi > span` | 14 | 973,289 | 32×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  | 6px |  |  |  |
| 41 | `div > div.c-mi > span` | CZK · Czech koruna | 775,321 | 132×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 42 | `div > div.c-mi > span` | 11 | 973,321 | 32×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  | 6px |  |  |  |
| 43 | `div > div.c-mi > span` | SEK · Swedish krona | 775,353 | 136×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 44 | `div > div.c-mi > span` | 9 | 973,353 | 32×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  | 6px |  |  |  |
| 45 | `div > div.c-mi > span` | HUF · Hungarian forint | 775,385 | 148×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 46 | `div > div.c-mi > span` | 8 | 973,385 | 32×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  | 6px |  |  |  |
| 47 | `div > div.c-mi > span` | NOK · Norwegian krone | 775,417 | 156×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 48 | `div > div.c-mi > span` | 6 | 973,417 | 32×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  | 6px |  |  |  |
| 49 | `div > div.c-mi > span` | DKK · Danish krone | 775,449 | 128×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 50 | `div > div.c-mi > span` | 5 | 973,449 | 32×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  | 6px |  |  |  |
| 51 | `div > div.c-mi > span` | CHF · Swiss franc | 775,481 | 118×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 52 | `div > div.c-mi > span` | 4 | 973,481 | 32×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  | 6px |  |  |  |
| 53 | `div > div.c-mi > span` | BGN · Bulgarian lev | 775,513 | 127×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 54 | `div > div.c-mi > span` | 3 | 973,513 | 32×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  | 6px |  |  |  |
| 55 | `span > span.anc > button.btn.gh` | Convert | 1531,198 | 131×36 | Inter 14px/20px 500 | rgb(69, 69, 74) (--text-secondary) |  | 1px solid rgba(0, 0, 0, 0) | 8px | 0px 14px | 8px |  |
| 56 | `span.anc > button.btn.gh > svg.i16` (icon: ArrowDataTransferHorizontalIcon) |  | 1546,208 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 57 | `span.anc > button.btn.gh > svg.i16` (icon: ArrowDownIcon) |  | 1631,208 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 58 | `div.v2 > div.v2-r.h > span.nm` | Person | 280,250 | 320×40 | Inter 13px/18px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px | 6px |  |
| 59 | `div.v2 > div.v2-r.h > span.n` | To be paid | 600,261 | 190×18 | Inter 13px/18px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px | 6px |  |
| 60 | `div.v2 > div.v2-r.h > span.n` | Salary | 790,261 | 190×18 | Inter 13px/18px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px | 6px |  |
| 61 | `div.v2 > div.v2-r.h > span.n` | Taken off | 980,261 | 190×18 | Inter 13px/18px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px | 6px |  |
| 62 | `div.v2 > div.v2-r.h > span.n` | Added | 1170,261 | 190×18 | Inter 13px/18px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px | 6px |  |
| 63 | `div.v2-r > span.nm > span.av.t-ocean` | AB | 292,300 | 28×28 | Inter 11px/11px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 999px |  |  |  |
| 64 | `div.v2-r > span.nm > b` | Amel Belkacem | 330,304 | 103×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 65 | `div.v2 > div.v2-r > span.n.t` | MDL 43,500 | 600,304 | 190×20 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px |  |  |
| 66 | `div.v2 > div.v2-r > span.n.s2` | MDL 42,000 | 790,304 | 190×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px |  |  |
| 67 | `div.v2 > div.v2-r > span.n.z` | — | 980,304 | 190×20 | Inter 14px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px |  |  |
| 68 | `div.v2 > div.v2-r > span.n.pl` | +MDL 1,500 | 1170,304 | 190×20 | Inter 14px/20px 400 | rgb(19, 92, 58) (--status-approved-text) |  |  |  | 0px 12px |  |  |
| 69 | `div.v2-r.hov > span.nm > span.av.t-ocean` | AM | 292,348 | 28×28 | Inter 11px/11px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 999px |  |  |  |
| 70 | `div.v2-r.hov > span.nm > b` | Anna Miller | 330,352 | 75×20 | Inter 14px/20px 500 | rgb(110, 22, 48) (--accent) |  |  |  |  |  |  |
| 71 | `div.v2 > div.v2-r.hov > span.n.t` | €4,151 | 600,352 | 190×20 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px |  |  |
| 72 | `div.v2 > div.v2-r.hov > span.n.s2` | €4,200 | 790,352 | 190×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px |  |  |
| 73 | `div.v2 > div.v2-r.hov > span.n.m` | −€400 | 980,352 | 190×20 | Inter 14px/20px 400 | rgb(161, 34, 21) (--status-declined-text) |  |  |  | 0px 12px |  |  |
| 74 | `div.v2 > div.v2-r.hov > span.n.pl` | +€351 | 1170,352 | 190×20 | Inter 14px/20px 400 | rgb(19, 92, 58) (--status-approved-text) |  |  |  | 0px 12px |  |  |
| 75 | `div.v2-r.hov > span.ex > span` |  | 1376,348 | 28×28 |  |  | rgb(255, 255, 255) (--surface-page) |  | 8px |  |  | rgb(218, 218, 223) 0px 0px 0px 1px inset |
| 76 | `span.ex > span > svg` (icon: ArrowDownIcon) |  | 1382,354 | 16×16 |  | rgb(11, 11, 12) (--text-primary) stroke 1.5 |  |  |  |  |  |  |
| 77 | `div.v2-r > span.nm > span.av.t-plum` | AB | 292,396 | 28×28 | Inter 11px/11px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 999px |  |  |  |
| 78 | `div.v2-r > span.nm > b` | Anouk Bakker | 330,400 | 93×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 79 | `div.v2 > div.v2-r > span.n.t` | €4,550 | 600,400 | 190×20 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px |  |  |
| 80 | `div.v2 > div.v2-r > span.n.s2` | €3,900 | 790,400 | 190×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px |  |  |
| 81 | `div.v2 > div.v2-r > span.n.z` | — | 980,400 | 190×20 | Inter 14px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px |  |  |
| 82 | `div.v2 > div.v2-r > span.n.pl` | +€650 | 1170,400 | 190×20 | Inter 14px/20px 400 | rgb(19, 92, 58) (--status-approved-text) |  |  |  | 0px 12px |  |  |
| 83 | `div.v2-r > span.nm > span.av.t-bronze` | DC | 292,444 | 28×28 | Inter 11px/11px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 999px |  |  |  |
| 84 | `div.v2-r > span.nm > b` | David Clark | 330,448 | 77×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 85 | `div.v2 > div.v2-r > span.n.t` | €4,050 | 600,448 | 190×20 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px |  |  |
| 86 | `div.v2 > div.v2-r > span.n.s2` | €3,900 | 790,448 | 190×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px |  |  |
| 87 | `div.v2 > div.v2-r > span.n.z` | — | 980,448 | 190×20 | Inter 14px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px |  |  |
| 88 | `div.v2 > div.v2-r > span.n.pl` | +€150 | 1170,448 | 190×20 | Inter 14px/20px 400 | rgb(19, 92, 58) (--status-approved-text) |  |  |  | 0px 12px |  |  |
| 89 | `div.v2-r > span.nm > span.av.t-teal` | EB | 292,492 | 28×28 | Inter 11px/11px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 999px |  |  |  |
| 90 | `div.v2-r > span.nm > b` | Emma Brown | 330,496 | 88×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 91 | `div.v2 > div.v2-r > span.n.t` | €5,514 | 600,496 | 190×20 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px |  |  |
| 92 | `div.v2 > div.v2-r > span.n.s2` | €5,100 | 790,496 | 190×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px |  |  |
| 93 | `div.v2 > div.v2-r > span.n.z` | — | 980,496 | 190×20 | Inter 14px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px |  |  |
| 94 | `div.v2 > div.v2-r > span.n.pl` | +€414 | 1170,496 | 190×20 | Inter 14px/20px 400 | rgb(19, 92, 58) (--status-approved-text) |  |  |  | 0px 12px |  |  |
| 95 | `div.v2-r > span.nm > span.av.t-bronze` | IR | 292,540 | 28×28 | Inter 11px/11px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 999px |  |  |  |
| 96 | `div.v2-r > span.nm > b` | Inga Ruiz | 330,544 | 61×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 97 | `div.v2 > div.v2-r > span.n.t` | €3,800 | 600,544 | 190×20 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px |  |  |
| 98 | `div.v2 > div.v2-r > span.n.s2` | €3,800 | 790,544 | 190×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px |  |  |
| 99 | `div.v2 > div.v2-r > span.n.z` | — | 980,544 | 190×20 | Inter 14px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px |  |  |
| 100 | `div.v2 > div.v2-r > span.n.z` | — | 1170,544 | 190×20 | Inter 14px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px |  |  |
| 101 | `div.v2-r > span.nm > span.av.t-bronze` | IR | 292,588 | 28×28 | Inter 11px/11px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 999px |  |  |  |
| 102 | `div.v2-r > span.nm > b` | Ion Rusu | 330,592 | 58×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 103 | `div.v2 > div.v2-r > span.n.t` | MDL 36,667 | 600,592 | 190×20 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px |  |  |
| 104 | `div.v2 > div.v2-r > span.n.s2` | MDL 38,500 | 790,592 | 190×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px |  |  |
| 105 | `div.v2 > div.v2-r > span.n.m` | −MDL 1,833 | 980,592 | 190×20 | Inter 14px/20px 400 | rgb(161, 34, 21) (--status-declined-text) |  |  |  | 0px 12px |  |  |
| 106 | `div.v2 > div.v2-r > span.n.z` | — | 1170,592 | 190×20 | Inter 14px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px |  |  |
| 107 | `div.v2-r > span.nm > span.av.t-ocean` | JT | 292,636 | 28×28 | Inter 11px/11px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 999px |  |  |  |
| 108 | `div.v2-r > span.nm > b` | John Taylor | 330,640 | 78×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 109 | `div.v2 > div.v2-r > span.n.t` | $7,300 | 600,640 | 190×20 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px |  |  |
| 110 | `div.v2 > div.v2-r > span.n.s2` | $7,200 | 790,640 | 190×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px |  |  |
| 111 | `div.v2 > div.v2-r > span.n.z` | — | 980,640 | 190×20 | Inter 14px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px |  |  |
| 112 | `div.v2 > div.v2-r > span.n.pl` | +$100 | 1170,640 | 190×20 | Inter 14px/20px 400 | rgb(19, 92, 58) (--status-approved-text) |  |  |  | 0px 12px |  |  |
| 113 | `div.v2-r > span.nm > span.av.t-plum` | KA | 292,684 | 28×28 | Inter 11px/11px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 999px |  |  |  |
| 114 | `div.v2-r > span.nm > b` | Karen Andersen | 330,688 | 108×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 115 | `div.v2 > div.v2-r > span.n.t` | €5,200 | 600,688 | 190×20 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px |  |  |
| 116 | `div.v2 > div.v2-r > span.n.s2` | €5,200 | 790,688 | 190×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px |  |  |
| 117 | `div.v2 > div.v2-r > span.n.z` | — | 980,688 | 190×20 | Inter 14px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px |  |  |
| 118 | `div.v2 > div.v2-r > span.n.z` | — | 1170,688 | 190×20 | Inter 14px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px |  |  |
| 119 | `div.v2-r > span.nm > span.av.t-teal` | KW | 292,732 | 28×28 | Inter 11px/11px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 999px |  |  |  |
| 120 | `div.v2-r > span.nm > b` | Kate Wilson | 330,736 | 80×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 121 | `div.v2 > div.v2-r > span.n.t` | €4,151 | 600,736 | 190×20 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px |  |  |
| 122 | `div.v2 > div.v2-r > span.n.s2` | €4,200 | 790,736 | 190×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px |  |  |
| 123 | `div.v2 > div.v2-r > span.n.m` | −€400 | 980,736 | 190×20 | Inter 14px/20px 400 | rgb(161, 34, 21) (--status-declined-text) |  |  |  | 0px 12px |  |  |
| 124 | `div.v2 > div.v2-r > span.n.pl` | +€351 | 1170,736 | 190×20 | Inter 14px/20px 400 | rgb(19, 92, 58) (--status-approved-text) |  |  |  | 0px 12px |  |  |
| 125 | `div.v2-r > span.nm > span.av.t-ocean` | LB | 292,780 | 28×28 | Inter 11px/11px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 999px |  |  |  |
| 126 | `div.v2-r > span.nm > b` | Lucija Babić | 330,784 | 81×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 127 | `div.v2 > div.v2-r > span.n.t` | €6,272 | 600,784 | 190×20 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px |  |  |
| 128 | `div.v2 > div.v2-r > span.n.s2` | €6,100 | 790,784 | 190×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px |  |  |
| 129 | `div.v2 > div.v2-r > span.n.z` | — | 980,784 | 190×20 | Inter 14px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px |  |  |
| 130 | `div.v2 > div.v2-r > span.n.pl` | +€172 | 1170,784 | 190×20 | Inter 14px/20px 400 | rgb(19, 92, 58) (--status-approved-text) |  |  |  | 0px 12px |  |  |
| 131 | `div.v2-r > span.nm > span.av.t-ocean` | MV | 292,828 | 28×28 | Inter 11px/11px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 999px |  |  |  |
| 132 | `div.v2-r > span.nm > b` | Marius Vaitkus | 330,832 | 99×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 133 | `div.v2 > div.v2-r > span.n.t` | €3,400 | 600,832 | 190×20 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px |  |  |
| 134 | `div.v2 > div.v2-r > span.n.s2` | €3,400 | 790,832 | 190×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px |  |  |
| 135 | `div.v2 > div.v2-r > span.n.z` | — | 980,832 | 190×20 | Inter 14px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px |  |  |
| 136 | `div.v2 > div.v2-r > span.n.z` | — | 1170,832 | 190×20 | Inter 14px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px |  |  |
| 137 | `div.v2-r > span.nm > span.av.t-plum` | MJ | 292,876 | 28×28 | Inter 11px/11px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 999px |  |  |  |
| 138 | `div.v2-r > span.nm > b` | Mary Johnson | 330,880 | 96×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 139 | `div.v2 > div.v2-r > span.n.t` | €5,603 | 600,880 | 190×20 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px |  |  |
| 140 | `div.v2 > div.v2-r > span.n.s2` | €5,600 | 790,880 | 190×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px |  |  |
| 141 | `div.v2 > div.v2-r > span.n.m` | −€267 | 980,880 | 190×20 | Inter 14px/20px 400 | rgb(161, 34, 21) (--status-declined-text) |  |  |  | 0px 12px |  |  |
| 142 | `div.v2 > div.v2-r > span.n.pl` | +€270 | 1170,880 | 190×20 | Inter 14px/20px 400 | rgb(19, 92, 58) (--status-approved-text) |  |  |  | 0px 12px |  |  |
| 143 | `div.v2-r > span.nm > span.av.t-plum` | NP | 292,924 | 28×28 | Inter 11px/11px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 999px |  |  |  |
| 144 | `div.v2-r > span.nm > b` | Nora Price | 330,928 | 71×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 145 | `div.v2 > div.v2-r > span.n.t` | $6,400 | 600,928 | 190×20 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px |  |  |
| 146 | `div.v2 > div.v2-r > span.n.s2` | $6,400 | 790,928 | 190×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px |  |  |
| 147 | `div.v2 > div.v2-r > span.n.z` | — | 980,928 | 190×20 | Inter 14px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px |  |  |
| 148 | `div.v2 > div.v2-r > span.n.z` | — | 1170,928 | 190×20 | Inter 14px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px |  |  |
| 149 | `div.v2-r > span.nm > span.av.t-bronze` | OH | 292,972 | 28×28 | Inter 11px/11px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 999px |  |  |  |
| 150 | `div.v2-r > span.nm > b` | Oliver Hill | 330,976 | 64×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 151 | `div.v2 > div.v2-r > span.n.t` | €3,109 | 600,976 | 190×20 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px |  |  |
| 152 | `div.v2 > div.v2-r > span.n.s2` | €3,100 | 790,976 | 190×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px |  |  |
| 153 | `div.v2 > div.v2-r > span.n.m` | −€148 | 980,976 | 190×20 | Inter 14px/20px 400 | rgb(161, 34, 21) (--status-declined-text) |  |  |  | 0px 12px |  |  |
| 154 | `div.v2 > div.v2-r > span.n.pl` | +€157 | 1170,976 | 190×20 | Inter 14px/20px 400 | rgb(19, 92, 58) (--status-approved-text) |  |  |  | 0px 12px |  |  |
| 155 | `div.v2-r > span.nm > span.av.t-teal` | SA | 292,1020 | 28×28 | Inter 11px/11px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 999px |  |  |  |
| 156 | `div.v2-r > span.nm > b` | Sana Ahmed | 330,1024 | 85×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 157 | `div.v2 > div.v2-r > span.n.t` | $10,000 | 600,1024 | 190×20 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px |  |  |
| 158 | `div.v2 > div.v2-r > span.n.s2` | $8,800 | 790,1024 | 190×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px |  |  |
| 159 | `div.v2 > div.v2-r > span.n.z` | — | 980,1024 | 190×20 | Inter 14px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px |  |  |
| 160 | `div.v2 > div.v2-r > span.n.pl` | +$1,200 | 1170,1024 | 190×20 | Inter 14px/20px 400 | rgb(19, 92, 58) (--status-approved-text) |  |  |  | 0px 12px |  |  |
| 161 | `div.v2-r > span.nm > span.av.t-ocean` | SL | 292,1068 | 28×28 | Inter 11px/11px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 999px |  |  |  |
| 162 | `div.v2-r > span.nm > b` | Sofia Lind | 330,1072 | 67×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 163 | `div.v2 > div.v2-r > span.n.t` | €1,778 | 600,1072 | 190×20 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px |  |  |
| 164 | `div.v2 > div.v2-r > span.n.s2` | €30 an hour | 790,1072 | 190×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px |  |  |
| 165 | `div.v2 > div.v2-r > span.n.z` | — | 980,1072 | 190×20 | Inter 14px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px |  |  |
| 166 | `div.v2 > div.v2-r > span.n.z` | — | 1170,1072 | 190×20 | Inter 14px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 12px |  |  |
| 167 | `main.k-main > div.spx2 > div.tf` |  | 276,940 | 1398×156 |  |  | rgb(247, 247, 248) (--surface-subtle) |  | 12px | 6px 0px |  |  |
| 168 | `div.tf > div.v2-r > span.nm.lab` | Total EUR | 280,946 | 320×36 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px | 8px |  |
| 169 | `div.v2-r > span.nm.lab > em` | 180 people | 364,954 | 72×20 | Inter 14px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 170 | `div.tf > div.v2-r > span.n.tt` | €742,310 | 600,954 | 190×20 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px |  |  |
| 171 | `div.tf > div.v2-r > span.n.s2` | €701,900 | 790,954 | 190×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px |  |  |
| 172 | `div.tf > div.v2-r > span.n.m` | −€12,480 | 980,954 | 190×20 | Inter 14px/20px 400 | rgb(161, 34, 21) (--status-declined-text) |  |  |  | 0px 12px |  |  |
| 173 | `div.tf > div.v2-r > span.n.pl` | +€52,890 | 1170,954 | 190×20 | Inter 14px/20px 400 | rgb(19, 92, 58) (--status-approved-text) |  |  |  | 0px 12px |  |  |
| 174 | `div.tf > div.v2-r > span.nm.lab` | Total USD | 280,982 | 320×36 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px | 8px |  |
| 175 | `div.v2-r > span.nm.lab > em` | 96 people | 366,990 | 67×20 | Inter 14px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 176 | `div.tf > div.v2-r > span.n.tt` | $588,200 | 600,990 | 190×20 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px |  |  |
| 177 | `div.tf > div.v2-r > span.n.s2` | $560,000 | 790,990 | 190×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px |  |  |
| 178 | `div.tf > div.v2-r > span.n.m` | −$4,100 | 980,990 | 190×20 | Inter 14px/20px 400 | rgb(161, 34, 21) (--status-declined-text) |  |  |  | 0px 12px |  |  |
| 179 | `div.tf > div.v2-r > span.n.pl` | +$32,300 | 1170,990 | 190×20 | Inter 14px/20px 400 | rgb(19, 92, 58) (--status-approved-text) |  |  |  | 0px 12px |  |  |
| 180 | `div.tf > div.v2-r > span.nm.lab` | Total GBP | 280,1018 | 320×36 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px | 8px |  |
| 181 | `div.v2-r > span.nm.lab > em` | 41 people | 365,1026 | 64×20 | Inter 14px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 182 | `div.tf > div.v2-r > span.n.tt` | £201,450 | 600,1026 | 190×20 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 12px |  |  |
| 183 | `div.tf > div.v2-r > span.n.s2` | £196,800 | 790,1026 | 190×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  | 0px 12px |  |  |
| 184 | `div.tf > div.v2-r > span.n.m` | −£2,050 | 980,1026 | 190×20 | Inter 14px/20px 400 | rgb(161, 34, 21) (--status-declined-text) |  |  |  | 0px 12px |  |  |
| 185 | `div.tf > div.v2-r > span.n.pl` | +£6,700 | 1170,1026 | 190×20 | Inter 14px/20px 400 | rgb(19, 92, 58) (--status-approved-text) |  |  |  | 0px 12px |  |  |
| 186 | `div.tf > div > button.btn.gh.sm` | Show all 30 currencies | 279,1056 | 190×32 | Inter 13px/20px 500 | rgb(110, 22, 48) (--accent) |  | 1px solid rgba(0, 0, 0, 0) | 8px | 0px 12px | 8px |  |
| 187 | `div > button.btn.gh.sm > svg` (icon: ArrowRightIcon) |  | 442,1065 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.5 |  |  |  |  |  |  |
