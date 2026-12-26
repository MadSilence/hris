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

## Q-131 — Who may put people in a department · from Petr · 2026-12-25
1. **Whoever may edit a department, team, office, entity or job may put people in it and take them out, without a right to their
   profiles.** Your role rules said placing somebody is a change to the person. Built as Petr says; confirm it, or say what breaks.

**Blocks:** nothing

## Q-132 — Handbook · a section card's menu · from Petr · 2026-12-25
1. **The card's ⋯ has only *Delete section*;** renaming, the icon and the audience are in Manage hub. (a) Leave; (b) the same menu in both
   places. Recommended: (b): the one action beside the card is the most dangerous one.

**Blocks:** nothing; built as (a)

## Q-133 — Re-hire · long service · from Petr · 2026-12-25
1. **A policy gives more days after five years; somebody worked six, left and came back.** Today service counts from the new start.
   (a) As today; (b) the re-hire window asks how much of the earlier service counts, from zero by default. A rare case, and maybe too much
   for the window; no single rule fits every company. Nothing is built before your answer.

**Blocks:** nothing; built as (a)

## Q-134 — Time off · small differences in days · from Petr · 2026-12-25
Each is as built; say which should change and how it looks.
1. **Two ways to count a joiner's first year.** Somebody joins on 15 March on 25 days a year. When the days come month by month they get
   18.75 (at the month's end) or 20.83 (at its start); when they come at once, 20. (a) Leave; (b) one share for both.
2. **An administrator's own change may take a balance below the policy's limit** with nothing said. (a) Leave; (b) a warning in the window,
   the change still allowed. Recommended: (b).
3. **Carried-over days given back after they expired** (a leave cancelled in May, the days expired in March) come back and never expire
   again. (a) Leave; (b) they come back with a new date, shown in the balance's history; (c) they are lost, and the window says so.
   Recommended: (a).

**Blocks:** nothing

## Q-135 — Words to read · from code · 2026-12-25
1. **Deleting an empty place**: "It is deleted for good. This can’t be undone.", "It is deleted at every level." for a job, and the line about
   inactive people who lose it.
2. **The template *Just the law***: "Unused days as the law says" and "Their manager approves". Your frame says unused days are gone and
   no going below zero; laws differ on both.

**Blocks:** nothing

## Q-136 — Turning on a flow · who "recent hires" are · from Petr · 2026-12-26
1. **"Also run it now for {n} recent hires" counts everybody who has started, three years ago too,** while its line says *First day still
   ahead*. The same for *Last working day*. (a) The last 30 days, "Started in the last 30 days"; (b) everybody, called "people already here".
   Recommended: (a).

**Blocks:** nothing; built as it was

## Q-137 — Who is told about a change in the structure · from Petr · 2026-12-26
Petr thinks nobody should be: people hear it in person, and the inbox fills up.
1. **Somebody becomes a team's lead or a department's head.** Today the lead gets the notice of a new role, the head nothing.
   (a) As today; (b) neither is told (Petr); (c) both.
2. **Somebody who already works here gets a new manager.** Today the person is told, the new manager is not. (a) As today (Petr); (b) the new
   manager too.
3. **Another system connected to noddo** hears of a new job or manager, not of a new department, team, office or entity. (a) As today
   (Petr); (b) one event for the four. Recommended: (b): an outside staff directory goes stale unseen.

**Blocks:** nothing; built as (a)

## Q-138 — A change that breaks an automation · from Petr · 2026-12-26
1. **Nobody is shown beforehand which automations a change breaks.** The change happens, the automation is switched off, and whoever made or
   edited it gets a notice; if they have all left, the admins do. The lists in the archive and delete windows go. Look at it, and at the
   notice's words; say whether **Unarchive** should still list the automations left off.

**Blocks:** nothing; to be built as Petr says

## Q-139 — One field, different controls · from Petr · 2026-12-26
1. **A long text is one line in bulk edit and tasks; several choices are ticks there and a list on the profile; a yes/no is a tick there
   and "not answered / yes / no" on the profile.** (a) As built; (b) the profile's controls everywhere. Recommended: (b).

**Blocks:** one shared field editor

## Q-140 — Small things from Petr's answers · 2026-12-26
1. **Clear on a choice shown as buttons and on Yes / No,** when the field is not required: draw where it stands.
2. **Words to read:** the first-visit note with drafts of several countries, "Your policies are ready"; the drafts' window, "The drafts that
   follow the law"; the limit's warning, "1 waiting request asks for more than this allows".

**Blocks:** item 1

## Q-141 — A copy of a country's calendar; one's own data · from Petr · 2026-12-26
1. **The picture of a copy.** Frames 11–13 draw the country's flag, frame 39 an icon of one's own; the app shows the calendar icon.
   (a) The flag; (b) the icon. Recommended: (b): the flag says noddo keeps it by the law, and a copy is the company's.
2. **Everybody may now download their own data.** It is the last part of My preferences, "Your data": "What noddo keeps about you", "One
   file, with your documents inside", *Download*. No frame shows it: say whether it stands there and reads right.

**Blocks:** nothing; built as described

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

You are looking at these again; built as they were meanwhile:

- **Time off** (Q-71): the length unit on the pill against the card, holiday names in the
  month view.

Waiting for your screens:

- The document template editor: `briefs/DOCUMENTS_TEMPLATES_BRIEF.md`.
- The inbox's *Needs action*, the notification preferences and emails, and the catalogue in Settings: `briefs/NOTIFICATIONS_BRIEF.md`.
- Integrations: `briefs/INTEGRATIONS_BRIEF.md`.
- Approvals and Export in Settings: `briefs/SCREENS_BRIEF.md`.
- **Balances by hand, and leave brought from another system**: `briefs/LEAVE_BALANCES_BRIEF.md`.
- Your review of the demo banner, the *Sample* mark and Subscription: `briefs/DEMO_BRIEF.md`.
- Home's *No time-off policy yet*: an administrator gets no next step there.
- What the joiner's link page shows: the team, the plan for the first day, the welcome from HR.
- The help and feedback screens.
