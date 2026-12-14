# attendance-tab-round2 / AT-K00-Legend

Board title: Legend · what every day square on the Attendance tab means (today’s squares, unchanged)

Rendered at 1020×892 (the board frame). x/y are page pixels from the top-left of the frame; the sidebar is left out. Colours are shown as rgb and the token they resolve to. Picture: `renders-2x/attendance-tab-round2/AT-K00-Legend@2x.png` and `screens/attendance-tab-round2/images/AT-K00-Legend.png`.

| # | element | text | x,y | w×h | font | colour | background | border | radius | padding | gap | shadow |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `div > b` | Day squares — legend | 72,56 | 856×32 | Inter Tight 24px/32px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 2 | `div > span` | Updated 11 Dec: No hours gets a +; a picked day is filled with the accent and gets a white tick; the day you copy from shows the copy icon.  | 72,94 | 856×40 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 3 | `div > div` |  | 72,158 | 856×73 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 12px 0px | 20px |  |
| 4 | `div > span > span` |  | 72,170 | 28×44 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 10px |  |  |  |
| 5 | `div > div > b` | Logged | 232,183 | 200×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 6 | `div > div > span` | Hours are logged for this day. | 452,184 | 476×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 7 | `div > div` |  | 72,231 | 856×73 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 12px 0px | 20px |  |
| 8 | `div > span > span` |  | 72,243 | 28×44 |  |  | color(srgb 0.715686 0.543137 0.594118) (--accent-ring) |  | 10px |  |  |  |
| 9 | `div > div > b` | Overtime | 232,256 | 200×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 10 | `div > div > span` | More hours than the day asks for. | 452,257 | 476×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 11 | `div > div` |  | 72,304 | 856×69 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 12px 0px | 20px |  |
| 12 | `div > span > span` |  | 72,316 | 28×44 |  |  | rgb(255, 255, 255) (--surface-page) | 1px dashed color(srgb 0.687059 0.569412 0.4) | 10px |  |  |  |
| 13 | `span > span > svg` (icon: PlusSignIcon) |  | 79,331 | 14×14 |  | rgb(122, 72, 0) (--status-pending-text) stroke 1.75 |  |  |  |  |  |  |
| 14 | `div > div > b` | No hours | 232,327 | 200×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 15 | `div > div > span` | The day is over and nothing is logged yet. The + logs hours. | 452,328 | 476×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 16 | `div > div` |  | 72,373 | 856×73 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 12px 0px | 20px |  |
| 17 | `div > span > span` |  | 72,385 | 28×44 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 10px |  |  |  |
| 18 | `div > div > b` | Still to come | 232,398 | 200×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 19 | `div > div > span` | A working day later in the period. | 452,399 | 476×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 20 | `div > div` |  | 72,446 | 856×73 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 12px 0px | 20px |  |
| 21 | `div > span > span` |  | 72,458 | 28×44 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(110, 22, 48) (--accent) | 10px |  |  |  |
| 22 | `div > div > b` | Today | 232,471 | 200×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 23 | `div > div > span` | Today’s date is also in the accent above the row. | 452,472 | 476×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 24 | `div > div` |  | 72,519 | 856×73 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 12px 0px | 20px |  |
| 25 | `div > span > span` |  | 72,531 | 28×44 |  |  | rgb(247, 247, 248) (--surface-subtle) |  | 10px |  |  |  |
| 26 | `div > div > b` | Weekend or holiday | 232,544 | 200×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 27 | `div > div > span` | Not a working day. A holiday shows its name on hover. | 452,545 | 476×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 28 | `div > div` |  | 72,592 | 856×85 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 12px 0px | 20px |  |
| 29 | `div > span > span` | Annual leave | 72,612 | 120×44 | Inter 12px/16px 500 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 999px |  |  |  |
| 30 | `div > div > b` | Time off | 232,623 | 200×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 31 | `div > div > span` | Leave, with its name across its days. A leave of 1 or 2 days is too short for the name: it shows the calendar icon, and the name with the da | 452,604 | 476×60 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 32 | `div > div` |  | 72,677 | 856×85 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 12px 0px | 20px |  |
| 33 | `div > span > span` |  | 72,695 | 28×44 |  |  | rgb(110, 22, 48) (--accent) |  | 10px |  |  |  |
| 34 | `div > div > b` | Picked | 232,708 | 200×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 35 | `div > div > span` | Picked to log or copy hours: the accent fill with a white tick, as a picked date in a date picker. Click or drag across days to pick; a seco | 452,689 | 476×60 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 36 | `div > div` |  | 72,762 | 856×73 |  |  |  | T 0 | R 0 | B 1px solid rgb(234, 234, 236) (--border-divider) | L 0 |  | 12px 0px | 20px |  |
| 37 | `div > span > span` |  | 72,774 | 28×44 |  |  | color(srgb 0.926078 0.881216 0.894471) |  | 10px |  |  |  |
| 38 | `div > div > b` | Copying from | 232,787 | 200×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 39 | `div > div > span` | The day whose hours you copy: it keeps its own fill and shows the copy icon. | 452,778 | 476×40 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
