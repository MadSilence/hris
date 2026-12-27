# UX audit result — errors, Undo, Logs (26 Dec 2026)

This answers `design/briefs/ERRORS_LOGS_UNDO_UX_AUDIT.md`, the brief you gave Ulia. Put it beside the brief.

_Brought up to date with Ulia's answers of 26 Dec evening. The screens she drew for it are in `2-errors-and-undo/`. Where this file and a spec differ, the spec wins._

## How it was checked
- **Machine:** live sandbox (local-sandbox.noddo.so, demo company), on 25–26 Dec. Your second machine was not ready, so A4 is still open (see the end).
- **Roles:**
  - Ulia as **System Owner**;
  - **Elena Moreno** (Manager), through *Log in as*;
  - **Chantal Kromo** (Manager, has reports), through *Log in as*;
  - an **employee**, through *Log in as*.
- **Sizes:** 1710×1112, 1470×956, 1440×900, 1280×800, and 390×844 for the phone pass.
- **Method:**
  - Nielsen's ten heuristics (H1–H10);
  - a live walk of each journey as a real user;
  - WCAG 2.1 AA checks: contrast computed from the tokens, keyboard only, live regions read from the DOM.
- **Rules held to:** `rules/ACTIONS_AND_MENUS.md` § 8 (Undo), `SPEC.md` § 13.7 (toasts), the voice & tone guide (§ 5.4, as of 22 Dec: a line of one sentence has no period), and Ulia's boards.
- **Severity:** *blocker*, *fix now* or *after the MVP*.

**Score:** 6.5/10 overall. Most journeys reach the goal. What costs points:
- two blockers (raw React error text after Approve and after a too-big upload);
- Undo that isn't the same act everywhere (Inbox, Publish, Archive);
- Logs: hard to use on a laptop and broken on a phone.

---

## A. When something goes wrong

### A1 — more days than the balance · employee (Aino Nieminen, via Log in as) · FIX NOW
- **Steps:** Time off → Request time off → pick 4 Jan–26 Feb (40 working days, 25 left) → *Request 40 days*.
- **Kept:** the window stays open with the dates picked. Pass.
- **Wrong (1):** the balance box shows **"−40 working days"** next to a red **"−15 days"**. Two minus numbers, nothing says which is which. *(H2)*
- **Wrong (2):** the error comes at the bottom of the window, far from the dates, and says only "There is not enough balance left for these dates." *(H9)*
- **Wrong (3):** with nothing picked, "Pick the days on the calendar" shows twice, as the hint and as the error. *(H8)*
- **Fix (drawn and approved, `1-time-off-rules`):**
  - The refusal sits in the red balance box: "You have 25 days left. This request needs 40".
  - What happens next depends on the policy's new switch: "Stop the request" or "They can still ask" (Request anyway; the approver sees "Against the policy").
  - The empty-days hint shows once.
- **Severity:** fix now.

### A2 — a wrong address · employee and System Owner · FIX NOW
- **Steps:** open `/this-does-not-exist`.
- **Wrong (1):** "We can't find this page" is shown **without the app frame** (no sidebar). *(H3)*
- **Wrong (2):** "This page is private" (C8) does keep the menu. The two answers don't look like one family.
- **Wrong (3):** the buttons are *Go to home* and *Search*. Ulia decided on 19 Nov: *Go to home* (primary) and *Go back* (secondary). *(H4)*
- **Wrong (4):** the illustration has the baseline line. Rule of 16 Dec: no line here.
- **Walked as the employee (Aino):** a colleague's page she may not see (`/people/{Abby}/salary`) silently opens Abby's Public profile instead. Logs as Aino: "This page is private", with the menu and *Go to home* · *Go back*. Pass; "Ask an admin for access." loses its period (one sentence).
- **Fix:** show it inside the app frame; *Go back* instead of *Search*; drop the baseline.
- **Severity:** fix now.
- **"Office not found" three times:** approved by Ulia as NF-1 (package of 26 Dec morning, `1-settings/ONF2-TrailOnly`).

### A3 — two windows on hub settings · System Owner · PASS
- Both changes are kept, because each switch saved on its own.
- **Changes with the 26 Dec package:** Manage hub › Settings saves only with *Save* (`HB-UX-SaveRow`), so the conflict case becomes real. Drawn and approved: **SC-A** — a Mist banner above the card: "Somebody else saved this page. Your changes are kept below." (two sentences, both periods stay). Replaces "Reload and try again".

