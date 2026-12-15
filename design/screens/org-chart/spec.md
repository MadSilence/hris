---
status: built
screen: org-chart
owner: Ulia (design), Claude (spec)
updated: 2026-12-10
---

# Organization › Org chart

Added 10 Dec 2026 — approved by Ulia (every board below has a green "Done" on the board "noddo · People", page "Org chart — for review").
Replaces the current `components/modules/organization/orgChart/*` look and behaviour (framed box, always-open right panel, drag always on). What changes, item by item: `FIXES-org-chart.md`.

## What it is for
Anyone in the company opens it to see who reports to whom, find themselves and a colleague, and read a person's place (department, team, manager, reports, location, start date). People who may edit reporting lines change a manager from the person's card, or reorganise several lines at once in Edit mode. The same canvas also shows departments and teams as trees.

## Where it lives
`/organization/chart` — the second tab of Organization (People | Org chart). "View in org chart" (profile ⋯ menu) opens it with that person picked and centred (`?person=<id>`, as today).
Everyone with access to Organization sees it. Change and Edit mode only for those who may edit a profile's manager (`PEOPLE.PROFILE` EDIT, the same right as today's drag). Without access to Organization: OC17.

## Layout (1710 × 1112; every number is in `measurements/org-chart/<board>.md`)
Top to bottom, the sidebar is the approved one (not in this package).

