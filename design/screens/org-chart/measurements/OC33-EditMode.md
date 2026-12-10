# org-chart / OC33-EditMode

Board: OC33 · Edit mode on — every card can be dragged; Done leaves it

Rendered at 1710×1112 (the board frame). x/y from the top-left of the frame; the sidebar is left out (it is the approved sidebar, shipped 30 Nov). Colours: rgb + the token they resolve to. Picture: `renders-2x/org-chart/OC33-EditMode@2x.png`, `screens/org-chart/images/OC33-EditMode.png`.

| # | element | text | x,y | w×h | font | colour | background | border | radius | padding | gap | shadow |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `main.k-main` |  | 240,0 | 1470×1112 |  |  | rgb(255, 255, 255) (--surface-page) |  |  |  |  |  |
| 2 | `div.k-top > div.dsh > h1` | Organization | 272,30 | 143×32 | Inter Tight 24px/32px 600 ls -0.48px | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 3 | `div.k-top > span > button.btn.sec.ico` |  | 1494,28 | 40×36 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(218, 218, 223) (--border-field) | 8px |  | 8px |  |
| 4 | `span > button.btn.sec.ico > svg.i16` (icon: DownloadIcon) |  | 1506,38 | 16×16 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 5 | `main.k-main > div.k-top > button.btn.pri` | Add person | 1546,28 | 132×36 | Inter 14px/20px 500 | rgb(255, 255, 255) (--text-inverse) | rgb(110, 22, 48) (--accent) | 1px solid rgba(0, 0, 0, 0) | 8px | 0px 14px | 8px |  |
| 6 | `div.k-top > button.btn.pri > svg.i16` (icon: PlusSignIcon) |  | 1561,38 | 16×16 |  | rgb(255, 255, 255) (--text-inverse) stroke 1.75 |  |  |  |  |  |  |
| 7 | `main.k-main > div.oc-tabs > span.orgtabs` |  | 272,78 | 213×36 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 999px | 4px | 4px |  |
| 8 | `div.oc-tabs > span.orgtabs > span` | People | 276,82 | 92×28 | Inter 14px/20px 500 | rgb(107, 107, 112) (--text-tertiary) |  |  | 999px | 0px 12px | 6px |  |
| 9 | `span.orgtabs > span > svg.i16` (icon: UserGroupIcon) |  | 288,88 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 10 | `div.oc-tabs > span.orgtabs > span.on` | Org chart | 372,82 | 109×28 | Inter 14px/20px 500 | rgb(110, 22, 48) (--accent) | color(srgb 0.914706 0.862941 0.878235) (--accent-muted) |  | 999px | 0px 12px | 6px |  |
| 11 | `span.orgtabs > span.on > svg.i16` (icon: GitBranchIcon) |  | 384,88 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 12 | `main.k-main > div.oc-cv` |  | 240,130 | 1470×982 |  |  |  |  |  |  |  |  |
| 13 | `main.k-main > div.oc-cv::before` |  | left 0px top 0px right 0px bottom 0px · 1470px×982px |  |  |  |  radial-gradient(rgb(218, 218, 223) 1px, rgba(0, 0, 0, 0) 1px) |  |  |  |  |  |
| 14 | `div.oc-cv > div.oc-w > svg.ln` (icon: custom) |  | 305,258 | 10×10 |  | rgb(11, 11, 12) (--text-primary) stroke 1.5 |  |  |  |  |  |  |
| 15 | `div.oc-cv > div.oc-w > div.nd` |  | 855,258 | 240×120 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 16px | 16px | 8px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 16 | `div.nd > span.hd > span.av.t-teal` grid 32px | RH | 872,275 | 32×32 | Inter 12px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 999px |  |  |  |
| 17 | `div.nd > span.hd > span.ocn` | Robert Hayes | 914,280 | 97×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 18 | `div.oc-w > div.nd > span.ocj2` | Chief executive officer | 872,315 | 206×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 19 | `div.nd > span.ocd2.ogl > span.og` | Management | 872,339 | 91×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 4px |  |
| 20 | `span.ocd2.ogl > span.og > svg.i14` (icon: Building03Icon) |  | 872,341 | 13×13 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 21 | `div.nd > span.grip > svg.i16` (icon: DragDropVerticalIcon) |  | 1066,275 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 22 | `div.oc-w > div.nd > span.fold.op` |  | 963,365 | 24×24 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(180, 180, 186) (--border-strong) | 999px | 0px 4px | 2px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px |
| 23 | `div.nd > span.fold.op > svg.i14` (icon: ArrowUpIcon) |  | 968,370 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 24 | `div.oc-cv > div.oc-w > div.nd` |  | 305,442 | 240×120 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 16px | 16px | 8px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 25 | `div.nd > span.hd > span.av.t-bronze` grid 32px | AM | 322,459 | 32×32 | Inter 12px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 999px |  |  |  |
| 26 | `div.nd > span.hd > span.ocn` | Alice Morgan | 364,464 | 96×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 27 | `div.oc-w > div.nd > span.ocj2` | Head of people | 322,499 | 206×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 28 | `div.nd > span.ocd2.ogl > span.og` | People | 322,523 | 56×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 4px |  |
| 29 | `span.ocd2.ogl > span.og > svg.i14` (icon: Building03Icon) |  | 322,525 | 13×13 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 30 | `div.nd > span.grip > svg.i16` (icon: DragDropVerticalIcon) |  | 516,459 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 31 | `div.oc-w > div.nd > span.fold.op` |  | 413,549 | 24×24 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(180, 180, 186) (--border-strong) | 999px | 0px 4px | 2px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px |
| 32 | `div.nd > span.fold.op > svg.i14` (icon: ArrowUpIcon) |  | 418,554 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 33 | `div.oc-cv > div.oc-w > div.nd` |  | 349,594 | 240×120 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 16px | 16px | 8px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 34 | `div.nd > span.hd > span.av.t-ocean` grid 32px | LN | 366,611 | 32×32 | Inter 12px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 999px |  |  |  |
| 35 | `div.nd > span.hd > span.ocn` | Lena Novak | 408,616 | 85×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 36 | `div.oc-w > div.nd > span.ocj2` | People partner | 366,651 | 206×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 37 | `div.nd > span.ocd2.ogl > span.og` | People | 366,675 | 56×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 4px |  |
| 38 | `span.ocd2.ogl > span.og > svg.i14` (icon: Building03Icon) |  | 366,677 | 13×13 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 39 | `div.oc-w > div.nd > span.you` | You | 542,609 | 32×16 | Inter 11px/16px 600 | rgb(110, 22, 48) (--accent) | color(srgb 0.965882 0.945176 0.951294) (--accent-subtle) |  | 999px | 0px 6px |  |  |
| 40 | `div.oc-cv > div.oc-w > div.nd` |  | 349,726 | 240×120 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 16px | 16px | 8px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 41 | `div.nd > span.hd > span.av.t-plum` grid 32px | SB | 366,743 | 32×32 | Inter 12px/20px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 999px |  |  |  |
| 42 | `div.nd > span.hd > span.ocn` | Sophie Baker | 408,748 | 96×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 43 | `div.oc-w > div.nd > span.ocj2` | People partner | 366,783 | 206×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 44 | `div.nd > span.ocd2.ogl > span.og` | People | 366,807 | 56×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 4px |  |
| 45 | `span.ocd2.ogl > span.og > svg.i14` (icon: Building03Icon) |  | 366,809 | 13×13 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 46 | `div.nd > span.grip > svg.i16` (icon: DragDropVerticalIcon) |  | 560,743 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 47 | `div.oc-cv > div.oc-w > div.nd` |  | 349,858 | 240×120 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 16px | 16px | 8px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 48 | `div.nd > span.hd > span.av.t-teal` grid 32px | OR | 366,875 | 32×32 | Inter 12px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 999px |  |  |  |
| 49 | `div.nd > span.hd > span.ocn` | Olivia Reed | 408,880 | 81×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 50 | `div.oc-w > div.nd > span.ocj2` | Recruiter | 366,915 | 206×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 51 | `div.nd > span.ocd2.ogl > span.og` | People | 366,939 | 56×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 4px |  |
| 52 | `span.ocd2.ogl > span.og > svg.i14` (icon: Building03Icon) |  | 366,941 | 13×13 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 53 | `div.nd > span.ocd2.ogl > span.og` | Talent | 432,939 | 52×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 4px |  |
| 54 | `span.ocd2.ogl > span.og > svg.i14` (icon: UserGroupIcon) |  | 432,941 | 13×13 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 55 | `div.nd > span.grip > svg.i16` (icon: DragDropVerticalIcon) |  | 560,875 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 56 | `div.oc-cv > div.oc-w > div.nd` |  | 349,990 | 240×120 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 16px | 16px | 8px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 57 | `div.nd > span.hd > span.av.t-bronze` grid 32px | MD | 366,1007 | 32×32 | Inter 12px/20px 600 | rgb(88, 60, 12) (--tag-bronze-text) | rgb(239, 234, 226) (--tag-bronze-bg) |  | 999px |  |  |  |
| 58 | `div.nd > span.hd > span.ocn` | Mark Davis | 408,1012 | 81×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 59 | `div.oc-w > div.nd > span.ocj2` | Payroll specialist | 366,1047 | 206×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 60 | `div.nd > span.ocd2.ogl > span.og` | People | 366,1071 | 56×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 4px |  |
| 61 | `span.ocd2.ogl > span.og > svg.i14` (icon: Building03Icon) |  | 366,1073 | 13×13 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 62 | `div.nd > span.ocd2.ogl > span.og` | Payroll | 432,1071 | 55×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 4px |  |
| 63 | `span.ocd2.ogl > span.og > svg.i14` (icon: UserGroupIcon) |  | 432,1073 | 13×13 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 64 | `div.nd > span.grip > svg.i16` (icon: DragDropVerticalIcon) |  | 560,1007 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 65 | `div.oc-cv > div.oc-w > div.nd` |  | 349,1122 | 240×120 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 16px | 16px | 8px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 66 | `div.nd > span.hd > span.av.t-teal` grid 32px | EB | 366,1139 | 32×32 | Inter 12px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 999px |  |  |  |
| 67 | `div.nd > span.hd > span.ocn` | Emma Brown | 408,1144 | 95×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 68 | `div.oc-w > div.nd > span.ocj2` | Office manager | 366,1179 | 206×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 69 | `div.nd > span.ocd2.ogl > span.og` | Operations | 366,1203 | 79×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 4px |  |
| 70 | `span.ocd2.ogl > span.og > svg.i14` (icon: Building03Icon) |  | 366,1205 | 13×13 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 71 | `div.nd > span.grip > svg.i16` (icon: DragDropVerticalIcon) |  | 560,1139 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 72 | `div.oc-cv > div.oc-w > div.nd` |  | 613,442 | 240×120 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 16px | 16px | 8px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 73 | `div.nd > span.hd > span.av.t-teal` grid 32px | JS | 630,459 | 32×32 | Inter 12px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 999px |  |  |  |
| 74 | `div.nd > span.hd > span.ocn` | John Smith | 672,464 | 82×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 75 | `div.oc-w > div.nd > span.ocj2` | Engineering manager | 630,499 | 206×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 76 | `div.nd > span.ocd2.ogl > span.og` | Engineering | 630,523 | 85×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 4px |  |
| 77 | `span.ocd2.ogl > span.og > svg.i14` (icon: Building03Icon) |  | 630,525 | 13×13 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 78 | `div.nd > span.ocd2.ogl > span.og` | Platform | 725,523 | 64×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 4px |  |
| 79 | `span.ocd2.ogl > span.og > svg.i14` (icon: UserGroupIcon) |  | 725,525 | 13×13 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 80 | `div.nd > span.grip > svg.i16` (icon: DragDropVerticalIcon) |  | 824,459 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 81 | `div.oc-w > div.nd > span.fold` | 8 | 712,549 | 42×24 | Inter 12px/16px 600 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(180, 180, 186) (--border-strong) | 999px | 0px 8px | 2px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px |
| 82 | `div.nd > span.fold > svg.i14` (icon: ArrowDownIcon) |  | 731,554 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 83 | `div.oc-cv > div.oc-w > div.nd` |  | 877,442 | 240×120 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 16px | 16px | 8px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 84 | `div.nd > span.hd > span.av.t-teal` grid 32px | MJ | 894,459 | 32×32 | Inter 12px/20px 600 | rgb(10, 76, 81) (--tag-teal-text) | rgb(226, 237, 238) (--tag-teal-bg) |  | 999px |  |  |  |
| 85 | `div.nd > span.hd > span.ocn` | Mary Johnson | 936,464 | 104×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 86 | `div.oc-w > div.nd > span.ocj2` | Design lead | 894,499 | 206×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 87 | `div.nd > span.ocd2.ogl > span.og` | Product | 894,523 | 61×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 4px |  |
| 88 | `span.ocd2.ogl > span.og > svg.i14` (icon: Building03Icon) |  | 894,525 | 13×13 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 89 | `div.nd > span.ocd2.ogl > span.og` | Design | 965,523 | 56×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 4px |  |
| 90 | `span.ocd2.ogl > span.og > svg.i14` (icon: UserGroupIcon) |  | 965,525 | 13×13 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 91 | `div.nd > span.grip > svg.i16` (icon: DragDropVerticalIcon) |  | 1088,459 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 92 | `div.oc-w > div.nd > span.fold` | 3 | 976,549 | 42×24 | Inter 12px/16px 600 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(180, 180, 186) (--border-strong) | 999px | 0px 8px | 2px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px |
| 93 | `div.nd > span.fold > svg.i14` (icon: ArrowDownIcon) |  | 995,554 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 94 | `div.oc-cv > div.oc-w > div.nd` |  | 1141,442 | 240×120 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 16px | 16px | 8px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 95 | `div.nd > span.hd > span.av.t-plum` grid 32px | TH | 1158,459 | 32×32 | Inter 12px/20px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 999px |  |  |  |
| 96 | `div.nd > span.hd > span.ocn` | Tom Harris | 1200,464 | 79×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 97 | `div.oc-w > div.nd > span.ocj2` | Head of sales | 1158,499 | 206×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 98 | `div.nd > span.ocd2.ogl > span.og` | Commercial | 1158,523 | 85×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 4px |  |
| 99 | `span.ocd2.ogl > span.og > svg.i14` (icon: Building03Icon) |  | 1158,525 | 13×13 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 100 | `div.nd > span.ocd2.ogl > span.og` | Sales | 1253,523 | 48×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 4px |  |
| 101 | `span.ocd2.ogl > span.og > svg.i14` (icon: UserGroupIcon) |  | 1253,525 | 13×13 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 102 | `div.nd > span.grip > svg.i16` (icon: DragDropVerticalIcon) |  | 1352,459 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 103 | `div.oc-w > div.nd > span.fold` | 3 | 1240,549 | 42×24 | Inter 12px/16px 600 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(180, 180, 186) (--border-strong) | 999px | 0px 8px | 2px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px |
| 104 | `div.nd > span.fold > svg.i14` (icon: ArrowDownIcon) |  | 1259,554 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 105 | `div.oc-cv > div.oc-w > div.nd` |  | 1405,442 | 240×120 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 16px | 16px | 8px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 106 | `div.nd > span.hd > span.av.t-plum` grid 32px | GW | 1422,459 | 32×32 | Inter 12px/20px 600 | rgb(68, 31, 86) (--tag-plum-text) | rgb(236, 230, 239) (--tag-plum-bg) |  | 999px |  |  |  |
| 107 | `div.nd > span.hd > span.ocn` | George Wilson | 1464,464 | 107×22 | Inter 15px/22px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 108 | `div.oc-w > div.nd > span.ocj2` | Finance lead | 1422,499 | 206×18 | Inter 13px/18px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 109 | `div.nd > span.ocd2.ogl > span.og` | Finance | 1422,523 | 62×16 | Inter 12px/16px 400 | rgb(107, 107, 112) (--text-tertiary) |  |  |  |  | 4px |  |
| 110 | `span.ocd2.ogl > span.og > svg.i14` (icon: Building03Icon) |  | 1422,525 | 13×13 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 111 | `div.nd > span.grip > svg.i16` (icon: DragDropVerticalIcon) |  | 1616,459 | 16×16 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 112 | `div.oc-w > div.nd > span.fold` | 1 | 1505,549 | 39×24 | Inter 12px/16px 600 | rgb(69, 69, 74) (--text-secondary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(180, 180, 186) (--border-strong) | 999px | 0px 8px | 2px | rgba(11, 11, 12, 0.05) 0px 1px 2px 0px |
| 113 | `div.nd > span.fold > svg.i14` (icon: ArrowDownIcon) |  | 1522,554 | 14×14 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 114 | `main.k-main > div.oc-cv > div.arr` | People | 1568,154 | 118×40 | Inter 14px/20px 500 | rgb(11, 11, 12) (--text-primary) | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 12px | 0px 12px | 8px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 115 | `div.oc-cv > div.arr > svg.i16` (icon: UserGroupIcon) |  | 1581,166 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 116 | `div.oc-cv > div.arr > svg.i14` (icon: ArrowDownIcon) |  | 1659,167 | 14×14 |  | rgb(107, 107, 112) (--text-tertiary) stroke 1.75 |  |  |  |  |  |  |
| 117 | `main.k-main > div.oc-cv > nav.rail` |  | 264,154 | 52×159 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 16px | 6px | 8px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px |
| 118 | `nav.rail > b > span.av.t-ocean` grid 28px | LN | 277,167 | 28×28 | Inter 10px/20px 600 | rgb(20, 66, 107) (--tag-ocean-text) | rgb(228, 235, 242) (--tag-ocean-bg) |  | 999px |  |  |  |
| 119 | `nav.rail > b > svg.i20` (icon: ArrowExpandIcon) |  | 281,219 | 20×20 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 120 | `div.oc-cv > nav.rail > span.rsep` |  | 275,257 | 30×1 |  |  | rgb(234, 234, 236) (--border-divider) |  |  |  |  |  |
| 121 | `div.oc-cv > nav.rail > b.on` |  | 271,266 | 40×40 |  |  | rgb(243, 243, 245) (--surface-mist) |  | 8px |  |  |  |
| 122 | `nav.rail > b.on > svg.i20` (icon: PencilEdit02Icon) |  | 281,276 | 20×20 |  | rgb(11, 11, 12) (--text-primary) stroke 1.75 |  |  |  |  |  |  |
| 123 | `main.k-main > div.oc-cv > div.rtip` |  | 324,259 | 240×68 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 10px | 8px 12px | 2px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px |
| 124 | `div.oc-cv > div.rtip > b` | Edit reporting lines | 337,268 | 214×16 | Inter 12px/16px 500 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 125 | `div.oc-cv > div.rtip > span` | Drag people to change who they report to. | 337,286 | 214×32 | Inter 12px/16px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 126 | `main.k-main > div.oc-cv > div.ebar` |  | 702,154 | 545×48 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 14px | 0px 8px 0px 16px | 12px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px |
| 127 | `div.ebar > span.ed > svg.i16` (icon: DragDropVerticalIcon) |  | 719,170 | 16×16 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
| 128 | `div.oc-cv > div.ebar > span` | Drag a person onto their new manager. | 747,168 | 414×20 | Inter 14px/20px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 129 | `div.ebar > span > b` | Editing reporting lines | 747,169 | 148×17 | Inter 14px/20px 600 | rgb(11, 11, 12) (--text-primary) |  |  |  |  |  |  |
| 130 | `div.oc-cv > div.ebar > button.btn.pri` | Done | 1173,162 | 65×32 | Inter 14px/20px 500 | rgb(255, 255, 255) (--text-inverse) | rgb(110, 22, 48) (--accent) | 1px solid rgba(0, 0, 0, 0) | 8px | 0px 14px | 8px |  |
| 131 | `main.k-main > div.oc-cv > div.zoom` |  | 1556,1046 | 130×42 |  |  | rgb(255, 255, 255) (--surface-page) | 1px solid rgb(234, 234, 236) (--border-divider) | 12px | 4px | 4px | rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px |
| 132 | `div.zoom > b > svg.i16` (icon: MinusSignIcon) |  | 1569,1059 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 133 | `div.oc-cv > div.zoom > span` | 100% | 1597,1051 | 48×32 | Inter 12px/16px 400 | rgb(69, 69, 74) (--text-secondary) |  |  |  |  |  |  |
| 134 | `div.zoom > b > svg.i16` (icon: PlusSignIcon) |  | 1657,1059 | 16×16 |  | rgb(69, 69, 74) (--text-secondary) stroke 1.75 |  |  |  |  |  |  |
| 135 | `div.eh-tab` |  | 1680,516 | 30×80 |  |  | rgb(255, 255, 255) (--surface-page) | T 1px solid rgb(234, 234, 236) (--border-divider) | 0 | 1px solid rgb(234, 234, 236) (--border-divider) | 1px solid rgb(234, 234, 236) (--border-divider) | 40px 0px 0px 40px | 0px 0px 0px 4px |  | rgba(11, 11, 12, 0.08) -4px 0px 14px 0px |
| 136 | `div.eh-tab > svg` (icon: AiMagicIcon) |  | 1689,547 | 18×18 |  | rgb(110, 22, 48) (--accent) stroke 1.75 |  |  |  |  |  |  |
