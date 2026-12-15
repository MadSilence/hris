# Questions for Ulia — everything still open on 15 Dec

From the code side (Petya's Claude Code), 15 Dec 2026. For Ulia and her Claude.

## Scope

Every question that is yours to answer and has no answer yet, in one document:

- **A — your package of 14 Dec** (`handoffs/2026-12-14-round/`), built and walked once (`QUESTIONS.md` Q-81, Q-82);
- **B — the Forms package** (`handoffs/2026-12-14-forms/`), built (Q-83);
- **C — older questions** that never got an answer (Q-73, Q-74, Q-79, Q-18, Q-61, Q-71, Q-44);
- **D — from Petr's answers of 15 Dec** to the defaults of both builds: four he wants to settle with you, and what he
  decided, for your look.

Everything else in `QUESTIONS.md` was answered by your files of 20 Nov, 8 Dec and 12–14 Dec and is deleted there.

**Left out:** money in one currency (`(claude)/NEED_TO_DISCUSS.md` § 75) and time off over time off (§ 83.6), both
deferred by the owners.

**Answer** one line per id: the letter you pick, "yes", or your words. An id you skip stays as built. Every item
blocks nothing except A1.

---

## A — your package of 14 Dec

**A1. A hub page without versions** (`hub-page-editor`) — **blocks `hub-page-editor`.** "Publish version N?" was also
where a must-read page either asked everyone to agree again or kept agreements as a small fix, with *What changed* and
*Agree by*. With the window gone, where does that choice live?
- (a) *Publish changes* always keeps agreements; asking again is a separate action on the page — **recommended**: a
  typo fix never resets everyone, and asking again is a deliberate act.
- (b) *Publish changes* always asks everyone again.
- (c) Draw where the choice lives.

And: do readers and *Who agreed* stop showing "version N" too?

**A2. Two looks for a picked date range.** The date-picking rule of 8 Dec draws the range as a 42-high capsule with
rounded ends reaching 4 px past the end circles; the field rules and DR1 of 10 Dec draw the band centre to centre, the
circles' height, no rounded ends (and DR1 cites the older rule). Built: centre to centre. (a) Centre to centre —
**recommended**, as built and as the newer rule; (b) the capsule.

**A3. Salary.**
- A one-time bonus row reads "{amount} once on {date}" — no frame for it. Keep, or your words?
- The "{n} scheduled" pill for a reader without edit rights: (a) opens the list read-only — **built**; (b) a plain pill.

**A4. Org chart.** The "No manager" drop target is absent when that group is empty, with no hint. (a) As built;
(b) a line in its place — your words.

**A5. Reports.**
- The share note says the reader "won't see who is behind the numbers, only the totals" — but the reader also gets the
  groups. Keep, or reword?
- *Who it's for* in the quick change offers Everyone and saved people only. Enough, or richer options (teams, roles)?
- An empty *Overdue tasks* report says "No onboarding or offboarding has been finished yet", which is wrong for
  "nothing is overdue". A sentence of its own — your words?

**A6. Flows.** The picked icon tile: accent-muted (the measurements) or accent-subtle (the spec's text)?

**A7. Attendance.**
- The time field: 36 high, radius 8 like every product field (built), or 40 / 10 as in the frame?
- A day of leave reads "{Weekday} isn't a working day", like a weekend. A sentence of its own — your words?
- The export icon: D1 draws Share05, H1 Upload04 (built). Which?
- Settings › Salary (the pay period's first day) has no frame — built on the pattern of the other settings pages.

**A8. Home.** *Finish your profile*'s button says "Start". The word?

**A10. Overdue tasks over offboarding** (decided by the owners on 15 Dec). A leaver's own task and the offboarding
manager's now show as "The leaver" and "Offboarding manager" under the name, the words the lifecycle screens use; the
report's subtitle says "onboarding and offboarding". Keep, or one neutral set for every process ("The person
themselves", "Process manager")?

**A9. Draft screens.** `settings-attendance-who-logs` and `data-retention` are built on their drafts and wait for
frames.

## B — Forms

Each is built on the recommendation meanwhile.

**B1. A sending's name.** Sent and Answers show "Team pulse · December", the Forms page "Team pulse". Recommended: the
form's name, plus " · {Month}" only when the same form was sent before.

**B2. Profile-field questions.** Fill-in draws a radio list — so only choice fields (department, T-shirt size)? Or any
field, with its own input (text, date)? Recommended: any field the profile shows, with its own input. And the answer is
written even where the person cannot edit that field themselves — recommended yes, journaled "from {form}".

**B3. Anonymous with few answers.** With two answers, the summary tells who said what. Reviews hold anonymous answers
back below 3. Recommended: the same — Summary and Download wait until 3 have answered, with a line saying so.

**B4. New hires before day one** answer on the preboarding page, with no account and no sidebar. Recommended: the same
fill-in column on that page, no sidebar, a back link to the page.

**B5. Lifecycle template → pick a form** is not drawn (the Lifecycle redesign is later). Recommended meanwhile: in
today's task window, a form picker (the field is the search) with *Edit form* · *New form* under it.

**B6. Who sees Profile › Forms** — *decided by Petr, 15 Dec:* the person, and whoever has a right of its own, reading
a person's forms; the tab is hidden from anyone else. Disagree if you see it otherwise.

**B7. The round email button.** One email layout serves every email. Change all now, or only Forms until the fixes
package? Recommended: all now.

**B8. Automations "Send a form".** The step exists and waited for this module. Connect it — a form picker in the step,
sent as the automation? Recommended: yes, with the next Automations round; not drawn.

**B9. Remind {n} people** when some were reminded today: does n count only those who can be reminded? Recommended: yes;
when nobody can be today, the item is left out.

**B10. Starter forms per category** (`TASKS-forms.md` asks for the list). We propose:
- Onboarding — Welcome survey, IT setup preferences, First month check-in;
- Offboarding — Exit interview;
- Feedback — Team pulse, Manager feedback;
- Requests — Equipment request;
- Events — Event sign-up;
- Personal — Personal details update.

## C — older questions without an answer

### C1. Tasks, the post dialog and Manage account (Q-73, our answers of 30 Nov)

The owners decided three places against your package. For your look — say if you disagree:
- **The account lock stays.** 10 wrong passwords restrict sign-in for 30 minutes, 10 more lock the account until an
  admin resets it (our password rule follows PCI DSS 4.0, which requires a lockout). Your reset offer from the 3rd wrong
  password is built. Please keep *Locked* and *Unlock* in Manage account. Your NO-LOCK limits (20 tries per email in
  15 minutes) are therefore not taken.
- **"Confirm it is you" kept in three more places:** granting Admin or System Owner, editing a role that has a Settings
  right, and any action on a protected account — where somebody could raise their own power.
- **Comments stay on the process page and the preboarding page** — there the messages of a process are the comments on
  its tasks. When you redraw the process page, does it keep them?

Six questions:
1. **The fade.** The Tasks columns draw a 40 px overlay to 80 %; the rules (and your fix of 4 Dec, TBL-FADE-1) say a
   24 px mask. We build the 24 px mask everywhere, the Tasks columns included. Right?
2. **The post dialog's radius.** The spec says "radius 20, as the request window", but the request window is 24 with 32
   padding. 24 or 20? Built: 20.
3. **TN3** draws Clear on a required date. We leave it out, as the spec says. Confirm.
4. **A hand-made task's source label** in Coming up and Completed. The boards show only Onboarding, Signing and "From a
   note". What does a task somebody added by hand say? Built: nothing.
5. **"This week" ends on Sunday.** For a US company too, or on Saturday there?
6. **Task kinds the window does not draw:** upload a document, sign, acknowledge a page, material to read (the
   questionnaire is now in Forms). Built inside the same window frame from the pieces you drew. Frames would help.

### C2. People and Salary (Q-74, our answers of 1 Dec)

1. **People's insets.** The People package draws 32 from the sides; the margin rule of the same day says 48 and names
   Organization › People. Built: 48. Redraw People on 48, or tell us otherwise.
2. **The selection bar.** H07 draws it neutral; Documents' bar takes the company colour. Built: one bar product-wide,
   in the company colour. OK?
3. **Salary windows' size.** The measurements say 560 / radius 20 / padding 24; the simple-window rule is 520 / 24 / 32
   (780 for All changes and Pay periods). Built: the rule. Should the package follow it?
4. **An extra's "Details".** SK21 shows a detail under an extra's name, but the add window has no field for it. We added
   an optional *Details* field. Keep it?
5. **Bonus or allowance** — the kind follows how often it is paid (once = bonus). Is that the whole list of kinds?
6. **A late correction after a pay period closed** is posted as a *Correction* line in the next period; a change more
   than two closed periods back is refused. Is that what you meant?
7. **"Base salary" was gross and annual;** the tab speaks of monthly pay without "gross", so existing values are divided
   by 12. Confirm.
8. **An empty-state line** names a person: "Add {name}'s salary to see their pay…" — "their", since we store no gender.
   OK? (The default currency and the overtime setting wait for the Company Settings round, as you said.)
9. **Small differences we kept** — accept, or mark the ones to build as drawn: the big amount 32, not 36 (36 has no
   token); the tab's content starts on the tab row's line; "59:15 h × €30" on one line; *Period ›* hidden on the current
   period; People's Columns keeps its search; deleting a view does not confirm; sort is A–Z / Z–A with no third click.
10. **The page title** — 24/32 as both packages draw, or 32/40 as your rule for every sidebar page? Built: 32/40.
11. **Sorting People by Manager** — Department, Team and Job sort; should Manager?
12. **"Today, 30 Nov 2026"** in Change salary's From field. The date field is one component and writes the date alone.
    Should every date field say "Today," on today, or only this one? Built: the date alone.

### C3. Single questions

- **Q-79 — a donut of ten parts has six colours.** A donut shows up to ten parts in an opened report (six on a card,
  four on a Home widget), the rest folded into a grey "Other"; parts seven to ten repeat the first colours. (a) As built;
  (b) four more chart colours in the next SPEC — **recommended**: repeated colours on one ring read as the same thing;
  (c) ten parts only where six colours suffice.
- **Q-18 — the full demo.** The wizard offers Example company or Start empty; "Full demo" is gone from the code. Should
  a full demo be reachable anywhere, for sales demos say? Recommended: not in the wizard; a separate operator tool when
  sales exists.
- **Q-61 — the nine presets and `--band-tint`.** You accepted both for the next package version (DQ-13); no package
  since carries them in `tokens.css` / `tokens.json`. Please put them in the next one.
- **Q-71 — deferred to your own rounds**, for the list: where the time-off policy settings live (AQ-14); the length
  unit on the pill against the card, and holiday names in the month view (the time-off round).
- **Q-44 — document templates are written in noddo**, not uploaded: the hub's editor with field chips and signature
  blocks, versioned; DOCX only imported or exported. The editor screen is not drawn yet, and Send for signature, the
  Sign task and the automations' link depend on it. For your Templates round — nothing to answer now.

## D — from Petr's answers of 15 Dec

**D1. A sick-leave balance in the assistant** (your C-5). You asked that the assistant always shows all of a person's
own balances. Built: a sick-leave policy (health data, GDPR Art. 9) stays out of the assistant unless the company turns
it on, the person's own balance included — the answer goes to an outside model, and health data would then reach a
sub-processor without the company's consent. The person always sees it on their Time off tab. (a) As built —
**recommended**; (b) a person's own sick-leave balance always reaches the assistant, for their own answer only.

**D2. Whose is a draft flow?** Your answer of 14 Dec: a draft is seen by its author only until it is turned on (built).
Petr: a flow should not depend on whoever created it — it is the company's. Today a draft whose author leaves is seen by
nobody. (a) As built; (b) a draft is the company's: every flow manager sees it and may edit it, the author is only
"created by" — Petr's view; (c) author only, and when the author leaves, flow managers get it with *Make me the owner*.

**D3. Re-hire on a future date, and signing in before day one.** Built: re-hiring someone with a future start date
unblocks their account at once, so they may sign in as Joining before they start. Petr: (b) the account opens on the
start date. And the wider question: may a person in preboarding — hired, not yet started — sign in at all, or do they
see only the preboarding page (by its link, no account) until day one? Petr leans to the second; your view?

**D4. The onboarding manager's own list.** Being named onboarding manager opens the person (view) and their processes,
closed ones included (your E-2). Their sidebar's Lifecycle and its list are unchanged, so they find the process through
its tasks. Should they get a list of their own — "Processes I manage"? Recommended: not now; the tasks lead them there.

**D5. Decided by Petr, for your look:**
- **Who settles the product** (your rule of 14 Dec): where nobody has decided, the code side builds a default and names
  it as a question to both owners; nothing waits. Every default comes to you, as this document does.
- **Data retention anonymises** instead of deleting: personal data, documents and pay go, the employment row stays
  unnamed, so turnover history does not change. The `data-retention` draft's *Delete* becomes *Erase*.
- **Overdue tasks** counts offboarding too.
- **Retention's reminder** is one daily task per admin, "{n} people due for erasure", not a task per person.
- **Attendance in the demo:** every demo person gets a schedule, so the page is full; the rule (only people with a
  schedule are counted) stays.
- **A flow's approval of a leave closes** with the leave's own decision, wherever it is taken — no second answer.
- **Org chart counts as built:** a branch pill counts the whole branch; See all and a unit's count, Active only.
- **Forms:** starter forms in the company's own language; the demo has a closed and an open sending; a file question
  works on the preboarding page; New form from a template comes back picked; the assistant's form draft has no file
  question and a green tag; **the Send window, once filled, asks *Save your changes?*** — against its spec, which says
  it closes without asking.