1. **Header, white** (`PageTitle` "Organization" + the tabs). Right side: icon-only secondary button **Download** (40 × 40, Hugeicons `DownloadIcon` 16) and primary **Add person** (`Button glyph="add"`, the same button and action as on People). Download opens a `ChoiceMenu`-style menu (OC22).
2. **Tabs** People | Org chart — the product's pill-track tabs (SPEC § 13 tabs, DESIGN_SYSTEM tabs rule), Org chart picked.
3. **Canvas** from 130 below the top of the content to the bottom of the window, edge to edge of the content area (no frame, no border, no radius). It is the Automations editor canvas: `--surface-canvas` with a `--gray-200` dot every 16 px, dots 1 px (SPEC § 13.8). The top 72 px fade from `--surface-card` (white) into the canvas, dots fading in the same way, so the header stays white and the tabs never sit on grey.
4. **On the canvas, floating** (all `--surface-card`, 1 px `--border-divider`):
   - **Tool rail**, top left 24/24: 52 wide, padding 6, gap 8, radius `--radius-card` 16, level 1. Buttons 40 × 40 radius 8, icons 20, `--text-secondary`; pressed = `--surface-mist` + `--text-primary`. Order: **Find me** (the viewer's own avatar 28 — no icon), **Fit to screen** (`ArrowExpandIcon`), a 1 px divider, **Edit reporting lines** (`PencilEdit02Icon` — shown only to people who may edit). Hover shows a tooltip to the right (OC33 shows one): title 12/16 500 + line 12/16 `--text-secondary`, radius 10, level 2.
   - **Show the chart by**, top right 24/24: button 40 high, radius 12, level 1, icon 16 + "People" 14/20 500 + chevron 14 (OC01). Menu (OC23): label "Show the chart by" 12/16 500 tertiary, then People / Departments / Teams with their icons; the picked one has the accent tick on the right (ChoiceMenu rule, ACTIONS_AND_MENUS § 10).
   - **Zoom**, bottom right 24/24: exactly the Automations zoom — card radius 12, padding 4, gap 4, level 2; − and + 32 × 32 radius 8; value 48 wide 12/16 tabular `--text-secondary`.
   - **Minimap** (OC32), 52 above the zoom's bottom (bottom 76), right 24: 208 × 128, radius 12, level 2. Every card a `--gray-200` block radius 2; the visible area a 1.5 px accent frame radius 4 with accent 6 % fill. Shown when the chart does not fit the canvas (zoomed in or a big company); hidden at Fit to screen.
   - **AI edge tab** on the right edge, as everywhere.
5. **The tree.**
   - **Person card** 240 × 120, `--surface-card`, 1 px `--border-divider`, radius 16 (Changes to SPEC 1), level 1 (`--shadow-1`), padding 16, gap 8: row 1 avatar 32 + name 15/22 600 Ink (one line, …); row 2 job title 13/18 `--text-secondary`; row 3 12/16 `--text-tertiary`: `Building03Icon` 13 + department, 10 apart `UserGroupIcon` 13 + team (team left out when it equals the department or is empty). Top-right corner (12/12): a status pill only when the person is not Active ("Joining" scheduled pill, "Inactive" Mist) — Active shows nothing; your own card has "You" (11/16 600 accent on accent-subtle, radius pill). Hover: border `--border-field`, level 2.
   - **Long name** (OC18): two lines then … (SPEC § 7 long names: org chart node = up to 2 lines), the card grows to 142; all three rows and both icons stay.
   - **Fold pill** centred on the card's bottom edge (half over it): 24 high, min 24, padding 0 8, radius pill, `--surface-card`, 1 px `--border-strong`, 12/16 600 `--text-secondary`: closed "{n}" + `ArrowDownIcon` 14; open `ArrowUpIcon` 14 alone (padding 0 4). Only on people with reports.
   - **Layout rule.** A manager's reports who have reports of their own stand side by side under them (24 apart). Reports with no reports of their own stand in a column under their manager: column 44 in from the manager's left edge, 12 between cards, a spine 22 in from the manager's left edge with a branch into each card's left middle. When a manager has both kinds, the managers stand side by side and the people with no reports form one more column at the end of that row (OC06: Priya — Leo, then a column Adam, Noah). Levels are 64 apart (card bottom to next card top). With this rule five levels and 40 people fit the canvas at 50 % (OC06).
   - **Connectors**: 1.5 px `--border-strong` (#B4B4BA), round caps; from the manager's bottom centre down to a horizontal line half way (32), along it, down into each card's top centre. Every turn is rounded with radius 16 — including where the line leaves the trunk (the fork bends both ways, no sharp T) (SPEC § 13.8: "lines with rounded corners"; the radius is Changes to SPEC 2). The path from the top to the picked person is drawn in `--accent` over the grey (SPEC § 13.8 "selected connector accent").
   - **People with no manager** (OC13) stand to the right of the top person, inside a 1 px dashed `--border-strong` group, radius 16, padding 12, with the label "No manager · {n}" 12/16 500 tertiary above it.
6. **Departments and Teams** (OC24, OC26): the same canvas, rail without Find me and without Edit. Root = the company card (logo tile 32 accent radius 10 with the first letter, name 15/22 600, "Company", "{n} people"). Department/team card: tile 32 radius 10 `--surface-mist` with `Building03Icon` / `UserGroupIcon`, name 15/22 600; lead avatar 18 + name 13/18 (or "No lead" tertiary); "Department · {n} people" / "Team · {n} people" 12/16 tertiary. Sub-departments / sub-teams under their parent by the same layout rule. Read-only here — departments and teams are edited in Settings (data: `parentId`, `leadId`, as in `settings/modules/departments` and `teams`).

## The picked person (OC03, OC07, OC21)
Click a card → that card **opens in place** into the picked card (360 wide, height by content); the cards to its right on the same row move right by 120, the cards under it in its column move down — the tree re-lays itself, nothing is covered (layout transition 300 ms ease, as today's nodes). Click the × or empty canvas → it closes back. One picked at a time.
- Border 1.5 px `--accent`; glow `0 0 18px 2px` accent 20 % + `0 8px 32px` accent 16 % — a soft blurred glow, no hard ring (Changes to SPEC 3).
- Content: × (32, top right 10/10, tertiary), "You" next to it on your own card; avatar 40 + name 16/24 600; job title 13/18 secondary; divider (`--border-divider`, 10 above the rows); rows 32 high, 2 apart — icon 16 tertiary · label 88 wide 14/20 `--text-secondary` · value 14/20 Ink:
  Department (`Building03Icon`) · Team (`UserGroupIcon`, left out when none) · Manager (`UserIcon`; avatar 20 + full name; at the row's end a small secondary button "Change" — 28 high, padding 0 10, radius 8, 1 px `--border-field`, 13/18 500; not shown to people who can't edit) · Reports (`HierarchySquare02Icon`; "{n} people" / "1 person" / "No one" tertiary) · Location (`LocationIcon`; the office) · Start date (`Calendar03Icon`; "21 Aug 2023", no year in the current year).
  No email, no office row, no legal entity.
- Footer, right aligned: secondary **Open profile** (`LinkSquare02Icon`) → the person's profile.
- The path from the top to the picked person turns accent.
- Find me (OC07) = picks you and centres your card.
- "View in org chart" from a profile = the same as clicking that person, centred.

## Change manager (OC34, OC09)
"Change" turns the picked card into the picker, in place:
- Label "Who does {first name} report to?" 13/18 500 `--text-secondary`, 16 below the divider, 6 above the field.
- The field is the search (product rule): 40 high, radius 10, focus = accent border + 3 px accent-subtle; `SearchIcon` 16; placeholder "Search people".
- Under it (8) a list in a 1 px `--border-divider` box radius 10, padding 4: rows 40, radius 8, avatar 24 + full name 14/20 + job title 13 tertiary on the right. The box is 248 high (6 rows) and scrolls inside (`ScrollFade`).
- Nothing typed (OC34): everyone A–Z; the current manager's row is accent-subtle with an accent tick (`Tick02Icon`) on the right instead of the job title.
- Typed (OC09): the list narrows to matches; the first match is highlighted (Enter picks it).
- Picking a person saves at once (the profile's manager field, as today's `useSetManager`); the card goes back to its default state showing the new manager, the tree re-lays itself, toast "Manager changed".
- **Cancel** (secondary, bottom right) or Esc puts the card back to its **default state** — it does not close the card.
- People in the person's own branch (their reports, and their reports' reports) are not in the list — they can't be the manager (today's server rule, as the drag).
- No "Add manager above", no "Remove manager" here (Ulia 10 Dec). Removing a manager stays in the profile.

## Edit mode — drag to change reporting lines (OC33, OC11, OC12)
Dragging is **off** by default (no accidental re-parenting while panning). The rail's pencil turns it on:
- A bar at the top centre of the canvas (24 from the top): 48 high, radius 14, level 2, padding 0 8 0 16, gap 12: `DragDropVerticalIcon` 16 accent · "**Editing reporting lines**" 14/20 600 Ink + "Drag a person onto their new manager." 14/20 secondary · primary **Done** 32 high. The pencil stays pressed. Done or Esc leaves.
- Every card shows a grip (`DragDropVerticalIcon` 16 tertiary) top right 12/16 (not on your "You" card when it has the tag — the grip moves under it).
- Drag (OC11): the dragged card follows the pointer at level 4 (`--shadow-4`), **tilted −1.5°** — product-wide: anything dragged in noddo is tilted (documents between folders, profile sections, here) (Changes to SPEC 4). Its old place shows a 1.5 px dashed `--border-strong` outline, radius 16. A valid target: 1.5 px dashed `--accent-ring` + `--accent-subtle` fill (SPEC § 13.8). An invalid target (the person's own report, the person itself, their current manager): `not-allowed` cursor, no highlight.
- Drop (OC12): the person moves under the new manager, the tree re-lays itself, the moved card is picked (glow), toast "Manager changed".
- A refusal from the server: the card goes back, error toast with the server's sentence (no IDs).

## Opening, branches, fit, zoom
- **Opens at the top with the first level open** (OC01): the top person centred, 88 below the canvas top (not under the fade), their reports side by side, every report folded. Same for everyone.
- **Opening a branch** (fold pill) zooms out, animated, until the whole opened branch fits the canvas with 40 around (OC05: 8 people at 59 %). Never zooms in by itself.
- **Fit to screen** shows the whole company (OC06, every branch open); the pressed button shows its tooltip.
- **Zoom** 20 %–175 % (as today), − / + in 25 % steps, pinch and Ctrl/⌘ + wheel; the value is the current zoom.
- **Pan** by dragging the empty canvas (in Edit mode too) and by the wheel / trackpad.

## Download (OC22)
Menu under the icon button, 200 wide (ChoiceMenu look, no tick): label "Download what’s on screen" 12/16 500 tertiary; "Image (PNG)" and "PDF" (`FileIcon` 16). Downloads what is on the canvas now (same zoom and branches, without the rail, zoom, minimap and AI tab), white background. No toast; the browser's download is the feedback.

## AI panel open (OC19)
The canvas is a "canvas" block of the AI panel standard: nothing changes size, the canvas viewport gets narrower from the right by the panel's width (480 at 1600+, 400 at 1360–1599, 360 below); the header's right buttons move left with it; the zoom, minimap and "Show the chart by" move with the canvas' right edge; zoom and position stay.

## States
| State | What the reader sees | Image |
|---|---|---|
| Loading | Header, tabs, rail, zoom and Show-the-chart-by as normal; the canvas shows the top card and five first-level cards as `Skeleton` blocks (avatar circle 20, bars 45 %, 70 %, 50 %; Mist with shimmer) and the connectors already drawn | OC14 |
| Empty (only you) | Your card alone (with "You") 200 below the canvas top; under it centred: "No one else here yet" 18/26 600 + "Add people and set their managers — the chart draws itself." 14/20 secondary + primary "Add person" | OC15 |
| No results | — there is no search or filter on the org chart | — |
| Error | No canvas, plain white; `ErrorState` centred in the area under the tabs: something-broke (M, the accent ring in the company colour), "We couldn’t load the org chart" / "Nothing is lost. Try again in a moment." / secondary "Try again" (the Documents and People words, word for word) | OC16 |
| No permission | The page title only, then `ErrorState` policies: "Not available to you" / "Ask an admin of your company for access." (People H23 words) | OC17 |
| Normal | OC01 (opens), OC05 (a branch opened), OC06 (fit), OC32 (zoomed in, minimap), OC03 (picked), OC07 (Find me) | |
| Long content | Two-line names (OC18); five levels and 40 people (OC06); a 1440 × 932 window opens at the zoom where the first level fits (OC20: 89 %) | OC18, OC06, OC20 |
| View only | No pencil in the rail, no Change in the card, no drag (OC21) | OC21 |
| People with no manager | OC13 | OC13 |
| Departments / Teams | OC24, OC25 (a department picked — opens in place like a person), OC26 | |
| AI panel open | OC19 | OC19 |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Pick a person | click a card | the card opens in place, path turns accent | no |
| Close the picked card | ×, click empty canvas, Esc | back to the normal card | no |
| Open profile | picked card footer | goes to the profile | no |
| Change manager | "Change" on the Manager row | picker in place; picking saves at once, toast "Manager changed" | no (it is undoable by changing again) |
| Cancel change | Cancel / Esc | the card's default state | no |
| Open / fold a branch | fold pill | opens (zooms out to fit) / folds | no |
| Find me | rail | picks you, centres you | no |
| Fit to screen | rail | everything open, fitted | no |
| Edit reporting lines | rail pencil | Edit mode bar, grips, drag on | no |
| Drag onto a manager | Edit mode | moves the person, toast "Manager changed" | no |
| Done | Edit mode bar | leaves Edit mode | no |
| Show the chart by | top right | People / Departments / Teams | no |
| Pick a department / team | click its card | opens in place: Lead, Part of, Inside, first 5 people, "See all {n}" | no |
| See all {n} / Open in People | department card | People list filtered by that department / team | no |
| Download | header | Image (PNG) / PDF of what's on screen | no |
| Add person | header | the Add person flow of People | — |
| Zoom − / + | zoom card | 25 % steps | no |

## Words
See `words.md` (every string, by board).

## Values
Every value is measured on the boards: `measurements/org-chart/*.md` (position, size, font, colour with its token, border, radius, padding, gap, shadow, icon by Hugeicons name) and `components/*.md` (each component cropped at 2× with its computed values and CSS). Tokens: SPEC § 3 colours, § 13.8 canvas and connectors, shadows § 9 levels 0–4, radius tokens `--radius-card` 16 / `--radius-popover` 10 / `--radius-control` 8.

## Changes to SPEC
1. **§ 13.8 node radius 10 → 16** (`--radius-card`). Ulia: "friendlier, softer than the editor — the org chart is less technical".
2. **§ 13.8 connectors**: rounded turns are radius 16, and the fork where the trunk meets the horizontal line is rounded too — no sharp corner anywhere on a line ("we avoid sharp corners in the product").
3. **§ 13.8 selected node**: 1.5 px accent border + soft glow `0 0 18px 2px color-mix(accent 20 %)`, `0 8px 32px color-mix(accent 16 %)` — no hard ring.
4. **§ 9 dragging, product-wide**: a dragged item is level 4 **and tilted −1.5°**, everywhere in noddo (documents between folders, profile, org chart). Petya: check every drag in the product uses it.
5. **§ 13.8 the canvas under a page header**: the canvas' top 72 px fade from white, so a page header and tabs above a canvas stay on white.

## New components
- **Tool rail** and **Zoom** — the Automations editor's own (reuse them; the rail gets the avatar button and a divider).
- **Minimap** — new on the org chart; the Automations editor already shows one when zoomed in (Ulia: "the same as in automations") — share one component.
- **Org chart node / picked card / picker** — replaces `UserNode` and `UserDetailPanel`; the picker uses `UserPickerField`'s search behaviour drawn inline.
- **Edit mode bar** — new; a floating bar on a canvas: icon + bold title + line + one primary button.

## Decided with the owners

The package's tasks and questions are in `design/handoffs/2026-12-10-reports/` (`TASKS-reports.md`, `QUESTIONS-reports.md`, `product-wide/`). These answers win over the frames.

- **Manager changed** toast carries **Undo** (a held action: the change journals, notifies and triggers). Still no confirm.
- **Change** and the drag grips show per person, from a flag the server returns — not from the page-level permission.
- **No manager · {n}** holds only people who have none. Someone whose manager the reader may not see is not in it.
- **Inactive people are not drawn** and are not in the Change list. Joining keeps its pill; Active shows none.
- **Departments and Teams** are shown to everyone; the counts are cut to the people the reader may see.
- **Download** offers **Image (PNG)** only for now — a picture of what the reader sees. PDF later.
- **Add person** shows only to people who may add a person (not in OC21, view only).
- **Start date** and **Location** rows are left out when the reader may not see that field.
- Corrections to the "now" in `FIXES-org-chart.md` (design/handoffs/2026-12-10-org-chart/): the chart API already returns the office — only the start date is new; the unit trees already carry the lead and counts; the Automations zoom card has radius 10 and 10 % steps, and Automations has no tool rail or minimap — the zoom card, tool rail and minimap are **new components** here, not reuse.

---

## Open questions
None blocking. Notes for the code side:
- Start date and location are profile fields; the org chart API (`OrgChartUser`) does not return them today — add `startDate` and the office (location) to it.
- Department/team counts ("{n} people") and leads come from the department/team trees in Settings.

---

## Built
- **Where to see it:** `/organization/chart`. Code: `components/modules/organization/orgChart/` (layout in `layout/orgLayout.ts`), the rail, zoom and minimap in `components/ui/Canvas/CanvasTools.tsx`.
- **Differs from the design:** Our own canvas, not React Flow. Download offers Image (PNG) only, with initials in place of photos (a photo from another origin blocks the export). Find me is absent when the reader is not on the chart. The card shows every team, comma-separated on one line (cut with …), whole on the open card. Manager changed carries Undo. Departments and Teams count only people the reader may see. The view is in the address (`?view=departments|teams`, as the picked person is in `?person=`), and a unit's See all opens People on that unit including its sub-units and on Status: active; unit counts are headcount (Joining people are not counted). A drop on "No manager" removes the manager. Fit to screen opens two levels (`org-chart-fit`), and every person's fold pill counts the whole branch, not the direct reports. The new radii are tokens `--radius-canvas-tool` (12) and `--radius-canvas-bar` (14) (DO-7).
- **Images of the real screen:** `built/live-1710.png` — the chart at its opening zoom, on the demo company.
