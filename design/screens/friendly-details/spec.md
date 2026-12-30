---
status: built
screen: friendly-details
owner: Ulia
updated: 2026-12-30
---

# Friendly details

> Frames, words and measurements: `design/handoffs/2026-12-30/5-friendly-details/`. Paths below are from there.

## What it is for
Small things that make noddo kinder: what happens next, what changed while somebody was away, nothing typed is lost, small celebrations.

## Frames
| # | Screen | When | File |
|---|---|---|---|
| 1 | Request sent, what happens next | After sending a time off request | `01-FR-4a-request-sent-what-happens-next` |
| 2 | The request’s path in one row | The request window opened later | `02-FR-4c-the-request-s-path-in-one-row` |
| 3 | Welcome back | First login after time off | `03-FR-6a-welcome-back` |
| 4 | Welcome back, one thing | Nothing waits for an answer | `04-FR-6e-welcome-back-one-thing` |
| 5 | Form answered half-way | Card in Waiting on you on Home | `05-FR-7c-form-answered-half-way` |
| 6 | No internet while answering | Toast | `06-FR-7d-no-internet-while-answering` |
| 7 | Back online | Toast | `07-FR-7f-back-online` |
| 8 | Logged out while writing a post | After logging in again the post opens by itself | `08-FR-7e-logged-out-while-writing-a-post` |
| 9 | Form prefilled from the profile |  | `09-FR-5-form-prefilled-from-the-profile` |
| 10 | Archived, with Undo |  | `10-FR-8b-archived-with-undo` |
| 11 | Delete asks |  | `11-FR-8c-delete-asks` |
| 12 | One year at the company | Home, on that one day | `12-FR-10a-one-year-at-the-company` |
| 13 | First approved time off | Toast, once | `13-FR-10b-first-approved-time-off` |

## 1 · After a time off request is sent
A small window with three steps: Sent, "{Full name} decides", "It’s in your calendar". Got it closes it. It shows only when somebody has to approve; with no approver the toast stays as it is. With several approvers the second step names the first one. *(proposed)*
**No judgments anywhere:** never how fast somebody usually answers, never "longer than usual", no Remind button.

## 2 · The path of the request
The approved request window. Only the yellow row changes: every approver with avatar, name and Approved, Waiting or Next, joined by a line. More than three: the one who approved last, the one it waits for and the next one. One approver: just that one, Waiting. *(proposed)*

## 3, 4 · Welcome back
- Once, on the first login after time off of at least one working day, over Home. Only once the time off has ended. *(proposed)*
- At most three things, in this order: somebody new in the person's team, company news for them, requests that wait for them. A single request names its person. *(proposed)*
- Something waits: Close · Open inbox. Nothing waits: Got it. One thing: "One thing from the week you were off".
- Nothing happened: no window. The line counts: "One thing", "Two things", "Three things from the {day, days, week, {n} weeks} you were off".
- **Task:** the server puts this summary together.

## 5 · A form answered half-way
Answers save already. New: the card in Waiting on you says "{n} of {total} answered", "Your answers are kept. Due {date}" and Continue. Nothing answered yet: the card as now. Without a due date: "Your answers are kept".

## 6, 7 · No internet
- Today a failed save is silent (`FormFill.tsx`; `WriteReviewContainer.tsx` even says "Saved as you type"). Show 6 when a save fails because there is no connection, keep trying, show 7 once everything is saved. 6 stays until then.
- The same in reviews; there the last part is "your text saves once you’re back" and "Your text is saved". *(proposed)*
- The handbook editor keeps its own "Not saved".

## 8 · News saves itself as a draft
- A new post saves as a draft while it is written, a second after the last change, as the handbook editor does. Today it lives only in the open window (`PostEditorDialog.tsx`).
- Nothing written: no draft. Save draft and the Drafts tab in Manage hub stay. Closing the window keeps the draft: toast "Draft saved". *(proposed)*
- Logged out while writing: after logging in the person is back on the page and the post opens with "You were logged out. Your text is saved as a draft".
- A published post that is being edited works as now.

## 9 · A form that knows the answers
A question of the type Profile field opens with what the profile holds, "From your profile" under it (`UserAccountIcon`), and the line "{n} of {total} are filled in from your profile. Check them and add the rest" on top. Changing the answer removes the mark. Never in an anonymous form. Low priority. *(proposed)*

## 10, 11 · Undo or a question
- **Archive:** at once, toast "{Name} archived" · Undo. No window. Where people belong to the thing (offices, teams, departments, policies…), the archive window stays, because it asks where they go.
- **Delete:** always asks.

## 12, 13 · Celebrations
- 12: on the day of a work anniversary, all day, the person's own Home says "One year with you, {First name}" with seven waving rings above. Later years: "Two years with you, {First name}", in words up to ten, then in figures. *(proposed)*
- 13: the first approved time off ever, once, instead of the usual toast.
- Rings: one wave every 5 s, still with `prefers-reduced-motion`.

## States
| State | Frame |
|---|---|
| Normal | 1, 2, 3, 5, 8, 9, 12 |
| Little to say | 4 |
| Connection lost and back | 6, 7 |
| Loading, could not load | 3 and 4 don't show if their data can't be read; the rest is as the screen does now |

## Changes to SPEC
- § 11 Motion: the wave of rings in 3, 4, 12 and 13.

## Words
`words.md`: every string of every frame. Strings that are not in `messages/en` word for word stand on lines of their own.

## Values
`measurements/`: every element of every frame with its token. Components are the product's own (`rules/DESIGN_SYSTEM.md` § 5) unless named under "New components".

## Open questions
None.

---

## Built

- **Where to see it:** the sent request `RequestTimeOffModal/RequestSent.tsx`; the path `LeaveRequestDialog/ApprovalPath.tsx`; Home `WelcomeBack.tsx`, `FirstTimeOffToast.tsx`, `HomeHeader.tsx`, `WaitingOnYouWidget.tsx`; the lost connection `lib/feedback/keepSaving.tsx`; a post `hub/manage/posts/usePostAutosave.ts`; a form `forms/fill/FormFill.tsx`; archive `modules/archive/useArchiveWithUndo.ts`.
- **Differs from the design:**
  - **A request made for somebody else** keeps its toast.
  - **A step any one of several may approve** shows them all as Waiting.
  - **A post** is saved once it has a title.
  - **The card of a half-answered form** says "Fill in a form" under its name: who sent it is not known there.
  - **A form opened by a link or by a joiner** is not filled in from the profile: nobody is logged in there. A field the person may not see is not filled in either.
  - **Archiving in an editor with unsaved changes** asks "Save your changes?" first.
  - **A form in use, and a leave type with active policies,** still open their window.
  - **Welcome back** shows the first time noddo is opened after the leave, and the first approved time off the first time it is opened after the approval; neither is used up while an administrator is logged in as the person.
- **Images of the real screen:** none yet; walked by the assistant beside the frames at 1710.
