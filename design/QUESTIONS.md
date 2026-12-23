# Open questions — design and code

Only open questions. When one is answered, delete it and write the answer where it lives (the
screen's spec, the package, or the owner's rules). The format is in `HANDOFF.md` § "Questions".

> **For Ulia.** Checked on 2026-12-22 against your packages, the specs and the code. Only Q-128 holds up a part of a build; each
> question has a recommended answer, and what could be built is built that way. "Q-117.3 as recommended" is a full answer.
>
> 1. Needs your answer · 2. Please fix in the frames · 3. Your questions, answered · 4. Look at it live · 5. Still to draw

---

# 1. Needs your answer

## Q-112 — An anonymous form must say so to the person answering · forms · from code · 2026-12-20
Petr wants it said on the form itself. Not built: it needs your words and its place.
Recommended: one line under the form's title, "Your answers are anonymous. Nobody sees who wrote them."
**Blocks:** the notice

## Q-114 — Archive, delete and rename have no way in · settings-offices, -departments, -teams, -job-catalog, -roles · from code · 2026-12-22
An office, a legal entity, a department, a team, a job family, a position and a role can be archived, brought back and
deleted. No frame shows where from, nor where the archived ones are. Renaming a role and its one-line description are
not drawn either.
Recommended, built meanwhile: a ⋯ on the item's own page with Archive and Delete, "Archived {n}" by the list's search,
and today's windows that say who is affected.
**Blocks:** nothing

## Q-115 — "System messages" among the kinds to mute · settings-roles (RK05c) · from code · 2026-12-22
Built with six checkboxes, as drawn, but the sixth does nothing: system messages carry login security and always arrive,
whatever the role says. The frame itself says "these must not be silenced".
Recommended: take the checkbox out and leave five.
The line under **Approvals**, "a muted approver holds up requests", is not so either: a request waiting for somebody's
decision always reaches them, only news about requests can be turned off. Recommended: "News about requests. What waits
for their decision always arrives".
**Blocks:** nothing

## Q-116 — Rows and words of the roles frames · settings-roles · from code · 2026-12-22
1. **Billing** belongs to the System owner alone; no other role can be given it. Built: a row that cannot be opened. Keep
   it, or hide it? Recommended: keep.
2. **Manager** is given and taken by the reporting line, never by hand. So "Add people" (RK01, RK16) and its checkbox in a
   person's roles (RA0b) are not offered for it. Recommended: as built.
3. **Manager's line** reads "Sees and approves for their direct reports", but a manager sees everybody below them.
   Recommended: "Sees everyone below them, approves for direct reports".
4. **Own · Salary · Sees**: everybody sees a short view of their own pay in any case. Does "Sees" open the full record with
   its history? Recommended: yes.

**Blocks:** nothing

## Q-117 — Profile fields · settings-profile-fields · from code · 2026-12-22
1. **File** as a field type is in PV2, PC-ProfileA and a template, but not among the eighteen types. Build it? It is also what
   "Right to work document" needs. Recommended: not in this round.
2. **Date and time** and **Status** as field types, and an **Account currency** field in Bank details: needed?
   Recommended: when a company asks.
3. **Deleting a field people have filled in**: at once, or with Save? Recommended: with Save, and the window says so.
4. **The type of a saved field**: can it change once people have filled it in? Recommended: no.
5. **The "System" mark**: in the product Employee ID is built in; Based in, Languages, LinkedIn and Links are not. The
   frames mark them differently. Recommended: follow the product.
6. **Employee ID** has a required star in PQ5 and none in PF1. Recommended: required.
7. **Not drawn, there before**: a default value, least and most, a pattern, a section's description. Recommended: they go.
8. **PS2 has a bin on Bank details**, a section noddo ships. Can a built-in section be deleted? Recommended: no.
9. **Sensitive**: "Only roles with access see it" reads as if turning it on takes the field away from people. It takes it from
   nobody who already sees it. Other words, or keep? Recommended: say that whoever sees it now keeps it.
10. **Public profile**: PS1 draws "Add a field" on it, its note says it takes none. Recommended: the note.
11. **Reordering sections** and an **export** of the fields are not drawn. Needed? Recommended: no.
12. **A failed probation**: today the status is In progress before the end date and Passed after it. How is a failed one
    recorded and shown? No recommendation: nothing is drawn.

**Blocks:** nothing

## Q-118 — A position's code and description · settings-job-catalog · from code · 2026-12-22
Positions have both today and no frame shows them. Built: gone from the screens, still in the export. Right?
**Blocks:** nothing

## Q-119 — Settings home · settings-home · from code · 2026-12-22
1. **Overtime** has no page behind it. Shown as *Soon* until you draw one.
2. **Reviews, Forms, Reports and Agents & flows** have no group. We take it that they have no settings. Right?

**Blocks:** Overtime's page