### A4 — the server answers nothing · any · FIX NOW (simulated)
Every `/api/` call was made to fail in the browser. Saves made through server actions were not cut off this way, so a real stop still needs your machine.
- **People:** a skeleton for about **15 seconds** with no word. Then "We couldn't load the list / Nothing is lost. Try again in a moment. / Try again". *(H1)*
- **Home:**
  - Each widget says "Couldn't load requests / **Check your connection.**", which points at the person's network when it is our server. *(H9)*
  - Some widgets drop the second line.
  - **Who's out says "No leave scheduled" and Agents & flows says "No agents or flows yet" when they simply didn't load.** *(H1)*
- **Fix:**
  - One error state everywhere: "We couldn't load {thing}" / "Nothing is lost. Try again in a moment." / Try again.
  - Home with nothing loaded: one card, **HE-B** (drawn and approved): "We couldn't load your home". One widget failing alone keeps its own card.
  - A widget never shows an empty state when its data failed.
  - After ~10 s of loading, show the error state.
  - *Try again* refetches the session and the company too.
- **Severity:** fix now.

### A5 — a file too large · System Owner · BLOCKER
- **Steps:** Aino's profile → Documents → Upload files → a 60 MB PDF → Upload.
- **Wrong (1):** nothing names the limit before the upload. *(H5)*
- **Wrong (2):** while uploading, Folder, Valid until and the switch are greyed out (never disabled).
- **Wrong (3):** the row shows **"Minified React error #441 …"**. *(H9)*
- **Wrong (4):** Cancel after the failure didn't close the window at first try.
- **Fix (drawn and approved, UP-Big-B):** "up to 20 MB each" under Drop more files; the size is checked when the file is added: "Over 20 MB — not added"; fields stay live; never technical text.
- **Severity:** blocker.

### A6 — several required fields empty · System Owner · PASS with two accessibility fixes
- Each field says so, shows the old value with Undo, focus moves to the first one, the bar says "3 changes". Pass.
- **Words (approved):** "Add a work email"; any other field "Add {field name}". Field errors never end with a period.
- **Accessibility:** link every field error with `aria-describedby`; every field gets a `<label for>` or `aria-label` (Employee ID, Probation status, personal email, phone, nationality and others have none).
- **Unsaved changes (decided by Ulia):** one window everywhere, **SG2a** — "Save your changes?" / "You have {n} unsaved changes" / Don’t save · Save; × keeps editing. It replaces both live wordings.
- **Severity:** fix now.

---

## B. Undo

### B1 — approve on Home, Undo, approve and wait · Manager · PASS

### B2 — the same approval from the Inbox · Manager · FIX NOW
- No Undo card at all; the employee is told at once. *(H3, H4)*
- **Fix:** the same Undo card as on Home, nobody told until it goes.

### B3 — publish, unpublish · System Owner · FIX NOW
- Publish gives "Published · View" with a ×, no Undo; Unpublish gives "Unpublished · Undo", no ×. *(H3, H4)*
- **Fix:** "Published · Undo" (View may stay), no ×.

### B4 — flow on, off, archive · System Owner
- **Turn on:** pass.
- **Turn off — decided by Ulia: the state is "Off".** Badge "Off", strip "This flow is off. Changes apply once it’s turned on again", card "Flow turned off · Undo", button "Turn on". "Paused" leaves flows. After the MVP.
- **Archive** asks first and then also shows "Flow archived · Undo". **Fix:** ask and no Undo, as decided. Fix now.
- **After archiving everything — decided by Ulia, for every list with an Archived chip:** "No active {things}" (here "No active agents or flows") / "All of them are archived", with the usual way to create one. "Yet" only when nothing was ever made. After the MVP.

### B5 — ask for a document, Undo · System Owner · PASS, one name fix
- **Fix:** sentences use the preferred first name ("Abby", not "Abigail"). Fix now.
- Removing someone from a shared report: the card sits **under the Share window's dim**, so Undo can't be clicked. **Fix:** Undo cards sit above dialogs. Fix now.

### B6 — several acts quickly · System Owner · FIX NOW
- Two cards read exactly the same. **Fix:** the card names the person and the thing: "Approved Kanya's time off", "Asked Anna for Passport". Ulia draws the final card with the Notifications design; until then use these words.

