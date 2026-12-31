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

## Q-161 — The inbox and the emails · built, please look · inbox, notification-emails, emails-sent · from code · 2026-12-31
1. **The number** counts ordinary tasks too, the same on Home, in the sidebar and in the inbox. Failed runs of flows are updates and left Home's cards.
2. **Two updates you drew are not there:** a payslip, and "finished a task". noddo has no such events yet.
3. **Emails sent** shows the state alone. Why an email was not sent is known and not shown. Recommended: the reason on hover. The words for *Waiting*, *Failed* and *Reported as spam* are ours.
4. **The daily email's areas** named by us: Tasks, Roles and access, Agents & flows, Reports, Other.
5. **The address of the company** in the footer of an email is left out: an earlier decision says no. Petr has the question.
6. **Test items** are deleted after a question, as every delete.
7. **The stack of cards on a phone** (frame 25) waits for you; a phone shows the list.

**Blocks:** nothing but the stack

## Q-162 — Document templates · built, please look · document-templates-list, -editor, -import, -ai · from code · 2026-12-31
1. **The six ready templates have no text.** Send the texts, or say that noddo starts with none. Shown now: the empty list.
2. **Words we added:** the row and column menu of a table; "New page"; "Draft dismissed"; "Changed one paragraph"; "Writing the document: …"; the import window without noddo AI.
3. **The tile's colour** in the list is the accent's tint, not a tag colour. Recommended: keep.
4. **While noddo writes** a template there is no "⋯": nothing in it works yet.
5. **Archive:** the window says how many flows are paused and does not name them; from the editor you land on the list. Recommended: name up to three.
6. **Struck-out words** from Word stay as plain words and are named under "Left out". 
7. **A wrong file type and an empty file** have one sentence. Recommended: two.
8. **The template's name** does not follow the title written in the document. Recommended: keep.
9. **A *To fill in* put in before any signature** has no signer until one is chosen, and the template cannot be published. Recommended: ask at once.
10. ***Draft with AI* pressed with nothing written** does nothing. Recommended: keep the button off until there is a word.

**Blocks:** the ready templates

## Q-163 — Making and signing a document · built, please look · document-for-one-person, -many-people, -signing-details · from code · 2026-12-31
1. **"Make from a template" on an empty Documents tab:** we added it; without it nobody could make the first document.
2. **The window for guests** says "They sign from a link we email" for one person and "Signs every copy" for many. The first is ours.
3. **A guest signer for many people** is named once and signs every copy. May a guest correct their own email? Today they may not.
4. **Which profile field fills a phone or an address:** the author picks it, or nobody does. Only the email fills itself.
5. **Why somebody was left out:** "They have no manager to sign it" and a signer with no email are our sentences. The status is "—" when nobody got it.
6. **A later signer sees what the earlier ones typed.** Recommended: keep; they sign for the whole document.
7. **No *Change* button** on a filled value is drawn: a click on it opens it again.
8. **Assign a policy:** the question "Keep both or switch?" sits inside the policy's row, with "Choose one" under it when nothing is chosen (ours). Two policies of one type may be given at once.

**Blocks:** nothing

## Q-164 — Names at 600 in tables · the rules · from code · 2026-12-31
1. **SPEC § 13.5** says nothing about the weight of a name. Recommended: write 600 for the first column into it, headers 500 as they are.
2. **Cards of review cycles and forms** kept their weight, as did lists that start with a date. Recommended: leave them.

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

- The inbox on a phone (`screens/inbox-phone`), and the catalogue of notifications in Settings: `briefs/NOTIFICATIONS_BRIEF.md`.
- One block for admins on Time off with everything stuck.
- Integrations: `briefs/INTEGRATIONS_BRIEF.md`.
- Approvals and Export in Settings: `briefs/SCREENS_BRIEF.md`.
- **Balances by hand, and leave brought from another system**: `briefs/LEAVE_BALANCES_BRIEF.md`.
- Your review of the demo banner, the *Sample* mark and Subscription: `briefs/DEMO_BRIEF.md`.
- The help and feedback screens.
