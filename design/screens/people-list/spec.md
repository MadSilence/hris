---
status: built
screen: people-list
owner: Ulia
updated: 2026-12-01
---

# Organization › People — the people list

Approved by Ulia on 1 Dec 2026. Board "noddo · People", page "New / for review", frames **H01–H26**, every one with a green Done sticky. Boards are drawn at **1710 × 1112** (MacBook Air 15); H25 is the same screen at **1440 × 932**. Pictures: `images/`, pages: `export/`, every element measured: `../../measurements/people-list/`, components: `../../components/`.

This is a visual refresh of the People table that exists today (`app/(app)/organization/people`, `PeopleTableContainer`, `PeopleTopbar`, `PeopleTable`, `PeopleViewsPanel`). It keeps what the table does, with **one functional change** (saved views, see "Saved views"). Everything the company calendar already has — saved views, Save as a view, Share this view, the filter builder, applied chips, Group — is taken **1:1 from the calendar** (`screens/company-calendar`, boards N07, N06c, N08, N08b, N08c, N09b, N09c, N10, N10c, N10d) and must look and behave exactly as it does there. Build it from the same components, not copies.

## What it is for
Anyone allowed to see people opens it to find a person, see who is in which team and who manages whom, and (an admin) add, import, export, edit or ask several people for documents. They leave having found the person or acted on a group.

## Where it lives
Sidebar › **Organization** (`/organization/people`). The page is titled **Organization**; **People** and **Org chart** are its two tabs (`/organization/people`, `/organization/chart`). Who sees it: `PEOPLE.PROFILE · VIEW`, as today; without it → H23. Add person, Import and the selection actions only for `PEOPLE.PROFILE · EDIT`, as today. Every state (view, filters, search, sort, group, columns, Drafts) is in the page's address, as the calendar's is.

## Layout (H01)
Top to bottom in the content column (sidebar as everywhere):
1. **Title row** — `Organization` (page title type, as the calendar's title), **no description line**. On the right: **Share** (Button secondary md, Link01 16 — the calendar's Share button) · **⋯** (icon button secondary 36, MoreHorizontal) · **Add person** (Button primary md with the plus, `plus-sign` 16). 28 from the top, 32 from the sides.
2. **Tabs** — the pill track (`rules/` tabs = segmented track): **People** (UserGroup 16) · **Org chart** (GitBranch 16); picked = accent-muted fill, accent text. **14** under the title row.
3. **Saved views row** — the calendar's views row, unchanged: pills (name + plain count), picked = accent-subtle + 600, then a 1 × 18 divider and **Save as a view** (ghost, plus, accent text). **36** under the tabs (the tabs read as part of the title; the views start the list).
4. **Toolbar** — **20** under the views: the calendar's `SearchBox` 260 × 36 "Search" · **Filter** (secondary, FilterHorizontal, count pill when filters are on) · applied filter chips (outlined, "Team **Design** ×"), "+N more" after the first chips, **Clear all** … on the right: **Group ▾** (ghost, Layers 16 + chevron 14 — the calendar's) · **Drafts 3** (outlined chip; on = accent-subtle, accent ring, accent text) · **Columns** (ghost, LayoutThreeColumn 16).
5. **Table** — **20** under the toolbar. No frame, no card, no line above the column titles. Endless scroll down (keyset pages as today); the column titles stay on top while scrolling; the bottom edge fades (72 px, page colour), never a hard cut.

