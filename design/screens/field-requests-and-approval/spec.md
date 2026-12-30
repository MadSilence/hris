---
status: built
screen: field-requests-and-approval
owner: Ulia
updated: 2026-12-30
---

# Asking for details, and changes an admin approves

> Frames, words and measurements: `design/handoffs/2026-12-30/3-field-requests-and-approval/`. Paths below are from there.

## What it is for
Two things that work together. Somebody who looks after people asks a person to fill in the empty fields of their profile. And a person can change some of their own fields only with approval by somebody who may change that field for everybody.

## Where it lives
Personal info of a profile, the People list, Home (Waiting on you), the role page (Profile fields), four emails.

## Frames
| # | Screen | When | File |
|---|---|---|---|
| 1 | Request beside Edit | Personal info; shows while at least one empty field is one this person may change | `01-RF-1-request-beside-edit` |
| 2 | Request details window | The empty fields this person may fill in | `02-RF-2-request-details-window` |
| 3 | What the person sees | Box on top of their own Personal info | `03-RF-3-what-the-person-sees` |
| 4 | Request sent | Toast with Undo | `04-RF-4-request-sent` |
| 5 | Home card for the person | Waiting on you | `05-RF-5-home-card-for-the-person` |
| 6 | Fill in window | Only the fields that were asked for | `06-RF-6-fill-in-window` |
| 7 | Several people at once | From the People list | `07-RF-7-several-people-at-once` |
| 8 | Role page, the Asks level | Between Sees and Changes, for Own only | `08-FA-1-role-page-the-asks-level` |
| 9 | Saved, waiting shows at the field | The person after Save | `09-FA-2-saved-waiting-shows-at-the-field` |
| 10 | Home card for the admin | Decline · Approve | `10-FA-3-home-card-for-the-admin` |
| 11 | Admin on the profile, a new value | Each waiting field is a tinted row | `11-FA-4-admin-on-the-profile-a-new-value` |
| 12 | Decline window | The time off decline window | `12-FA-5-decline-window` |
| 13 | Declined, what the person sees |  | `13-FA-6-declined-what-the-person-sees` |
| 14 | Admin on the profile, a changed value |  | `14-FA-7-admin-on-the-profile-a-changed-value` |
| 15 | The person, a changed value waiting | The old value stays the main one | `15-FA-8-the-person-a-changed-value-waiting` |
| 16 | Copy to the whole section | Shows after a level is changed on one field | `16-FA-9-copy-to-the-whole-section` |
| 17 | Copied, with Undo |  | `17-FA-10-copied-with-undo` |
| 18 | Edit, the whole section needs approval |  | `18-ED-1-edit-the-whole-section-needs-approval` |
| 19 | Edit, only one field needs approval |  | `19-ED-2-edit-only-one-field-needs-approval` |
| 20 | Email to the person: fill in your details |  | `20-ML-1-email-to-the-person-fill-in-your-details` |
| 21 | Email to admins: a change to review |  | `21-ML-2-email-to-admins-a-change-to-review` |
| 22 | Email: approved |  | `22-ML-3-email-approved` |
| 23 | Email: declined |  | `23-ML-4-email-declined` |
| 24 | Email to the person, phone |  | `24-ML-1p-email-to-the-person-phone` |
| 25 | Email to admins, phone |  | `25-ML-2p-email-to-admins-phone` |
| 26 | Email approved, phone |  | `26-ML-3p-email-approved-phone` |
| 27 | Email declined, phone |  | `27-ML-4p-email-declined-phone` |
| 28 | All employees, default rights | Every built-in field, own level | `28-DR-1-all-employees-default-rights` |
| 29 | Fill in window, a wrong field |  | `29-ER-1-fill-in-window-a-wrong-field` |
| 30 | Approving failed | Toast | `30-ER-2-approving-failed` |
| 31 | Another admin already approved | Toast | `31-ER-3-another-admin-already-approved` |

## A. Request details (1–7)
- **Request** stands beside Edit, bottom right of Personal info. Whoever may change a field for that person sees it, and only while at least one such empty field is one the person may change, freely or with approval. Empty fields the person only sees don't count. The server checks the same rule.
- The window lists those fields, ticked. Due by and Note are optional. Send request: toast "Request sent to Peter" · Undo.
- The person gets a box on top of their own Personal info (3), a card on Home (5) and the email (20). The page and the card carry no "Asked by"; the email says "{Full name} asks you to fill in your details".
- **Fill in** opens a window with only the asked fields, by section (6). Save keeps what is there; the request stays open until everything asked is filled in, then it closes by itself. A field that waits for approval counts as filled in; if it is declined, the request opens again for that field. Something filled in elsewhere on the profile counts too.
- **Several people** (7): from the selection bar of the People list. The window says for how many each detail is empty; each person is asked only for what they haven't filled in. After sending: the approved result window of Documents.
- **Task:** a "Fill in fields" task exists only inside a Lifecycle process. Let it be sent on its own, to one person or to several.

