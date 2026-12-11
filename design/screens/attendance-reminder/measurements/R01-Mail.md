# attendance-reminder / R01-Mail

Board: 1 · The reminder email, laid out as the document emails: sender noddo, subject “Reminder: log your hours”, a default picture on top (not made from the dates), no other person named → Log hours

Rendered at 1440×1000 (the board frame). x/y are page pixels from the top-left of the frame; the sidebar is left out. Colours are rgb and the token they resolve to. Picture: `renders-2x/attendance-reminder/R01-Mail@2x.png` and `screens/attendance-reminder/images/R01-Mail.png`.

| # | element | text | x,y | w×h | font | colour | background | border | radius | padding | gap | shadow |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `div.mail` |  | 0,0 | 1440×1000 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 2 | `div.mail > div.mnav > b` | Mail | 12,24 | 196×36 | Inter 18px/20px 700 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 10px 16px |  |  |
| 3 | `div.mail > div.mnav > span.cmp` | Compose | 12,64 | 95×40 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) |  | 12px | 10px 16px |  | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 4 | `div.mail > div.mnav > span.on` | Inbox | 12,120 | 196×36 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) | rgb(243, 243, 245) (--surface-mist) |  | 999px | 8px 14px |  |  |
| 5 | `div.mnav > span.on > em` | 12 | 176,128 | 18×20 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 6 | `div.mail > div.mnav > span` | Starred | 12,160 | 196×36 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px | 8px 14px |  |  |
| 7 | `div.mail > div.mnav > span` | Sent | 12,200 | 196×36 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px | 8px 14px |  |  |
| 8 | `div.mail > div.mmain` |  | 220,16 | 1204×968 |  |  | rgb(255, 255, 255) (--surface-page) |  | 16px | 28px 32px | 14px |  |
| 9 | `div.mail > div.mmain > div.msubj` | Reminder: log your hours | 252,44 | 1140×24 | Inter 22px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 10px |  |
| 10 | `div.mmain > div.msubj > span.tag5` | Inbox | 522,44 | 43×24 | Inter 12px/20px 400 | rgb(69, 69, 74) (--text-secondary) | rgb(243, 243, 245) (--surface-mist) |  | 4px | 2px 6px |  |  |
| 11 | `div.mmain > div.mfrom > span.mav` |  | 252,82 | 40×40 |  |  | rgb(110, 22, 48) (--accent-base) | 1px solid rgb(110, 22, 48) (--accent-base) | 999px |  |  |  |
| 12 | `div.mfrom > span.mav > svg` (icon: custom) |  | 262,92 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 3.4 |  |  |  |  |  |  |
| 13 | `div.mmain > div.mfrom > span` | <no-reply@noddo.so> | 304,82 | 185×40 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 14 | `div.mfrom > span > b` | noddo | 304,84 | 40×16 | Inter 13px/20px 700 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 15 | `div.mfrom > span > span` | to me | 304,104 | 34×16 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 16 | `div.mmain > div.mfrom > span.mt` | 10:24 | 1355,82 | 37×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 17 | `div.mail > div.mmain > div.mcanvas` |  | 252,136 | 1140×695 |  |  | rgb(247, 247, 248) (--surface-subtle) |  | 12px | 28px 0px | 20px |  |
| 18 | `div.mmain > div.mcanvas > div.mcard` |  | 522,164 | 600×539 |  |  | rgb(255, 255, 255) (--surface-page) |  | 20px |  |  | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px |
| 19 | `div.mcanvas > div.mcard > div.mband.m2` |  | 522,164 | 600×264 |  |  | rgb(74, 42, 96) (--accent) |  |  | 32px 40px 0px |  |  |
| 20 | `div.mcard > div.mband.m2 > span.mlogo` | Acme | 562,196 | 520×36 | Inter Tight 18px/24px 600 | rgb(255, 255, 255) (--text-inverse) |  |  |  |  | 10px |  |
| 21 | `div.mband.m2 > span.mlogo > span.lt` |  | 562,196 | 36×36 |  |  | rgb(255, 255, 255) (--surface-page) |  | 8px |  |  |  |
| 22 | `span.mlogo > span.lt > svg` (icon: custom) |  | 569,203 | 22×22 |  | rgb(74, 42, 96) (--accent) stroke 4 |  |  |  |  |  |  |
| 23 | `div.mcard > div.mband.m2 > div.mpaper` |  | 652,260 | 340×168 |  |  | rgb(255, 255, 255) (--surface-page) |  | 10px 10px 0px 0px | 24px 28px 0px |  | color(srgb 0 0 0 / 0.22) 0px 8px 24px 0px |
| 24 | `div.mband.m2 > div.mpaper > i.l1` |  | 680,284 | 156×8 |  |  | rgb(218, 218, 223) (--canvas-dot) |  | 3px |  |  |  |
| 25 | `div.mband.m2 > div.mpaper > div` |  | 680,304 | 284×36 |  |  |  | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 0 | L 0 |  |  |  |  |
| 26 | `div.mpaper > div > i` |  | 680,320 | 96×6 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 3px |  |  |  |
| 27 | `div.mpaper > div > i` |  | 908,320 | 56×6 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 3px |  |  |  |
| 28 | `div.mband.m2 > div.mpaper > div` |  | 680,340 | 284×36 |  |  |  | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 0 | L 0 |  |  |  |  |
| 29 | `div.mpaper > div > i` |  | 680,356 | 84×6 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 3px |  |  |  |
| 30 | `div.mpaper > div > span` | No hours | 890,347 | 74×24 | Inter 12px/21px 500 | rgb(122, 72, 0) (--status-pending-text) |  | 1px dashed color(srgb 0.687059 0.569412 0.4) | 999px | 0px 10px |  |  |
| 31 | `div.mband.m2 > div.mpaper > div` |  | 680,376 | 284×36 |  |  |  | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 0 | L 0 |  |  |  |  |
| 32 | `div.mpaper > div > i` |  | 680,392 | 110×6 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 3px |  |  |  |
| 33 | `div.mpaper > div > span` | No hours | 890,383 | 74×24 | Inter 12px/21px 500 | rgb(122, 72, 0) (--status-pending-text) |  | 1px dashed color(srgb 0.687059 0.569412 0.4) | 999px | 0px 10px |  |  |
| 34 | `div.mcard > div.mbody > h2.mh2` | A reminder to log your hours | 562,460 | 520×34 | Inter Tight 28px/34px 600 ls -0.56px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 35 | `div.mcard > div.mbody > p` | have no hours yet: Thu, 5 Nov and Fri, 6 Nov. | 562,514 | 520×26 | Inter 16px/26px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 36 | `div.mbody > p > b` | 2 days | 562,517 | 52×20 | Inter 16px/26px 700 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 37 | `div.mcard > div.mbody > a.btn.pri.mbtn` | Log hours | 562,560 | 140×48 | Inter 14px/20px 400 | rgb(255, 255, 255) (--text-inverse) | rgb(74, 42, 96) (--accent) | 1px solid rgba(0, 0, 0, 0) | 8px | 0px 24px | 8px |  |
| 38 | `div.mbody > a.btn.pri.mbtn > svg.i16` (icon: ArrowRightIcon) |  | 661,576 | 16×16 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
| 39 | `div.mcard > div.mbody > hr` |  | 562,628 | 520×1 |  |  |  | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 0 | L 0 |  |  |  |  |
| 40 | `div.mcard > div.mbody > p.msmall` | You get one reminder a day at most. | 562,649 | 520×22 | Inter 14px/22px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 41 | `div.mcanvas > div.mfoot > p` | Sent by noddo on behalf of Acme | 712,759 | 221×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 42 | `div.mcanvas > div.mfoot > p.t` | Acme · 12 Main Street, Warsaw · You get this because Acme keeps hours in noddo. | 567,783 | 509×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
