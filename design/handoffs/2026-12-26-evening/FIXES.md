# FIXES — package of 26 Dec 2026 (evening)

Everything Ulia decided on 26 Dec after the morning package: the errors / Undo / Logs audit with her answers, the soft time-off rules, the answers to your 19 questions, and the small drawings from your "Still to draw" list. The frames are as Ulia approved them.

## Rules that hold everywhere (new today in bold)
- Toasts have no period. US English. Sentence case. A line of one sentence has no period; several sentences keep theirs. Field errors never have one.
- **Dates with the weekday take a comma: "Fri, 4 Dec".** No year in the current year.
- **Never "for good".** "It’s deleted and can’t be undone" / job: "It’s deleted at every level and can’t be undone". Replace it in every string (A-17, A-17b).
- **"/" inserts a field, "@" mentions one person**, everywhere (package 5).
- **Character counter:** under the field, bottom right, 12/16 tertiary; left of a button if one stands there (package 6).
- **Toggle 36 × 22**, knob 18, 2 inside, on = accent, everywhere (package 4, SWA-Prefs).
- **One "Save your changes?" window** for every unsaved leave: "You have {n} unsaved changes" / Don’t save · Save (package 2, SG2a).
- **A flow's state is "Off"** (badge Off, button Turn on, strip "This flow is off. Changes apply once it’s turned on again"). "Paused" leaves flows.
- **A list with an Archived chip where everything is archived:** "No active {things}" / "All of them are archived", with the usual way to create one. "Yet" only when nothing was ever made.
- Buttons are never disabled. Every icon is Hugeicons, stroke 1.75. Error / empty states sit in the centre. Sentences use the preferred first name.

---

## § 0 Fix first
- **ER-1 (blocker).** Upload of a too-big file shows "Minified React error #441 …" in the file row. Never technical text; check the size when the file is added (A5 below, UP-Big-B).
- **ER-2 (blocker).** Home "Who's out" after Approve: "Minified React error #185" (update loop). Fix the loop; an error state never shows technical text.
- **ER-3.** A widget whose data failed shows its empty state ("No leave scheduled", "No agents or flows yet"). Never an empty state on a failure (HE-B).

## § A Errors, Undo, Logs audit (with Ulia's answers)
Full text: `ERRORS_LOGS_UNDO_UX_AUDIT_RESULT.md`.
- **A1 not enough days.** The box: "{n} days · {m} left"; the refusal sits in the box: "You have {m} days left. This request needs {n}". The empty-days hint shows once. Now part of § B (TO-Short-A, TO-Short-C).
- **A2 wrong address.** Show "We can't find this page" inside the app frame; buttons Go to home · Go back; no baseline under the illustration. "Ask an admin for access" loses its period.
- **A3 two people save the same Settings page.** Banner SC-A: "Somebody else saved this page. Your changes are kept below." Replaces "Reload and try again".
- **A4 the server answers nothing.** One error state everywhere: "We couldn’t load {thing}" / "Nothing is lost. Try again in a moment." / Try again — not "Check your connection.". After ~10 s show the error instead of a 15 s skeleton. Home with nothing loaded: one card (HE-B). Try again refetches the session and the company too.
- **A5 file over the limit.** UP-Big-B: "up to 20 MB each" under Drop more files; an over-limit file is caught when added: "Over 20 MB — not added"; fields stay live while uploading; Cancel closes at the first press.
- **A6 required fields.** "Add a work email" / "Add {field name}". Link every field error with `aria-describedby`; every field gets a label (Employee ID, Probation status, personal email, phone, nationality …). Unsaved changes: SG2a everywhere (replaces "Discard 3 changes?" and "Discard changes?").
- **B2 Inbox approve** has no Undo: the same Undo card as on Home, nobody told until it goes.
- **B3 Publish** gives "Published · View" with ×: make it "Published · Undo" (View may stay), no ×.
- **B4 flows.** State "Off" (see rules). Archive asks and has **no** Undo card. Empty list after archiving everything: "No active agents or flows" / "All of them are archived".
- **B5 Undo names.** Cards use the preferred first name ("Abby", not "Abigail"). **Undo cards sit above dialogs** (the Share window's dim blocks Undo today).
- **B6 several acts.** The card names the person and the thing: "Approved Kanya's time off", "Asked Anna for Passport" (final card comes with Notifications).
- **B7 keyboard.** The Undo card is reachable right after the act (or Alt+T), shows the focus ring and waits while focused.
- **B8 stale approve.** "{First name}'s request was already declined", the row refreshes; the status word is **Declined** (not Rejected); the Approve button locks at the first click.
- **C2 Logs search** covers the What text too; no horizontal cut at 1280.
- **C3 Log in as.** Line "Ulia Tykoon as Chantal Kromo"; no "Access refused" line for a permitted Log in as.
- **C4 opened log line.** "Field · before → after" in plain words, one row per field; long values wrap; empty = "—"; technical details under "Details". Salary: "Salary · 6,170 € → 5,600 € a month (−9.2%) from 26 Dec · Correction".
- **C5 log export** in the company's time zone, zone in the header; fill the Changes column.
- **C7 deleted person.** Delete profile window = DP-A. In the log lines about the person, replace their personal values with "Removed with the person's data" (grey, once). How the person's name shows in Logs waits for Ulia's Logs design. Deletion line: "Deleted {Full name}'s profile · 17 fields, 2 balances, …" (no zeros, no JSON).
- Accessibility found on the way: sidebar `<ul>` with `role=presentation` children; Logs rows with `aria-expanded`; profile tabs' `aria-controls` to a missing panel; nested interactive in profile edit; other-month days 2.72:1 in Request time off (fine only if they can't be picked).

