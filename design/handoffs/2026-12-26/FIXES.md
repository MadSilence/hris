# FIXES — package of 26 Dec 2026

Covers everything you shipped 21–24 Dec, plus Ulia's own review of the built Settings (25 Dec).

**How it was checked**
- Live in the sandbox (local-sandbox.noddo.so, demo company), on 25–26 Dec.
- As Ulia (System Owner), and through Log in as: Elena Moreno (Manager), Chantal Kromo (Manager) and an employee.
- At four sizes: 1710×1112 (Air 15), 1470×956 (Air 13), 1440×900 and 1280×800 (small laptop). The phone was not checked; it is not adapted yet.
- Values were read with getComputedStyle and compared with the approved board frames.

Severity: 4 critical · 3 high · 2 medium · 1 low. Each item names its board frame or rule. Pictures of the live product next to the decision are in `compare/`.

## Rules that hold everywhere
- Toasts have no period. US English. Sentence case.
- A line of one sentence has no period: hints, empty-state lines, the save row ("All changes are saved", "You have unsaved changes"). Field errors never have one. Several sentences together keep their periods (rule of 22 Dec, voice & tone guide § 5.4).
- An approved string is used word for word everywhere it applies.
- Dates look like "1 Jan"; no year when it is the current year.
- Buttons are never disabled; an option that doesn't apply is left out.
- No ⋯ menu that holds only one action.
- Empty, no-results and error states sit in the centre of the free area.
- Every icon is from Hugeicons, stroke 1.75.
- Every people count, everywhere, counts **active people only**. That is the only filter: active sample people count too (CNT-1).
- Sentences and lists use the person's preferred first name. The legal name is used only where a legal name is asked for (DC-2).

---

## § 0 Fix first

- **ER-3 (4, critical).** After Approve on a manager's Home, the "Who's out" widget showed "Minified React error #185 … react.dev" (an update loop), and the widget was gone until a reload.
  - Fix the loop.
  - An error state never shows technical text.
