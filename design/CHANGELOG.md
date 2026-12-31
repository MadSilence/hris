# What changed in the code — for the designers

Newest first, one or two lines per round: what was built and what is shared across the product. What a screen does
differently from its drawing is only in its spec's "Built"; the product-wide differences from SPEC are
`rules/DESIGN_SYSTEM.md` § 7. The longer text of older entries is in git.

**2026-12-31**
- Your package of 30 Dec on the inbox built: *Waiting on you* beside the updates, *Clear* and *History*, one number in the sidebar, the inbox and
  Home; the daily email with one line per kind, *Emails sent*, the unsubscribe page. The stack on a phone waits for your frame 25.
- Shared across the product: the name in the first column of a table is 600, headers and other cells stay (`UserChip` with `leading`,
  `DocumentName`); "You approved {name}’s …" on every approval; a link that opens one task’s window.
- Your package of 31 Dec: several policies assigned at once, a document for one person, a document for many people, details the signer fills in;
  the list of templates, the editor, import and noddo’s draft. To read: Q-161, Q-162, Q-163.
- Your second package of 31 Dec built: Roles and access (access by whom, Compare, Profile fields), *Archived* inside each Settings list, the bar over
  ticked people, motion after an act, the inside of an AI answer. Shared across the product: a window with something typed stays when one clicks
  outside it, each form marks its smaller group (* or Optional), the password is not asked again inside the app. To read: Q-165, Q-166.
- Your package on deletion and archive built: the company's and a profile's documents trash, *Trash* of the hub's posts, *Delete role*, *Move people* saying who moved,
  deleting a task, sending a form with an empty question. Shared across the product: one trash table, *Undo* after *Unarchive*, no quotes round a name in a
  question, hints that follow their target.
- Your Settings package built, except what waits for an answer: pay periods other than monthly, company folders, who can post, overtime approval, import with noddo AI,
  windows without *Cancel*. Shared across the product: *Try again* is the primary button on a page. To read: Q-167, Q-168, Q-169.

**2026-12-30**
- Your package of 30 Dec and your answers built. Shared across the product: the role *All employees*, one name for each built-in field, first-time hints, archive at once with
  Undo, *Paused* and *Off* apart, "Outside the policy", a password of 12 characters. To read: Q-158, Q-159, Q-160.

**2026-12-29**
- Your package of 29 Dec built, N-1 to N-23. Shared across the product: `PhoneBar` and the menu as a sheet on a phone, one's own waiting
  request cancelled with Undo, the name people go by in every list of people, one balance everywhere. To read: Q-149.

**2026-12-27**
- Your evening package of 26 Dec built, with your answers to Q-131 … Q-141. Shared across the product: "/" puts a profile field into a message
  (`TokenTextField`), *Save your changes?* says how many, a banner instead of a lost draft when two people save one page, one standard line for a
  failed read, *Off* for every stopped flow, the 36 × 22 switch, and lists of people that open on those who work here. What to read and look at: Q-144, Q-145.

**2026-12-26**
- Your package of 26 Dec built, except what waits for an answer (Q-142, Q-143). Shared across the product: `DemoCard` in the sidebar in place of the demo
  bar, *Save your changes?* with two buttons, `SettingsNotFound`, one chevron and *Clear* inside the list of a person field, no
  full stop on the save row, "Approved Ada’s time off" on every approval, and one "today" by the reader's clock.

**2026-12-23**
- Built: `policy-off`, `time-off-save-changes`, `requests-in-hours`, `approver-names`, `category-archive-two-policies`, `delete-approver`,
  `days-in-lieu` and `time-off-fixes`.
- Built: `settings-archive-rule`. Shared across the product: `EndPlace`, the archive, delete and *Move people* windows of everything people belong to.
- Built: `report-sentence`. Shared across the product: *Remove* instead of *Unassign*, and *Save* instead of *Save changes* on
  buttons (`rules/NAMING.md` § 2).
- Your answers of 23 Dec taken in: nine folders of new screens and `time-off-fixes`, in `screens/`.
- Built: `position-history`, `document-field`, `hide-built-in-section`, `probation-status`, `hub-delete-section` and
  `hub-archived-trash`. Shared across the product: the field type Document.