## B. A change that needs approval (8–19)
- **A new level** between Sees and Changes: "Asks to change" / "An admin approves it", in the box "Asks", `UserCheck01Icon`. Offered for Own only (8).
- **After Save** (9): what needs no approval is saved at once. A waiting field shows the new value and under it "Waiting for approval · Take back". Toast: "Saved. Bank details are waiting for approval".
- **A field that had a value** (15): the old value stays the main one, it is still in force; under it "{new value} is waiting for approval · Take back".
- **Whoever may change that field for everybody** decides, the System Owner included, without confirming their identity again: on Home (10), one card for what was saved together, or right at the field (11, 14), one field at a time. Approve saves the value. Decline opens the time off decline window (12), Comment is optional.
- **Declined** (13): the value crossed out and under it "Anna declined it: “{comment}” · Change", or "Anna declined it · Change" with no comment. It goes once the person changes the field.
- **A waiting change goes** when somebody else changes the field or its right changes, and the person is told by email; it is closed on the person's last day.
- The title of the Home card never holds a number or a code.
- **Copy to the whole section** (16, 17): shows in the row of a level that was just changed. It copies the level to the same column of the section only. A field that can't have that level is skipped. Nothing is saved until Save.
- **Edit mode** (18, 19): a section where every field needs approval says it once on top; where only some do, it stands under the field once it is changed. One Save for everything.
- **Task:** a field level with approval; a stored change that waits, with who asked, the old value and the new one; approve, decline, take back.

## C. Default rights of All employees (28)
Own fields of the role everybody has, final:
- **Asks:** first and last name, home address, work permit and visa, right to work document, tax ID, bank details, certificates.
- **Changes:** preferred name, pronouns, gender, date of birth, personal email, mobile phone, nationality, T-shirt size, dietary needs, hobbies, emergency contacts, education, years of experience, the public profile.
- **Sees:** all of Employment, training completed, Account.
- **A new field a company adds** starts as Sees for the person (today `grantForNewAttribute` copies the rights the role has on its other fields). A sensitive one still goes to Admin only.
- Pay schedule, Overtime eligible, Overtime pay and Last salary review on the Payroll card follow the Salary right, not field rights, as now.
- For companies that exist already: a level somebody has changed by hand stays; the rest move to these. *(proposed)*

## D. Emails (20–27)
Built from the approved login emails. An email names the field and never shows its value. 20 to the person, 21 to everybody who decides, 22 approved, 23 declined. In 23 only the icon is red, its circle stays gray.

## States
| State | What the reader sees | Frame |
|---|---|---|
| A wrong field | "This IBAN is too short. Check the number" under the field, the shared field error | 29 |
| Approving failed | Toast "Couldn’t approve the change. Try again" | 30 |
| Another admin was faster | Toast "Mary Johnson has already approved this", the buttons go | 31 |
| No field to ask for | No Request button | |
| No right | No Request button; a person who may not change the field for everybody never sees Decline and Approve | |
| Loading, could not load | As Personal info does now | |
| Phone | Emails only | 24–27 |

## Actions
| Action | What happens | Confirms? |
|---|---|---|
| Send request | Sent, toast with Undo | no |
| Take back | The waiting change goes at once | no |
| Approve | Saved, toast | no |
| Decline | The window with Comment | the window |
| Copy to the whole section | Marks the boxes, Undo in the row | no |

## Changes to SPEC
None. The waiting text uses the pending status color (§ 4.5), the admin's row the accent-subtle fill (§ 4.4) with radius 12.

## Still to come
The notifications in the Inbox come with the Inbox design. Until then: Home card and email.

## Words
`words.md`: every string of every frame. Strings that are not in `messages/en` word for word stand on lines of their own.

## Values
`measurements/`: every element of every frame with its token. Components are the product's own (`rules/DESIGN_SYSTEM.md` § 5) unless named under "New components".

## Open questions
None.

---

## Built
*Filled by the code side when the screen is built.*

- **Where to see it:** Personal info of a profile (Edit, Request, the waiting and declined lines), the People list's selection bar (*Request details*), Home › Waiting on you, a role's page › Profile fields. Code: `components/modules/profileChanges`, `profile/components/DetailsRequest`, `PersonalInfoContainer/components/ProfileChange`.
- **Differs from the design:**
  - A declined value is not shown crossed out: a decided change keeps no value. "Anna declined it" and the comment stand alone.
  - A fifth email, in the same layout, tells the person that a change no longer waits. Its words are ours and wait for Ulia.
  - On Home an IBAN and a tax ID show their last four characters; on the profile a decider sees a waiting value in full.
  - Several people: the request goes at once, with the result window and no Undo; at most 200 people, and not "all matching". People without an account and one's own profile are left out.
  - Name, preferred name, pronouns and the public profile cannot be asked for. The public profile has no *Asks* level.
  - The IBAN check is only "too short".
- **Images of the real screen:** none yet; walked by the assistant beside the frames at 1710.
