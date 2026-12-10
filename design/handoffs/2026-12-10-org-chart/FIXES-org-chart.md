# Org chart — what changes (now → must be)

Checked live on 10 Dec 2026 at local-sandbox.noddo.so › Organization › Org chart, 1710 × 1112, as Ulia (owner), and in the code (`components/modules/organization/orgChart/*`, `messages/en/organization.json` › `orgChart`). The design: `screens/org-chart/spec.md` (status ready) and the boards in `screens/org-chart/export/` + `images/`. Every value: `measurements/org-chart/`, `components/`.

Product-wide words: toasts have no period; US English; sentence case; a string approved once is reused word for word; first names in sentences, full names in lists; dates "21 Aug 2023", no year in the current year.

## § 0 Fix first
- OC-0.1 Status word "Suspended" on a non-active person (node and panel). noddo has no "Suspended": a person is Active or Inactive (answer AQ-08, 20 Nov), plus Joining before the start date. Must be: no pill for Active; "Joining" / "Inactive" pill only when not Active.
- OC-0.2 Drag is always on for editors: panning the canvas by grabbing a card re-parents people by accident. Must be: drag only in Edit mode (rail pencil, OC33).

## § 1 Every difference
Page
- OC-1. Framed box `h-[76dvh]` with border and radius under the tabs → no frame: the canvas fills the content area from 130 below the content top to the window bottom, edge to edge (OC01).
- OC-2. Header right is empty → icon-only secondary Download (menu Image (PNG) / PDF, OC22) + primary Add person (as People).
- OC-3. Canvas `bg-subtle/40` with React Flow dots 1.5 → `--surface-canvas` + `--gray-200` 1 px dots every 16 (the Automations canvas); the top 72 fade from white.
- OC-4. React Flow `Controls` (+ / − stacked, bottom left) and the always-on hint "Drag a person onto another to change their manager." bottom left → zoom card bottom right (− value +, as Automations); hint removed (the Edit mode bar says it).
- OC-5. No Find me, no Fit to screen → tool rail top left: Find me (your avatar), Fit to screen, divider, Edit reporting lines (editors only).
- OC-6. No way to show departments or teams → "Show the chart by" top right: People / Departments / Teams (OC23, OC24, OC26).
- OC-7. No minimap → minimap above the zoom when the chart doesn't fit (OC32).
- OC-8. Opens with `fitView` (whole company, tiny unreadable cards) → opens at the top with the first level open, 100 %, the top card 88 below the canvas top (OC01). A 1440 window: the zoom where the first level fits (OC20).
- OC-9. Opening a branch doesn't move the view → zooms out to fit the opened branch (OC05).

Cards
- OC-10. Node 240 × 132, radius `rounded-popover` (10), padding 14, avatar 40, name `text-body` 600, job `text-hint` tertiary, department as a grey tag, a divider, a status pill and "9 reports" in a footer → node 240 × 120, radius 16, padding 16, gap 8: avatar 32 + name 15/22 600; job 13/18 secondary; department (Building03Icon) · team (UserGroupIcon) 12/16 tertiary; no footer, no divider, no reports text.
- OC-11. Fold button `ArrowUp01` / count on a white pill with shadow → pill 24 high, 1 px `--border-strong`, no shadow; closed "{n} ⌄", open "⌃" (OC01, OC05).
- OC-12. Reports laid out in one long row (Dagre-like) → managers side by side, people with no reports in a column under their manager (OC05, OC06).
- OC-13. Curved edges (`smoothstep`-like), selected edge not highlighted → straight lines with radius-16 turns, the fork at the trunk rounded too, 1.5 `--border-strong`; the path to the picked person in accent.
- OC-14. Selected node: accent border + `ring-1 accent-ring` + shadow-raised → 1.5 accent border + soft accent glow (spec § The picked person).
- OC-15. Long names: one line with … → two lines then …, card 142 (OC18).
- OC-16. Your own card isn't marked → "You" tag (OC07).