## Q-120 — The hub: archived pages and the trash · hub manage · from code · 2026-12-22
1. **A page somebody agreed to** has a Delete button, but it is archived, because who agreed must stay. No screen lists such
   pages or brings one back. Recommended: the button says Archive, and Manage gets an "Archived" list with Unarchive.
2. **Deleting a section with such pages**: today all its pages have to move to another section. Recommended: keep it so.
3. **The trash**: a deleted post or page waits 30 days and is then erased, but no screen shows it. Recommended: a Trash beside
   the Archived list, with Restore. Otherwise Delete has to say it is for good.
4. **Pages deleted together with their section** skip those 30 days. Recommended: the same trash, where a restored page has
   no section until one is picked. Without a trash the window says "permanently".

**Blocks:** the hub's Archive, Trash and Restore

## Q-123 — Departments, teams, job catalog and roles · settings-departments, -teams, -job-catalog, -roles · from code · 2026-12-22
1. **Taking a person out of a department** has no place. On a team we kept the ✕ on a member. What about a department?
2. **Add people** to a team or a department no longer has rules and dates; rules are made in Agents & flows. Right?
3. **No level**: people can hold a role without a level, so the role shows a row for them. Right?
4. **The options** of gender, relationships and the templates' lists are written by us. Please read them.
5. **The currency menu** is drawn with a search row; your rule DS-1 says the field itself is the search. The parent picker
   follows DS-1. Should the currency menu? Recommended: yes.
6. **Form answers**: a role that sees them company-wide opens every sending, with the names of people it may not see hidden.
   Right?
7. **The org chart's line** when a team's members sit inside several folded branches is worded by us. Please read it.

**Blocks:** nothing

## Q-124 — "Also off" for the whole department · time-off-request-window · from code · 2026-12-22
You decided that the list shows the person's team and manager and can widen to the department. The request window you drew
has no such list, so nothing is shown yet. Please draw the list and the switch.
**Blocks:** the list

## Q-125 — The org chart's lines for people who manage nobody · org-chart-lines · from code · 2026-12-22
They keep the old straight spine; everything else has your new curves. Keep it, or redraw them too?
**Blocks:** nothing

## Q-126 — A menu item that is off, with its reason · system · from code · 2026-12-22
For example, deleting a form copy that is in use. A disabled item takes no hover, so a tooltip would never open: the reason
is a quiet line under the item. Recommended: as built. Confirm the look or draw another.
**Blocks:** nothing

---

## Q-130 — Public holidays: what the frames leave open · public-holidays-*, company-days-off, profile-holiday-calendar · from code · 2026-12-23
Each is built as recommended.
1. **Switch saves at once** in the window that shows who changes. Or it only changes the page, and Save writes it? Recommended: at once, since the
   window says "from today".
2. **An office's field when calendars do not go by office.** Its hint, "Everyone in this office gets it", is then untrue. Recommended: keep the
   field, and say "Used when calendars go by office".
3. **The half-day mark and Export** are drawn nowhere: a circle with its lower half tinted; a section "In a file" in Details. Right?
4. **Deleting a company day off** asks first and has no Undo. Enough?
5. **noddo's card for By country** does not say that a country's regions still have to be picked. Recommended: one line on the card.
6. **Words that are ours,** for your eye: "Their usual calendar" · "Pick a calendar" · "Nobody gets another calendar" · "No calendars now, so nobody
   has public holidays." · "Asked {n} people for their home address" · "The change is for {year} and every year after it. Past years stay." ·
   "{year} has ended, so its days off can't be changed."
**Blocks:** nothing

## Q-128 — Time off: what the frames leave open · time-off-* · from code · 2026-12-23
Three larger ones are with both owners and may change your words: what archiving does to approved leave (TT-22c), what
*Turn off* stops (TT-03f), what the administrator chooses on Save (TT-05c).
1. **Time off counted in hours** is in *Count in*, but the Requests step has only whole and half days. Today people can ask for part
   of a day by the clock. Recommended: a third card, Hours, shown when the policy is counted in hours.
2. **A policy that is off**: which chip does it carry, and where is it in the list? Recommended: a grey "Off", in its category.
3. **"From day 3" and "the first 3 days"**: calendar or working days? Recommended: as the policy counts.
4. **Somebody who stops matching a rule** loses the policy: the rule always takes it back, days used stay in the history. `TASKS`
   D4 says they keep it. Recommended: as built, and the window "Everyone who matches" says so.
5. **Sick leave over other time off**: it always takes the days over. And another kind over a vacation, a wedding for example?
   Recommended: the person chooses, as today.
6. **The order of the categories**: by hand in the Categories window, "most used first" in the main page's spec. Recommended: by hand.
7. **Archiving Sick, Vacation, Parental or Unpaid**: the frame has the button, the spec says the four always exist. Recommended:
   they can be renamed and archived, not deleted.
