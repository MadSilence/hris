# Open questions — design and code

Only open questions. When one is answered, delete it and write the answer where it lives (the
screen's spec, the package, or the owner's rules). The format is in `HANDOFF.md` § "Questions".

> **For Ulia.** Checked on 2026-12-23 against your answers, your packages and the code. Each question has a
> recommended answer, and what could be built is built that way.
>
> The same questions stand by module in `UX_REVIEW_MODULES.md`; an answer in either place counts, and the question then goes from both.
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

## Q-159 — Five small things in what you sent · field-requests-and-approval, first-login · from code · 2026-12-30
1. **A declined value** is crossed out in your frame. We keep no declined values (bank details are among them), so the line says who declined it and why, without
   the value. Recommended: keep.
2. **"No longer waiting"**: when HR changes the field first, or the right to ask is taken away, the person gets an email that is not in your package. The words are ours: please read them.
3. **IBAN and tax ID on the approver's Home card** show the last four characters; the whole value is on the profile. Recommended: keep.
4. **"Already used by someone else here"**, when an account picked in "Log in faster next time" belongs to a colleague: our words.
5. **The hint under the preferred name on the welcome** still reads "What your colleagues call you.", as in your drawing of 30 Dec; on 29 Dec you replaced it
   with "Your first name only, the way you want colleagues to see it…". Which one stays? Recommended: the longer one, the same as on the profile.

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
5. **The address of the company** in the footer of an email is left out: an earlier decision says no. Petr asks you: is it needed? Recommended: none until the lawyer asks.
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

## Q-165 — Three things Petr asks you · from code · 2026-12-31
1. **An IBAN with a mistake:** noddo will check the two check digits. The words: "This IBAN has a mistake in it. Check the number". Are they right?
2. **A calendar link for a whole team,** beside a person's own link, which can already carry their team's time off. Recommended: no, until a customer asks.
3. **The window with the history of a signing** is built and nothing opens it. Where does it open? Without a place it goes.

**Blocks:** the words of 1

## Q-166 — Your second package of 31 Dec · from code · 2026-12-31
Read against the code. Each has a default, and it is built that way unless you say otherwise. Petr took your answers on the password, the inbox number, company names, the marks and the document's look. One differs: a click outside a window with something typed in it does nothing, *Cancel* and × close it at once.
1. **"One notification per page"** (§ 121): what is a page here? A must-read page already sends one to each person. Not built until you say.
2. **All employees in a person's roles:** AC-12 says no checkbox, AC-30 a grey ticked one. Default: AC-12, a row with its reason and no box. Team lead is missing from the order in AC-30; it goes after Manager.
3. **"+ below"** (AC-5): it tells direct reports from everybody below them. Default: "Direct reports and everyone below".
4. **The New role window** has one template today, Manager, and your rule hides it. Default: a chip shows only when it has something, so until your texts come there are *All* and *Your roles*.
5. **The name of a role** is changed in a window, not in the page's title. Default: the title becomes editable, as you wrote.
6. **Window titles 20/28** (AC-42): small windows have 22/30 by an earlier rule. Default: 20/28 for all.
7. **× beside *Cancel*** in *Save changes to {Role}?*: the rule says one or the other. Default: both, in this window only.
8. **Unarchive without a question:** today it asks when flows stay paused or a parent is archived. Default: at once; the card with *Undo* says what stayed paused.
9. **"Waiting for approval" under a waiting request** (Q-149.2): the row already starts with these words. Default: the note goes.
10. **An IBAN that is too short** has its own line today. Default: your words for both.
11. **noddo AI:** a role until a date. AC-07 sends the person to the *People* tab, AI-11 asks for a card. Default: a card once it is built.
12. **"To end Ryan’s job, start an offboarding"** in your voice file: in noddo the employment is ended first, the offboarding follows. Default: "end the employment on his profile".
13. **The dates under *What’s new*** are in the code. We look at it live; tell us where you saw them missing.

AC-20: noddo AI is off on purpose while somebody is logged in as another person; the bar will say it in your words.

**Blocks:** 1 only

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
- Your review of the demo card's words, the *Sample* mark and *Go live*: `briefs/DEMO_BRIEF.md`.
- The help and feedback screens.
- Settings: Login and SSO, Working hours, Pay periods, Document categories, Data and privacy (`screens/data-retention` is a draft), Import.
- The Logs page, how a deleted person shows in it included.
- Archive as a list on the other Settings pages, and the selection bar in People (your next fixes package).
