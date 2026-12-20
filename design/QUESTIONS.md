# Open questions — design and code

Only open questions. When one is answered, delete it and write the answer where it lives (the
screen's spec, the package, or the owner's rules). The format is in `HANDOFF.md` § "Questions".

> **2026-12-15:** answered by Ulia the same afternoon (`handoffs/2026-12-15-answers-from-design/ANSWERS-2026-12-15.md`);
> what she skipped stays as built. Q-61 is still waited for in the next package.


## Q-15 — Terms as a line instead of a checkbox · sign-in-registration · from designers · 2026-11-13
B1 has "By continuing, you agree to the Terms and the Privacy policy." under the three ways in; Notion had a checkbox (which Google/Microsoft skipped anyway).
Recommended: the line. Legal should confirm an explicit checkbox isn't required for our EU markets.
**Blocks:** nothing

## Q-44 — The Templates round: templates are written in noddo, not uploaded · documents templates · from code · 2026-11-18
The owner decided on 2026-11-18 that a document template is **a document written in noddo's own editor** (the
company hub's TipTap editor), not an uploaded Word file. Its text carries **field chips** from the attribute
vocabulary and **signature blocks** where each signer signs. It has versions, and every generated document remembers
the version it was made from. The PDF is made from it in the company's style. A DOCX is only imported (converted
into the editor) or exported. The AI drafts a template, proposes edits as changes to blocks and finds what is missing,
and a person publishes.
The brief for the Templates round follows this; the drawn screens already fit it ("who signs" and "time to sign" come
from the template).
**Blocks:** the Templates round's drawing only

## Q-61 — The nine presets and `--band-tint` in the package · system · from code · 2026-11-19
You accepted both for the next package version, under the name `--band-tint` (DQ-13). No package since carries
them in `tokens.css` / `tokens.json`; seven of the nine presets are still derived in code.
Recommended: put them into the next package version.
**Blocks:** nothing

## Q-71 — Left over from your answers of 20 Nov · time off · from code · 2026-11-20
Everything else in `handoffs/2026-11-20-answers-to-design/ANSWERS-2026-11-20.md` is answered. You deferred to your own
rounds: where the time-off policy settings live (AQ-14, the policy-settings round); the length unit on the pill against
the card, and holiday names in the month view (the time-off round).
**Blocks:** nothing

## Q-84 — Built from your package of 15 Dec; questions back · forms-*, agents-flows-archive · from code · 2026-12-15
Taken in: `handoffs/2026-12-15-forms-additions/`, `handoffs/2026-12-15-fixes/`. Each has a default we built.
1. **The header picture while it uploads** — the spec says a spinner and the file's name, the measurements show a
   progress bar. Recommended: the spinner (what is built); a bar only if large pictures turn out slow.
2. **Sent, emptied by a filter alone** (Open / Closed, no search) — no words in the package. Built: "Nothing sent
   here" / "Pick another filter." Recommended: keep, or give us yours.
3. **The archived badge in the editor** — built as the product's status badge "Archived" (grey). Recommended: keep;
   say if you meant another look.
