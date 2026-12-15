# forms-editor / X4-Editor-look

Board title: The Look window

Rendered at 1710×1112 (the board frame). x/y are page pixels from the top-left of the frame; the sidebar is left out. Colours are rgb with the token they resolve to. Picture: `renders-2x/forms-editor/X4-Editor-look@2x.png` and `screens/forms-editor/images/X4-Editor-look.png`.

| # | element | text | x,y | w×h | font | colour | background | border | radius | padding | gap | shadow |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `div.fe-pg` |  | 240,0 | 1470×1112 |  |  | rgb(255, 255, 255) (--surface-page) |  |  |  |  |  |
| 2 | `div.fe-pg > div.fe-eh` |  | 240,0 | 1470×64 |  |  | rgb(255, 255, 255) (--surface-page) | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 64px 0px 24px | 12px |  |
| 3 | `div.fe-eh > div.fe-etl > button.ib` |  | 264,16 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 4 | `div.fe-etl > button.ib > svg.i18` (icon: ArrowLeftIcon) |  | 271,23 | 18×18 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 5 | `div.fe-eh > div.fe-etl > span.fa-tile` |  | 306,18 | 28×28 |  |  | rgb(207, 241, 236) |  | 8px |  |  |  |
| 6 | `div.fe-etl > span.fa-tile > svg.i16` (icon: TaskIcon) |  | 312,24 | 16×16 |  | rgb(10, 76, 81) (--tag-teal-text) stroke 1.75 |  |  |  |  |  |  |
| 7 | `div.fe-eh > div.fe-etl > span.fe-enm` | Welcome survey | 344,19 | 143×26 | Inter Tight 18px/26px 600 ls -0.18px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 8 | `div.fe-eh > div.fe-etl > span.fe-saved` | Saved | 497,22 | 58×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 9 | `div.fe-etl > span.fe-saved > svg.i14` (icon: Tick02Icon) |  | 497,25 | 14×14 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 10 | `div.fe-eh > div.fe-ehr > button.btn.sec` | Preview | 1446,14 | 105×36 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 14px | 6px |  |
| 11 | `div.fe-ehr > button.btn.sec > svg.i16` (icon: ViewIcon) |  | 1461,24 | 16×16 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 12 | `div.fe-eh > div.fe-ehr > button.btn.pri` | Send | 1560,14 | 86×36 | Inter 14px/20px 500 | rgb(255, 255, 255) (--text-inverse) | rgb(110, 22, 48) (--accent) | 1px solid rgb(110, 22, 48) (--accent) | 8px | 0px 14px | 6px |  |
| 13 | `div.fe-ehr > button.btn.pri > svg.i16` (icon: SentIcon) |  | 1575,24 | 16×16 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
| 14 | `div.fe-pg > div.fz-cv.top` |  | 240,64 | 1470×1048 |  |  | rgb(238, 249, 247) |  |  |  |  |  |
| 15 | `div.fz-cv.top > div.fz-col > div.fx-card.fx-head` |  | 595,96 | 760×246 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 16px |  |  | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 8px 0px |
| 16 | `div.fz-col > div.fx-card.fx-head > div.fx-band` |  | 596,97 | 758×120 |  |  | rgb(207, 241, 236) |  |  |  |  |  |
| 17 | `div.fx-card.fx-head > div.fx-band > button.btn.sec.sm.fx-look` | Look | 1264,109 | 78×32 | Inter 13px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 12px | 6px |  |
| 18 | `div.fx-band > button.btn.sec.sm.fx-look > svg.i16` (icon: PaintBoardIcon) |  | 1277,117 | 16×16 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 19 | `div.fx-card.fx-head > div.fx-hb > span.fx-tile` |  | 624,189 | 56×56 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 16px |  |  | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px |
| 20 | `div.fx-hb > span.fx-tile > svg.i28` (icon: TaskIcon) |  | 638,203 | 28×28 |  | rgb(47, 168, 152) stroke 1.75 |  |  |  |  |  |  |
| 21 | `div.fx-hb > div > h2.fe-title` | Welcome survey | 624,257 | 702×36 | Inter Tight 28px/36px 600 ls -0.56px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 22 | `div.fx-hb > div > p.fe-desc` | A few questions before your first day, so everything is ready for you. | 624,297 | 702×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 23 | `div.fz-cv.top > div.fz-col > div.fx-card` |  | 595,354 | 760×120 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 16px | 24px 24px 20px | 12px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 8px 0px |
| 24 | `div.fz-col > div.fx-card > p.fz-q` | What name do you go by? | 620,379 | 710×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 25 | `div.fx-card > p.fz-q > span.fp-req` | * | 811,380 | 8×19 | Inter 15px/22px 600 | rgb(110, 22, 48) (--accent) |  |  |  |  |  |  |
| 26 | `div.fz-col > div.fx-card > div.fz-in` | Short answer | 620,413 | 710×40 | Inter 14px/20px 400 | rgb(156, 156, 163) (--text-disabled) | rgb(247, 247, 248) (--surface-subtle) | 1px solid rgb(234, 234, 236) (--border-divider) | 10px | 0px 12px | 8px |  |
| 27 | `div.fz-cv.top > div.fz-col > div.fx-card` |  | 595,486 | 760×160 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 16px | 24px 24px 20px | 12px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 8px 0px |
| 28 | `div.fz-col > div.fx-card > p.fz-q` | Anything we should know before your first day? | 620,511 | 710×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 29 | `div.fx-card > p.fz-q > span.fp-req` | * | 970,512 | 8×19 | Inter 15px/22px 600 | rgb(110, 22, 48) (--accent) |  |  |  |  |  |  |
| 30 | `div.fz-col > div.fx-card > div.fz-in.ta` | Long answer | 620,545 | 710×80 | Inter 14px/20px 400 | rgb(156, 156, 163) (--text-disabled) | rgb(247, 247, 248) (--surface-subtle) | 1px solid rgb(234, 234, 236) (--border-divider) | 10px | 10px 12px 0px | 8px |  |
| 31 | `div.fz-cv.top > div.fz-col > div.fx-card` |  | 595,658 | 760×120 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 16px | 24px 24px 20px | 12px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 8px 0px |
| 32 | `div.fz-col > div.fx-card > p.fz-q` | How many monitors do you need? | 620,683 | 710×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 33 | `div.fx-card > p.fz-q > span.fp-req` | * | 869,684 | 8×19 | Inter 15px/22px 600 | rgb(110, 22, 48) (--accent) |  |  |  |  |  |  |
| 34 | `div.fz-col > div.fx-card > div.fz-in.sm` | Number | 620,717 | 220×40 | Inter 14px/20px 400 | rgb(156, 156, 163) (--text-disabled) | rgb(247, 247, 248) (--surface-subtle) | 1px solid rgb(234, 234, 236) (--border-divider) | 10px | 0px 12px | 8px |  |
| 35 | `div.fz-cv.top > div.fz-col > div.fx-card` |  | 595,790 | 760×120 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 16px | 24px 24px 20px | 12px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 8px 0px |
| 36 | `div.fz-col > div.fx-card > p.fz-q` | When is your birthday? | 620,815 | 710×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 37 | `div.fx-card > p.fz-q > span.fp-req` | * | 792,816 | 8×19 | Inter 15px/22px 600 | rgb(110, 22, 48) (--accent) |  |  |  |  |  |  |
| 38 | `div.fz-col > div.fx-card > div.fz-in.sm` | Day, month, year | 620,849 | 220×40 | Inter 14px/20px 400 | rgb(156, 156, 163) (--text-disabled) | rgb(247, 247, 248) (--surface-subtle) | 1px solid rgb(234, 234, 236) (--border-divider) | 10px | 0px 12px | 8px |  |
| 39 | `div.fx-card > div.fz-in.sm > svg.i16` (icon: Calendar03Icon) |  | 633,861 | 16×16 |  | rgb(156, 156, 163) (--text-disabled) stroke 1.75 |  |  |  |  |  |  |
| 40 | `div.fz-cv.top > div.fz-col > div.fx-card` |  | 595,922 | 760×124 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 16px | 24px 24px 20px | 12px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 8px 0px |
| 41 | `div.fz-col > div.fx-card > p.fz-q` | Do you need a parking spot? | 620,947 | 710×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 42 | `div.fx-card > p.fz-q > span.fp-req` | * | 830,948 | 8×19 | Inter 15px/22px 600 | rgb(110, 22, 48) (--accent) |  |  |  |  |  |  |
| 43 | `div.fx-card > div.fz-yn > span` | Yes | 620,981 | 160×44 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 12px |  | 8px |  |
| 44 | `div.fz-yn > span > svg.i18` (icon: Tick02Icon) |  | 675,994 | 18×18 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 45 | `div.fx-card > div.fz-yn > span` | No | 788,981 | 160×44 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 12px |  | 8px |  |
| 46 | `div.fz-yn > span > svg.i18` (icon: CancelIcon) |  | 845,994 | 18×18 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 47 | `div.fz-cv.top > div.fz-col > button.fe-addq` | Add question | 595,1058 | 760×48 | Inter 14px/20px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) | 1px dashed rgb(180, 180, 186) (--border-strong) | 16px | 1px 6px | 8px |  |
| 48 | `div.fz-col > button.fe-addq > svg.i16` (icon: AddIcon) |  | 919,1074 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 49 | `div.fe-pg > div.fz-cv.top > div.fx-pop` |  | 915,156 | 440×314 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 12px | 16px | 10px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.1) 0px 8px 24px 0px |
| 50 | `div.fz-cv.top > div.fx-pop > span.fx-pl` | Header | 932,177 | 406×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 51 | `div.fx-pop > div.fx-hopts > span.fx-ho` | None | 932,203 | 130×56 | Inter 12px/20px 500 | rgb(69, 69, 74) (--text-secondary) |  | 1px solid rgb(234, 234, 236) (--border-divider) | 10px |  | 4px |  |
| 52 | `div.fx-hopts > span.fx-ho > svg.i18` (icon: UnavailableIcon) |  | 988,210 | 18×18 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 53 | `div.fx-pop > div.fx-hopts > span.fx-ho.on` | Color | 1070,203 | 130×56 | Inter 12px/20px 500 | rgb(110, 22, 48) (--accent) | rgb(246, 241, 243) | 1px solid rgb(110, 22, 48) (--accent) | 10px |  | 4px |  |
| 54 | `div.fx-hopts > span.fx-ho.on > svg.i18` (icon: PaintBucketIcon) |  | 1126,210 | 18×18 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 55 | `div.fx-pop > div.fx-hopts > span.fx-ho` | Image | 1208,203 | 130×56 | Inter 12px/20px 500 | rgb(69, 69, 74) (--text-secondary) |  | 1px solid rgb(234, 234, 236) (--border-divider) | 10px |  | 4px |  |
| 56 | `div.fx-hopts > span.fx-ho > svg.i18` (icon: ImageIcon) |  | 1264,210 | 18×18 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 57 | `div.fz-cv.top > div.fx-pop > span.fx-pl` | Color | 932,273 | 406×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 58 | `div.fx-pop > div.fx-sws > span.fx-sw` |  | 932,299 | 28×28 |  |  | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 59 | `div.fx-pop > div.fx-sws > span.fx-sw` |  | 966,299 | 28×28 |  |  | rgb(210, 85, 154) |  | 999px |  |  |  |
| 60 | `div.fx-pop > div.fx-sws > span.fx-sw` |  | 1000,299 | 28×28 |  |  | rgb(132, 103, 207) |  | 999px |  |  |  |
| 61 | `div.fx-pop > div.fx-sws > span.fx-sw` |  | 1034,299 | 28×28 |  |  | rgb(196, 107, 198) |  | 999px |  |  |  |
| 62 | `div.fx-pop > div.fx-sws > span.fx-sw` |  | 1068,299 | 28×28 |  |  | rgb(110, 111, 224) |  | 999px |  |  |  |
| 63 | `div.fx-pop > div.fx-sws > span.fx-sw` |  | 1102,299 | 28×28 |  |  | rgb(91, 143, 224) |  | 999px |  |  |  |
| 64 | `div.fx-pop > div.fx-sws > span.fx-sw.on` |  | 1136,299 | 28×28 |  |  | rgb(47, 168, 152) |  | 999px |  |  | rgb(255, 255, 255) 0px 0px 0px 2px, rgb(47, 168, 152) 0px 0px 0px 4px |
| 65 | `div.fx-sws > span.fx-sw.on > svg.i14` (icon: Tick02Icon) |  | 1143,306 | 14×14 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
| 66 | `div.fx-pop > div.fx-sws > span.fx-sw` |  | 1170,299 | 28×28 |  |  | rgb(138, 165, 58) |  | 999px |  |  |  |
| 67 | `div.fx-pop > div.fx-sws > span.fx-sw` |  | 1204,299 | 28×28 |  |  | rgb(201, 168, 0) |  | 999px |  |  |  |
| 68 | `div.fx-pop > div.fx-sws > span.fx-sw` |  | 1238,299 | 28×28 |  |  | rgb(217, 154, 43) |  | 999px |  |  |  |
| 69 | `div.fx-pop > div.fx-sws > span.fx-sw` |  | 1272,299 | 28×28 |  |  | rgb(240, 138, 62) |  | 999px |  |  |  |
| 70 | `div.fx-pop > div.fx-sws > span.fx-sw` |  | 1306,299 | 28×28 |  |  | rgb(176, 122, 94) |  | 999px |  |  |  |
| 71 | `div.fz-cv.top > div.fx-pop > span.fx-pl` | Icon | 932,341 | 406×16 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 72 | `div.fx-pop > div.fx-ig > span.fx-ic.on` |  | 932,367 | 40×40 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 10px |  |  | rgb(47, 168, 152) 0px 0px 0px 1.5px inset |
| 73 | `div.fx-ig > span.fx-ic.on > svg.i20` (icon: TaskIcon) |  | 942,377 | 20×20 |  | rgb(47, 168, 152) stroke 1.75 |  |  |  |  |  |  |
| 74 | `div.fx-ig > span.fx-ic > svg.i20` (icon: WavingHandIcon) |  | 988,377 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 75 | `div.fx-ig > span.fx-ic > svg.i20` (icon: Calendar03Icon) |  | 1034,377 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 76 | `div.fx-ig > span.fx-ic > svg.i20` (icon: LaptopIcon) |  | 1080,377 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 77 | `div.fx-ig > span.fx-ic > svg.i20` (icon: Logout03Icon) |  | 1126,377 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 78 | `div.fx-ig > span.fx-ic > svg.i20` (icon: HeartIcon) |  | 1172,377 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 79 | `div.fx-ig > span.fx-ic > svg.i20` (icon: BubbleChatIcon) |  | 1218,377 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 80 | `div.fx-ig > span.fx-ic > svg.i20` (icon: StarIcon) |  | 1264,377 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 81 | `div.fx-ig > span.fx-ic > svg.i20` (icon: GiftIcon) |  | 942,423 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 82 | `div.fx-ig > span.fx-ic > svg.i20` (icon: PineTreeIcon) |  | 988,423 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 83 | `div.fx-ig > span.fx-ic > svg.i20` (icon: TreePalmIcon) |  | 1034,423 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 84 | `div.fx-ig > span.fx-ic > svg.i20` (icon: AirplaneIcon) |  | 1080,423 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 85 | `div.fx-ig > span.fx-ic > svg.i20` (icon: HomeIcon) |  | 1126,423 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 86 | `div.fx-ig > span.fx-ic > svg.i20` (icon: ShieldIcon) |  | 1172,423 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 87 | `div.fx-ig > span.fx-ic > svg.i20` (icon: Mortarboard02Icon) |  | 1218,423 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 88 | `div.fx-ig > span.fx-ic > svg.i20` (icon: PackageIcon) |  | 1264,423 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 89 | `div.eh-tab` |  | 1680,516 | 30×80 |  |  | rgb(255, 255, 255) (--surface-page) | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 1px solid rgb(234, 234, 236) (--border-divider) | 40px 0px 0px 40px | 0px 0px 0px 4px |  | rgba(11, 11, 12, 0.08) -4px 0px 14px 0px |
| 90 | `div.eh-tab > svg` (icon: AiMagicIcon) |  | 1689,547 | 18×18 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
