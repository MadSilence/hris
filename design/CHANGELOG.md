# What changed in the code — for the designers

Newest first. One line per change a designer should know about: a new shared component, a changed
rule in `rules/`, a deviation from SPEC (it is also in `rules/DESIGN_SYSTEM.md` § 7), a new package
version taken in.

- **2026-12-16** — **The Lifecycle package is built** (not yet seen live): the ten `lifecycle-*` specs and
  `flow-send-a-form-edit-a-copy` are `built`, each "Built" says what differs; `home-processes`, `profile-tasks` and
  `profile-header` record FX-1…5, and `report-overdue-tasks` no longer counts preboarding. **New shared components:**
  `PhaseGrid` (rows of people by phases — the template editor and the process board), `FormPreviewCard` (the chosen
  form under a form field — a flow's Send form step and a template's questionnaire task), and the one task window
  (`TaskDialog`, 560) on every screen. **Your exceptions are in `rules/DESIGN_SYSTEM.md` § 7:** the 760 Start a process
  window, the link-page chip tokens `--link-page-bg` / `--link-page-text`, pill buttons on the public link page only;
  the Ocean blue and `--process-preboarding` are gone. **Deviations:** Start onboarding keeps Rocket01 (Login03 is
  *Log in as*); cards keep the kit's radius 16, not 14; the Mentor row is always shown; the joiner's page is
  `/joining`; no "Not saved" line, since drafts save; the Start date filter takes is / before / after / between; the
  role reads "the mentor", not "a buddy"; Draft with AI opens the AI panel; an offboarding needs a recorded termination
  first (SQ14). Questions back to you: `QUESTIONS.md` Q-89 … Q-99.
- **2026-12-15** — **Your answers of 15 Dec (afternoon) are built** (not yet seen live): `handbook-ask-again`,
  `org-chart-remove-manager`, `flow-send-a-form` and `hub-page-editor` are `built`, `tasks-column-fade` was already in.
  **A picked range of days is one capsule** (`rules/FORMS_AND_FIELDS.md` § 8). **Edit form opens the place's own copy
  in a new tab** — for a template's questionnaire task too. Questions back to you: `QUESTIONS.md` Q-85.
- **2026-12-15** — **Your corrections of 15 Dec are built** (not yet seen live): the six new specs and the 15 Dec sections
  of the other `forms-*` are `built`, each "Built" says what differs. **The archive chip reads "Archived {n}" on every
  list** (`rules/ACTIONS_AND_MENUS.md` § 5), also on an empty tab. **"Unarchive" replaces "Restore"** for the archive;
  Trash keeps "Restore". **Every email's button is the round pill.** Questions back to you: `QUESTIONS.md` Q-84.
- **2026-12-15** — **Forms are built** from the package of 14 Dec: the eleven `forms-*` specs are `built`, not yet seen
  live; each "Built" says what differs. The form colours, icons, the Wine star, the send icon, the window footer and
  the round email button are in `rules/DESIGN_SYSTEM.md` § 7. Q-83 is built on its recommendations until you answer.
- **2026-12-13** — **The round of 11 Dec signed off in the specs:** nine are `built`, each "Built" says what differs;
  `chat-folders` stays `building` until its picture with a named folder is taken. The defaults taken on the way are
  questions back to you in `QUESTIONS.md` Q-80. **Attendance writes "Joined {d Mmm}"** over the days before someone's
  first day (C12). **Number fields that take a fraction write it the page's way** («1,5» in Russian) — the shared
  `DecimalInput`. Automations' texts have a new token, **Time off policy** (`{leavePolicy}`), the policy's name as the
  screens show it, beside Leave type.