4. **Agents & flows, Mine** — the chip counts only the reader's own archive; All counts the company's. Recommended:
   keep (the chip's number matches what pressing it shows).
**Blocks:** nothing — defaults above until answered

## Q-85 — A form's copy made by Edit form · flow-send-a-form, lifecycle templates · from code · 2026-12-15
Edit form makes a copy only one place uses. The answers do not say where else the copy shows. Built: the copy is
not on the Forms page nor in any form picker; it shows only in the flow or template that owns it, and goes to the
archive when that flow or template stops naming it, or is archived or deleted (its sendings and answers stay in Sent).
The copy belongs to the whole flow or template, not to one step or task: two steps of one flow editing the same form
share one copy. Recommended: keep both; say if the Forms page should list a copy, say with "Used by {flow}", or if each
step needs a copy of its own.
**Blocks:** nothing — built as above until answered


## Q-89 — Starting an offboarding records the last day: is that the termination? · lifecycle-start-process (SQ14) · from code · 2026-12-16
A last day today comes only from End employment, which also records the reason and schedules access ending.
Recommended: when the person has no termination, Start opens End employment with the date filled, then starts the
offboarding — the date is never written bare.
**Blocks:** offboarding started from the Lifecycle page

## Q-90 — Comments on tasks disappear · lifecycle-process-page, lifecycle-link-page · from code · 2026-12-16
Comments lived on the process page and the joiner's page; the new frames have none and "Ask a question" goes.
Recommended: comments leave the product's screens; what was written stays in the data until a later clean-up.
**Blocks:** nothing — built as recommended unless answered

## Q-91 — Template editor without the list view and Preview · lifecycle-template-editor · from code · 2026-12-16
The list was kept as the keyboard and screen-reader way to edit a template; Preview showed the joiner's side.
Recommended: the grid is fully keyboard-operable (Tab through cards, Enter opens, move with the window's fields
instead of drag), so the list can go; Preview goes, the link page's own preview from the process page covers it.
**Blocks:** nothing — built as recommended unless answered

## Q-92 — The Mentor: labels and details · template editor, start, process page · from code · 2026-12-16
(1) Most process-page frames label the row "Buddy"; only MN-3 says "Mentor". Recommended: "Mentor" everywhere.
(2) The noddo templates name "IT" and "a buddy". Recommended: the buddy is the Mentor; IT is a "Somebody named" row
the company fills in. (3) With no mentor and "give them to the onboarding manager", a mentor added later takes those
tasks over. Recommended: yes. (4) Changing the mentor after start — recommended "Change mentor" in the process menu;
a mentor who leaves is treated like any leaver (PL-1).
**Blocks:** nothing — built as recommended unless answered

## Q-93 — What the link page holds, and its missing states · lifecycle-link-page, lifecycle-emails · from code · 2026-12-16
(1) Only the joiner's own tasks due before day 1, matching the "On the link page" chip. (2) PB9 says "everything left
before your first day" — but the account opens on day 1; recommended "everything left is waiting for you there".
(3) Not drawn: a dead link (canceled or finished process, or an unknown link) — recommended the PB8-error picture with
no Try again and "Ask {company} for a new link"; zero tasks before day 1 — recommended no welcome email and the all-done
picture. (4) The reminder when the first task has no date counts from the start date. (5) The emails when the person's
first name or the company's name is missing — the plain greeting.
**Blocks:** nothing — built as recommended unless answered

## Q-94 — The Home block's numbers · lifecycle-home-block · from code · 2026-12-16
"{done} of {total}" counts the person's own tasks; "Week {n}" counts from the start date; before the start the block
says "Starts {d Mon}"; a block that fails to load is hidden rather than showing an error; every count is plural-aware.
**Blocks:** nothing — built as recommended unless answered

## Q-95 — Who moves dates and people, and what Move tasks moves · lifecycle-process-page · from code · 2026-12-16
(1) "Whoever runs the process" may change Due and Who does it: recommended the onboarding manager and whoever may
manage the person's processes, as now; never the assignee. (2) Move tasks shifts every open task by the number of days
the date moved, except hand-set dates, then applies the day-off rule. (3) Cancel task has no confirmation in the
frames: recommended a toast with Undo, as elsewhere.
**Blocks:** nothing — built as recommended unless answered

## Q-96 — Defaults for a new company · lifecycle-page · from code · 2026-12-16
(1) The Manager role sees their reports' processes (MV-1) — today it has no Lifecycle right at all; recommended yes, by
default. (2) Standard onboarding and Standard offboarding are created at registration, the other noddo templates are
offered in Add template.
**Blocks:** nothing — built as recommended unless answered

## Q-97 — Finished, canceled, delete · lifecycle-page, lifecycle-process-page · from code · 2026-12-16
Finished holds finished and canceled processes; one whose start partly failed stays in Ongoing with its warning;
Delete (with what it removes) stays in the process menu now that Archive is gone.
**Blocks:** nothing — built as recommended unless answered

## Q-98 — Small contradictions in the specs · lifecycle-* · from code · 2026-12-16
- Template editor T5 says "Not saved · 1 task to finish", T-15 says drafts are saved — recommended: saved, "1 draft task".
- S9 offers Delete on a template in use — recommended: no Delete, as T5 says.
- TA-4 "Not used" vs "Not used yet" — recommended "Not used yet".
- T4–T6 draw a questionnaire draft with its own questions; a questionnaire sends one of the company's forms —
  recommended: the draft's reason is "Pick a form".
- The questionnaire's copy "only this task uses" — built per template (Q-85); recommended "Only this template uses the
  copy".
- A chat-drafted template is created when opened in the editor; S7's "Save template" — recommended: dropped.
- Start onboarding uses Login03, already "Log in as" in the same menu — recommended another icon, Ulia's pick.
- Not drawn, built with the product's standard states: start window with no template or no person found, the Templates
  tab and Finished list loading / error / no results, a 60-character name on the process page, a waiting task, the
  menu of a finished process.
- Design-system exceptions to record: pill buttons on the public link page (SPEC says no pills); the "On the link page"
  chip in the in-progress status colours given a token of its own; the amber chip and bar outside the tokens.
**Blocks:** nothing — built as recommended unless answered

## Q-99 — Appearance Save: which build was checked · system (AP-S) · from code · 2026-12-16
The committed code already keeps "Saving…" at least half a second, ignores a second click, keeps the width and settles
back after four seconds. "Under 0.2 s" and "stays for good" look like an older build. AP-S1, S2 and S4 are fixed in this
round; please re-check S3 on the next build.
**Blocks:** nothing

## Q-100 — Fields the new Personal info has no place or no data for · personal-info-sections · from code · 2026-12-16
(1) No place in the frames: preferred name, gender, the holiday calendar, time off policies — recommended preferred name
and gender in Personal, calendar and policies only on the Time off tab. (2) No data today: notice period, login method,
emergency contact email and comment, certificates with "valid until", training, T-shirt size, dietary needs —
recommended seeded fields in their sections, login method read from how the person logs in. (3) Personal, Payroll,
Bank details and Qualifications become noddo's own sections in every company; the company's other groups follow them.
**Blocks:** nothing — built as recommended unless answered

## Q-101 — Required, Cancel and leaving · personal-info-sections, public-profile-edit · from code · 2026-12-16
(1) The star means "cannot be cleared": a new hire with no team or manager yet can still be saved. (2) Cancel asks
"Discard N changes?"; leaving the tab with changes still asks "Save your changes?", as every other form.
**Blocks:** nothing — built as recommended unless answered

## Q-102 — Who sees what on Personal info · personal-info-sections, personal-info-states · from code · 2026-12-16
(1) The bank eye is shown only to a reader allowed to see the numbers; others see the masked value with no eye.
(2) "Last salary review" is shown only to a reader who may see salary — otherwise the row is not drawn.
(3) Probation status: In progress before the end date, Passed after; nothing records a failed probation yet.
**Blocks:** nothing — built as recommended unless answered

## Q-103 — Employment details · personal-info-employment · from code · 2026-12-16
(1) Remove last day is not offered after the last day — Re-hire covers it. (2) Set to inactive still means the
person can no longer log in. (3) A planned employment can change everything the New employment window holds, in one
dated row. (4) Position history (job changes inside one employment) leaves Personal info; its data stays for reports.
(5) Re-hire picks several teams.
**Blocks:** nothing — built as recommended unless answered

## Q-104 — Public profile details · public-profile-page, public-profile-edit, people-by-skill · from code · 2026-12-16
(1) One "Show my birthday" switch covers Home and the profile; day and month only. (2) Skill counts (menu, Search)
count only the people the reader may see. (3) About written before the 160 limit is shown whole and cut on the next
edit. (4) Nomad shows no local time; emails and schedules keep the person's last zone. (5) A recording is shown on an
inactive person's profile and deleted with the person.
**Blocks:** nothing — built as recommended unless answered

## Q-105 — Not drawn · search-go-to, personal-info-sections · from code · 2026-12-16
(1) Settings pages in Search "Go to" have no sidebar icon of their own — recommended the Settings icon. (2) Field kinds
in the spec that do not exist yet — Date and time, Status, File: recommended File (from Documents storage) now, Date and
time and Status when a company asks; "Hidden value" is today's sensitive flag.
**Blocks:** nothing — built as recommended unless answered

## Q-106 — What the Lifecycle walk met that no frame draws · lifecycle-* · from a walk · 2026-12-16
(1) A line manager with no process: "Nothing here for you — You don’t manage any process and have no tasks in one.",
with Show all. (2) Copy link where the browser refuses the clipboard: a window with the link selected to copy by hand.
(3) A person archived by hand has no last day: the row says "Mentor · left" and the pill "Left", without a date.
(4) A finished process that had no tasks shows "0 of 0" on its card — recommended: no progress line at all.
**Blocks:** nothing — built as recommended unless answered

## Q-107 — Built from the Profile package; questions back · personal-info-*, public-profile-* · from code · 2026-12-17
(1) Pay schedule is shown as text, not a select: there is nothing per person to set. (2) Education's second line is two
stored fields, Degree and Field of study, drawn as one line. (3) Tax ID and Years of experience are in no frame —
placed at the end of Payroll and of Training. (4) The Employment windows' measurements say fields 44, the spec says
40 — built 40. (5) Public profile with no access: the product-wide "no access" page and header are kept, not the drawn
"Not available to you" without a header. (6) Working hours show "09:00" in the product's time format; drawn "9:00".
(7) "Fill in profile" is the standard button, not a pill. (8) A link refused by the server marks every other link red
too — it does not say which one. (9) No "Account currency" field exists for Bank details, and no File kind for "Right to
work document". (10) Remove last day is not offered after the last day; Set to inactive on the ended card has no
confirmation, while the header's ⋯ item keeps its confirm.
**Blocks:** nothing — built as recommended unless answered

## Q-108 — Why two things on My preferences are built our way · my-preferences · from code · 2026-12-18
Petr's answers to the package: personal date / time format and week start, one delegate with no dates, and "Show the
year too" are built as you drew them. Two are kept as the product has them, and this is why.
**Notifications (MP07, MP08).** The rule is "what asks you to act cannot be muted". A category whose every
notification waits for the person's own action — today Tasks — has no switch, in the app or by email: a muted task
is a task nobody does, and the person who gave it never learns it was not seen. So Tasks reads "Always on" like
System. Categories that only tell (Company news, Policies, Org changes) keep both switches, and a mixed one
(Approvals, Documents) keeps its switches for the telling half while the asking half still arrives. Asked of you:
redraw MP07 with Tasks as "Always on"; if you want the row to say why, give us the words.
**Password (MP27–MP30).** The rule is length only: 12 to 72 characters, and not a password from the list of leaked
ones. No capital / number / symbol rule — it makes passwords harder to remember and no harder to guess, and current
guidance (NIST) says not to ask for it. So the tick list has one line, "At least 12 characters". "Not a leaked
password" cannot be ticked while typing — only the server knows — so it stays an error under the field on Save.
The line is grey while the field is empty, **red while what is typed is too short, as you drew it**, and green once met.
Asked of you: redraw the rule list with the one line.
**Blocks:** nothing — built this way

## Q-109 — Built from the My preferences package; questions back · my-preferences · from code · 2026-12-18
(1) "Remove password" has a question of its own, Q-110. (2) Time zone: the built field lists offsets with city names found by typing
and shows the offset when closed; the frame shows "Vilnius, UTC+02:00". Keep ours or draw the list you want? (3) The
delegate list does not show "· on leave until 4 Jan" yet — it needs a new read; say if it matters for the first
release. (4) Apple Calendar's steps were missing from `words.md` — we wrote them (see the spec's "Built"); correct
them if needed. (5) `words.md` MP18 is cut off at "…six-digit code i". (6) The sample link in the frames carries the
person's name and a five-character secret; the real link is a long secret with no name. (7) An
Admin can now choose a delegate for another person: "Choose delegate" in the profile's ⋯ menu opens a small window with
one person field (*Who decides for Anna*). No frame draws it — draw it if ours is wrong.
**Blocks:** nothing — built as recommended unless answered

