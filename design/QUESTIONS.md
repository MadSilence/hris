# Open questions — design and code

Only open questions. When one is answered, delete it and write the answer where it lives (the
screen's spec, the package, or the owner's rules). The format is in `HANDOFF.md` § "Questions".

> **For Ulia.** Checked on 2026-12-31 against your answers, your packages and the code. Each question has a
> recommended answer, and what could be built is built that way.
>
> The same questions stand by module in `UX_REVIEW_MODULES.md`; an answer in either place counts, and the question then goes from both.
>
> 1. Needs your answer · 2. Your questions, answered · 3. Look at it live · 4. Still to draw

---

# 1. Needs your answer

## Q-165 — The history of a signing · from code · 2026-12-31
The window with the history of a signing is built and nothing opens it. Where does it open? Without a place it goes.

**Blocks:** nothing

## Q-166 — Your second package of 31 Dec · from code · 2026-12-31
Read against the code. Each has a default, and it is built that way unless you say otherwise. Petr took your answers on the password, the inbox number, company names, the marks and the document's look. One differs: a click outside a window with something typed in it does nothing, *Cancel* and × close it at once.
1. **"One notification per page"**: what is a page here? A must-read page already sends one to each person. Not built until you say.
2. **All employees in a person's roles:** AC-12 says no checkbox, AC-30 a grey ticked one. Default: AC-12, a row with its reason and no box. Team lead is missing from the order in AC-30; it goes after Manager.
3. **"+ below"** (AC-5): it tells direct reports from everybody below them. Default: "Direct reports and everyone below"; in a box of the role page, where that does not fit, "Sees + all below".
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

## Q-167 — Your Settings package of 31 Dec: what is not drawn · from code · 2026-12-31
1. **MOVE-TO-NODDO-2026-12-30.md**, which the import spec cites, is neither in the package nor in the repository. Please send it.
2. **Import:** matching columns, choosing who is invited, and an import where some rows failed exist today and have no frame. They stay as they are, inside the new look.
3. **MW-1:** how wide may a wide page grow? There is no number.
4. **A system category** has a frame (DC2), but no category in the product is a system one. Which one is meant?
5. **View only** for Login and SSO and for Categories: nobody can reach it, the right there is to manage or nothing.
6. **Add category** has no plus in the frames, and the rule asks for one. Default: with a plus.
7. **"Everyone works the company’s day" and "Everyone logs hours"** (Working hours): in noddo hours are counted only for a person with a schedule of their own. What should the two lines say?
8. **OV3** says a day for every 8 hours, the spec says the person’s own day. Default: the spec.

**Blocks:** 1 the import with noddo AI; 7 those two lines

## Q-168 — No *Cancel* in windows · from code · 2026-12-31
Your Settings package asks for × only (WX-1), and the package on deletion of the same day draws *Cancel* in its windows. It touches every window of the product, so it waits for Petr. Until then
windows keep *Cancel*.

**Blocks:** WX-1

## Q-169 — Small things found while your two packages of 31 Dec were built · from code · 2026-12-31
Each is built as "Today" says and stays so until you answer; "as recommended" is enough.
1. **Delete role, a role the identity provider gives.** Today: a line under the holders, "2 groups from your identity provider give this role and will stop giving it." You did not draw it. Recommended: keep it, or the groups stop giving the role without a word.
2. **"Delete Untitled form?"** A form with no name is called "Untitled form" in the question too. Recommended: keep it, the question then names what the list shows.
3. **Undo after deleting a task.** The delete is held for the five seconds and really happens after them, so an undone one leaves no line in Logs. Is that right? Recommended: yes, as with every *Undo* that is held.
4. **The *Erase* button** is in the accent today, on the page and in its window, though it can't be undone. Accent or red? Recommended: red in the window that asks, accent on the page.
5. **A live company's booked call** (Subscription). It can be booked from the page and is not shown there afterwards. Show it? Recommended: yes, with the card of the trial, "Call booked".
6. **"Who logs in" with two-step login** has a third choice, *Nobody*, which you did not draw. Recommended: keep it, or a company that asks nobody today has no choice picked.
7. **The number of people due for erasure** is seen only by those who may erase; others see the years alone. Recommended: keep it, the number is of no use to somebody who can't open the list.
8. **Folders in the Settings menu** reads *Soon* and opens nothing. Leave it or hide it? Recommended: hide it until the page is built.
9. **Small groups on a public report.** Hiding one group is not enough when the rest can be subtracted from the total, so the sentence became "Groups of fewer than 5 people are not shown. A larger group may be hidden with them, so that nobody's numbers can be worked out." Recommended: keep it, or send shorter words that still say the second half.
10. **The Erase window's last lines** read oddly: "Documents stay in the trash for 30 days, then go for good. So past headcount and turnover stay right. This can’t be undone." The "So…" belongs to *Kept without a name* above it. Recommended: put it right under that list, then "Documents stay in the trash for 30 days, then go for good. This can’t be undone."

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
- The texts of the ready document templates.
- One block for admins on Time off with everything stuck.
- Integrations: `briefs/INTEGRATIONS_BRIEF.md`.
- Approvals in Settings: `briefs/SCREENS_BRIEF.md`.
- **Balances by hand, and leave brought from another system**: `briefs/LEAVE_BALANCES_BRIEF.md`.
- Your review of the demo card's words, the *Sample* mark and *Go live*: `briefs/DEMO_BRIEF.md`.
- The help and feedback screens.