### The table
- Grid (one per row, 32 from the left and right edges of the content; the first cell starts 24 in so the checkbox sits at 32): **40 · minmax(220, 1.5fr) · 180 · 140 · 130 · minmax(160, 1fr) · 220**, cells padded 0 12.
- **Default columns**: Name · Job title · Department · Team · Manager · Status. Everything else (Email, Office, Start date, Employment type, Created, Updated, Two-step login, attributes) only through Columns. Job title, Department and Team are a tight group; Name and Manager take the free width.
- **Column titles** row: 40 high, 13/18 500 text-tertiary, each title with its 14 px Hugeicons icon before it (Name `user`, Job title `briefcase-01`, Department `building-03`, Team `user-group`, Manager `user`, Status `activity-01`). Name: header checkbox before it.
- **Rows**: 48 high. Checkbox 16 (1 px border-field #DADADF, radius 4, white; ticked = accent fill + white tick; partial = accent + white bar). Name cell: avatar 28 (initials rule) + name 14/20 500, cut with … + tooltip with the full name. Job title, Department, Team 14/20 400 text-primary, cut with …. Manager: avatar 20 + full name 14/20; nobody → "—" text-tertiary. Status: the status pill for **every** person (Active / Joining / Inactive), plus Invited / Blocked / Draft beside it only when the account is so (`StatusBadge`, as today).
- **Lines**: a 1 px border-divider under every row, **inset 32 from both edges** (it starts at the checkbox and ends with the content, never touches the sidebar). A 1 px border-divider vertical line on Name's right edge, through the titles and every row.
- **Hover** (H24): a rounded plate under the row (surface-subtle, radius 10, 20 in from each edge), the name in accent-text.
- **Sort** (H02, H03) — as Documents: the sorted column's title in **text-primary + one chevron** (up A–Z, down Z–A); every other sortable title shows **one grey chevron only on hover**; no icon at rest. Default: Name, A–Z by first name.

### Saved views — as the calendar (functional change)
- Views are **personal** (seen only by their author) and are shared **by link only**, exactly as calendar views. **Remove** sharing a view with people / teams / departments / roles and the "Shared with me" list (`PeopleViewsPanel`, `ShareViewDialog`, the view grants API) — Ulia, 1 Dec 2026. The right-hand Saved views panel goes; the views row replaces it. Views already shared with someone become **a personal copy for each recipient** (Ulia, 1 Dec). A changed view is saved with Save as a view, as in the calendar.
- "Everyone" is the default view, always first. Many views: "14 more ▾" list (H09); reorder by drag (H10); ⋯ on a list row: Rename, Delete (as the calendar).
- **Save as a view** (H11): the calendar's popover — "Save as a view" / Name / Cancel · Save view.
- A picked view shows its filters as chips (H08).

### Share this view (H12, H13)
Share in the title row opens the calendar's popover under it, right-aligned to the button, the button pressed: "Share this view" / "The link opens the list as you see it now:" / the view pill and the filter chips / "People see only what they have access to." / **Copy link**. After copying: toast "Link copied", bottom left, 5 s.

### ⋯ menu (H26)
Under ⋯, right-aligned, 200 wide: **Export table** (Download04) — today's export: the current view as a file; **Import people** (Upload01) — opens Settings › Import as today. Import people only for those who may edit people.

### Filter (H14, H15)
The calendar's filter builder, unchanged (conditions, "and", Add a condition, Reset · Apply). The fields are the People fields (as today's `FilterPopover`); the boards show Team, Office, Status.

### Group (H04–H06)
As the calendar: Group ▾ opens "Group by" (None · Department · Team · Office), 220 wide, right-aligned under the button, the picked one in accent with a tick. Grouped: the button becomes the picked pill "Group: Team ▾ | ×". **Group band**: 32 high, 32 in from both edges, padding 0 12, 2 px border-divider above and below (two bands in a row share one line), chevron 14 + team 13/18 600 accent-text + count 13/18 400 text-tertiary. Chevron folds the group (H06). People A–Z inside each group.

### Selection (H07) — the Documents selection bar
Ticking a row replaces the toolbar with the bar from Documents T05: white, 1 px border-divider, shadow-1, radius popover, **48** high, padding 0 8 0 16. Left: partial checkbox · "3 selected" (500) · 1 × 20 divider · **Select all 245** (accent, 500) — after it, "All 245 selected" and "Clear selection" as today. Right: **Edit** (PencilEdit02) · **Request documents** (File01) — only for those who may, as today · × (clears). Selected rows: accent-subtle plate, radius 8, 20 in from each edge.

### Demo companies
The "Hide samples" chip stays only in demo companies, after Columns, the same outlined chip as Drafts (Ulia, 1 Dec). Not drawn.

### Drafts (H16)
The Drafts chip toggles the list to draft people (added, not invited), as today's Drafts toggle. On = accent chip. The count is the number of drafts; no drafts → no chip.