Picked person
- OC-17. Right panel 360, always open ("No one selected / Click a person on the chart to see their details." when nothing picked; a collapse button) → no panel. The picked card opens in place (OC03); nothing shows when nobody is picked.
- OC-18. Panel content: Contacts (email), Open full profile, Manager (with "Set a manager…" / "Change manager…" picker, Remove manager, Add manager above), Direct reports list, Organization (Department, Office, Legal entity, Teams) → rows Department · Team · Manager [Change] · Reports · Location · Start date; footer Open profile. No email, no legal entity, no reports list, no Remove manager, no Add manager above.
- OC-19. Words: "Open full profile" → "Open profile"; "Top of the organisation." → not shown (British spelling; a top person's Manager row says "No manager"); "Failed to load the org chart." → ErrorState words (OC16); "Loading org chart…" → Skeleton (OC14); "No people to display yet." → "No one else here yet" (OC15).
- OC-20. Change manager: a `UserPickerField` with its own list → inline picker in the card: label "Who does {first name} report to?", the field is the search ("Search people"), list 6 rows scrolling, current manager ticked (OC34, OC09); Cancel returns to the card's default state.

Edit mode
- OC-21. Drag always on (`nodesDraggable={canReparent}`) → off; the pencil turns on Edit mode: bar "Editing reporting lines · Drag a person onto their new manager. · Done", grips on cards (OC33).
- OC-22. Dragged node: no tilt, shadow-raised → level 4 and tilted −1.5° (product-wide); old place dashed; target dashed accent-ring + accent-subtle (OC11).
- OC-23. After a drop: no toast → "Manager changed" toast, white, bottom left, green tick (OC12).

States
- OC-24. Error: a grey CanvasMessage with red text → plain white area, ErrorState something-broke (OC16).
- OC-25. Empty: team-and-org + "No people to display yet." → your card + "No one else here yet" / "Add people and set their managers — the chart draws itself." + Add person (OC15).
- OC-26. People without a manager are separate roots side by side with the top person → a dashed group "No manager · {n}" to the right of the top person (OC13).

Data the design needs (API)
- OC-27. `OrgChartUser` has no start date and no location → add `startDate` and the office/location name.
- OC-28. Departments / Teams view needs the department and team trees with lead and head-count (already in Settings).

## § 2 Screens (all approved by Ulia, 10 Dec)
| Board | File | Spec section |
|---|---|---|
| OC01 Opens at the top, first level | export/OC01-OpensFirstLevel.html | Opening |
| OC03 Person picked — card opens in place | export/OC03-PersonPicked.html | The picked person |
| OC05 A branch opened — zooms out to fit | export/OC05-BranchOpen.html | Opening, branches |
| OC06 Fit to screen — five levels | export/OC06-FitToScreen.html | Layout rule |
| OC07 Find me | export/OC07-FindMe.html | The picked person |
| OC34 Change manager, nothing typed | export/OC34-ChangeManagerEmpty.html | Change manager |
| OC09 Change manager, typed | export/OC09-ChangeManager.html | Change manager |
| OC33 Edit mode on | export/OC33-EditMode.html | Edit mode |
| OC11 Dragging | export/OC11-Drag.html | Edit mode |
| OC12 Dropped + toast | export/OC12-Dropped.html | Edit mode |
| OC21 View only | export/OC21-ViewOnly.html | States |
| OC13 No manager group | export/OC13-NoManager.html | Layout |
| OC14 Loading | export/OC14-Loading.html | States |
| OC15 Only you | export/OC15-OnlyYou.html | States |
| OC16 Error | export/OC16-Error.html | States |
| OC17 No access | export/OC17-NoAccess.html | States |
| OC18 Long names | export/OC18-LongNames.html | Layout |
| OC19 AI panel open | export/OC19-AIPanel.html | AI panel open |
| OC20 MacBook Air 13 | export/OC20-Air13.html | Opening |
| OC22 Download menu | export/OC22-Download.html | Download |
| OC23 Show the chart by — menu | export/OC23-ChartBy.html | Layout 4 |
| OC24 Departments | export/OC24-Departments.html | Layout 6 |
| OC25 Department picked | export/OC25-DepartmentPicked.html | Layout 6 |
| OC26 Teams | export/OC26-Teams.html | Layout 6 |
| OC29 Show the chart by — top right | export/OC29-ByTopRight.html | Layout 4 |
| OC32 Zoomed in — minimap | export/OC32-ZoomedIn.html | Layout 4 |
