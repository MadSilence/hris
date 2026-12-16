# lifecycle-emails / NW-F-welcome

Board frame: “1 · Welcome to Acme, Anna”

Rendered at the frame's own size, 1710×1112, 1×. x/y are pixels from the frame's top-left; the sidebar is left out (it is the product's sidebar as built). Colours: hex, then the SPEC token(s) it equals in styles/noddo/tokens.css. Pictures: `screens/lifecycle-emails/images/NW-F-welcome.png`, `renders-2x/lifecycle-emails/NW-F-welcome@2x.png`.

| # | element | text | x,y | w×h | font | colour | background | border | radius | padding | gap | shadow |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `div.app.acme` |  | 0,0 | 1710×1112 |  |  | #FFFFFF (--gray-0, --white) |  |  |  |  |  |
| 2 | `div.app.acme > div.mail` |  | 0,0 | 1710×1112 |  |  | #F7F7F8 (--gray-50) |  |  |  |  |  |
| 3 | `div.mail > div.mnav > b` | Mail | 12,24 | 196×36 | Inter 18px/20px 700 | #0B0B0C (--gray-950, --ink) |  |  |  | 0px 10px 16px |  |  |
| 4 | `div.mail > div.mnav > span.cmp` | Compose | 12,64 | 95×40 | Inter 14px/20px 400 | #45454A (--gray-700, --status-draft-text) | #FFFFFF (--gray-0, --white) |  | 12px | 10px 16px |  | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 5 | `div.mail > div.mnav > span.on` | Inbox | 12,120 | 196×36 | Inter 14px/20px 600 | #0B0B0C (--gray-950, --ink) | #F3F3F5 (--gray-75, --mist) |  | 999px | 8px 14px |  |  |
| 6 | `div.mnav > span.on > em` | 12 | 176,128 | 18×20 | Inter 14px/20px 600 | #0B0B0C (--gray-950, --ink) |  |  |  |  |  |  |
| 7 | `div.mail > div.mnav > span` | Starred | 12,160 | 196×36 | Inter 14px/20px 400 | #45454A (--gray-700, --status-draft-text) |  |  | 999px | 8px 14px |  |  |
| 8 | `div.mail > div.mnav > span` | Sent | 12,200 | 196×36 | Inter 14px/20px 400 | #45454A (--gray-700, --status-draft-text) |  |  | 999px | 8px 14px |  |  |
| 9 | `div.app.acme > div.mail > div.mmain` |  | 220,16 | 1474×1080 |  |  | #FFFFFF (--gray-0, --white) |  | 16px | 28px 32px | 14px |  |
| 10 | `div.mail > div.mmain > div.msubj` | Welcome to Acme, Anna! | 252,44 | 1410×24 | Inter 22px/20px 400 | #0B0B0C (--gray-950, --ink) |  |  |  |  | 10px |  |
| 11 | `div.mmain > div.msubj > span.tag5` | Inbox | 522,44 | 43×24 | Inter 12px/20px 400 | #45454A (--gray-700, --status-draft-text) | #F3F3F5 (--gray-75, --mist) |  | 4px | 2px 6px |  |  |
| 12 | `div.mmain > div.mfrom > span.mav` |  | 252,82 | 40×40 |  |  | #6E1630 (--wine-700, --accent-base) | 1px solid #6E1630 (--wine-700, --accent-base) | 999px |  |  |  |
| 13 | `div.mfrom > span.mav > svg` (logo mark, not an icon) |  | 262,92 | 20×20 |  | #45454A (--gray-700, --status-draft-text) |  |  |  |  |  |  |
| 14 | `div.mmain > div.mfrom > span` | <no-reply@noddo.so> | 304,82 | 185×40 | Inter 13px/20px 400 | #45454A (--gray-700, --status-draft-text) |  |  |  |  |  |  |
| 15 | `div.mfrom > span > b` | noddo | 304,84 | 40×16 | Inter 13px/20px 700 | #0B0B0C (--gray-950, --ink) |  |  |  |  |  |  |
| 16 | `div.mfrom > span > span` | to me | 304,104 | 34×16 | Inter 13px/20px 400 | #45454A (--gray-700, --status-draft-text) |  |  |  |  |  |  |
| 17 | `div.mmain > div.mfrom > span.mt` | 10:24 | 1625,82 | 37×20 | Inter 13px/20px 400 | #45454A (--gray-700, --status-draft-text) |  |  |  |  |  |  |
| 18 | `div.mail > div.mmain > div.mcanvas` |  | 252,136 | 1410×709 |  |  | #F7F7F8 (--gray-50) |  | 12px | 28px 0px | 20px |  |
| 19 | `div.mmain > div.mcanvas > div.mcard` |  | 657,164 | 600×553 |  |  | #FFFFFF (--gray-0, --white) |  | 20px |  |  | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px |
| 20 | `div.mcanvas > div.mcard > div.mband` |  | 657,164 | 600×264 |  |  | #4A2A60 |  |  | 32px 40px 0px |  |  |
| 21 | `div.mcard > div.mband > span.mlogo` | Acme | 697,196 | 520×36 | Inter Tight 18px/24px 600 | #FFFFFF (--gray-0, --white) |  |  |  |  | 10px |  |
| 22 | `div.mband > span.mlogo > span.lt` |  | 697,196 | 36×36 |  |  | #FFFFFF (--gray-0, --white) |  | 8px |  |  |  |
| 23 | `span.mlogo > span.lt > svg` (logo mark, not an icon) |  | 704,203 | 22×22 |  | #4A2A60 |  |  |  |  |  |  |
| 24 | `div.mcard > div.mband > h1` | Welcome to Acme, | 697,272 | 520×92 | Inter Tight 44px/46px 600 ls -1.32px | #FFFFFF (--gray-0, --white) |  |  |  |  |  |  |
| 25 | `div.mband > h1 > span` | Anna | 697,314 | 106×54 | Inter Tight 44px/46px 600 ls -1.32px | color(srgb 0.751569 0.707647 0.781765) |  |  |  |  |  |  |
| 26 | `div.mcard > div.mband > svg` (illustration) |  | 657,392 | 600×56 |  | #FFFFFF (--gray-0, --white) |  |  |  |  |  |  |
| 27 | `div.mcard > div.mbody > p` | We’re so glad you’re joining Acme. Your first day is . | 697,460 | 520×52 | Inter 16px/26px 400 | #45454A (--gray-700, --status-draft-text) |  |  |  |  |  |  |
| 28 | `div.mbody > p > b` | Monday, 7 December | 697,463 | 453×46 | Inter 16px/26px 700 | #0B0B0C (--gray-950, --ink) |  |  |  |  |  |  |
| 29 | `div.mcard > div.mbody > p` | A few small things are waiting for you before then. | 697,524 | 520×26 | Inter 16px/26px 400 | #45454A (--gray-700, --status-draft-text) |  |  |  |  |  |  |
| 30 | `div.mcard > div.mbody > a.btn.pri.mbtn` | Get started | 697,570 | 164×52 | Inter 14px/20px 400 | #FFFFFF (--gray-0, --white) | #4A2A60 | 1px solid rgba(0, 0, 0, 0) | 9999px | 0px 32px | 8px |  |
| 31 | `div.mbody > a.btn.pri.mbtn > svg.i16` (icon: ArrowRightIcon, stroke 1.75) |  | 812,588 | 16×16 |  | #FFFFFF (--gray-0, --white) |  |  |  |  |  |  |
| 32 | `div.mcard > div.mbody > hr` |  | 697,642 | 520×1 |  |  |  | T 1px solid #EAEAEC (--gray-100, --status-inactive-border) | 0 | 0 | 0 |  |  |  |  |
| 33 | `div.mcard > div.mbody > p.msmall` | The link is only for you. | 697,663 | 520×22 | Inter 14px/22px 400 | #6B6B70 (--gray-600, --status-draft-fill) |  |  |  |  |  |  |
| 34 | `div.mcanvas > div.mfoot > img.wm` |  | 913,737 | 89×26 |  |  |  |  |  |  |  |  |
| 35 | `div.mcanvas > div.mfoot > p` | Sent by noddo on behalf of Acme | 847,773 | 221×20 | Inter 14px/20px 400 | #45454A (--gray-700, --status-draft-text) |  |  |  |  |  |  |
| 36 | `div.mcanvas > div.mfoot > p.t` | Acme · 12 Main Street, Warsaw · You get this because you’re joining Acme. | 727,797 | 459×20 | Inter 13px/20px 400 | #6B6B70 (--gray-600, --status-draft-fill) |  |  |  |  |  |  |
