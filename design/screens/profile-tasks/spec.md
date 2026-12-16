---
status: built
screen: profile-tasks
owner: Ulia (design) · drawn with Claude
updated: 2026-11-30
---

# Employee profile › Tasks

Added 2026-11-27…30 — approved by Ulia. Every state has a green "Done" sticky on the board "noddo · Profile", page "Tasks · for review" (38 frames).

**Principle (Ulia):** these are simple to-dos, not a task tracker. One column of facts, the headline, at most one primary button. **No comments on tasks, no notes when adding a task, no "Close" button where there is a ×.** Reviews are not tasks — they live in the Reviews tab.

## What it is for
Everyone who works on a person's onboarding, offboarding or documents sees, in one place, what is still to do *about that person*, who does it and when — and ticks off their own part. HR and managers also see how far the person's process has got, and can add a task by hand.

## Where it lives
Employee profile → tab **Tasks** (before Notes). The profile header and the tab bar are the existing built components; the only change to the header is the **status slot** (below). The sidebar page Tasks (all tasks across people) is the sibling screen `tasks-page`.

Who sees what:
- **The tab** shows tasks *about this person*, whoever does them (the person, their manager, HR, IT…). Assignee filter on top.
- **Someone with access to the person's tasks** (HR/admin, superadmin, the manager when they have access to that process) sees the tab and every task on it (TG01).
- **The person on their own profile** — employee, or a manager/HR without admin rights — sees only the tasks they do themselves, no process line, nothing about the process in the header (TG05, TO1). An **admin or superadmin on their own profile** sees everything, as on anyone else's (TG05b).
- **Someone without access** (a colleague): no Tasks tab at all, no process pill in the header, no Edit (TO3).
- **Ticking**: only the assignee ticks a task. **Admins and superadmins can tick anyone's task** (TG16, TN1). Superadmin can do everything.
- **Process status (header slot + process lines)** is sensitive: seen only by people with access to that person's process — admins, superadmins, HR, and the manager only if they have that access. Everyone else, and the person themself (unless admin), sees none of it.
- **Add task — everyone who sees the tab**, including a person on their own profile (Ulia 30 Nov; replaces the v1 brief "no adding from the profile").
- **Moving a due date:** superadmin always; admins/HR with access to the process; the manager with access to that process; whoever created a hand-made task. The assignee cannot move the deadline of a process task. Every move is logged and the assignee is notified.

## Layout (top to bottom) — `images/TG01-Tab.png`
Content starts under the tab row, flush with it; max width 1360.

1. **Process lines** — **new component** (`ProcessLine`). One per running process, wrapping (gap 8 10), 18 above the bar. Pill 40 high, radius pill, padding 0 6 0 14, gap 14, 14/20 500: process icon 16 · **name 600** · "·" (50 %) · "4 of 12 done" · "·" · overdue `StatusBadge` pending 24 ("3 overdue", on white inside the line) · "Open ›" (white pill 28, 13/18 500) → the process page. Colours by kind, **product-wide**:
   - Preboarding — blue: `status-in-progress-bg` #EAF0FD / `status-in-progress-text`, Calendar03 icon, "Preboarding · starts Tue, 1 Dec · 2 of 5 done" (TG11).
   - Onboarding — green: `status-approved-bg` #E6F4EC / `status-approved-text`, Login03 icon (TG01).
   - Offboarding — warm yellow = leave **Bronze** fill #FCE7BF, text #5C3B06, icon #D99A2B, Logout03 icon, "Offboarding · last day Fri, 18 Dec · 2 of 10 done" (TG03).
   - Finished — Mist #F3F3F5 / `text-secondary`, green tick, "Onboarding · finished Fri, 18 Dec"; still opens the process page; shown **7 days** after it finishes, then gone (TG04).
   - Several at once: one line each (TG14 is the kit of all kinds — a reference board with notes, not a screen).
   The template's name is not shown.