## Q-110 — "Remove password": keep it, and where · my-preferences · from code · 2026-12-18
The product has two password actions and the frames draw one. **"Change password"** replaces the password with a new
one; the person still logs in with a password. **"Remove password"** leaves the account with none: from then on they
log in only with Google, Microsoft or the company's single sign-on. It shows only while one of those is connected, so
nobody can lock themselves out, and "Set a password" brings a password back.
(a) **Keep it** — recommended: somebody who always logs in with Google has one secret less to leak. Then please draw
where it lives and how quiet it is (today: a button beside "Change password"), and whether it asks first — today it
asks only to confirm it is you. (b) **Remove it from the product** — one action less on the sheet, and everybody who
ever set a password keeps one.
**Blocks:** nothing — kept as it is until you answer (the owners' copy: `NEED_TO_DISCUSS.md` § 104)

## Q-111 — Three small rules the windows and Documents lack · all windows, documents-section · from code · 2026-12-18
**(1) Window widths.** Windows are set by hand at some fifteen widths (400, 448, 512, 520, 560, 576, 600, 640, 672, 680,
760, 780, 800, 960 …). Recommended: five sizes — 400 a confirmation, 520 a simple form, 640 two columns, 800 a picker,
960 a gallery or a preview — and each window moves to the nearest, except the ones you drew at their own width. Say
yes, or give your sizes. **(2) The ✕ in the corner.** Some windows have it and some do not, with no rule. Recommended:
every window has it, except one whose footer already has Cancel. **(3) A long document name beside its status chip** is
cut short in a narrow column. Recommended: the chip goes under the name; the other way is an icon with a tooltip.
**Blocks:** nothing — left as it is until you answer
