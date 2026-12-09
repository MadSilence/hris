---
status: ready
screen: page-with-panel-open (product-wide standard)
owner: Ulia
updated: 2026-12-09
---

# A page while the AI panel is open — the standard

Approved by Ulia, 9 Dec 2026. This is a product-wide rule, not a screen. Sheets `STD-S0` (the six moves) and `STD-S0b` (how to apply it to any screen) are the summary; the pairs `a` (panel closed) → `b` (panel open) show it on real screens.

**From now on every screen from design comes in two forms — normal and with the panel open — and its spec names the kind and the smallest width of each block. For screens already built, apply this standard by the kinds below.**

## Always true
- The panel **pushes** the page, never covers it. The main sidebar stays open.
- Nothing is removed. Nothing is cut without a scroll to reach it. Nothing blurs or fades to "hint" at hidden content, except the soft fade at the cut edge of a block that scrolls sideways.
- Text never breaks one word per line; a number never breaks in two.
- Opening and closing the panel does not move things vertically where it can be avoided (headers keep their height).
- Panel width by window: **480** at 1600 and wider · **400** at 1360–1599 · **360** under 1360 (`STD-S7a/b/c`). The chat is always narrower than the page.
- Support button: 24 from the panel's left edge while the panel is open.

## The six kinds of block
| # | Kind | Where we have it | What it does when the panel opens | Example |
|---|---|---|---|---|
| 1 | Text, forms, settings | profile fields, settings pages, a post, a policy | Gets narrower. Keeps its own widest and narrowest width; two columns of fields become one. | — |
| 2 | Cards in a grid | Agents & flows, Reports, folders, templates | Cards get narrower to their smallest width, then the row holds one fewer (3 → 2 → 1). | S1, S4, S11 (folders) |
| 3 | Rows with columns | People, any table, Salary, Documents, the calendar timeline | **No column is removed.** Columns pull closer, down to their smallest width. Then the block scrolls sideways inside its own frame: the first (name) column stays in place, the cut edge fades, a slim scroll bar shows under the rows. A timeline never squeezes its days: the day width stays, fewer days show. | S2, S5, S8, S9, S11 |
| 4 | A canvas | org chart, flow editor | Nothing changes size. The window onto the canvas gets narrower from the right; what the person was looking at stays in view; zoom and position stay. | S0b |
| 5 | Sections side by side | Company hub, Home, a profile tab with a side column | Both stay side by side and get narrower; a grid inside one goes to one column. They stack only when one would go under its smallest width. | S3, S6, S10 |
| 6 | A header, toolbar or tab bar | page title with buttons, profile header, filter rows, tabs | Stays **one line and the same height**. Extras fold into a compact form. Tabs get tighter; tabs and filters that still do not fit scroll sideways — they never wrap to a second line. | S6, S4 (numbers row) |

If a block fits none of these, it is a question for design: a seventh kind is added here once and then holds for the whole product.

## The examples, with numbers
All at 1710 × 1112 with the panel 480 (page room 990) unless noted. `a` = closed, `b` = open.

**S1 · Agents & flows (cards).** 3 in a row → 2. Card smallest width 280.

**S2 · People (rows with columns).** Smallest column widths: Name 196 · Job title 150 · Team 100 · Office 100 · Manager 128 · Start date 104 · Status 90 (each grows evenly when there is room). At 1710 all seven fit with the panel open (`S2b`). On a smaller window (`S2c`, 1440 × 932, panel 400) the table scrolls sideways: Name pinned with a soft shadow on its right edge, the rest slides under it; scroll bar 6 high, radius 999, track `--surface-mist`.

**S3 · Company hub (sections side by side).** News and Handbook stay side by side (7 : 4, gap 32); Handbook's tiles go from two columns to one; the three celebration cards share the row equally and all fit — no blur, no mask; their text cuts with an ellipsis if it must.

**S4 · Reports.** The big cards stay two in a row and get narrower, charts shrink with them. In the numbers row each caption goes under its number (number and caption stack; the number never breaks); separators 18 apart.

**S5 · Calendar (timeline).** The people column keeps its width; days keep theirs; fewer days show; it scrolls sideways as it already does; the cut edge fades.

**S6 · Person profile, Time off.** Header (`S6b`): avatar 96, name and status chip, job title — unchanged; the three facts (Manager · Team · With us) fold into a short list between the name and the buttons: one line each, label 12/16 `--text-tertiary` in a 60-wide column, value 14/20 500, 6 between lines, no icons and no Mist plaque; 32 before Active · Edit · ⋯. The header keeps its height (96), so nothing below moves. Tab bar: still full width of the page, tab padding 12 → 9. Body: the side column 340 → 324, gap 24 → 20; the month grid takes the rest.

**S7 · Panel width by window.** 1710 → 480; 1440 → 400; 1280 → 360.

**S8 · Salary (sidebar page).** Pay-period grid 320 · 190 · 190 · 190 · 190 · 60 → **250 · 150 · 150 · 150 · 150 · 44**; all five columns fit; the totals stay pinned under their columns.

**S9 · Documents (sidebar page).** Grid: checkbox 16 · Name (takes the rest, **never under 200**) · Person 200 → 160 · Category 120 → 104 · Expires 140 → 112 · Who can see 112 → 96 · Uploaded 104 → 92 · actions 72 → 56. Name gives up room first; a long name cuts in the middle.

**S10 · Person profile, Salary tab.** The salary card and the two cards under it (Current pay period, Salary history) stay side by side and get narrower; the chart shrinks with its card. Header as S6b.

**S11 · Person profile, Documents tab.** The four folder tiles stay in one row and get narrower. Table grid: 16 · Name (never under 200) · Category 140 → 124 · Who can see 150 → 124 · Uploaded 110 → 100 · actions 104 → 88. Header as S6b.

## About these frames
- `STD-S0` and `STD-S0b` are sheets, not screens.
- S1, S2, S3, S7 are live HTML. **S4, S5, S6, S8–S11 show the approved screens as an image** (the page narrowed by the rule) with the real sidebar, tab and panel on top — take the behaviour and the numbers above from them, and every other value from those screens' own specs (Reports, Calendar, Profile, Salary, Documents packages).
- The Profile › Documents frames use the approved profile header and tab bar (the older header on the Documents board is out of date).
- The panel content in these frames is sample content.

## Open questions
`../QUESTIONS.md` 11 (placeholder at width 360).
