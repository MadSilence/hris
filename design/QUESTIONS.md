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
- **Archive windows** list the automations they pause and the planned moves they call off; **Unarchive** of a department whose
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
- Your review of the demo banner, the *Sample* mark and Subscription: `briefs/DEMO_BRIEF.md`.
- Home's *No time-off policy yet*: an administrator gets no next step there.
- What the joiner's link page shows: the team, the plan for the first day, the welcome from HR.
- The help and feedback screens.