## § B Time off — a broken rule (package 1)
- Policy field `ruleBreaks: ASK_ANYWAY | STOP`, **default ASK_ANYWAY** for new, template and existing policies. Wizard › Requests first row; policy page Requests sentence.
- ASK_ANYWAY: the request is accepted and stores each broken rule (rule, limit, actual); shown to the person (red lines, "Request anyway") and to every approver ("Against the policy", Approve anyway only).
- Covered refusals: INSUFFICIENT_BALANCE(_ACROSS_PERIODS), NOT_YET_ELIGIBLE, NOTICE_PERIOD_NOT_MET, MIN_DURATION_NOT_MET, MAX_DURATION_EXCEEDED, MIN_GAP_NOT_MET, PAST_REQUEST_NOT_ALLOWED, PAST_LIMIT_EXCEEDED. Everything else is still refused.
- No auto-approve when flagged: it goes to the manager, else admins with PEOPLE.TIME_OFF MANAGE.
- Waiting on you card: the against-policy line wins over any other note.
- Full spec and words: `1-time-off-rules/screens/spec.md`.

## § C Answers to your 19 questions (A-codes)
| # | Decision |
|---|---|
| A-1 | As built: the right on the place is enough to add a person to it. |
| A-2 | Nobody is told when they become a team lead or department head — remove that notice. |
| A-3 | When the manager changes, tell the employee **and the new manager**. |
| A-4 | Webhooks also send department, team, office and legal entity changes. |
| A-5 | Re-hire asks how much earlier service counts (Q26-05b/05c, package 3). |
| A-6 | Log in as: only the System Owner and an Admin, for the start. An Admin sees nothing beyond their own rights. The right can't be turned on for any other role. |
| A-7 | Keep the different accrual results; the balance history shows where the number comes from. |
| A-8 | Adjust below the policy's floor: warn, still allow — "This goes {n} days below what the policy allows. You can still save it". |
| A-9 | As built: moved days that expired come back on cancel and don't expire again. |
| A-10 | "Recent hires" = started in the last 30 days. |
| A-11 | As built: Unarchive shows the automations that stayed off. |
| A-12 | The Handbook section card gets the Manage hub menu: rename, icon, who sees it, divider, Delete section. |
| A-13 | Fields in tasks and bulk edit as on the profile (Q26-13b). |
| A-14 | "Clear" right after button fields, accent text, only once something is picked (Q26-14a). |
| A-15 | The calendar icon on a copy of a country calendar; the flag means noddo keeps it by the law. |
| A-16 | As built: "Your data" in My preferences (Q26-16). |
| A-17 / 17b | Never "for good" — see rules. |
| A-18 | noddo templates are placeholders for now. |
| A-19 | Title "Drafts that follow the law"; the amber limit note (Q26-19c). |

## § D Small drawings (packages 4–6)
- **Link page** backend: template fields (message + signed by, first-day plan, who you'll meet, each on/off), copied to the process; DTO returns only what is on, people with name + role only; fields in the message and Lifecycle task descriptions; resend link; LK21/LK24 picks saved to the profile. Spec: package 4.
- **Fields with "/"** in Forms › Send and Documents › Request from several people, filled in per person; Agents & flows to "/"; empty-field rules (never a text with a hole). Spec: package 5.
- **Toggle 36 × 22** in `components/desact/switch.tsx`.
- **Counter** position everywhere; Public profile About moves.
- **Home Time off widget without a policy** (HT1–HT3) and **Calendar** "5 days" + holiday card on hover (CU1, CH1). Spec: package 6.

## § E New and changed screens
| Package | Frames | Spec |
|---|---|---|
| 1-time-off-rules | FX-1, FX-2, FX-3, TO-Short-A, TO-Short-C, TO-Short-E, FX-4 … FX-8, WO-A | 1-time-off-rules/screens/spec.md |
| 2-errors-and-undo | UP-Big-B, HE-B, SC-A, SG2a-TwoButtons, DP-A | 2-errors-and-undo/screens/spec.md |
| 3-answers-26-dec | Q26-05b, Q26-05c, Q26-13b, Q26-14a, Q26-16, Q26-19c | 3-answers-26-dec/screens/spec.md |
| 4-lifecycle-link-page | LK1 … LK21, LK23 … LK25, SWA-Prefs | 4-lifecycle-link-page/screens/spec.md |
| 5-fields-with-slash | PH1, PH2, PH8, PH9, PH12, PH3, PH4, PH10, PH11, PH13, A05, S1, S1b, S1c, S9e, G4 | 5-fields-with-slash/screens/spec.md |
| 6-home-calendar-counter | HT1, HT2, HT3, CU1, CH1, US2 … UZ1 | 6-home-calendar-counter/screens/spec.md |

## § F Not in this package
- Logs: how a deleted person shows, and the whole Logs redesign (Ulia hasn't designed Logs yet).
- Inbox marking for against-policy requests, the Undo card that names the act, the "could not load" family: with the Notifications design.
- First-login welcome screens and first-time hints, Integrations: not approved yet.
- A4 with a real server stop: needs your machine (Q-C).
