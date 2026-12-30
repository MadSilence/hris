# notification-emails / E1-EmailToDo

Board: 26 · Email right away — a request to decide (the calendar leaf of the time off emails, the sign is “waiting”)

Rendered at 1440×1180 (the board frame). x/y are page pixels from the top-left of the frame; the sidebar is left out. Colours are rgb and the token they resolve to. Picture: `renders-2x/notification-emails/E1-EmailToDo@2x.png` and `screens/notification-emails/images/E1-EmailToDo.png`.

| # | element | text | x,y | w×h | font | colour | background | border | radius | padding | gap | shadow |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `div.mail` |  | 0,0 | 1440×1180 |  |  | rgb(247, 247, 248) (--surface-subtle) |  |  |  |  |  |
| 2 | `div.mail > div.mnav > b` | Mail | 12,24 | 196×36 | Inter 18px/20px 700 | rgb(11, 11, 12) (--text-primary) |  |  |  | 0px 10px 16px |  |  |
| 3 | `div.mail > div.mnav > span.cmp` | Compose | 12,64 | 95×40 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) |  | 12px | 10px 16px |  | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 4 | `div.mail > div.mnav > span.on` | Inbox | 12,120 | 196×36 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) | rgb(243, 243, 245) (--surface-mist) |  | 999px | 8px 14px |  |  |
| 5 | `div.mnav > span.on > em` | 12 | 176,128 | 18×20 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 6 | `div.mail > div.mnav > span` | Starred | 12,160 | 196×36 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px | 8px 14px |  |  |
| 7 | `div.mail > div.mnav > span` | Sent | 12,200 | 196×36 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  | 999px | 8px 14px |  |  |
| 8 | `div.mail > div.mmain` |  | 220,16 | 1204×1148 |  |  | rgb(255, 255, 255) (--surface-page) |  | 16px | 28px 32px | 14px |  |
| 9 | `div.mail > div.mmain > div.msubj` | Anna Peters wants 5 days of vacation | 252,44 | 1140×24 | Inter 22px/20px 400 | rgb(11, 11, 12) (--text-primary) |  |  |  |  | 10px |  |
| 10 | `div.mmain > div.msubj > span.tag5` | Inbox | 653,44 | 43×24 | Inter 12px/20px 400 | rgb(69, 69, 74) (--text-secondary) | rgb(243, 243, 245) (--surface-mist) |  | 4px | 2px 6px |  |  |
| 11 | `div.mmain > div.mfrom > span.mav` |  | 252,82 | 40×40 |  |  | rgb(110, 22, 48) (--accent-base) | 1px solid rgb(110, 22, 48) (--accent-base) | 999px |  |  |  |
| 12 | `div.mfrom > span.mav > span.lt` |  | 260,90 | 24×24 |  |  | rgb(255, 255, 255) (--surface-page) |  | 6px |  |  |  |
| 13 | `span.mav > span.lt > svg` (icon: picture) |  | 261,91 | 22×22 |  | rgb(74, 42, 96) (--accent) stroke 4 |  |  |  |  |  |  |
| 14 | `div.mmain > div.mfrom > span` | <no-reply@acme.noddo.so> | 304,82 | 219×40 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 15 | `div.mfrom > span > b` | Acme | 304,84 | 37×16 | Inter 13px/20px 700 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 16 | `div.mfrom > span > span` | to me | 304,104 | 34×16 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 17 | `div.mmain > div.mfrom > span.mt` | 10:24 | 1355,82 | 37×20 | Inter 13px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 18 | `div.mail > div.mmain > div.mcanvas` |  | 252,136 | 1140×841 |  |  | rgb(247, 247, 248) (--surface-subtle) |  | 12px | 28px 0px | 20px |  |
| 19 | `div.mmain > div.mcanvas > div.mcard` |  | 522,164 | 600×661 |  |  | rgb(255, 255, 255) (--surface-page) |  | 20px |  |  | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px |
| 20 | `div.mcanvas > div.mcard > div.mband.m2` |  | 522,164 | 600×264 |  |  | rgb(74, 42, 96) (--accent) |  |  | 32px 40px 0px |  |  |
| 21 | `div.mcard > div.mband.m2 > span.mlogo` | Acme | 562,196 | 520×36 | Inter Tight 18px/24px 600 | rgb(255, 255, 255) (--text-inverse) |  |  |  |  | 10px |  |
| 22 | `div.mband.m2 > span.mlogo > span.lt` |  | 562,196 | 36×36 |  |  | rgb(255, 255, 255) (--surface-page) |  | 8px |  |  |  |
| 23 | `span.mlogo > span.lt > svg` (icon: picture) |  | 569,203 | 22×22 |  | rgb(74, 42, 96) (--accent) stroke 4 |  |  |  |  |  |  |
| 24 | `div > div > span` |  | 740,268 | 164×136 |  |  | rgb(255, 255, 255) (--surface-page) |  | 23px |  |  | rgba(11, 11, 12, 0.28) 0px 10px 28px 0px |
| 25 | `div > span > span` |  | 740,268 | 164×30 |  |  | color(srgb 0.886431 0.866353 0.900235) |  | 23px 23px 0px 0px |  |  |  |
| 26 | `div > span > span` |  | 777,260 | 8×22 |  |  | color(srgb 0.787059 0.749412 0.812941) (--chart-seq-2) |  | 999px |  |  |  |
| 27 | `div > span > span` |  | 859,260 | 8×22 |  |  | color(srgb 0.787059 0.749412 0.812941) (--chart-seq-2) |  | 999px |  |  |  |
| 28 | `span > span > span` |  | 790,319 | 64×64 |  |  | rgb(255, 243, 223) (--status-pending-bg) | 1px dashed rgb(152, 90, 0) (--warning) | 50% |  |  |  |
| 29 | `span > span > svg` (icon: ClockIcon) |  | 807,336 | 30×30 |  | rgb(122, 72, 0) (--status-pending-text) stroke 1.75 |  |  |  |  |  |  |
| 30 | `div.mcard > div.mbody > h2.mh2` | Anna Peters wants 5 days of vacation | 562,460 | 520×34 | Inter Tight 28px/34px 600 ls -0.56px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 31 | `div.mcard > div.mbody > p` | You decide. 16 days will be left after it. | 562,514 | 520×26 | Inter 16px/26px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 32 | `div.mcard > div.mbody > div` |  | 562,560 | 520×72 |  |  |  | 1px solid rgb(234, 234, 236) (--border-divider) | 14px | 14px 16px | 12px |  |
| 33 | `div.mbody > div > span` |  | 579,588 | 16×16 |  |  | rgb(247, 217, 230) |  | 50% |  |  |  |
| 34 | `div > span > span` |  | 583,592 | 8×8 |  |  | rgb(194, 72, 125) |  | 50% |  |  |  |
| 35 | `div > div > b` | Vacation | 607,575 | 224×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 36 | `div > div > span` | Mon 14 – Fri 18 Dec · 5 working days | 607,599 | 224×16 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 37 | `div.mcard > div.mbody > a.btn.pri.mbtn` | Open the request | 562,652 | 226×52 | Inter 16px/22px 600 | rgb(255, 255, 255) (--text-inverse) | rgb(74, 42, 96) (--accent) | 1px solid rgba(0, 0, 0, 0) | 999px | 0px 32px | 8px |  |
| 38 | `div.mbody > a.btn.pri.mbtn > svg` (icon: ArrowRightIcon) |  | 737,669 | 18×18 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
| 39 | `div.mcard > div.mbody > hr` |  | 562,724 | 520×1 |  |  |  | T 1px solid rgb(234, 234, 236) (--border-divider) | R 0 | B 0 | L 0 |  |  |  |  |
| 40 | `div.mcard > div.mbody > p.msmall` | Or paste this link in your browser: | 562,745 | 520×44 | Inter 14px/22px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 41 | `div.mbody > p.msmall > a` | https://acme.noddo.so/inbox/n/8f2k41 | 562,769 | 257×17 | Inter 14px/22px 400 | rgb(74, 42, 96) (--accent) |  |  |  |  |  |  |
| 42 | `div.mcanvas > div.mfoot > p` | Sent by noddo on behalf of Acme | 712,881 | 221×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 43 | `div.mcanvas > div.mfoot > p.t` | Acme · 12 Main Street, Warsaw · You get this because you have an account at Acme. | 562,905 | 519×20 | Inter 13px/20px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  |  |  |
| 44 | `div.mfoot > p.u > a` | Notification settings | 761,931 | 122×16 | Inter 13px/20px 400 | rgb(74, 42, 96) (--accent) |  |  |  |  |  |  |