### Columns (H17)
Popover under Columns, right-aligned, 240 wide: title "Columns", rows with a drag handle + checkbox + name; **Name is always on** (lock icon, no handle). Drag to reorder, as today's `ColumnsManager`.

## States
| State | What the reader sees | Image |
|---|---|---|
| Loading | Title, tabs, views, toolbar real; the real column titles; skeleton rows inside them (checkbox, circle + bar per cell) | H18 |
| Empty — nobody yet | Column titles, then centred in the free area under them: people M, "No people yet" / "Add your first teammate — it takes a minute." + primary **Add person** (plus) | H19 |
| No results (search) | "No one found" / "Check the spelling or try another name.", no-results M, centred | H20 |
| No match (filters) | "No one matches these filters" / "Change a filter or clear them all." + secondary **Clear all**, no-match M | H21 |
| Error | Tools stay; "We couldn’t load the list" / "Nothing is lost. Try again in a moment." + secondary **Try again**, something-broke M | H22 |
| No permission | Title only; "Not available to you" / "Ask an admin of your company for access.", policies M, centred in the page | H23 |
| Normal | H01; sort H02–H03; group H04–H06; selection H07; views H08–H11; share H12–H13; filter H14–H15; drafts H16; columns H17; ⋯ H26 | |
| Long content | Names, job titles, emails cut with … + tooltip; 245 people scroll under the fixed column titles, the bottom fades | H24 |
| Smaller window | 1440 × 932: same layout, Name and Manager narrower | H25 |

Empty, no results, no match and error sit in the **vertical centre of the free area under the column titles** (`rules/TABLES_AND_LISTS.md` § 3).

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| People / Org chart | tabs | switches the page (`/organization/people` · `/organization/chart`) | no |
| Share | title row | popover H12; Copy link → toast "Link copied" | no |
| Export table | ⋯ | downloads the current view (search, filters, columns, order) as today | no |
| Import people | ⋯ | opens Settings › Import | no |
| Add person | title row | today's Add person dialog | no |
| Pick / save / reorder / rename / delete a view | views row | as the calendar | delete as the calendar |
| Search | toolbar | narrows as you type | no |
| Filter | toolbar | builder H14, Apply applies | no |
| Group / ungroup / fold | toolbar, band | as the calendar | no |
| Drafts | toolbar | shows drafts / back to people | no |
| Columns | toolbar | show, hide, reorder; Name stays | no |
| Sort | column title | toggles A–Z / Z–A | no |
| Tick rows / Select all 245 | table, bar | selection bar H07 | no |
| Edit · Request documents | bar | today's bulk edit / request-many dialogs | as today |
| Open a person | row | the profile | no |

## Words
`words.md` has every string per frame. Product strings (the rest is sample data):
Organization · People · Org chart · Share · Add person · Export table · Import people · Everyone · Save as a view · {N} more · Search · Filter · Clear all · +{N} more · Group · Group: · Group by · None · Department · Team · Office · Drafts · Columns · Name · Job title · Manager · Status · Email · Start date · Employment type · Created · Updated · Active · Joining · Inactive · Invited · Blocked · Draft · {N} selected · Select all {N} · All {N} selected · Clear selection · Edit · Request documents · Save as a view · Cancel · Save view · Rename · Delete · Share this view · The link opens the list as you see it now: · People see only what they have access to. · Copy link · Link copied · Add a condition · and · is · Reset · Apply · No people yet · Add your first teammate — it takes a minute. · No one found · Check the spelling or try another name. · No one matches these filters · Change a filter or clear them all. · We couldn’t load the list · Nothing is lost. Try again in a moment. · Try again · Not available to you · Ask an admin of your company for access.
Checked against the voice & tone guide (sentence case, curly apostrophes, no period on the toast, verb + object buttons). The calendar's strings are reused word for word; "The link opens the **list** as you see it now:" replaces "calendar".