2. **Bar** — "All tasks" 14/20 600 + count 13/18 tertiary · a 1×14 divider #DADADF (16 after) · **Assignee filter**: a quiet control without a frame, "Assignee:" 13/18 400 tertiary + value 500 secondary + ArrowDown01 14 (32 high, radius 8; open = Mist). Right: **Completed** (secondary 36, Tick02 16) · **Add task** (primary 36, Add01/plus 16), 8 apart. 20 under the bar.
3. **Columns** — four equal columns (gap 14): **Overdue** (label in `status-pending-text`) · **Today** (label as an accent tag, radius 6) · **Tomorrow** · **This week** (to Sunday); count 13/18 tertiary after the label, the date on the right 12/16 tertiary ("Wed 25", "to Sun 29"). Column: `surface-subtle` #F7F7F8, radius 14, padding 10, gap 8, **always 310 high** — room for 3 cards and a bit of the 4th. More → it scrolls inside and **fades at the bottom** (40 high, transparent → 80 % of the column colour, radius 0 0 14 14; TG07, TG15) — product rule. Empty column → "Nothing due" 13/18 tertiary, centred.
4. **Card** — **new component** (`TaskCard`). White, radius 10, level 1, padding 10 12, gap 10. Left slot 20:
   - a **round tick** (20, 1.5 px #B4B4BA; SPEC 13.11) — only where *you* can tick;
   - someone else's task → **their face** (avatar 20) instead; hover shows a light tooltip "Only Anna can tick this" (TH1);
   - waiting for another task → **hourglass** on Mist, title in tertiary.
   Title 14/20 400 (two lines, then …). Meta 12/16 secondary: avatar 18 + first name · date (amber `status-pending-text` when late) · "after Welcome meeting" when waiting.
5. **Coming up** — "Coming up" 14/20 600 + count; grouped by period with group labels 12/16 500 tertiary, no pill (product rule): "Next week · 30 Nov – 6 Dec", then months; **another year carries its year** ("January 2027"). Row (`TaskRow`, new): white, radius 12, 1 px `border-divider`, padding 12 14, gap 12, 6 apart — tick/face · source tile 32 (radius 10, Mist, icon 16 secondary) · title 14/20 500 + source 12/16 tertiary ("Onboarding", "Signing", "From a note") · who (avatar 18 + first name, 13/18 secondary) · date 13/18 500 secondary, right, min 96. The page scrolls, not the list; the end of a long list: "That’s everything planned for Anna." 13/18 tertiary (TO4).
6. Toasts bottom-left (SPEC 13.7).

## Header status slot (profile header, next to the name)
One `StatusBadge` 24 at a time, the first that applies, only for people with access to the process: **Starts Tue, 1 Dec** (scheduled, Calendar03) → **Last day Fri, 18 Dec** (Bronze #FCE7BF / #5C3B06, Logout03) → Off until … (as approved for time off) → **Onboarding · 4 of 12** (green, Login03) → time off within 14 days (quiet text, as approved) → nothing.

## States
| State | What the reader sees | Image |
|---|---|---|
| Normal (manager Emma on Anna) | process line, bar, four columns, Coming up | TG01 |
| Ticked | the card leaves its column at once (Today → "Nothing due"), toast "Task done" + Undo; it goes to Completed | TG02 |
| Offboarding running | Bronze line + "Last day Fri, 18 Dec" in the header | TG03 |
| Process finished | grey line with a tick, 7 days | TG04 |
| Own profile (not admin) | only her tasks, no process line, no header status; Add task stays | TG05, TO1 |
| Own profile (admin) | everything, as on anyone else's | TG05b |
| Empty | tasks illustration (M), "No tasks for Anna" / "Tasks from onboarding, offboarding and documents show up here."; the bar keeps Completed · Add task | TG06 |
| Many tasks | every column 310; more than 3 → scroll inside + bottom fade | TG07 |
| Column cases | 0 ("Nothing due"), 4 (scrolls), 2, 1 — all the same height | TG15 |
| Loading | skeleton columns (Mist + shimmer) and skeleton rows | TG08 |
| Error | something-broke (M), "We couldn’t load the tasks" / "Nothing is lost. Try again in a moment." + Try again (secondary) | TG09 |
| Completed | like Documents › Trash: trail "All tasks › Completed 11 tasks" (All tasks goes back); frameless table: done tick (**green**: `status-approved-fill` #1E7A4F circle 20, white Tick02 — the success tick is always green, never the accent; Ulia 30 Nov) · Task · From (source icon + name) · Done by (avatar + name) · Completed (date), grouped by month ("This month", "October", "December 2025") | TG10 |
| Completed, empty | "Nothing completed yet" / "Tasks show up here once they’re done." | TI04 |
| Preboarding | blue line, header "Starts Tue, 1 Dec" | TG11 |
| Admin (Lena) | a circle on every task (admins tick anyone's); waiting still an hourglass | TG16 |
| Assignee menu | `ChoiceMenu` "Assignee": Everyone · You · the person · everyone else A–Z, each with its count; picked = accent text + tick on the right | TG17 |
| Assignee, many people | more than 8 → "Search people" field on top (no divider under the title), Everyone and You stay first, the rest scroll inside | TG17b |
| Assignee picked | the picked pill "Assignee: Anna ⌄ \| ×" (accent-subtle, accent-ring inset); columns and Coming up show only hers | TG18 |
| Filter left nothing | "Nothing due" in each column, "Nothing coming up for Lena." | TI05 |
| Long names and titles | titles two lines then …; names cut with … and shown whole in a light tooltip | TI06 |
| Task window — fill in | see Task window | TL1 |
| Task window — to-do | | TL2 |
| Task window — someone else's | | TL3 |
| Task window — admin on someone else's | | TN1 |
| Task window — waiting | | TM4 |
| Mark done failed | | TN4 |
| Add task button | accent "Add task" at the right end of the bar | TM1 |
| Add task window | | TL4 |
| Add task — empty fields | | TN2 |
| Add task — picking the date | the product date picker | TN3 |
| Task added | the card lands in its column with a soft accent ring for a moment, counts go up, toast "Task added" | TM2 |
| Move a due date | hover a card → a small calendar button (Mist, 28) → `ChoiceMenu` "Move to": Today · Tomorrow · Next Monday (each with its date) · hairline · Pick a date (opens the date picker) → toast "Moved to Wed 25" | TM3 |
| Own profile, Add task | "Add a task" — Task + Due only | TO2 |
| No permission | no Tasks tab, no process pill, no Edit (Kate Wilson on Anna) | TO3 |
| Long Coming up | months over a year, the page scrolls, "That’s everything planned for Anna." | TO4 |

## Task window — **new component** (`TaskDialog`, built on Dialog)
Dialog **520** wide, radius **24**, padding 24, scrim Ink 40 % (the "Request time off" window's frame — Changes to SPEC 1). Opens from a card or a row.
- Top line: source icon 16 + "Onboarding" 14/20 500 secondary … × (icon button).
- Header block (gap 8): the task 24/30 600 Inter Tight; "Due Tue, 24 Nov · 1 day late" 15/22 (amber when late).
- Body 15/22 Ink (the description, if any), 8 above.
- Fields to fill (TL1): label 13/18 500, field 40, radius 10, `border-field`.
- Footer, right: **one primary with a tick** (Tick02 16, white, gap 6): "Save and mark done" (with fields) or "Mark done" (to-do). Nothing else — no comments, no Close.
- Someone else's (TL3): footer left "{avatar 20} **Anna** does this", no buttons. An admin gets "✓ Mark done" (TN1).
- Waiting (TM4): title greyed; a Mist line (radius 12, padding 12 14) "Opens after **Welcome meeting** is done." — the name links to that task; no buttons.
- Mark done failed (TN4): the window stays with what was filled; a red line (`FormError` → InlineAlert declined) "We couldn’t mark it done. Nothing is lost — try again."
- Done → the window closes, toast "Task done" + Undo.

## Add task window (TL4, TN2, TN3, TO2)
Dialog 520 / radius 24. Title "Add a task for Anna" **22/30 600** Inter Tight −0.015em (product rule for simple windows) + ×.
- **Task** — placeholder "What needs to be done".
- Row of two: **Who does it** — person field, Anna by default, anyone can be picked · **Due** — "Pick a date" with Calendar03 → **the product date picker** (`DatePicker`, Documents › Expiry X04: 300 wide, "November ⌄" "2026 ⌄" menus, ‹ ›, only the month's days, today = accent text, picked = accent circle 32; footer **Today** only — Due is required, so no Clear (the product rule: Clear only where the field is optional; the board TN3 still shows Clear — leave it out)). Board TN3.
- Footer: Cancel (ghost) · **Add task** (primary). No note field.
- Empty fields → `FieldError` under each: "Write what needs to be done" / "Pick a due date" (TN2). The button is never disabled.
- On her own profile (TO2): title "Add a task", Task + Due only (no Who — it is hers).

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Tick | round tick on a card / row | done at once; leaves the column; toast "Task done" + Undo (5 s) | no (Undo) |
| Open a task | click a card / row | Task window | — |
| Mark done | Task window | closes; toast "Task done" + Undo | no |
| Save and mark done | Task window (fields) | saves the fields and marks done | no |
| Filter by assignee | Assignee control | ChoiceMenu; picked pill with × | — |
| Completed | bar | opens the Completed sub-view (trail goes back) | — |
| Add task | bar | Add task window → card lands, toast "Task added" | no |
| Move a due date | hover card → calendar button | Move to menu → toast "Moved to Wed 25"; logged; assignee notified | no |
| Open › | process line | the process page; back link "‹ Anna Miller" | — |

## Words
Every string state by state: `words.md`. Product strings:

| Where | Text |
|---|---|
| Bar | All tasks · Assignee: · Everyone · Completed · Add task |
| Columns | Overdue · Today · Tomorrow · This week · to Sun 29 · Nothing due |
| Card | after Welcome meeting · Only Anna can tick this |
| Coming up | Coming up · Next week · 30 Nov – 6 Dec · December · January 2027 · That’s everything planned for Anna. |
| Process line | Onboarding · 4 of 12 done · 3 overdue · Open › · Preboarding · starts Tue, 1 Dec · Offboarding · last day Fri, 18 Dec · finished Fri, 18 Dec |
| Header slot | Starts Tue, 1 Dec · Last day Fri, 18 Dec · Onboarding · 4 of 12 |
| Assignee menu | Assignee · Everyone · You · Search people |
| Filter left nothing | Nothing coming up for {first name}. |
| Completed | All tasks › Completed · 11 tasks · Task · From · Done by · Completed · This month · Nothing completed yet · Tasks show up here once they’re done. |
| Empty | No tasks for Anna · Tasks from onboarding, offboarding and documents show up here. |
| Error | We couldn’t load the tasks · Nothing is lost. Try again in a moment. · Try again |
| Task window | Due Tue, 24 Nov · 1 day late · Save and mark done · Mark done · {Anna} does this · Opens after {task} is done. · We couldn’t mark it done. Nothing is lost — try again. |
| Add task | Add a task for Anna · Add a task (own) · Task · What needs to be done · Who does it · Due · Pick a date · Cancel · Add task · Write what needs to be done · Pick a due date |
| Move to | Move to · Today · Tomorrow · Next Monday · Pick a date |
| Toasts (no period) | Task done · Undo · Task added · Moved to Wed 25 |
Counts: "1 overdue" / "3 overdue", "1 task" / "11 tasks". Dates: "Tue, 24 Nov" (weekday, comma); another year "18 Dec 2025"; column headers short "Wed 25". Coming up rows are drawn "Mon 30 Nov" — build them "Mon, 30 Nov" like every other weekday date.

## Values
Every element of every state with its token: `measurements/profile-tasks/*.md`; components cropped with values: `components/`. Main ones: columns gap 14, column 310 / radius 14 / padding 10 / `surface-subtle`; card radius 10, level 1, padding 10 12; row radius 12, padding 12 14; tick 20 (SPEC 13.11); buttons 36 (SPEC 13.2); status pills 24 (SPEC 13.4); menu radius 10, level 2, items 32 (SPEC 13.7); toast SPEC 13.7.

## Changes to SPEC
1. **Simple task / add-task window**: 520 wide, radius 24 (SPEC 13.7 says dialogs 400/560/800, radius 20) — the same frame as the approved "Request time off" window. Title 22/30 600 −0.015em.
2. **Process colours, product-wide**: preboarding = status in-progress (blue), onboarding = status approved (green), offboarding = leave **Bronze** (#FCE7BF fill, #5C3B06 text, #D99A2B icon) — Bronze used outside leave.
3. **Icons** added to the set in use: Login03 (onboarding), Logout03 (offboarding / last day), Hourglass (waiting), Tick02 (Completed, Mark done).
4. **Complete buttons carry a tick** before the label ("✓ Mark done", "✓ Save and mark done") — product rule.
5. **Scroll fade**: a box that scrolls inside fades at the bottom, 40 high, transparent → 80 % of its own background.
6. **Group labels** in lists: 12/16 500 tertiary, no pill; the year only for another year.
7. Profile header status slot (Starts / Last day / Onboarding · n of m) — extends the approved header spec.

## New components
- `ProcessLine` — kinds preboarding / onboarding / offboarding / finished; parts above. Also used on the process page header later.
- `TaskCard` — tick / face / hourglass slot; title; meta; states normal, late, waiting, just added (accent ring), hover (calendar button). Used here and on the Tasks page.
- `TaskRow` — the Coming up row; same slots.
- `TaskDialog` — the simple task window and the add-task window.

## Open questions
None — every decision above is Ulia's (27–30 Nov).

## Built
- **Where to see it:** a person's profile → Tasks. Code: `components/modules/tasks` (`ProfileTasksTab`, `ProcessLine`,
  `TaskCard`, `TaskRow`, `TaskBoard`, `TaskDialog`, `AddTaskDialog`, `MoveDueMenu`, `PeopleFilter`, `CompletedView`);
  the header slot in `UserDataHeader` / `headerStatus.ts`. Built 2026-11-30, walked 2026-11-30 and 2026-12-02.
- **Differs from the design:**
  - The column fade is the product's 24 px `ScrollFade` mask, not the 40 px overlay at 80 % — the overlay is an open
    question to you (the other scrolling boxes already use the mask).
  - A **hand-made task** (Add task) shows no source in Coming up or Completed and a check-list icon in its tile — the
    board draws none (open question).
  - A task **with no due date** goes to the end of Coming up under "No date" — the boards have no such task.
  - **Kinds the boards do not draw** are built in the same window from the task row's behaviour (G3, waiting on you):
    a document to upload (file + Upload, or "✓ Attach and mark done" for a to-do that asks for a file), a
    questionnaire (its form in the window), a signature ("Open to sign" → the signing screen), an acknowledgement
    ("✓ I have read it", with its material), an automation's approval (Decline · Approve). Material is listed under the
    description.
  - **"✓ Save and mark done"** saves the fields; saving them is what closes a fill-in task on the server, so its toast
    "Task done" has **no Undo** (only a tick is held with Undo).
  - The round tick on a card opens the window, instead of closing the task, when the task has something to fill,
    attach or answer.
  - **Header slot:** "Last day" is the Bronze pill now (it was the pending amber); "Off until …" stays the approved
    "Back {first working day}" (W14). Starts and Last day, like "Onboarding · 4 of 12", are shown **only** to whoever
    may see the person's processes, as TG14 says — before, everybody who saw the header saw them.
  - The Tasks tab shows to whoever may see the person's processes and to the person themself; anybody else has no tab
    (TO3). Somebody who is only the assignee of one task about a colleague does not get the tab either.
  - Coming up groups one month at a time ("January 2027", "February 2027"), as TO4 draws, not "January – February
    2027" as TG01 does.
- **Lifecycle package (FX-2, FX-3, 2026-12-16), landed:** the line before the start day is the onboarding line (green,
  "Onboarding · starts …"); there is no preboarding kind. While the person has no account it adds "{Her} tasks are on
  {her} link page", whose icon opens HR's read-only preview of the page rather than the joiner's own link — HR never
  holds the link unasked. Not walked yet.
- **Images of the real screen:** `built/` — PT-Tab at 1710 and 1440, Andrei's onboarding (2026-12-02, the demo company, signed in as its owner: the account line's own address is shown as `owner@example.com` in the picture).
- **Fixed by the walk (2026-12-02):** with a person picked in Assignee, ticking their last task emptied the pill
  ("Assignee:") and dropped "Nothing coming up for {name}." — the pick is kept now; the process line's "overdue" counted
  a task from its due day on, while the board does from the day after — both count only a task due before today.