- **FX-1 (3, visual, product-wide).** Radius tokens were lost in the 23 Dec token switch.
  - `--radius-report`, `--radius-joiner-icon` and `--radius-canvas-bar` are used but no longer defined, so these corners render square:
    - every Settings sheet (home, Company, Offices, Departments, Teams, Job catalog, Profile fields, Roles, Time off, Public holidays);
    - the What's new bar;
    - the profile's floating Edit button;
    - the save bars.
  - → Define them again (sheet 24, What's new bar 20, Edit button and save bar 14), or point the classes at the package's names.
  - Shadows on the same elements:
    - Settings sheet: now `shadow-raised` (= shadow-1); board `--shadow-2`.
    - Edit button: no shadow now; board `--shadow-2`.
    - Save bar: no shadow now; board `--shadow-3`.
  - Fixing this also fixes SL-2, the corners in SL-4, SL-8, PR-4 and the Edit button.
- **DB-1 (3, functional). The demo banner adds a scroll.**
  - The banner is 57 px; the "Viewing as" bar adds 45 more. The main area is still sized to the whole window, so it scrolls by about the banner's height even when the content fits.
  - Measured (each fits without the banner and scrolls with it):

    | Page | Size | Extra scroll |
    |---|---|---|
    | Forms | 1710 | +37 |
    | Settings › Company | 1710 | +12 |
    | Working hours | 1710 | +36 |
    | Departments | 1470 | +9 |
    | Settings home | 1440 | +23 |
    | Login and SSO | 1440 | +49 |
    | Inbox with both bars | 1710 | +24 |

  - → **The demo top bar goes:** it becomes a card at the bottom of the sidebar. See `1-settings`, DB4-SidebarBottom, approved by Ulia.
  - → **Shell fix for the "Viewing as" bar that stays:** the app shell is `100dvh` as a column, with the bars first and then the sidebar + main row with `flex:1; min-height:0`. Nothing below the bars uses `100vh` or `h-screen`. Re-check every page with the bar on and off.
- **CNT-1 (2, functional). One people count everywhere.**
  - The same company shows 60 (Organization), 57 (Roles › People, Company days off), 58 (Annual leave policy) and 55 (post "Everyone at Local Sandbox").
  - → Every count counts active people only (rule above): Organization, Roles, policies, holiday calendars, post audiences and reports alike. Picture: `compare/CNT-1-now-57-people.jpg`.
- **NAV-1 (3, functional).** The sidebar keeps "Inbox" as the current page. After visiting Inbox, /hub and /tasks still highlight Inbox (`aria-current="page"`), also while viewing as someone else.
  - → The current item follows the address on every client navigation.
- **TZ-1 (3, functional). "Today" is a day behind after midnight.**
  - Seen at 00:15 Berlin time on 26 Dec (company time zone Berlin):
    - Tasks showed "Today · Fri 25";
    - Home said "Friday, 25 December";
    - Who's out ended on Fri 25;
    - "next holiday Fri, 25 Dec" in Public holidays;
    - Reports said "Today, 29 Dec".
  - → Every "today" uses the person's time zone, otherwise the company's, as the Calendar already does.
- **ER-1 (2, functional).** "We can't find this page" has no menu: a wrong address inside the app shows the page without the sidebar.
  - → Show it inside the app frame, with the sidebar.
  - Its illustration still has the baseline line. Rule of 16 Dec: no line, except on analytics, coming soon, office, trash and welcome.
- **NF-1 (2), approved by Ulia — `1-settings` ONF2-TrailOnly. "Not found" says it once.**
  - Now a missing office shows "Office not found" three times: in the trail, the page title and the empty state.
  - → No page title (as the could-not-load state).
  - → The trail ends at the parent page, as a link. No crumb for the missing item.
  - → The empty state is centred: the item's illustration, "{Thing} not found", "It may have been deleted" and a secondary button "Open {things}" that goes to the list.
  - The same goes for every missing item: Open departments, Open teams, Open roles, Open calendars. Pictures: `compare/NF-1-*`.
- **UN-1 (2, functional).** Publishing a post gives no Undo: "Published · View" comes with a close ×, while Unpublish gives "Unpublished · Undo" with no ×.
  - → The "Published" card gets Undo for 5 seconds (View may stay) and no ×. Errors brief B3; ACTIONS_AND_MENUS § 8.

## § 1 Differences by screen

### Undo, errors, Logs
(Walked as Elena, who requested time off, and as Chantal, who approved it.)
- **UN-2 (3).** Approve in the Inbox: no Undo card; the row turns "Approved" at once and the employee is told at once.
  - → The same Undo card as on Home (brief B2). Home passes: Undo puts the card back, nobody is told, and no log line is written.
- **UN-3 (2).** A second fast click on the same row shows the raw "Only pending requests can be canceled, approved or rejected" with ×.
  - → The button leaves or locks at the first click. Server text is never shown.
- **UN-4 (2).** The Undo card says only "Time off approved".
  - → Name the person: "Approved Kanya's time off".
- **UN-5 (2).** After Approve with Enter, 15 Tab presses never reach Undo.
  - → The card is in the tab order, shows the focus ring, and waits while it has focus.
- **UN-6 (2).** Stale approve (declined in one tab, then approved in another) shows the raw server text.
  - → "Min-jun's request was already declined", and the row refreshes.
  - The row says "Rejected" while the button says "Decline". → "Declined".
- **ER-2 (1).** Requesting time off with no days picked shows "Pick the days on the calendar" twice (hint and error). → Show it once, in the error colour.
- **A6, wording approved by Ulia.** Clearing a required field on the profile: the field message becomes **"Add a work email"**, and for any other required field "Add {field name}". The behaviour (old value, Undo, focus) passes as it is.
- **Conflict, wording approved by Ulia.** After the automatic reload when somebody else saved the page: **"Somebody else saved this page. Your changes are kept below."** It replaces "Reload and try again".
- **LG-2 (3).** Log in as: the log line reads "Chantal Kromo · while acting as somebody else".
  - → Name both people: "Ulia Tykoon as Chantal Kromo".
- **LG-3 (2).** Every Log in as writes "Access refused · Security" right before "Started acting as another person", which reads like a failure. Drop the refusal line.
- **LG-4 (2).** An opened log line shows machine words: TIME_OFF_REQUEST_APPROVED, USER, IP, Reference UUID and a full browser string.
  - → Plain words: what, who, when, before → after.
  - Technical details go under "Details", for support only.
- **LG-1 (2).** Logs at 1280×800: the table is cut on the right (About whom is hidden), and the filters stack in 3 rows (2 at 1710).
  - Minimum now: no horizontal cut at 1280.
  - Logs is not designed yet; its redesign comes later.

### Search (⌘K)
- **SR-1 (2).** Searching "time off" finds only Company news and Pages.
  - Board SR-A1 puts a **Do** group first: "Request time off · Opens the request" and "My time off · Your balance and requests".
  - Then a **Time off policies** group: "Annual leave · Paid vacation" and "Sick leave · No limit".
  - Hide "Request time off" only for a person with no policy.

### Documents
- **DC-1 (1).** Request documents › "What should they upload" has no placeholder. → "What do you need, e.g. Medical certificate" (R06c).
- **DC-2 (2).** The window and the card say "What should Abigail upload" and "Request sent to Abigail", but she is Abby Okoro everywhere else.
  - → Use the preferred name.
  - Salary lists "Abigail Okoro" too: same fix.

### Calendar
- **CA-1 (2).** The quiet "N people off today" link (OT5/OT6) is not on the views row.
  - If it hides when nobody is off, that matches the design.
  - Otherwise show it, at the right end of the views row.

### Forms
- **FO-1 (2).** A sent form's answers page has a bare "‹" back link. → "‹ Forms" (back links name the parent).
- **FO-2 (1).** At 1280 the Due tile reads "No due …". → New design: `3-forms` FO-UX-NoDue, a big "—" with "No due date" small.
- **FO-3 (2).** A sent form's ⋯ has no Delete, while an unsent one has it.
  - Board W1 lists Delete.
  - Rule of 23 Dec: an action that can't be done opens a window saying why (W2); it doesn't disappear.

### Profile
- **PR-1 (2).** At 1280×800 the back link ("‹ Organization") is gone; at 1710 it shows. → It shows at every size.
- **PR-2 (1).** The Account section shows both "Status · Active" and "Account status · Active". → Drop "Status" (QB07).
- **PR-3 (2).** In Edit, Department is marked required. Decision of 21 Dec: Department, Manager and Office are optional; Job is required.
- **PR-4 (2).** The Edit save bar is 214×56, radius 0, no shadow.
  - → "Cancel · {n} changes · Save", radius 14, `--shadow-3`, with the blur under it (22 Dec).
  - The count already shows once something changes.

### Pickers (product-wide)
- **FX-2 (1).** Picker fields (team Lead; My preferences › Delegate to) end with an up/down double chevron and a ✕.
  - → One chevron down; the field itself is the search (DS-1).
  - Clearing stays inside the open list.

### Time off
- **TO-1 (2).** New policy window: board TF-01 has four cards, 2×2:
  - From a template (picked first);
  - Copy a policy;
  - Describe it to noddo ("In your words, or add your policy document");
  - From scratch.

  Live: three cards in a row, no "Describe it to noddo", and From scratch picked first.
- **TO-2 (1).** Policy figures read "Jan 1 · their year starts". → "1 Jan".
- **TO-3 (2), decided by Ulia.** Change › Days: "They get days" is shown as a disabled All at once / Bit by bit switch.
  - → Once people have the policy: no switch, just the value as plain text ("All at once" or "Bit by bit", 14/20 `--text-primary`, in the switch's place).
  - Under it, the same hint as now: "Can't be changed once people have the policy" (12/16 `--text-tertiary`).
  - Before anyone has the policy, the switch stays.
  - Pictures: `compare/TO-3-*`. The "decided" picture shows the text; the hint stays under it.
- **TO-5 (2).** Category chips: after switching from Parental leave to Unpaid leave, both chips stay tinted. → Only one chip is current.
- **TO-6 (1).** Empty category ("No unpaid leave yet"): the illustration has no accent ring. Every empty-state scene keeps its ring.
- **TO-PAR, approved.** Long leave shows in weeks and years, not days: see `2-time-off`.
- ~~TO-4~~ withdrawn: "Only the first days" is approved (time-off-sick-pay P1).

### Public holidays
- **PH-1 (1).** "Company default" is a tinted pill; board 1-Rows has plain accent text, no fill.
- **PH-2 (1).** Who gets what: "People without an office" wraps to two lines. Board 2-WhoGetsWhat: one line, with the name and count close together.
- **PH-3 (1).** The "By country" card has an extra sentence. → Only "Everyone gets the calendar of the country they live in."
- **PH-4 (2).** A calendar's People tab: "Since" is empty on every row. Board 23-People shows the date. → Fill it in.
- **PH-5 (1), decided by Ulia.** The "In a file · Export" section in Details is not needed. → Remove it.
  - Details = Calendar · In a calendar app · Remove calendar (board 40).
  - Pictures: `compare/PH-5-*`.
- "Calendars 4" above 5 rows is right: Company days off is not a calendar.

### Profile fields (Settings)
- **PF-2 (1).** Employee ID is tagged "System". Board PF1: no tag (it is optional and deletable).
- **PF-3 (1).** The required star is grey and comes after a space. → Wine star right after the name.
- **PF-4 (1).** Contract end is listed before Probation end. → Probation end first.
- **PF-5 (1).** Probation status and Team lead show on the profile but are missing from this list.
- **Type menu, approved.** Group of fields is set apart: `1-settings` SG1c.

### Company hub
- **HUB-1 (2).** Manage hub › Pages, empty "No pages yet": shows the shield (security) illustration and sits high (≈y330).
  - → A page/handbook scene, centred.
- **HUB-3 (1).** "Delete {section}?": Delete section is a red-outlined white button. → Filled red, like Delete post (one destructive style).
- **Manage hub › Settings, approved.** It saves with Save: `4-company-hub` HB-UX-SaveRow.

### Org chart
- **OC-1 (1).** Departments view: no "Find my department" in the rail (board OC1). Check that it shows for people who have a department.

### Reports
- **RP-1 (2).** The Overview plaque says "Today, 29 Dec" on 26 Dec. See TZ-1.

### Settings (Ulia's review of the built pages, 25 Dec)
- **SL-2. Settings home (N01).**
  - Sheet `.zsheet`: radius 24, 1px `--border-subtle`, `--shadow-2`, 1180 wide at 1710; the title "Settings" at y 96.
  - What's new bar: radius 20, `--accent-subtle`, 60 high.
  - Feature links: 14/22 `--text-secondary`.
- **SL-3. Appearance.** The round "‹" back button → the trail "Settings › Appearance", like every settings page (same component as C01).
- **SL-4. Departments (D1f).**
  - Sheet: 1060 wide, radius 24, `--shadow-2`.
  - Search row: 64 high, padding 0 34, placeholder "Find a department" 16/24 `--text-tertiary`.
  - Tree rows: 52 high, padding 0 34.
  - Parent name: 15/22 500. The "N inside" pill: 12/16 500 on `--surface-muted`, radius full, padding 0 8.
  - Leaf rows are indented 24.
  - The header icons and Edit sit in the search row, as on D1f.
- **SL-5. Team page (TE).** "Add people" in the header and × on member rows: keep.
  - Lead is the regular dropdown field: 520×36, radius 8, `--border-field-strong`, one chevron down (FX-2).
  - "Open in People" is a small secondary button (32 high) at the right of the Members heading.
  - Sections: General (Name, Lead) and Members, with 18/26 600 headings and section padding 28 34.
- **SL-8. Save bar (RK02b).** Now 293×56, radius 0, no shadow.
  - → 266×56, radius 14, `--surface-card`, 1px `--border-subtle`, `--shadow-3`, padding 0 10, 24 from the bottom.
  - Content: ghost "Cancel" · "2 changes" (14/20 500 `--text-secondary`, padding 0 4 0 8) · primary "Save". No gap between the count and Save.
- **SL-9. Templates window (PM1b).** There is an empty band with extra hairlines at the bottom.
  - → The list ends at the last field, and the footer comes right under it: "4 fields · 3 to Personal, 1 to Employment" on the left, buttons on the right, padding 16 28 24.
- **SL-10. Time off › Busy times, empty state.** It is centred under the tabs, so it reads ~80 px low. → Centre it on the page area.
- **SL-11. "History"** on office People (O04) and team Members (TE) is not designed and not needed. → Remove the button and whatever it opens.
- **SL-12. Role page, "What {role} can do" (RK01, RK10).**
  - Team lead now shows only the rows the role adds itself ("2 of 37 things").
  - → Also list every row where the role has something because everyone has it (Default user), drawn as the grey locked box (`.gc.lv2.lk`).
  - Those rows are counted too ("10 of 37 things" on RK01).
- **SL-13. Built-in role page header** (Manager, Team lead…): a "⋯" holding only Duplicate.
  - → A secondary "Duplicate" button, as on RK01.
  - Add people only where the role takes people by hand.
- **SL-14. Page titles.** "Working hours" opens a page titled "Attendance", and "Pay periods" one titled "Salary". → The title and trail use the name on the Settings home.
- **SL-15. Roles list (RA0).** Descriptions are cut with "…". → One line each:
  - System owner: "Everything, including billing and who owns the account"
  - Admin: "Runs the company in noddo: people, settings, processes"
  - Manager: "Sees and approves for their direct reports"
  - Default user: "What everyone gets: their own profile, time off, documents"
  - Team lead: "Sees and approves for the people in the teams they lead"
- **Job catalog "0", approved.** `1-settings` JC2.
- **"Save your changes?", approved.** `1-settings` SG2a.

## § 2 New screens in this package

| Folder | Frame | What | Fixes |
|---|---|---|---|
| 1-settings | DB4-SidebarBottom | The demo banner becomes a card at the bottom of the sidebar | DB-1 |
| 1-settings | SG1c-GroupHint | Type menu: Group of fields set apart, with a hint | PF2a |
| 1-settings | SG2a-TwoButtons | "Save your changes?": Don't save · Save; × keeps editing | DR9 |
| 1-settings | JC2-EmptyOutline0 | Job catalog: unused level = empty cell; nobody yet = outlined "0" | JR1 |
| 1-settings | ONF2-TrailOnly | "{Thing} not found" said once, with "Open {things}" | NF-1 |
| 2-time-off | TO-PAR-Years | Long leave in weeks and years | policy figures |
| 3-forms | FO-UX-NoDue | Due tile with no due date | FO-2 |
| 4-company-hub | HB-UX-SaveRow | Manage hub › Settings saves with Save | autosave removed |

Each folder holds:
- `screens/spec.md`, `screens/words.md`, `screens/export/*.html` and `screens/images/*.png`;
- `renders-2x/` and `measurements/` (every element, with its token and Hugeicons name);
- `components/`: the changed component cropped at 2×, with its computed values.

## § 3 Not in this package
- **Waiting for Ulia's own design:** Logs, Login and SSO, Working hours, Pay periods, Data and privacy, Document categories, Import and export, Templates, and Subscription (direction picked, being refined). Notifications: the Undo card naming the act ("Asked Anna for Passport") comes with the Notifications design. The build fixes for these pages above (LG-1…4, SL-14) still apply.
- **Not tested** (needs a real company, Ulia's hands or a stopped server):
  - Invite on the profile;
  - Remove password;
  - org chart pinch zoom on a trackpad;
  - errors brief A4 (server stopped), A5 (big file), C5 (export) and C7 (erased person);
  - emails.

  Ulia's checker runs these after your round.
