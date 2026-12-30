# Open questions — design and code

Only open questions. When one is answered, delete it and write the answer where it lives (the
screen's spec, the package, or the owner's rules). The format is in `HANDOFF.md` § "Questions".

> **For Ulia.** Checked on 2026-12-23 against your answers, your packages and the code. Each question has a
> recommended answer, and what could be built is built that way.
>
> 1. Needs your answer · 2. Your questions, answered · 3. Look at it live · 4. Still to draw

---

# 1. Needs your answer

## Q-119 — Settings home · settings-home · from code · 2026-12-22
1. **Overtime** has no page behind it. Shown as *Soon* until you draw one.

**Blocks:** Overtime's page

## Q-143 — Your package of 26 Dec · built with a default, please look · from code · 2026-12-26
1. The demo card: *Go live* only for who may go live, the days left for everybody, the other states (going live, failed, read-only, the last
   days) on the same card, folded the rocket alone. At 1280×800 the owner's menu now scrolls above the card.
2. Job catalog: for an editor an unused cell shows its button on hover, or an unused level could not be opened.
3. Departments: the chart icon stays in the header, as D1f draws it; `FIXES.md` puts it in the search row.
4. "Company default" is plain accent text as `FIXES.md` says; the older export draws a tinted pill.
5. *Probation status* in Profile fields shows no value pills. Employee ID loses its tag but still cannot be deleted.
6. *Don't save* is the measured ghost button.

**Blocks:** nothing.

## Q-144 — Your evening package of 26 Dec · words to read · from code · 2026-12-27
You wrote the words for the balance and the notice; these follow the same pattern. Change any.
1. **Leave against the policy, to the person asking:** "{n} days, the rule is at least {m}"; "{n} days between requests, the rule is {m}"; "{n} days back, the
   rule is {m}"; "You have {n} days left and can go {k} below zero. This request needs {m}"; "left in 2027"; "{Name} has / can ask from…" for somebody else's.
2. **To the approver:** "{n} in a row. {Policy} allows up to {m}"; "{Policy} asks for at least {m}"; "{Policy} takes no past days". On Home: "asked 4 days ahead, the
   rule is 14"; "{n} days more than the policy allows"; "…, and 1 more rule".
3. **Buttons and lines:** "Save anyway"; "Against the policy, so it goes to {name}"; a quick approval that did not show the flag: "This request goes against the
   policy. Open it to approve it anyway."
4. **The joiner's page and the "/" fields:** "Keep it to {max} characters"; "Type a time, like 9:30"; "Add a time or turn it off"; "Your team lead"; "Your
   onboarding manager"; "Remove {field}, you can’t see it for everyone chosen"; "The link page couldn’t be saved. Check what is switched on."
5. **Logs and deleting a profile:** "became" for a salary change, "Attendance history", "This can’t be undone."
6. **People and re-hire:** the chip "Show joining and inactive"; "Only requests that go below the policy’s limit"; "{n} drafts go away. You can add them again at any
   time."; "Yearly allowance: 80% of 25 days, from 15 Mar 2026".

**Blocks:** nothing

## Q-145 — Your evening package of 26 Dec · built with a default, please look · from code · 2026-12-27
1. **Deleting a profile** follows your frame, but says the documents go to the trash, and keeps who takes over the approvals and why it is refused.
2. **A flow that stopped by itself** is *Off* too, with its reason beside it; agents the same.
3. **A range of dates** has no comma ("Mon 30 Nov – Fri 4 Dec"), as your own frames draw it.
4. ***Change mentor*** stays in the process's menu, though the frame leaves it out; review forms keep their own "@" fields.
5. **Six windows say "You have unsaved changes" without a number,** as they have no list of fields to count: change of schedule, Home's edit mode, upload of
   documents, add a role, a role’s name, a report (one choice in it changes several parts at once). Recommended: leave.
6. **Lists of people** open on those who work here; a role's, a policy's and a calendar's page no longer name joiners and leavers.

**Blocks:** nothing

## Q-149 — Your package of 29 Dec · built, please look · from code · 2026-12-29
1. **Your own approved leave** has no question to keep: one click sends the request to cancel it to the approver, today too. Should it ask first?
   Recommended: no, the approver's answer is the question. Left as it was.
2. **The request card in the chat** writes the days as every screen does, "Mon 21 – Wed 23 Dec", not "Mon, 21 Dec – Wed, 23 Dec". A colleague
   who is off is named with their team. Recommended: keep.
3. **The waiting request's note** on the balance reads "Already taken off", as the number now takes it off.
4. **The lists of people of a role, an office or a team** show the name people go by and are still sorted by the legal one: Rita stands under M.
   Recommended: sort by the name shown.
5. **The phone's bar on pages outside the menu:** "My profile", "My preferences", else the company's name.

**Blocks:** nothing

## Q-150 — One name for each built-in field · needs your yes · from code · 2026-12-30
The same field has two names. HR sees *Start date* on a profile, looks for it in a role's rights and finds *Hire date*.

| Profile, Profile fields | Elsewhere |
|---|---|
| Work email | Email (roles, agents and flows, import) |
| Start date | Hire date (roles, agents and flows, import, reports) |
| Job | Job title (roles, agents and flows) |
| Level | Job level (roles) |

Recommended, and Petr agrees: the profile's names everywhere. Only labels change; the import keeps reading the old headings. Nothing is built until you approve.

**Blocks:** the renaming

---

# 2. Your questions, answered

- **Does any combination break if the screen always sends the lower actions with the higher one?** No. The server adds the
  lower ones itself.
- **Is a handbook page's owner counted as having agreed when they publish a must-read page?** No. If they are among its readers,
  they are asked like everybody else.
- **Is *Tell us about yourself* done at the start when the profile already has the answers?** Yes, when every field it asks for is
  filled in: it closes the moment it opens.
- **Which screen shows a long document name beside its status chip?** None now. On Documents the status has its own column, as
  you drew it. The question is withdrawn.

---

# 3. Look at it live

Built without a drawing, or changed since you last looked. Nothing to answer unless something is wrong.

- **Appearance, Save** (your AP-S3): it keeps "Saving…" for at least half a second and settles back after four seconds.
- **Overtime terms with a start date**, on the profile's Payroll card: "Applies from", a row for the planned change, "Cancel change".
- **All requests on the company calendar**: a window with search and the Policy and Status pills.
- **A form on a personal link**, for somebody without an account.
- **The form editor once the form has been sent**: a line that edits reach only what is sent from now on.
- **An erased leaver's profile**: one notice in place of every tab.
- **Moving a person between two policies of one type**: the question in Assign policy, and what becomes of the days left.
- **Archive windows** list the planned moves they call off (the automations leave them, Q-138); **Unarchive** of a department whose
  parent is archived offers to bring the parents back or pick a place; **a leave type with active policies** names them and
  cannot be archived; **deleting a saved view** has Undo.

---

# 4. Still to draw

Waiting for your screens:

- The document template editor: `briefs/DOCUMENTS_TEMPLATES_BRIEF.md`.
- The inbox's *Needs action*, the notification preferences and emails, and the catalogue in Settings: `briefs/NOTIFICATIONS_BRIEF.md`.
- Integrations: `briefs/INTEGRATIONS_BRIEF.md`.
- Approvals and Export in Settings: `briefs/SCREENS_BRIEF.md`.
- **Balances by hand, and leave brought from another system**: `briefs/LEAVE_BALANCES_BRIEF.md`.
- Your review of the demo banner, the *Sample* mark and Subscription: `briefs/DEMO_BRIEF.md`.
- The help and feedback screens.