8. **A country with no paid leave in its law**: the United States has no federal one. What is in its set?

**Blocks:** 1 — the Requests step in hours; 2 — *Turn off*

# 2. Please fix in the frames

## Q-129 — Time off: frames that disagree · time-off-* · from code · 2026-12-23
We build the version named here unless you say otherwise.
1. **Busy times has two lists**: TT-26i in two blocks ("Blocks requests", "Add a limit"), TT-28a as one. We build TT-28a.
2. **TF-02b** says "You can change anything after"; a country's policy is read only (TF-02c). The line should go.
3. **TT-08** says "Mornings or afternoons too"; the product says first and second half.
4. **TT-05c**, "Save changes to Annual leave?", has no colour dot, though every title that names a policy carries one.
5. **The Categories window**: the spec says 560 wide and "Categories", the frame is 640 and "Time off categories". We build the frame.
6. **The main page's frames** (TR-02 and on) have neither the Policies / Busy times switch nor the Categories button; TT-26h has. We
   build TT-26h's header everywhere.
7. **TT-37d**: the spec names two tabs, the frame three, with People. We build three.

**Blocks:** nothing

## Q-61 — `--band-tint` and the presets in the package · system · from code · 2026-11-19
You accepted both for the next package version. `tokens.css` still has neither `--band-tint` nor seven of the nine presets, so
they are worked out in code. Please put them in.
**Blocks:** nothing

## Q-109 — My preferences · my-preferences · from code · 2026-12-18
1. `words.md`, MP18 is cut off at "…six-digit code i". Please send the whole sentence.
2. The sample link carries the person's name and a five-character secret. The real one is a long secret with no name.

**Blocks:** nothing

## Q-122 — Two sentences of the roles frames are not so · settings-roles (RR-2, RK02d, RK14) · from code · 2026-12-22
1. RK02d, "never as someone with more rights": Petr decided that logging in as somebody has no such limit, since its purpose is
   to go in as a person who stands higher and act for them. Only a System owner can never be entered as. Please take it out.
2. RK14, the answer in the AI panel, says managers approve time off for the Vilnius office. Approvers come from the time off
   policy, not from the role. Please change the sample.

**Blocks:** nothing

## Q-127 — "Preboarding" in the sample What's new · settings-home · from code · 2026-12-22
The text says "Preboarding, onboarding and offboarding in one place". Preboarding is no longer a process of its own.
Recommended: "Onboarding and offboarding in one place, with ready templates."
**Blocks:** nothing

---

# 3. Your questions, answered

- **Does any combination break if the screen always sends the lower actions with the higher one?** No. The server adds the
  lower ones itself.
- **Is a handbook page's owner counted as having agreed when they publish a must-read page?** No. If they are among its readers,
  they are asked like everybody else.
- **Is *Tell us about yourself* done at the start when the profile already has the answers?** Yes, when every field it asks for is
  filled in: it closes the moment it opens.
- **Which screen shows a long document name beside its status chip?** None now. On Documents the status has its own column, as
  you drew it. The question is withdrawn.

---

# 4. Look at it live

Built without a drawing, or changed since you last looked. Nothing to answer unless something is wrong.

- **Appearance, Save** (your AP-S3): it keeps "Saving…" for at least half a second and settles back after four seconds.
- **Overtime terms with a start date**, on the profile's Payroll card: "Applies from", a row for the planned change, "Cancel change".
- **All requests on the company calendar**: a window with search and the Policy and Status pills.
- **A form on a personal link**, for somebody without an account.
- **The form editor once the form has been sent**: a line that edits reach only what is sent from now on.
- **An erased leaver's profile**: one notice in place of every tab.
- **Moving a person between two policies of one type**: the question in Assign policy, and what becomes of the days left.
- **Archive windows** list the automations they pause and the planned moves they call off; **Unarchive** of a department whose
  parent is archived offers to bring the parents back or pick a place; **a leave type with active policies** names them and
  cannot be archived; **deleting a saved view** has Undo.

---

# 5. Still to draw

You are looking at these again; built as they were meanwhile:

- **Position history** on Personal info (Q-103), and **Nomad** on the public profile (Q-104, your frame UZ2).
- **Time off** (Q-71): where the policy settings live, the length unit on the pill against the card, holiday names in the
  month view.

Waiting for your screens:

- The document template editor: `briefs/DOCUMENTS_TEMPLATES_BRIEF.md`.
- The inbox's *Needs action*, the notification preferences and emails, and the catalogue in Settings: `briefs/NOTIFICATIONS_BRIEF.md`.
- Integrations: `briefs/INTEGRATIONS_BRIEF.md`.
- Your review of the demo banner, the *Sample* mark and Subscription: `briefs/DEMO_BRIEF.md`.
- What the joiner's link page shows: the team, the plan for the first day, the welcome from HR.
- The help and feedback screens.