## Values
Everything is measured in `../../measurements/people-list/<frame>.md` (position, size, font, colour with its token, borders, radii, padding, gaps, shadows, ::before/::after, Hugeicons names). Where a measurement and a picture differ, the measurement wins. Spacing: title 28 from the top; tabs 14 under the title row; views 36 under the tabs; toolbar 20 under the views; table 20 under the toolbar (the selection bar takes the toolbar's place, 48 high, the table follows it 20 under).

## Changes to SPEC
- **Table without a frame and without a line above the column titles**; row lines inset 32 from both edges (§ 13 table) — Ulia, 1 Dec.
- **Checkbox at rest**: 1 px border-field (#DADADF), not border-strong 1.5 px — lighter than SPEC's checkbox; ticked as SPEC.
- **Sort indicator**: as the Documents boards (one chevron; hover only on unsorted columns).
- **Selection bar**: the Documents T05 bar (already approved there), now also on People.
- **Saved views**: personal + link sharing only (product change, above).

## New components
None. Everything is an existing component (calendar views row, Save as a view, Share popover, filter builder, Group menu / pill / band; Documents selection bar; Columns popover; StatusBadge; SearchBox). The **people table** itself is today's `DataTable` restyled as above.

## Open questions
None blocking.

## Built
- **Where to see it:** Organization › People (`/organization/people`). Built 2026-12-01. Walked 2026-12-02 at 1710 × 1112 and 1440 × 932, measured against `measurements/`
  (what is still owed is `(claude)/testing/DESIGN_ROUND_2026_12_01_SMOKE_TESTS.md`). Code: `components/modules/organization/components/OrganizationFrame/`
  (the title row and the People · Org chart tabs, shared by both tabs), `PeopleTableContainer`, `PeopleTopbar`,
  `PeopleTable` with `PeopleGroupedRows`.
- **Shared components a designer should know.** The calendar was moved onto them, so the two pages cannot drift:
  - `components/ui/SavedViews/`: `ViewsRow` (Everyone + own views with counts, "N more ▾", drag, ⋯ Rename / Delete,
    Save as a view) and `ShareViewPopover` (the summary is a slot: the calendar shows its scale and dates, People its
    filters).
  - `components/ui/Grouping/`: `GroupControl` (the Group button, the "Group by" menu, the picked pill with ×),
    `GroupBandLabel`, and the grouping rule. The Salary page uses the same pieces.
  - `components/ui/SelectionBar`: one selection bar for the whole product (Documents, People).
  - `components/audience/`: the filter builder and the applied chips, as before.
- **Differs from the design:**
  - **Margins** follow the product-wide rule, not this package's own numbers (owner's call PM3): 48 left and right (32
    under 1280), the title 32 from the top, row lines inset 48, the hover plate 36 in, the checkbox on the 48 line.
  - **The selection bar** takes the company colour on its border and shadow, as on Documents. There is one bar in the
    product (`rules/DESIGN_SYSTEM.md` § 7), so it does not use H07's neutral hairline.
  - **Columns** keeps the search field the existing columns manager had (not drawn).
  - **Deleting a view** does not ask to confirm, as on the calendar.
  - **Sort** toggles A–Z / Z–A; there is no third click back to unsorted.
  - **Group bands** do not stick to the top while the list scrolls.
  - **The group band label** is 13/18, on the calendar too (it was 14/20 there; its own spec says 13/18).
  - **There is no "My team" view**: only Everyone and the reader's own views.
  - **Grouped counts** (the number beside a department, team or office) come one request per group and ignore
    *Hide samples* in a demo company.
  - **Share** puts the list's state in the link (view, filters, search, sort, group, columns), not the view itself.
    The receiver gets a copy of the state, and anything they may not see (a column, a filter on a field) is dropped
    when it opens.
  - **Views shared before this round** became a personal copy for every person a grant reached on the day of the
    change (archived and draft people included), named as the original and put last in their row.
- **Images of the real screen:** `built/` — H01 at both sizes, H05 grouped, H07 selected, H12 Share, H17 Columns,
  H20 no results (2026-12-02, a demo company: the banner and the Sample tags are the demo's).
- **Fixed by the walk:** the column titles row was 18 high, not 40 (a flex column shrank it); the Group button's
  icon is Layers, as drawn; "Select all N" now ticks every loaded row; the open view stays in the row when it would
  sit in "N more".
- **Still differs:** the title is 32/40 (`rules/DESIGN_SYSTEM.md` § 7) where the board draws 24/32 (asked, `handoffs/2026-12-01-answers-to-design/` 10). Job, Department and Team sort by name
  since 2026-12-02 (H03); Manager does not.