### B7 — Undo with Tab only · Manager · FIX NOW
- 15 presses never reach Undo. **Fix:** reachable right after the act (or Alt+T), focus ring, waits while focused.

### B8 — approve what somebody else declined · Manager · FIX NOW
- Raw server text; the row says "Rejected" while the button said "Decline".
- **Fix:** "{First name}'s request was already declined", the row refreshes, the status word is **Declined**; the Approve button locks at the first click.

### Found on the way — BLOCKER
- Home as a manager, right after Approve: "Who's out" showed **"Minified React error #185"**. **Fix:** the update loop; an error state never shows technical text.

---

## C. Logs (Settings › Logs)
Ulia hasn't designed Logs yet; the redesign waits for her.

### C1 — reading lines · AFTER THE MVP
- "Session extended" lines drown the real acts; long text under the title. **Fix:** logins and sessions hidden by default with "Show them"; no description under the title.

### C2 — three questions · FIX NOW (minimum)
- Search finds names and objects but not what was done. **Fix:** search covers the What text too.
- The table is cut on the right at 1280. **Fix now:** no horizontal cut. After the MVP: one search plus one Filter.
- Phone: after the MVP.

### C3 — Log in as · FIX NOW
- **Fix:** the line reads "Ulia Tykoon as Chantal Kromo"; no "Access refused · Security" line for a permitted Log in as.

### C4 — an opened line · FIX NOW
- **Fix:** "Field · before → after" in plain words, one row per field; long values wrap; empty = "—"; technical details under "Details". Salary: "Salary · 6,170 € → 5,600 € a month (−9.2%) from 26 Dec · Correction".
- "Changes saved" has a ×, Undo cards don't — toasts should look like one family.

### C5 — export with a filter on · FIX NOW
- **Fix:** the company's time zone in the file, with the zone in the header ("When (Europe/Berlin)"); fill the Changes column.

### C6 — nothing found · PASS

### C7 — a deleted person · FIX NOW (privacy)
- **The window "Delete profile" — drawn and approved: DP-A.** Title "Delete {Full name}?", "This can’t be undone. These go with the profile:", one line per thing that exists with its Hugeicons icon, no zeros, no internal words; Cancel · Delete profile. After: "{Full name} deleted", no Undo.
- **Logs after the deletion:** the lines still show her name and her personal data in full.
- **Fix:**
  - every log line about the person keeps the act but replaces their personal values with "Removed with the person's data" (shown once, grey, not crossed out, not repeated after an arrow);
  - how the person's name shows in "About whom" waits for Ulia's Logs design;
  - the deletion line reads "Deleted {Full name}'s profile · 17 fields, 2 balances, 1 salary change, 1 job history entry" (no zeros, no JSON).

### C8 — Manager opens Logs · PASS

---

## Last pass
- **Keyboard:** the Undo card is not reachable (B7).
- **Screen reader:** toaster `aria-live="polite"` — pass; field errors not linked, several fields without a name (A6).
- **Contrast:** `--text-tertiary` 5.3:1, `--text-secondary` 9.4:1 — pass.
- **axe-core 4.10:** sidebar `<ul>` with `role=presentation` children (serious); Logs rows with `aria-expanded` (serious) and 4.27:1 description text; profile tabs' `aria-controls` to a missing panel (critical); profile edit: 10 inputs without a label (critical) and a nested interactive control; Request time off: other-month days 2.72:1 (fine only if they can't be picked).
- **Phone:** 404 fits; Logs breaks (C2); check the Undo card fits within 16 of each edge at 390.
- **One voice:** the React errors, "Only pending requests can be canceled, approved or rejected", "Access refused", `TIME_OFF_REQUEST_APPROVED`, "Reload and try again" all go. A one-sentence line has no period ("It may have been deleted", "All changes are saved").

## Questions
- **Q-C.** A4: when can you stop the server for 10 minutes so that A4 and the empty-names-after-outage case can be walked?

## Not tested, and why
- B2 on the calendar: the calendar has no approve.
- Screen reader: from the DOM and axe, not VoiceOver.
- A4 with a real server stop.

## Cleanup
- B4: test flow "Work anniversary", in Agents & flows › Archived.
- C4: Aino Nieminen's emergency contact comment "Call after 18:00 on weekdays."; two Correction lines in her salary history (6,170 → 5,600 → 6,170).
- B5: Ulia's copy of "Headcount by month" in Reports › Mine.
- C7: the sample person Anh Hoang was deleted (with Ulia's yes).
