# my-preferences / MP31-AIPanel

Board title: 31 · With the AI panel open (the 9 Dec design as is, 480): the page gets 1230 — the sheet keeps 920, nothing moves

Rendered at the board frame's own size, 1710×1112. x/y are page pixels from the frame's top-left; the sidebar is left out (it is the product's own sidebar, unchanged). Colours as rgb and the token they resolve to. Picture: `renders-2x/my-preferences/MP31-AIPanel@2x.png` and `screens/my-preferences/images/MP31-AIPanel.png`.

| # | element | text | x,y | w×h | font | colour | background | border | radius | padding | gap | shadow |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `main.main > div.pg > span.bk` | Home | 272,-1068 | 57×18 | Inter 13px/18px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 4px |  |
| 2 | `div.pg > span.bk > svg.i16` (icon: ArrowRightIcon) |  | 272,-1067 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 3 | `div.ph > div.tt > h1` | My preferences | 272,-1044 | 926×32 | Inter Tight 24px/32px 600 ls -0.48px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 4 | `main.main > div.pg > div.sheet` |  | 275,-980 | 920×2304 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 16px | 8px 40px |  | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px |
| 5 | `div.sheet > section.sc > div.hd` | Language and time | 316,-943 | 260×40 | Inter 16px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 14px |  |
| 6 | `section.sc > div.hd > span.ri` |  | 316,-943 | 40×40 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 999px |  |  |  |
| 7 | `div.hd > span.ri > svg.i18` (icon: GlobeIcon) |  | 327,-932 | 18×18 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 8 | `div.f2 > div.fld > label` | Language | 616,-943 | 253×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 6px |  |
| 9 | `div.fld > label > svg.i16` (icon: TranslateIcon) |  | 616,-942 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 10 | `div.f2 > div.fld > div.in` |  | 616,-917 | 253×36 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 10px 0px 12px | 8px |  |
| 11 | `div.fld > div.in > span.v` | English | 629,-909 | 205×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 12 | `div.fld > div.in > svg.i16` (icon: ArrowDownIcon) |  | 842,-907 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 13 | `div.f2 > div.fld > label` | Time zone | 901,-943 | 253×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 6px |  |
| 14 | `div.fld > label > svg.i16` (icon: GlobeIcon) |  | 901,-942 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 15 | `div.f2 > div.fld > div.in` |  | 901,-917 | 253×36 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 10px 0px 12px | 8px |  |
| 16 | `div.fld > div.in > span.v` | Vilnius, UTC+02:00 | 914,-909 | 205×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 17 | `div.fld > div.in > svg.i16` (icon: ArrowDownIcon) |  | 1127,-907 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 18 | `div.f2.f2b > div.fld > label` | Date format | 616,-857 | 253×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 6px |  |
| 19 | `div.fld > label > svg.i16` (icon: Calendar03Icon) |  | 616,-856 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 20 | `div.f2.f2b > div.fld > div.in` |  | 616,-831 | 253×36 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 10px 0px 12px | 8px |  |
| 21 | `div.fld > div.in > span.v` | 16 Dec 2026 | 629,-823 | 205×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 22 | `div.fld > div.in > svg.i16` (icon: ArrowDownIcon) |  | 842,-821 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 23 | `div.f2.f2b > div.fld > label` | Time format | 901,-857 | 253×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 6px |  |
| 24 | `div.fld > label > svg.i16` (icon: ClockIcon) |  | 901,-856 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 25 | `div.f2.f2b > div.fld > div.in` |  | 901,-831 | 253×36 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 10px 0px 12px | 8px |  |
| 26 | `div.fld > div.in > span.v` | 24-hour | 914,-823 | 205×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 27 | `div.fld > div.in > svg.i16` (icon: ArrowDownIcon) |  | 1127,-821 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 28 | `div.f2.f2b > div.fld > label` | Week starts on | 616,-771 | 253×18 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 6px |  |
| 29 | `div.fld > label > svg.i16` (icon: RepeatIcon) |  | 616,-770 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 30 | `div.f2.f2b > div.fld > div.in` |  | 616,-745 | 253×36 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 10px 0px 12px | 8px |  |
| 31 | `div.fld > div.in > span.v` | Monday | 629,-737 | 205×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 32 | `div.fld > div.in > svg.i16` (icon: ArrowDownIcon) |  | 842,-735 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 33 | `div.pg > div.sheet > section.sc` |  | 316,-681 | 838×153 |  |  |  | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 0 | L 0 |  | 28px 0px | 40px |  |
| 34 | `div.sheet > section.sc > div.hd` | Birthday | 316,-652 | 260×40 | Inter 16px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 14px |  |
| 35 | `section.sc > div.hd > span.ri` |  | 316,-652 | 40×40 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 999px |  |  |  |
| 36 | `div.hd > span.ri > svg.i18` (icon: BirthdayCakeIcon) |  | 327,-641 | 18×18 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 37 | `div > div.r > span.n` | Show my birthday to colleagues | 616,-647 | 494×38 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 38 | `div.r > span.n > small` | The day and month | 616,-627 | 494×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 39 | `div > div.r > span.tg.on` |  | 1122,-638 | 32×20 |  |  | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 40 | `div > div.r > span.tg.on::after` |  | left 14px top 2px · 16px×16px · absolute |  |  |  | rgb(255, 255, 255) (--surface-page) |  | 999px |  |  | rgba(11, 11, 12, 0.2) 0px 1px 2px 0px |
| 41 | `div > div.r > span.n` | Show the year too | 616,-590 | 494×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 42 | `div > div.r > span.tg` |  | 1122,-590 | 32×20 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 43 | `div > div.r > span.tg::after` |  | left 2px top 2px · 16px×16px · absolute |  |  |  | rgb(255, 255, 255) (--surface-page) |  | 999px |  |  | rgba(11, 11, 12, 0.2) 0px 1px 2px 0px |
| 44 | `div.pg > div.sheet > section.sc` |  | 316,-528 | 838×161 |  |  |  | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 0 | L 0 |  | 28px 0px | 40px |  |
| 45 | `div.sheet > section.sc > div.hd` | Delegate approvals | 316,-499 | 260×40 | Inter 16px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 14px |  |
| 46 | `section.sc > div.hd > span.ri` |  | 316,-499 | 40×40 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 999px |  |  |  |
| 47 | `div.hd > span.ri > svg.i18` (icon: UserSwitchIcon) |  | 327,-488 | 18×18 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 48 | `div > div.r > span.n` | Delegate my approvals while I’m on leave | 616,-485 | 494×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 49 | `div > div.r > span.tg.on` |  | 1122,-485 | 32×20 |  |  | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 50 | `div > div.r > span.tg.on::after` |  | left 14px top 2px · 16px×16px · absolute |  |  |  | rgb(255, 255, 255) (--surface-page) |  | 999px |  |  | rgba(11, 11, 12, 0.2) 0px 1px 2px 0px |
| 51 | `div > div.r > span.n` | Delegate to | 616,-451 | 286×56 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 52 | `div.r > span.n > small` | While you are on leave, requests waiting on you also go to this person | 616,-431 | 286×36 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 53 | `div.r > div.pw > div.in` |  | 914,-441 | 240×36 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 10px 0px 12px | 8px |  |
| 54 | `div.pw > div.in > span.v` | Peter Clark | 927,-434 | 192×22 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 8px |  |
| 55 | `div.in > span.v > span.av.s22.t-ocean` | PC | 927,-434 | 22×22 | Inter 10px/10px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 999px |  |  |  |
| 56 | `div.pw > div.in > svg.i16` (icon: ArrowDownIcon) |  | 1127,-431 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 57 | `div.pg > div.sheet > section.sc` |  | 316,-367 | 838×569 |  |  |  | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 0 | L 0 |  | 28px 0px | 40px |  |
| 58 | `div.sheet > section.sc > div.hd` | Notifications | 316,-338 | 260×40 | Inter 16px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 14px |  |
| 59 | `section.sc > div.hd > span.ri` |  | 316,-338 | 40×40 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 999px |  |  |  |
| 60 | `div.hd > span.ri > svg.i18` (icon: NotificationIcon) |  | 327,-327 | 18×18 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 61 | `div > div.ng.h > span` | In the app | 1002,-338 | 76×22 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 0px 6px |  |  |
| 62 | `div > div.ng.h > span` | By email | 1078,-338 | 76×22 | Inter 12px/16px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  |  | 0px 0px 6px |  |  |
| 63 | `section.sc > div > div.ng.w` |  | 616,-316 | 538×59 |  |  |  | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 0 | L 0 |  |  |  |  |
| 64 | `div.ng.w > span > b` | Approvals | 616,-305 | 386×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 65 | `div.ng.w > span > small` | Requests that wait for your answer, and answers to yours | 616,-285 | 386×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 66 | `div.ng.w > i > span.tg.on` |  | 1024,-296 | 32×20 |  |  | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 67 | `div.ng.w > i > span.tg.on::after` |  | left 14px top 2px · 16px×16px · absolute |  |  |  | rgb(255, 255, 255) (--surface-page) |  | 999px |  |  | rgba(11, 11, 12, 0.2) 0px 1px 2px 0px |
| 68 | `div.ng.w > i > span.tg.on` |  | 1100,-296 | 32×20 |  |  | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 69 | `div.ng.w > i > span.tg.on::after` |  | left 14px top 2px · 16px×16px · absolute |  |  |  | rgb(255, 255, 255) (--surface-page) |  | 999px |  |  | rgba(11, 11, 12, 0.2) 0px 1px 2px 0px |
| 70 | `section.sc > div > div.ng.w` |  | 616,-257 | 538×59 |  |  |  | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 0 | L 0 |  |  |  |  |
| 71 | `div.ng.w > span > b` | Tasks | 616,-246 | 386×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 72 | `div.ng.w > span > small` | Tasks given to you and reminders about them | 616,-226 | 386×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 73 | `div.ng.w > i > span.tg.on` |  | 1024,-237 | 32×20 |  |  | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 74 | `div.ng.w > i > span.tg.on::after` |  | left 14px top 2px · 16px×16px · absolute |  |  |  | rgb(255, 255, 255) (--surface-page) |  | 999px |  |  | rgba(11, 11, 12, 0.2) 0px 1px 2px 0px |
| 75 | `div.ng.w > i > span.tg.on` |  | 1100,-237 | 32×20 |  |  | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 76 | `div.ng.w > i > span.tg.on::after` |  | left 14px top 2px · 16px×16px · absolute |  |  |  | rgb(255, 255, 255) (--surface-page) |  | 999px |  |  | rgba(11, 11, 12, 0.2) 0px 1px 2px 0px |
| 77 | `section.sc > div > div.ng.w` |  | 616,-198 | 538×59 |  |  |  | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 0 | L 0 |  |  |  |  |
| 78 | `div.ng.w > span > b` | Documents | 616,-187 | 386×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 79 | `div.ng.w > span > small` | Documents to sign, requested from you or about to expire | 616,-167 | 386×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 80 | `div.ng.w > i > span.tg.on` |  | 1024,-178 | 32×20 |  |  | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 81 | `div.ng.w > i > span.tg.on::after` |  | left 14px top 2px · 16px×16px · absolute |  |  |  | rgb(255, 255, 255) (--surface-page) |  | 999px |  |  | rgba(11, 11, 12, 0.2) 0px 1px 2px 0px |
| 82 | `div.ng.w > i > span.tg.on` |  | 1100,-178 | 32×20 |  |  | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 83 | `div.ng.w > i > span.tg.on::after` |  | left 14px top 2px · 16px×16px · absolute |  |  |  | rgb(255, 255, 255) (--surface-page) |  | 999px |  |  | rgba(11, 11, 12, 0.2) 0px 1px 2px 0px |
| 84 | `section.sc > div > div.ng.w` |  | 616,-139 | 538×59 |  |  |  | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 0 | L 0 |  |  |  |  |
| 85 | `div.ng.w > span > b` | Org changes | 616,-128 | 386×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 86 | `div.ng.w > span > small` | A new manager, team or job — yours or your people’s | 616,-108 | 386×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 87 | `div.ng.w > i > span.tg.on` |  | 1024,-119 | 32×20 |  |  | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 88 | `div.ng.w > i > span.tg.on::after` |  | left 14px top 2px · 16px×16px · absolute |  |  |  | rgb(255, 255, 255) (--surface-page) |  | 999px |  |  | rgba(11, 11, 12, 0.2) 0px 1px 2px 0px |
| 89 | `div.ng.w > i > span.tg` |  | 1100,-119 | 32×20 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 90 | `div.ng.w > i > span.tg::after` |  | left 2px top 2px · 16px×16px · absolute |  |  |  | rgb(255, 255, 255) (--surface-page) |  | 999px |  |  | rgba(11, 11, 12, 0.2) 0px 1px 2px 0px |
| 91 | `section.sc > div > div.ng.w` |  | 616,-80 | 538×59 |  |  |  | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 0 | L 0 |  |  |  |  |
| 92 | `div.ng.w > span > b` | Policies | 616,-69 | 386×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 93 | `div.ng.w > span > small` | Time off balances and public holidays | 616,-49 | 386×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 94 | `div.ng.w > i > span.tg.on` |  | 1024,-60 | 32×20 |  |  | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 95 | `div.ng.w > i > span.tg.on::after` |  | left 14px top 2px · 16px×16px · absolute |  |  |  | rgb(255, 255, 255) (--surface-page) |  | 999px |  |  | rgba(11, 11, 12, 0.2) 0px 1px 2px 0px |
| 96 | `div.ng.w > i > span.tg` |  | 1100,-60 | 32×20 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 97 | `div.ng.w > i > span.tg::after` |  | left 2px top 2px · 16px×16px · absolute |  |  |  | rgb(255, 255, 255) (--surface-page) |  | 999px |  |  | rgba(11, 11, 12, 0.2) 0px 1px 2px 0px |
| 98 | `section.sc > div > div.ng.w` |  | 616,-21 | 538×59 |  |  |  | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 0 | L 0 |  |  |  |  |
| 99 | `div.ng.w > span > b` | Company news | 616,-10 | 386×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 100 | `div.ng.w > span > small` | New posts in Company hub | 616,10 | 386×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 101 | `div.ng.w > i > span.tg.on` |  | 1024,-1 | 32×20 |  |  | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 102 | `div.ng.w > i > span.tg.on::after` |  | left 14px top 2px · 16px×16px · absolute |  |  |  | rgb(255, 255, 255) (--surface-page) |  | 999px |  |  | rgba(11, 11, 12, 0.2) 0px 1px 2px 0px |
| 103 | `div.ng.w > i > span.tg` |  | 1100,-1 | 32×20 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 999px |  |  |  |
| 104 | `div.ng.w > i > span.tg::after` |  | left 2px top 2px · 16px×16px · absolute |  |  |  | rgb(255, 255, 255) (--surface-page) |  | 999px |  |  | rgba(11, 11, 12, 0.2) 0px 1px 2px 0px |
| 105 | `section.sc > div > div.ng.w` |  | 616,38 | 538×59 |  |  |  | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 0 | L 0 |  |  |  |  |
| 106 | `div.ng.w > span > b` | System | 616,49 | 386×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 107 | `div.ng.w > span > small` | Login security, and things noddo could not do for you | 616,69 | 386×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 108 | `div > div.ng.w > em` | Always on | 1002,59 | 152×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 109 | `section.sc > div > div.r.de` |  | 616,105 | 538×69 |  |  |  | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 0 | L 0 |  | 12px 0px 0px | 12px |  |
| 110 | `div > div.r.de > span.n` | Daily email | 616,118 | 382×56 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 111 | `div.r.de > span.n > small` | Updates that don’t need you right away come in one email a day, on working days | 616,138 | 382×36 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 112 | `div.r.de > div.atw > div.in.at` | At 9:00 | 1010,128 | 100×36 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 10px 0px 12px | 8px |  |
| 113 | `div.atw > div.in.at > svg.i16` (icon: ArrowDownIcon) |  | 1079,138 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 114 | `div > div.r.de > span.tg.on` |  | 1122,136 | 32×20 |  |  | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 115 | `div > div.r.de > span.tg.on::after` |  | left 14px top 2px · 16px×16px · absolute |  |  |  | rgb(255, 255, 255) (--surface-page) |  | 999px |  |  | rgba(11, 11, 12, 0.2) 0px 1px 2px 0px |
| 116 | `div.pg > div.sheet > section.sc` |  | 316,202 | 838×606 |  |  |  | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 0 | L 0 |  | 28px 0px | 40px |  |
| 117 | `div.sheet > section.sc > div.hd` | Calendar | 316,231 | 260×40 | Inter 16px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 14px |  |
| 118 | `section.sc > div.hd > span.ri` |  | 316,231 | 40×40 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 999px |  |  |  |
| 119 | `div.hd > span.ri > svg.i18` (icon: CalendarCheckInIcon) |  | 327,242 | 18×18 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 120 | `div > div.r > span.n` | Your time off in your own calendar | 616,236 | 538×38 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 121 | `div.r > span.n > small` | It shows up next to your meetings and follows every change | 616,256 | 538×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 122 | `div.calt > div.r > span.n` | Add my team’s time off | 616,291 | 494×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 123 | `div.calt > div.r > span.tg.on` |  | 1122,291 | 32×20 |  |  | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 124 | `div.calt > div.r > span.tg.on::after` |  | left 14px top 2px · 16px×16px · absolute |  |  |  | rgb(255, 255, 255) (--surface-page) |  | 999px |  |  | rgba(11, 11, 12, 0.2) 0px 1px 2px 0px |
| 125 | `div.calt > div.r > span.n` | Add public holidays | 616,329 | 494×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 126 | `div.calt > div.r > span.tg.on` |  | 1122,329 | 32×20 |  |  | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 127 | `div.calt > div.r > span.tg.on::after` |  | left 14px top 2px · 16px×16px · absolute |  |  |  | rgb(255, 255, 255) (--surface-page) |  | 999px |  |  | rgba(11, 11, 12, 0.2) 0px 1px 2px 0px |
| 128 | `div > div.r > div.in` |  | 616,371 | 418×36 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 10px 0px 12px | 8px |  |
| 129 | `div.in > span > svg.i16` (icon: custom) |  | 629,381 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 130 | `div.r > div.in > span.v` | https://acme.noddo.so/cal/anna-brown-7f3k2 | 653,379 | 370×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 131 | `div > div.r > button.btn.sm.pri` | Copy link | 1046,373 | 108×32 | Inter 13px/20px 500 | rgb(255, 255, 255) (--text-inverse) | rgb(110, 22, 48) (--accent) | 1px solid rgba(0, 0, 0, 0) | 8px | 0px 12px | 8px |  |
| 132 | `div.r > button.btn.sm.pri > svg.i16` (icon: Copy01Icon) |  | 1059,381 | 16×16 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
| 133 | `section.sc > div > p.lh` | Anyone with this link can see what’s in it. | 616,419 | 538×22 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 6px |  |
| 134 | `div > p.lh > button.btn.lnk` | Reset link | 872,419 | 62×22 | Inter 13px/20px 500 | rgb(110, 22, 48) (--accent) |  | 1px solid rgba(0, 0, 0, 0) | 8px |  | 8px |  |
| 135 | `section.sc > div > div.how` |  | 616,453 | 538×311 |  |  | color(srgb 0.977255 0.963451 0.967529) |  | 14px | 20px 24px 22px |  |  |
| 136 | `div > div.how > div.seg` |  | 640,473 | 411×38 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 10px | 3px |  |  |
| 137 | `div.how > div.seg > span.on` | Google Calendar | 643,476 | 157×32 | Inter 13px/18px 600 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) |  | 8px | 0px 14px | 8px | rgba(11, 11, 12, 0.12) 0px 1px 3px 0px |
| 138 | `div.seg > span.on > img` | image: google-calendar.png | 657,484 | 16×16 |  |  |  |  |  |  |  |  |
| 139 | `div.how > div.seg > span` | Outlook | 800,476 | 100×32 | Inter 13px/18px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  | 8px | 0px 14px | 8px |  |
| 140 | `div.seg > span > img` | image: outlook-calendar.png | 814,484 | 16×16 |  |  |  |  |  |  |  |  |
| 141 | `div.how > div.seg > span` | Apple Calendar | 900,476 | 148×32 | Inter 13px/18px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  | 8px | 0px 14px | 8px |  |
| 142 | `div.seg > span > img` | image: apple.png | 914,484 | 16×16 |  |  |  |  |  |  |  |  |
| 143 | `ol.st > li > span.sn` | 1 | 640,533 | 20×20 | Inter 11px/11px 600 | rgb(255, 255, 255) (--text-inverse) | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 144 | `ol.st > li > span` | Copy the link | 670,533 | 86×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 145 | `ol.st > li > span.sn` | 2 | 640,567 | 20×20 | Inter 11px/11px 600 | rgb(255, 255, 255) (--text-inverse) | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 146 | `ol.st > li > span` | In Google Calendar, press + next to “Other calendars” and pick “From URL” | 670,567 | 460×40 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 147 | `ol.st > li > span.sn` | 3 | 640,621 | 20×20 | Inter 11px/11px 600 | rgb(255, 255, 255) (--text-inverse) | rgb(110, 22, 48) (--accent) |  | 999px |  |  |  |
| 148 | `ol.st > li > span` | Paste the link and press “Add calendar” | 670,621 | 261×20 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 149 | `div > div.how > p.hn` | Google can take up to a day to show a change | 670,651 | 460×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 150 | `div > div.how > div.aiw` |  | 640,689 | 490×53 |  |  |  | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 0 | L 0 |  | 16px 0px 0px | 10px |  |
| 151 | `div.aiw > span.aii > svg.i16` (icon: AiMagicIcon) |  | 642,708 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 152 | `div.how > div.aiw > span` | Use an AI assistant with your calendar? Send it the link and ask: | 670,706 | 460×36 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 153 | `div.aiw > span > b` | “Add this calendar to my calendar” | 670,707 | 451×34 | Inter 13px/18px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 154 | `div.pg > div.sheet > section.sc` |  | 316,808 | 838×153 |  |  |  | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 0 | L 0 |  | 28px 0px | 40px |  |
| 155 | `div.sheet > section.sc > div.hd` | Ways to log in | 316,837 | 260×40 | Inter 16px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 14px |  |
| 156 | `section.sc > div.hd > span.ri` |  | 316,837 | 40×40 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 999px |  |  |  |
| 157 | `div.hd > span.ri > svg.i18` (icon: KeyIcon) |  | 327,848 | 18×18 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 158 | `div > div.r > svg.i` (icon: KeyIcon) |  | 616,851 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 159 | `div > div.r > span.n` | Password | 648,851 | 356×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 160 | `div > div.r > button.btn.sm.sec` | Change password | 1016,845 | 139×32 | Inter 13px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 12px | 8px |  |
| 161 | `div > div.r > img` | image: google.png | 616,899 | 20×20 |  |  |  |  |  |  |  |  |
| 162 | `div > div.r > span.n` | Google | 648,890 | 398×38 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 163 | `div.r > span.n > small` | anna.brown@acme.com | 648,910 | 398×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 164 | `div > div.r > button.btn.sm.sec` | Disconnect | 1058,893 | 96×32 | Inter 13px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 12px | 8px |  |
| 165 | `div.pg > div.sheet > section.sc` |  | 316,961 | 838×105 |  |  |  | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 0 | L 0 |  | 28px 0px | 40px |  |
| 166 | `div.sheet > section.sc > div.hd` | Two-step login | 316,990 | 260×40 | Inter 16px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 14px |  |
| 167 | `section.sc > div.hd > span.ri` |  | 316,990 | 40×40 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 999px |  |  |  |
| 168 | `div.hd > span.ri > svg.i18` (icon: SecurityCheckIcon) |  | 327,1001 | 18×18 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 169 | `div > div.r > svg.i` (icon: SmartPhoneIcon) |  | 616,1004 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 170 | `div > div.r > span.n` | Authenticator app | 648,1004 | 382×20 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 171 | `div > div.r > span.pill.off` | Off | 1042,1002 | 34×24 | Inter 12px/16px 600 | rgb(69, 69, 74) (--text-secondary) | rgb(243, 243, 245) (--surface-mist) |  | 999px | 0px 8px | 4px |  |
| 172 | `div > div.r > button.btn.sm.sec` | Set up | 1088,998 | 66×32 | Inter 13px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 12px | 8px |  |
| 173 | `div.pg > div.sheet > section.sc` |  | 316,1066 | 838×249 |  |  |  | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 0 | L 0 |  | 28px 0px | 40px |  |
| 174 | `div.sheet > section.sc > div.hd` | Logged-in sessions | 316,1095 | 260×40 | Inter 16px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 14px |  |
| 175 | `section.sc > div.hd > span.ri` |  | 316,1095 | 40×40 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 999px |  |  |  |
| 176 | `div.hd > span.ri > svg.i18` (icon: LaptopIcon) |  | 327,1106 | 18×18 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 177 | `div > div.r > svg.i` (icon: LaptopIcon) |  | 616,1109 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 178 | `div > div.r > span.n` | Chrome on macOS | 648,1100 | 402×38 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 179 | `div.r > span.n > small` | Active now | 648,1120 | 402×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 180 | `div > div.r > span.pill.ok` | This browser | 1062,1107 | 92×24 | Inter 12px/16px 600 | rgb(19, 92, 58) (--status-approved-text) | rgb(230, 244, 236) (--status-approved-bg) |  | 999px | 0px 8px | 4px |  |
| 181 | `div > div.r > svg.i` (icon: SmartPhoneIcon) |  | 616,1157 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 182 | `div > div.r > span.n` | Safari on iPhone | 648,1148 | 421×38 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 183 | `div.r > span.n > small` | Last active yesterday | 648,1168 | 421×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 184 | `div > div.r > button.btn.sm.sec` | Log out | 1081,1151 | 73×32 | Inter 13px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 12px | 8px |  |
| 185 | `div > div.r > svg.i` (icon: ComputerIcon) |  | 616,1205 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 186 | `div > div.r > span.n` | Firefox on Windows | 648,1196 | 421×38 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 187 | `div.r > span.n > small` | Last active 2 Dec | 648,1216 | 421×18 | Inter 13px/18px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 188 | `div > div.r > button.btn.sm.sec` | Log out | 1081,1199 | 73×32 | Inter 13px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 12px | 8px |  |
| 189 | `div > div.r > button.btn.sm.sec` | Log out everywhere else | 616,1247 | 179×32 | Inter 13px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px | 0px 12px | 8px |  |
| 190 | `aside.ap.dock2.p4` |  | 1229,0 | 481×1112 |  |  | rgb(255, 255, 255) (--surface-page) | T 0 | R 0 | B 0 | L 1px solid rgb(234, 234, 236) (--border-divider) |  |  |  |  |
| 191 | `aside.ap.dock2.p4 > div.eh-tab` |  | 1200,516 | 35×82 |  |  | rgb(246, 241, 243) | T 1px solid rgb(235, 221, 226) | R 0 | B 1px solid rgb(235, 221, 226) | L 1px solid rgb(235, 221, 226) | 40px 0px 0px 40px | 0px 0px 0px 4px |  |  |
| 192 | `aside.ap.dock2.p4 > div.eh-tab > svg` (icon: ArrowRightIcon) |  | 1212,549 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 193 | `aside.ap.dock2.p4 > div.aph.p4` |  | 1230,0 | 480×57 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 0px 12px 0px 20px | 4px |  |
| 194 | `aside.ap.dock2.p4 > div.aph.p4 > svg.i20.spk` (icon: AiMagicIcon) |  | 1250,18 | 20×20 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 195 | `aside.ap.dock2.p4 > div.aph.p4 > b.ttl` | Time off in Outlook | 1280,17 | 298×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 196 | `aside.ap.dock2.p4 > div.aph.p4 > button.ib` |  | 1582,10 | 36×36 |  |  |  |  | 8px |  |  |  |
| 197 | `div.aph.p4 > button.ib > svg.i20` (icon: HistoryIcon) |  | 1590,18 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 198 | `aside.ap.dock2.p4 > div.aph.p4 > button.ib` |  | 1622,10 | 36×36 |  |  |  |  | 8px |  |  |  |
| 199 | `div.aph.p4 > button.ib > svg.i20` (icon: BubbleChatAddIcon) |  | 1630,18 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 200 | `aside.ap.dock2.p4 > div.aph.p4 > button.ib` |  | 1662,10 | 36×36 |  |  |  |  | 8px |  |  |  |
| 201 | `div.aph.p4 > button.ib > svg.i20` (icon: ArrowUpRightIcon) |  | 1670,18 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 202 | `aside.ap.dock2.p4 > div.msgs.p4 > div.me-msg` | How do I see my time off in Outlook? | 1415,77 | 271×40 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) | rgb(243, 243, 245) (--surface-mist) |  | 16px 16px 4px | 10px 14px |  |  |
| 203 | `div.msgs.p4 > div.ai-msg > span.ai-av` |  | 1254,133 | 28×28 |  |  | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 9999px |  |  |  |
| 204 | `div.ai-msg > span.ai-av > svg.i14` (icon: AiMagicIcon) |  | 1261,140 | 14×14 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 205 | `div.ai-msg > div.bd > p` | Your calendar link is in My preferences › Calendar. In Outlook: | 1292,137 | 394×40 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 206 | `div.bd > ol > li` | Copy the link | 1312,185 | 374×22 | Inter 14px/22px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 207 | `div.bd > ol > li` | Open the calendar, press “Add calendar” and pick “Subscribe from web” | 1312,207 | 374×44 | Inter 14px/22px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 208 | `div.bd > ol > li` | Paste the link, give it a name and press “Import” | 1312,251 | 374×22 | Inter 14px/22px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 209 | `div.ai-msg > div.bd > p` | Your team’s time off and public holidays come too — both are switched on. | 1292,281 | 394×40 | Inter 14px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 210 | `div.bd > div.acts.on > button` |  | 1292,331 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 211 | `div.acts.on > button > svg.i16` (icon: Copy01Icon) |  | 1300,339 | 16×16 |  | rgb(142, 142, 147) stroke 1.75 |  |  |  |  |  |  |
| 212 | `div.bd > div.acts.on > button` |  | 1326,331 | 32×32 |  |  |  |  | 8px | 1px 6px |  |  |
| 213 | `div.acts.on > button > svg.i16` (icon: ArrowReloadHorizontalIcon) |  | 1334,339 | 16×16 |  | rgb(142, 142, 147) stroke 1.75 |  |  |  |  |  |  |
| 214 | `aside.ap.dock2.p4 > div.apf > div.aib.p4` |  | 1246,1008 | 448×88 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 18px | 8px 8px 8px 14px |  |  |
| 215 | `div.aib.p4 > div.row1 > span.ctx` | About: My preferences | 1261,1017 | 162×24 | Inter 12px/16px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 6px | 0px 6px 0px 8px | 4px |  |
| 216 | `span.ctx > span.x > svg.i12` (icon: CancelIcon) |  | 1405,1023 | 12×12 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 217 | `div.aib.p4 > div.row2 > svg.i20.spk` (icon: AiMagicIcon) |  | 1261,1057 | 20×20 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 218 | `div.aib.p4 > div.row2 > span.plc` | Ask, search or tell noddo what to do | 1291,1057 | 238×20 | Inter 14px/20px 400 | rgb(156, 156, 163) (--text-disabled) |  |  |  |  |  |  |
| 219 | `div.aib.p4 > div.row2 > button.ib40` |  | 1549,1047 | 40×40 |  |  |  |  | 12px | 1px 6px |  |  |
| 220 | `div.row2 > button.ib40 > svg.i20` (icon: AddIcon) |  | 1559,1057 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 221 | `div.aib.p4 > div.row2 > button.ib40` |  | 1599,1047 | 40×40 |  |  |  |  | 12px | 1px 6px |  |  |
| 222 | `div.row2 > button.ib40 > svg.i20` (icon: MicIcon) |  | 1609,1057 | 20×20 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 223 | `div.aib.p4 > div.row2 > button.send` |  | 1649,1047 | 40×40 |  |  | rgb(110, 22, 48) (--accent) |  | 12px | 1px 6px |  |  |
| 224 | `div.row2 > button.send > svg.i20` (icon: ArrowUp02Icon) |  | 1659,1057 | 20×20 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