- Your tokens of 23 Dec are in: every preset comes from the package now. Built: `time-off-also-off`, `time-off-footers`,
  `menu-item-why-window`. Shared across the product: a filter's value is drawn as its chip, a menu item that cannot be done
  opens a window saying why, and the currency field is its own search.
- Built: `settings-archive-delete`. Shared by the Settings lists: `ArchivedItems` (the "Archived {n}" window), `ArchivedPill` and `UnarchiveButton`; every
  archived item now says when and by whom.
- Built: `team-lead` and `role-no-level`. Shared across the product: the built-in role Team lead, the approver "Team lead" in
  time off policies, and a job's level rows that open their people.
- Built: your Public holidays package of 22 Dec, fifteen screens, and the task window's Due line. Shared across the product: `CalendarField` (the one
  holiday calendar field), `HolidayYear` (the year grid), and a date field that takes one day in one click. Questions: Q-130.
- Built: your Time off package of 22 Dec, nine screens of ten; countries and the law, templates and *Turn off* wait for the owners. Shared
  across the product: a window too tall for the screen is made smaller, a dot on a profile tab. Questions: Q-128, Q-129.

**2026-12-22**
- Built: your ten screens of 22 Dec, walked by the code side. Shared across the product: `FloatingSaveBar` (the white bar with the number of
  changes), `SettingsTrail` (the whole path, Settings only), every dropdown field its own search, noddo AI usable over a dialog.
  Questions back: Q-122, Q-123.
- Every built screen's status corrected to `built`; what still waits is only the pictures and the comparison with your frames.
- Your package of 22 Dec taken in. The org chart's new
  frames are `org-chart-departments-and-teams`, beside the built `org-chart`. Tokens unchanged. Questions: Q-114 … Q-119.

**2026-12-21**
- Built: your package of 21 Dec — all its screens `built`. Shared across the product: `PersonName` (every person opens their profile, the name alone takes the accent's
  text colour on hover); back links name the parent; ✕ only without Cancel, and every window closes on a click outside;
  times without a leading zero; pickers whose field is the search. Pictures follow the walk.
- Your package of 21 Dec taken in: 22 screens `ready` in `screens/` (`profile-invite`, `search-do`, `org-chart-*`,
  `person-hover`, `hub-*`, `documents-*`, `time-off-request-window`, `calendar-people-off-today`, `forms-*`,
  `lifecycle-process-actions`, `home-tasks-once`, `attendance-*`, `lifecycle-link-dead`, `end-employment-likely-day`,
  `my-preferences-remove-password`); all built, so the package itself is not kept. Your answers closed Q-15 … Q-110;
  questions back Q-113, answered the same day.
- `briefs/PUBLIC_HOLIDAYS_BRIEF.md`: everything Public holidays does, for designing its screens, with five questions. The
  "Public holidays updated" notification is gone again: the source's changes go in with nobody told.

**2026-12-20**
- The Lifecycle template's draft card (`ai-draft-cards` LT-01) built. A new notification, "Public holidays updated": the source's changes now go in by themselves.

**2026-12-18**
- The working files of built screens and the packages already taken in are gone from this folder — `HANDOFF.md` § "What stays after a screen is built".
- Profile (`personal-info-*`, `public-profile-*`, `people-by-skill`, `profile-header-teams`, `search-go-to`) built and laid over your frames. Questions: Q-107.
- My preferences built. Product-wide: a person's own date format, time format and first day of the week; eleven languages, English alone with words so far. Questions: Q-108, Q-109.
- Pictures of the real screens in `built/`: Profile, My preferences, the main states of Lifecycle, Forms and the round of 14 Dec. Three rules we lack: Q-111.

**2026-12-16**
- Lifecycle (`lifecycle-*`, `flow-send-a-form-edit-a-copy`) built. New shared: `PhaseGrid`, `FormPreviewCard`, one `TaskDialog` everywhere. Questions: Q-89 … Q-99.

