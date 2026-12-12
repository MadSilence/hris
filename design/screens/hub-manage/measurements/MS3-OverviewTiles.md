# hub-manage / MS3-OverviewTiles

Board title: MS3-OverviewTiles · Manage hub › Overview · the stat tile fix: the number keeps its 36 px size on a 40 px line, and the hint sits 6 px under it, so “0 people” no longer touches “Everyone is on time”. Tile stays 116 high

Rendered at 1710×1112 (the board frame). x/y are page pixels from the top-left of the frame; the sidebar is left out. Colours are shown as rgb and the token they resolve to. Picture: `renders-2x/hub-manage/MS3-OverviewTiles@2x.png` and `screens/hub-manage/images/MS3-OverviewTiles.png`.

| # | element | text | x,y | w×h | font | colour | background | border | radius | padding | gap | shadow |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `main.mn.hb` |  | 240,0 | 1470×1112 |  |  | rgb(255, 255, 255) (--surface-page) |  |  | 0px 48px |  |  |
| 2 | `div.ph2 > div.tt > div.bk` | Company hub | 288,32 | 105×18 | Inter 13px/18px 500 | rgb(110, 22, 48) (--accent) |  |  |  |  | 4px |  |
| 3 | `div.tt > div.bk > svg` (icon: ArrowLeftIcon) |  | 288,34 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 4 | `div.ph2 > div.tt > h1` | Manage hub | 288,58 | 1374×40 | Inter Tight 32px/40px 600 ls -0.64px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 5 | `main.mn.hb > div.ms-top > div.tabs2` |  | 288,122 | 323×40 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px | 4px | 2px |  |
| 6 | `div.ms-top > div.tabs2 > span.on` | Overview | 292,126 | 92×32 | Inter 14px/32px 500 | rgb(110, 22, 48) (--accent) | rgb(233, 220, 224) |  | 999px | 0px 14px |  |  |
| 7 | `div.ms-top > div.tabs2 > span` | Posts | 386,126 | 65×32 | Inter 14px/32px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px | 0px 14px |  |  |
| 8 | `div.ms-top > div.tabs2 > span` | Pages | 453,126 | 69×32 | Inter 14px/32px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px | 0px 14px |  |  |
| 9 | `div.ms-top > div.tabs2 > span` | Settings | 524,126 | 83×32 | Inter 14px/32px 500 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px | 0px 14px |  |  |
| 10 | `main.mn.hb > div > div` |  | 288,194 | 329×116 |  |  | rgb(247, 247, 248) (--surface-subtle) |  | 20px | 16px 20px 14px |  |  |
| 11 | `div > div > span` | Posts this month | 308,210 | 289×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 12 | `div > div > span` | 12 | 308,234 | 289×40 | Inter Tight 36px/40px 500 ls -0.72px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 13 | `div > div > span` | 4 more than in November | 308,280 | 289×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 14 | `main.mn.hb > div > div` |  | 637,194 | 329×116 |  |  | rgb(247, 247, 248) (--surface-subtle) |  | 20px | 16px 20px 14px |  |  |
| 15 | `div > div > span` | Drafts | 657,210 | 289×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 16 | `div > div > span` | 5 | 657,234 | 289×40 | Inter Tight 36px/40px 500 ls -0.72px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 17 | `div > div > span` | 1 post scheduled for 1 Dec | 657,280 | 289×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 18 | `main.mn.hb > div > div` |  | 985,194 | 329×116 |  |  | rgb(247, 247, 248) (--surface-subtle) |  | 20px | 16px 20px 14px |  |  |
| 19 | `div > div > span` | Must-read pages open | 1005,210 | 289×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 20 | `div > div > span` | 3 | 1005,234 | 289×40 | Inter Tight 36px/40px 500 ls -0.72px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 21 | `div > div > span` | 369 of 540 agreed | 1005,280 | 289×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 22 | `main.mn.hb > div > div` |  | 1334,194 | 329×116 |  |  | rgb(247, 247, 248) (--surface-subtle) |  | 20px | 16px 20px 14px |  |  |
| 23 | `div > div > span` | Missed the deadline | 1354,210 | 289×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 24 | `div > div > span` | 0 people | 1354,234 | 289×40 | Inter Tight 36px/40px 500 ls -0.72px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 25 | `div > div > span` | Everyone is on time | 1354,280 | 289×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 26 | `div.eh-tab` |  | 1680,516 | 30×80 |  |  | rgb(255, 255, 255) (--surface-page) | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 1px solid rgb(234, 234, 236) (--border-divider) | 40px 0px 0px 40px | 0px 0px 0px 4px |  | rgba(11, 11, 12, 0.08) -4px 0px 14px 0px |
| 27 | `div.eh-tab > svg` (icon: AiMagicIcon) |  | 1689,547 | 18×18 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