- **2026-12-12** — **Your fixes of 11 Dec and the owners' answers, in the code** (walked by the assistant; pictures in each spec's `built/`). **`SearchBox` names
  what it searches** — every list's placeholder is "Search in {thing}", Russian «Поиск: {thing}»
  (`rules/ACTIONS_AND_MENUS.md`). **The field menu of every condition builder is Most used, a hairline, All fields A–Z**
  (`people-filter-fields` built); the shared `Combobox` can draw a hairline between groups. "Is empty" / "Is not empty"
  in every filter. `attendance-log-hours-usability` built — Replace them is held for Undo (its "Built" says how).
  Reports: donut up to ten parts with a grey Other (colours past six repeat — Q-79), Number alone, the category
  header, "People · Share" with whole per cents; the org chart opens at 100 %. Agents & flows' Draft with AI answers
  with the agent card. **`ai-draft-cards` is built for flows** (the card with the tiny map, Open in editor, "Opened from
  Chat", On after Turn on); reports wait on the owners' question, Lifecycle templates on their package; the editor does not yet replay the chat above "Opened from Chat" (a question for the owners). **The report
  editor has noddo AI** (RP62, RP47, RP25, RP23's field — `reports-editor` "Built" says what differs). The report
  table's headcount column reads "People" in either language.
- **2026-12-11** — **Attendance, round of 11 Dec, in the code** (`attendance-tab-round2`, `attendance-holidays`; not
  walked yet). **The day square's hover lift** (3 px, level-1 shadow, 100 ms) is in the code as `att-lift` and in
  `rules/DESIGN_SYSTEM.md` § 7 until your next SPEC; so is **a 10/12 500 role** (`text-micro`) for the day header's
  weekday letter. The Attendance page's tabs are now the product's tab track (`desact/tabs`), not the segmented
  control; a holiday is a grey day off on the page and the tab; the strip's legend is behind the (i).
- **2026-12-11** — **Your Attendance round built** (each spec's "Built" says what differs; not walked yet, pictures
  owed; questions back in Q-78). New shared pieces: `components/modules/attendance/grid/` (`DayRow` — the day squares
  and the time-off band — `DayHeader`, `AttendanceGrid`), and the `att-*` colours in `styles/globals.css`.
- **2026-12-10** — **Your Attendance round taken in** (`screens/attendance-page`, `profile-attendance`,
  `attendance-change-schedule`, `attendance-reminder`, `home-widget-my-time`; each spec's "Decided with the owners" is
  what changed after the owners' read; questions back in Q-77). **The Filter button is a pill** in the code now
  (`rules/DESIGN_SYSTEM.md` § 7 until your next SPEC). Clock times: the rule is in `rules/FORMS_AND_FIELDS.md` § 6.
- **2026-12-10** — **Reports and the Org chart built** (each spec's "Built" says what differs; not walked yet,
  pictures owed; questions back in `QUESTIONS.md` Q-76). New shared pieces: `components/ui/ShareDialog` (the
  product's one Share window — saved views and the calendar use it now), `components/ui/GuestPage` (the company bar
  and "Made with" footer of the signing and public link pages), `components/ui/Canvas/CanvasTools` (the tool rail,
  zoom card and minimap), the report charts in `components/modules/reports/charts`. Every drag ghost we draw is tilted
  −1.5° at level 4. A company colour close to a chart colour skips that slot. The 404's second button is Search.
- **2026-12-10** — **Your Reports and Org chart rounds taken in** (`screens/reports-*`, `home-widget-report`,
  `org-chart`; each spec's "Decided with the owners" is what changed after the owners' read). **Chart colours are set
  B and a picked chip is accent-muted, never Ink** — both now in SPEC §§ 13.4 and 15 and the tokens, and in the code
  (`FilterChip`, Edit home's widget chips, the inbox's category chips). The Salary-page Convert waits for the owners
  (`salary-page-convert` back to draft).
- **2026-12-09** — **Email rings in a company's own colour** (Q-28 closed): drawn by the web app at
  `/email/rings/own/…` with the presets' geometry and tints; on Light the nodding ring is the company colour, not a
  logo's colours. **People no longer offers Two-step login as a column** — it stays a filter and a profile value.
- **2026-12-09** — **The AI package built, on a stub** (no model; agents kept in the browser; each screen's "Built"
  says what differs; not walked yet). New in the code: `components/modules/assistant/` (the edge tab, the panel, the
  Chat screen, `AiField` — the one AI input with "+" and the microphone), `components/ui/MiddleTruncate` with
  `lib/middleCut` (one middle-cut for file names), "Ask noddo" in `SelectionBar`, and the `panel-open:` variant —
  how a page fits beside the panel, in `rules/DESIGN_SYSTEM.md`.
- **2026-12-08** — **Your rounds of 4 and 8 Dec built** (each screen's "Built" says what differs; not walked yet,
  pictures owed; open points `(claude)/NEED_TO_DISCUSS.md` § 68, several are for you: A3, A5, A6, A7, A10). Shared
  pieces new in the code: `components/ui/StatusHero` (the Subscription top block), `components/ui/PronounsField`,
  `components/ui/SuppressedValue` (the hidden small-group figure), `SplitBalanceRow` (one balance row across a period
  boundary). The date-picking rule is in the shared calendar, so every DatePicker follows it. Field borders #B4B4BA
  with a fill on hover, `--chart-down` for falls, toasts 24/24 — all in `rules/DESIGN_SYSTEM.md`'s list of
  differences from SPEC, for the next package.
- **2026-12-05** — **A quick Approve on a short balance: "Approve anyway" and an amber mark** (the owner's answer to
  a walk's question, `DECISIONS.md` § "Time Off", WQ66; walked). Where approving takes the requester's balance below zero, Home's *Waiting on you*, the
  inbox row and the calendar's leave card keep their quick button, renamed "Approve anyway" as in the request's window,
  with a line above or beside it: a warning icon and "Approving it takes the balance below zero", in the pending
  (amber) tone, label size, medium (`components/modules/timeOff/ShortBalanceWarning`). Drawn by the code side; worth a look on
  the boards. Also: an automation step whose review form or policy is gone now says "This form is archived or deleted.
  Pick another, or unarchive it." instead of "This field was removed".
- **2026-12-02** — **Half days: the toggle in the request window and the half pill** (screens/profile-time-off,
  company-calendar — what it is is each "Built"; not walked yet, **pictures owed from the live walk**). A policy may
  allow half days ("Allow half days" on the wizard's request rules, off for a new policy). The request window then
  offers Full day · Morning · Afternoon for one day, and First day / Last day for a range; the board, the profile's
  month and Home's Who's out show a half day as the half of its cell (left morning, right afternoon) and write it in
  the dates ("11 Dec, morning"). Drawn by the code side from the existing segmented control — nothing new in the kit.
- **2026-12-02** — **The 30 Nov screens walked to the end, pictures in each `screens/<name>/built/`** (Tasks, the post
  dialog, the sidebar, Home's Processes). Brought to the boards and the fix list: the calendar's month name now follows
  the scroll and stands over its own days (QA11 — on 2 Dec November's name had sat off screen); a table with a checkbox
  counts it 40, as Desact draws it, so Name holds its 240 (QA23 — the profile's documents, Trash and Documents);
  a long file name in the upload window is cut with one "…", not three dots; a department's and a team's lead say
  "Optional" (F5); an offboarding on Home's Processes no longer reads "starts"; Tasks keeps the picked assignee when
  their last task is done. The phone sheet of the post dialog still needs a phone.
- **2026-12-02** — **The 1 Dec screens walked against your measurements, pictures in each `screens/<name>/built/`.**
  Brought to the boards: People's and Salary's column titles row is 40 (it was 18), Group's icon is Layers, Salary's
  search is 36, the Pay periods window has your two column grids (salaried and hourly). Four questions added to
  `handoffs/2026-12-01-answers-to-design/` (10–13): the page title 24 or 32, sorting by Department, "Today," in a date
  field, and how to read the pictures.
- **2026-12-01** — **Your two packages of 1 Dec built** (`screens/people-list`, `profile-salary`, `salary-page`,
  `pay-periods`, all `built`; what differs is each "Built"; not walked yet, pictures owed; questions Q-74):
  Organization › People in the calendar's structure — saved views personal, shared by link; the calendar's views row,
  Share popover and Group are now **shared components** (`components/ui/SavedViews`, `components/ui/Grouping`) used by
  the calendar, People and Salary. **Salary**: the profile tab, the sidebar page `/salary`, the Pay periods window; new
  shared pieces `CurrencyMenu`, `StepChart`, `PinnedTotal`, `RowBreakdown`, `CurrencyPills` and the one Hide amounts
  switch (`components/modules/salary`). **Page margins 48 / 32 under 1280, the title 32 from the top** everywhere
  (`--page-padding` 48, `--page-padding-narrow` 32, a new `--page-padding-y` 32 — please carry the token values into
  the package); column titles without the vertical line. The selection bar keeps the company colour on People too.
- **2026-12-01** — **A new notification, "Role not given"** (`DATED_ROLE_FAILED`, `briefs/NOTIFICATIONS_BRIEF.md`): a role
  scheduled from a later day that was not given on its day — usually because whoever scheduled it may no longer give
  roles — is told to them, like "Invitation not sent", with the same alert icon. An automation's "Wait until a field is
  filled" now offers **Date of birth**.
- **2026-11-30** — **Tasks built** from your package of 30 Nov (`screens/profile-tasks`, `screens/tasks-page`,
  `screens/home-processes`, all `built`; what differs is each "Built"; not walked yet, pictures owed): the profile's
  Tasks tab, the sidebar page `/tasks`, the task window and the add-task window, the header slot "Onboarding · 4 of 12".
  New shared components **`ProcessLine`, `TaskCard`, `TaskRow`, `TaskDialog`** (`components/modules/tasks`). New
  tokens: the **process colours `--process-*`** (bars #4BAE76 / #E3AA48 / #5B8FE0, lines in-progress / approved /
  Bronze), a radius role **`rounded-task-column`** (14) and two type roles, **`text-task-title`** (24/30 600 −0.015em,
  Inter Tight) and **`text-task-body`** (15/22) — please add them to the package. "Last day" in the header is the Bronze
  pill now. Open with you: the 40 px column fade (we use the 24 px mask), a hand-made task's source, the kinds the
  window does not draw (G3).
- **2026-11-30** — **The news post dialog and the new sidebar built** from your package of 30 Nov
  (`screens/company-hub-post-dialog`, `screens/sidebar`, both `built`; what differs is each "Built"; not walked yet,
  pictures owed): a post opens over the page one was on (Back or × returns to it), a direct link over the News list,
  the old post page gone; the sidebar's Personal / Company groups, Search as a field, Chat in the accent with its
  coming-soon page. New type role **`text-hub-sheet-title`** (28/34, the post on a phone) — please add it to the
  package. Reports waits for its screens before it joins the sidebar. Manage hub: the tabs are the segmented track
  (QA42), Drafts' empty state centred with its line and the counts in pills (QA44), every add control the bare plus (QA45).
- **2026-11-30** — **The owner's answers to four of those questions** (not walked yet):
  - **40 under the profile's tab row, for every tab** (DT5): `ProfileShell` gives it, Notes no longer adds its own;
  - **"Who should upload it" is the chip people field** (R03, R5) — the shared people picker, typing is the search,
    The person first; **one uploader per request** stays (several people is the People table's window, R10);
  - the row pill **stays 12/16** (S4) and the categories page **keeps the shared settings frame** (X9) — nothing built.
- **2026-11-30** — **What the 19 Nov build left, documents and profile** (not walked yet):
  - **the menu's accent hover, product-wide** (DT11): the item under the pointer or the keys is accent-subtle with its
    label and icon in the accent; a dangerous item stays red (`components/desact/dropdown-menu`, `rules/` synced);
  - the Documents section draws **photos** in every row, and the one-person strip says "Senior product designer ·
    Design" (D06) — each part only for a reader who may see it;
  - a folder whose files are all hidden from its person is **hidden from them** (R10);
  - Settings › Document categories: the **frameless list** of X07 (rows 56, the rules on the name's line). The page's
    own frame — breadcrumb, no back button, no search, Add on the title row (X9) — is not built: every settings page
    shares the frame, so it is a question;
  - not built, questions for you: the 24 vs 40 under the profile's tab row (DT5 says 24, Time off and Notes 40); the
    row pill at 11/16 (S4 — the system has no 11 px type); the chip people field with several uploaders (R3, R5).
- **2026-11-27** — **Profile → Notes built** from your package of 27 Nov (`screens/profile-notes`, status `built`; what
  differs is its "Built"). Three new components as you named them — the **note composer**, the **note**, the **task
  link chip**. For the package: please add **`--accent-faint`** (accent 3 % over white — the pinned note's tint, now
  written by hand) and a radius role for the **12 corner** the boards use for a note, a file chip and a picture. Not
  walked yet.
- **2026-11-23** — **The walk's small calls** (Q-72): a person's status reads *Active / Joining / Inactive*
  everywhere ("Archived" and "Not started" gone from the screen); months are three letters ("Sep"); "Back {first
  working day}" on the status pill; *Edit dates* titled "Edit dates" with "Save"; the calendar toolbar keeps one line
  (chips fold to "+N" earlier); the request window's count loads instead of guessing; sixteen folder icons and eight
  colour dots (DT6, DT20); uploads served from the company's own address. Open for you: the comma after a weekday.
- **2026-11-23** — **Your answers of 20 Nov built**, with Petya's U1 – U11 where they differ from them
  (`handoffs/2026-11-20-answers-from-design/`; `rules/` synced). The differences:
  - **the lock stays** beside your reset offer (U2);
  - **the two-step reset keeps one tick** — "I checked it’s really {first}, another way than email" (U3);
  - **dates follow the company's country** (U9);
  - **Russian stays in the code for now** (U1).
  New shared pieces:
  - **the one date field** (X5, typing kept, DATE-RANGE in range mode, `components/ui/DatePicker`);
  - **`ChoiceMenu`** for every single-choice menu (RC12);
  - **`FittedNames`** ("+N");
  - **`StepList`** (STEPS — signing and approval chains). A step a finished chain never needed is drawn as a grey
    dot, "Not needed"; please draw it;
  - **the search field's ×**;
  - **`LeaveRequestHost`** — the request in full opens over any page; the request page is gone.
  Rules now in `rules/`: nothing disabled (README 2), single-choice menu, touch, multi-value, date range, "Search",
  first-name order, growing on wide windows (§ 9).
  Choices of ours to look at:
  - Set to inactive and Set to active ask first, as every archive does;
  - Start onboarding stays in the Joining and Active menus;
  - Reason carries no "Optional" (our forms mark the required ones);
  - the hub's "New section" dialog is new, since there was no usual one;
  - the decline email's icon is ALERT.
  Nothing of it has been looked at in a browser yet.
- **2026-11-20** — **The three packages of 19 Nov built, as far as they go without your answers** (what waits is
  `handoffs/2026-11-20-answers-to-design/ANSWERS-2026-11-20.md`, AQ-01 – AQ-20). For the package:
  - **toasts have no full stop at the end** — now a rule (`rules/NAMING.md` § 1), applied when a toast is shown;
  - **tabs are your segmented track everywhere** — SPEC § 13.6 still draws the underline (`rules/DESIGN_SYSTEM.md` § 7);
  - **leave has its own palette** (K01, `--leave-*`) and the policy marker is the dot on a tint; the dark values are
    ours until you send yours (`rules/DESIGN_SYSTEM.md` §§ 1, 2, 7);
  - **one filter look** for every condition builder — `ConditionChrome`, `AppliedFilterChips`, `FilterPopover` in
    `components/audience/` (§ 5); the four controls AQ-17 asks about sit in the popover's foot for now;
  - **empty states centre themselves in the free area** (`EmptyState`, `NoResults` with a `panel` variant);
  - new shared pieces: `LeaveRequestDialog` (Q30), `LeavePill`, `LeaveCard`, `ManageAccountDialog`,
    `DocumentPieces`, `PickDocumentDialog`; `AuthBack` has a `circle` variant;
  - **print is gone from the calendar**, and the error toast shows no request id.
  New specs, now `built` with their "Built" sections: `company-calendar`, `profile-time-off`, `profile-header`,
  `filter`, `leave-colours`, `manage-account`. Nothing of it has been looked at in a browser yet.
- **2026-11-19** — **The design leftovers built and walked.** For the package: **every email from the local and the
  deployed sandbox now goes to Petya and Ulia** (the subject starts `[to: …]`; Ulia is on her noddo address); **50 wrong
  passwords from one IP in an hour hold that IP's password logins for 30 minutes** (Q-54's table); **D3 "Set up again"**
  works (`sign-in-second-step`); **no "HR" in automations** (`automations-list`); a signing Wait card says "… is
  signed" (`automations-editor`); the trigger's company line names the zone (`automations-triggers`); the 4 px
  `scroll-thumb` (`automations-run-history`); W15's two lines and CM01's "past the deadline" in the proposed words,
  final in DQ-22 (`home-widgets`, `company-hub-manage`); initials at 28 read 10; the documents-expiry widget is M only
  for an employee (`documents-expiry`); Appearance's Email stage drawn like the real email (`sign-in-appearance`);
  notification sentences and the calendar export write a weekday date with the comma ("Mon, 2 Nov 2026"); the
  personal time format is gone. Later the same day: the signing wait's words in the sentence and the run window too;
  *New page* in a hub with no section makes "New section"; an empty folder shows no upload line to someone who cannot
  upload. On 2026-11-20: **on Documents the selection bar takes the view tabs' row** (`documents-tab`), and the shared
  `SelectionBar` no longer adds a gap above itself in any list.
- **2026-11-19** — **Two briefs are yours**: `briefs/DOCUMENTS_TEMPLATES_BRIEF.md` (the template editor — the most urgent: Send for signature, the Sign task and "Open the template" wait on it) and `briefs/NOTIFICATIONS_BRIEF.md` (its § 11 holds seven questions). Open questions after the fix rounds, written out with where to look: `handoffs/2026-11-19-questions-to-design/QUESTIONS-2026-11-19.md`.
- **2026-11-19** — **Corrections to the lines below, and the documents answers built.** The 2026-11-18 line "The Upload
  dialog (M3) is not redrawn yet" is no longer true: the documents build's answers of 2026-11-18 (batch 11) landed —
  **our own `PdfViewer`** on pdf.js in the signing screens and the tab's preview (not the browser's viewer); **"Their
  manager · {name}"** first in the signer picker, a one-click button that adds today's manager as a person;
  **the upload window as drawn (M3)**, 800 wide in two columns; **dropping files onto a folder tile**, with its
  drop-target state; **Sign in a running process** (Add task offers it; the document goes out when the task opens);
  **a Home card for every signing waiting on you**, sent from a profile too; the automation step's **meta line** and
  A01's **New** mark. What differs is the "Built" of `documents-tab`, `documents-send-for-signature`,
  `documents-signing`, `automations-send-for-signature` and `process-sign-task`. The nine `sign-in-*` login screens are
  now `built` (they were built and walked on 2026-11-13; each "Built" says what differs). Home round 1's package is
  filed at `handoffs/2026-11-18-fixes-home`. New questions Q-56–Q-63.
- **2026-11-19** — **Login fixes round 1 built and walked** (`handoffs/2026-11-19-fixes-login`; what differs is the "Built" of
  `sign-in-root`, `sign-in-registration`, `sign-in-company-login`; your answers Q-54, your question Q-55). For the package:
  **a refusal on any login form is one `InlineAlert` (declined) at the head of the form**; field errors are Error text
  #A12215 with the alert icon, 8 under the field; **`CodeInput` fills the form width** (60 × 56); **the trial lives at
  `/signup`**; **an unknown company address never shows a login form**; **no dialog draws an outline around itself** (the
  shared dialog, every dialog in the product); **an email address inside an email is never a link**. A second local
  company, `live-sandbox`, is live, for invitations and first logins.
- **2026-11-19** — **Company hub fixes round 1 and Home widgets fixes round 1 built and walked** (`handoffs/2026-11-19-fixes-*`;
  what differs is the "Built" of `company-hub`, `company-hub-page`, `company-hub-manage`, `home-widgets`, `home-edit`;
  your questions Q-49–Q-53). For the package: **a dropdown is its own search** — the shared `Combobox` (single, multiple,
  multiple with chips inside the field) under every searchable select; **initials follow one rule** inside the avatar
  itself (a type role sized to the avatar, 600, a per-person tag tint from berry, ocean, indigo, teal, bronze, plum —
  never gray); **dates with a weekday take a comma** ("Fri, 20 Nov"), the weekday alone inside this week, relative times
  "15h ago"; the **`saved` scene** is in; **`<Illustration size="s">` draws a scene without `-s` at 160** (Home widgets
  keep 96); **every date picker** now greys refused and other-month days (it drew them in Ink); post types are gone; the
  login ring grid has 4 px of room (C3 of the misc round is closed).
- **2026-11-19** — **Automations fixes round 1 and misc fixes round 1 built and walked** (`design-fixes-automations-1`,
  `design-fixes-misc-1`, kept in `handoffs/2026-11-18-fixes-*`; what differs is the "Built" of each `automations-*`
  screen, `home-widgets` and the new `automations-split` and `profile-finish`). Your questions are Q-45–Q-48. For the
  package: **`SearchBox` has two sizes** (`sm` 32 / 13 for toolbars — the default — and `md` 36 / 14), **`FilterChip`
  carries a count** and can drop its check, **every dropdown menu is the A11 menu** (min 210, rows 32, gap 2, Ink icons,
  a divider line before the last), **every confirmation dialog is one column 16 apart**, **`SegmentedControl` has a
  `window` size** (C9), new type roles `text-avatar-xs` (10/10 600) and `text-avatar-s` (11/16 600), shadows
  `--shadow-segment` and `--shadow-bar`, and This week's `--confetti-2` / `--confetti-light`. The no-results magnifier
  has the solid ring everywhere. **Conditions are one flat AND list everywhere**, the trigger's "Only when" included.
  **Every email is from "noddo <no-reply@noddo.so>"** (Q-21 closed). **Times follow the company's country** like dates:
  12-hour in the US, 24-hour elsewhere. Split works in the current build — "it adds nothing" was the sandbox you checked,
  which was older.
- **2026-11-18** — **Home fixes, round 1 built** (`design-fixes-round-1`; what differs is the "Built" of `home`,
  `home-edit` and `home-widgets`). For the package: **`SegmentedControl` has a small size** (`size="sm"`: a pill 28 high,
  segments 24, 12/20, the picked one 500 — on Mist with level 0, on white with no shadow, on the band white 16 %) — Q-1's
  control stays as built, and Who's out, Edit home's Color/Light and the size switch use the small one. New Home-only
  type roles (`text-home-input` 18/26, `-badge-day` 18/26 500, `-day` 16/16, `-micro` 11/18 600, `-pill` 16 500) and
  shadows (`--shadow-ai-box`, `--shadow-ai-box-open`); `--text-hero-l` is 52/52 and `--text-hero-s` 44/44. **`--band-tint`**
  is Rose on Wine and the accent mixed into what sits on the band for any other colour — the package names it
  `accent-tint`; put it in the next version. **Empty cells on Home are allowed** (each widget keeps its cell); **dates
  follow the company's country** (US month first, everyone else day first; nobody picks it) and **weeks start on the
  company's first day**. **To sign** is built; **My time stays out** (the owner). An approval's time-out reads **"Count as
  declined"** (Q-2). "Red" is measured in OKLCH (Q-30). Q-29 — the nine presets — waits for your next package version.
- **2026-11-18** — **The documents round built** (nine screens `built`; what differs is each spec's "Built"). New shared components to carry into the package: **`ColumnPicker`** (a header icon and a menu of checkboxes, tinted while a column is hidden), **`InlineRename`** (a preview's title that renames in place, the extension outside the field), **FolderTile** with its **Icon and color** window. **The selection bar is restyled product-wide** as you drew it — white, 48, a hairline and a shadow tinted with the company colour (`--shadow-selection`), above the list — so People's bar changed too. The Upload dialog (M3) is not redrawn yet.
- **2026-11-18** — **The documents round taken in** (`handoffs/2026-11-17-documents`, nine screens `ready`). The
  owner took it as drawn: everything it asks of the code is built as designed (`QUESTIONS.md` Q-31–Q-43, answered).
  **Russian stays** in the product (Q-42), so every string of the round gets its Russian. **The drawn signature** is
  in, the pad and the phone. **Templates are written in noddo's editor**, not uploaded (Q-44) — the Templates
  round's brief follows. The round's product rules are in `rules/` now (`DESIGN_SYSTEM.md` §§ 4 and 7, `NAMING.md`
  § 5, `FORMS_AND_FIELDS.md` § 7, `TABLES_AND_LISTS.md` § 3); the selection bar's earlier rule (Mist, in the
  toolbar's place) is replaced by yours.
- **2026-11-13** — **Appearance built** (`screens/sign-in-appearance`, `built`). The presets are the nine (Q-24);
  the package still has the old ten, so seven of the nine are derived in code meanwhile (Q-29). **A light accent writes
  Graphite, not Ink**, on its fill, product-wide. **A red workspace** (Cherry, Tangerine, a close "Your own") turns the
  confirm dialog's destructive button into a red outline — `data-accent-tone="red"` beside the accent, the rule in
  `styles/globals.css` (Q-30 says how "close" is measured). The company **background** (Your color · Light) paints the
  login pane and sets Home's default top. New components to carry into the package: the **ring swatches** with the nod,
  the **colour picker** (square, hue bar, Color code), the **logo drop zone**, the **preview stage**.
- **2026-11-11** — **Home built from the handoff** (`screens/home`, `home-edit`, `home-widgets`, all `built`; what
  differs is each spec's "Built"). The owner left out **My time** and **To sign**, made the AI box a stub and the
  birthday a person's own choice (`QUESTIONS.md` Q-7). Deviations from SPEC follow each spec's "Changes to SPEC" and
  are tokens in `styles/globals.css`, for Home only: `rounded-widget` 28, `rounded-ai-box` 18, `rounded-tint` 12,
  `shadow-widget`, `shadow-deck`, `text-home-greeting`, `text-widget-title`, `text-deck-line`, `text-hero-s/m/l/xl/xxl`,
  the band and its ring. New components to carry into the package: **`WidgetCard`**, **`WidgetGrid`**,
  **`HomeHeader`** (band, greeting, My profile), **`AiBox`**, **`DecisionCard`** and its deck, **`EditHome`** with
  the widget catalogue row. The settings page Settings → General → Home is gone. Q-3 to Q-6 are answered as you
  recommended: sizes in the same layout list, the header beside it, the skip order per person on the server, one
  read for the automations week.
- **2026-11-06** — **Automations built from the handoff** (`screens/automations-*`, all eight `built`). New shared
  components to carry into the package: **`SegmentedControl`** (`components/ui/SegmentedControl` — built from the
  frames: 32 high, radius 8, the picked segment white on Mist at level 1; `QUESTIONS.md` Q-1), the canvas
  **`StepCard`**, **`CanvasToolBlock`** with its joined tool window, **`WhoSeesWhat`**, **`ReadRows`**, the
  **`ConditionBuilder`**, the **`PeoplePicker` with roles**, **`TokenTextField`**, **`AutomationCard`**,
  **`AiPromptField`**, **`TestRunResult`**, **`RunRow`**. Deviations from SPEC follow each spec's "Changes to SPEC";
  what was built differently is each spec's "Built". The app shell gained a canvas mode: the sidebar folds to 64 px
  and opens over the page on hover (`components/layout/AppFrame`).
- **2026-11-06** — **Settings → Automation → Workflows is gone**: it was only a "coming soon" page, and
  Automations already is what the word means. Seven "coming soon" pages remain, not eight
  (`screens/empty-state-illustrations/spec.md`, row 66).
- **2026-11-06** — `empty-state-illustrations` built. Package change, approved by Ulia: SPEC § 10 gains the
  rule **"no sharp corners in illustrations"**, sixteen new scenes and seven S cuts, the redrawn automations
  and the six rounded scenes (all-caught-up, policies, goals-and-growth, announcements, signing, surveys),
  and the 404 page's own drawing, the one illustration that moves (§ 10, § 12). The package's SVGs now live
  in the repo, in `styles/noddo/assets/illustrations/`, and `components/illustrations/scenes.tsx` is
  generated from them (`npm run illustrations`): a new drawing is a new file there and one command. Carry
  the same files into the package itself. `ListEmptyState` gained `filtered` — a filter that left nothing
  shows no-match-s — and its archived view now always shows the archive box.
- **2026-11-05** — This folder started. The current deviations from SPEC — light tooltip, the range
  band, the Mist selection bar, white dialogs, accent for every positive action, no wordmark in the
  sidebar, twelve policy colours and the policy marker, the decision bar — are in
  `rules/DESIGN_SYSTEM.md` § 7, for the next package version.