**2026-12-15**
- Forms (`forms-*`) and your corrections built. Product-wide: "Archived {n}" on every list, "Unarchive" instead of "Restore" (Trash keeps it), a round button in every email, a picked range of days as one capsule. Questions: Q-83 … Q-85.

**2026-12-11 – 13**
- The round of 11 Dec built. Product-wide: every list's search reads "Search in {thing}"; a condition's field menu is Most used, then All fields A–Z; `DecimalInput`. Questions: Q-79, Q-80.
- The day square's hover lift (`att-lift`) and the 10/12 500 role (`text-micro`) wait for your next SPEC.

**2026-12-10**
- Attendance, Reports and the Org chart built. New shared: `ShareDialog`, `GuestPage`, `CanvasTools`, the report charts, `attendance/grid`. The Filter button is a pill. Questions: Q-76 … Q-78.

**2026-12-09**
- The AI package built. New shared: `components/modules/assistant/` with `AiField`, `MiddleTruncate`, "Ask noddo" in `SelectionBar`. Email rings take a company's own colour.

**2026-12-08**
- The rounds of 4 and 8 Dec built. New shared: `StatusHero`, `PronounsField`, `SuppressedValue`, `SplitBalanceRow`. Field borders #B4B4BA with a fill on hover, `--chart-down`, toasts 24/24.

**2026-12-01 – 05**
- People, Salary and Pay periods built. New shared: `SavedViews`, `Grouping`, `CurrencyMenu`, `StepChart`, `PinnedTotal`, `RowBreakdown`, `CurrencyPills`. Page margins 48 / 32 — please carry `--page-padding`, `--page-padding-narrow`, `--page-padding-y` into the package. Questions: Q-74.
- Half days in the request window and the half pill; "Approve anyway" with an amber line on a short balance (`ShortBalanceWarning`) — both drawn by the code side, worth a look.
- A new notification, "Role not given".

**2026-11-27 – 30**
- Tasks, Notes, the news post dialog and the sidebar built. New shared: `ProcessLine`, `TaskCard`, `TaskRow`, `TaskDialog`. The menu's hover is accent-subtle, product-wide.
- Please add to the package: `--process-*`, `--accent-faint`, `rounded-task-column`, a 12 radius role, `text-task-title`, `text-task-body`, `text-hub-sheet-title`.

**2026-11-23**
- Your answers of 20 Nov built. New shared: one `DatePicker`, `ChoiceMenu`, `FittedNames`, `StepList` (its grey "Not needed" dot is ours — please draw it), `LeaveRequestHost`. A person's status reads Active / Joining / Inactive everywhere.

**2026-11-19 – 20**
- The three packages of 19 Nov built: tabs are your segmented track, leave has its own palette, toasts end without a full stop, one filter look, empty states centred.
- Login, Company hub, Home widgets, Automations and misc fixes built. New shared: the searching `Combobox`, our own `PdfViewer`, `SearchBox` in two sizes, `FilterChip` with a count, one-column confirmations. A refusal on a login form is one `InlineAlert`; `CodeInput` fills the form; an email address inside an email is never a link; every email is from "noddo <no-reply@noddo.so>".
- Dates with a weekday take a comma; times and dates follow the company's country.

**2026-11-18**
- Documents and Home fixes built. New shared: `ColumnPicker`, `InlineRename`, `FolderTile`, the white selection bar, a small `SegmentedControl`. `--band-tint` in the code is the package's `accent-tint`.

**2026-11-11 – 13**
- Home and Appearance built. New shared: `WidgetCard`, `WidgetGrid`, `HomeHeader`, `AiBox`, `DecisionCard`, the ring swatches, the colour picker, the logo drop zone, the preview stage. A light accent writes Graphite on its fill; a red workspace turns the destructive button into a red outline.

**2026-11-05 – 06**
- This folder started; Automations and the empty-state illustrations built. New shared: `SegmentedControl`, `StepCard`, `CanvasToolBlock`, `ConditionBuilder`, `PeoplePicker` with roles, `TokenTextField`, `RunRow`. A new illustration is a file in `styles/noddo/assets/illustrations/` and `npm run illustrations`.
