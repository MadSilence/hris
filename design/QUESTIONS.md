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

## Q-149 — Your package of 29 Dec · built, please look · from code · 2026-12-29
1. **The request card in the chat** writes the days as every screen does. A colleague who is off is named with their team. Recommended: keep.
2. **The waiting request's note** on the balance reads "Already taken off", as the number now takes it off.
3. **The phone's bar on pages outside the menu:** "My profile", "My preferences", else the company's name.

**Blocks:** nothing

## Q-158 — The password rule: "nothing else" · password-12-characters · from code · 2026-12-30
You decided "at least 12 characters, nothing else", and the screens say only that. The server still refuses a few passwords of 12 and more: those on public lists of
stolen ones ("password1234"), one character repeated or counted up, and those made of the person's email, the company's name or "noddo".
Recommended: keep it. Nobody reads about it until they pick such a password; then the line under the field says why.

**Blocks:** nothing, built so

## Q-159 — Four small things in what you sent · field-requests-and-approval, first-login · from code · 2026-12-30
1. **A declined value** is crossed out in your frame. We keep no declined values (bank details are among them), so the line says who declined it and why, without
   the value. Recommended: keep.
2. **"No longer waiting"**: when HR changes the field first, or the right to ask is taken away, the person gets an email that is not in your package. The words are ours: please read them.
3. **IBAN and tax ID on the approver's Home card** show the last four characters; the whole value is on the profile. Recommended: keep.
4. **"Already used by someone else here"**, when an account picked in "Log in faster next time" belongs to a colleague: our words.

**Blocks:** nothing

## Q-160 — A flow whose owner is blocked · friendly-details · from the walk · 2026-12-30
A flow stops when its owner can no longer be the person it acts for. The reason always reads "{name} left the company, so it can’t run", also when the
person is only blocked and still works here.
Recommended: a second line for that case, "{name}’s account is blocked, so it can’t run".

**Blocks:** nothing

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
