# Time off — what the product must get for this design

Written as tasks, not questions: each one is something the design needs and the code does not have yet, found by reading `noddo-api` on 21–22 Dec 2026. Where the code already does it, it is said so. Decided by Ulia unless marked otherwise.

## A. Policies: periods, days, balance
- **A1. Periods shorter than a year.** A policy gives days every Year / Half year / Quarter / Month / Once. The code renews only yearly, on the anniversary, or manually. Add half-yearly, quarterly and monthly periods. (The monthly one is needed for Moldova: one day a month that does not carry over.)
- **A2. "Bit by bit" in more steps.** Added every Week / Month / Quarter / Half year (only parts shorter than the period), on the First day / Last day. The code has WEEKLY / MONTHLY / ANNUALLY: add quarterly and half-yearly.
- **A3. No setting, fixed in code:** a public holiday inside time off never uses up a day (`includePublicHolidays` always false); people use only days already added (`allowRequestsInAdvanceOfAccrual` always false) — more only through the below-zero rules.
- **A4. Heads-up for a no-limit policy.** "Tell admins when someone takes a lot? After [n] days a year." A soft limit: nothing is stopped, admins get a note. The code has only a hard cap (`maximumRequestDaysPerYear`). The note's words (Inbox, once its design is approved): "Rūta has taken 31 days of Unlimited time off this year" / "That’s over the 30 days you set. Nothing is stopped."
- **A5. Long service "step by step".** "Every [1] year +[1] day up to [5] more days in total." The code stores a list of year/bonus rules: generate the list from the rule, or store the rule.
- **A6. Wait counted from the end of probation, when there is no probation end date.** The person waits from their start date. Today `TimeOffEligibilityEnforcementService` lets them through. Also give the number of people on the policy with no probation end date ("3 people have no probation end date … See who").
- **A7. Paid only for the first days.** A policy is Paid / Only the first days ([n] days of each time off) / Unpaid. The code has `paid` yes/no. Needed: the number on the policy; on a request, the date the pay stops; Salary treats the days after it as unpaid. The pay line is shown to the person and to whoever may see their salary — not to a manager without that right.

## B. Requests
- **B1. Doctor's note on day N.** Today `certificateRequired` only marks the request. Needed: on day N of the time off (or at once, for "Always") create an ordinary document request for the person (a DOCUMENT task outside any process, as `documents-requests`), titled "Doctor’s note", tied to that time off, due on its last day; the upload files to their Documents and closes the task; the time off shows the state (not uploaded / uploaded, with the file); a reminder email once a day until it is uploaded. Time off shorter than N days: nothing is asked. Nothing happens by itself if it never comes.
- **B2. The request box on the Time off tab too.** `RequestBoxes` show on the Documents tab today. A request tied to a time off also shows on the person's Time off tab. In place of "Asked by": the policy dot and "For your Sick leave · 30 Nov – 4 Dec".
- **B3. A dot on a profile tab.** The Documents tab carries a 6 px accent dot while a request waits there. `ProfileTabsNav` has nothing like it today.
- **B4. Sick over other time off — fixed behaviour, no setting.** A sick request may cover days of other time off: the sick days are charged and the other days go back to the balance. The code today blocks or double-charges.
- **B5. Nobody to approve → admins.** No fallback setting: `fallbackRoleId` is always the admins.

## C. Approval
- **C1. Approvers resolved per person.** Add `MANAGERS_MANAGER` and `DEPARTMENT_LEAD` to `TimeOffPolicyApproverType` (today MANAGER, SPECIFIC_USER). No such person → that step goes to admins. No team lead as an approver.
- **C2. One department per person.** `UserDepartment` allows several; make it one.
- **C3. Approval rules for some people.** Per policy: a named rule with a target (the product's conditions, or picked people) and its own way of approving. When someone is in two rules: picked people come first, then the older rule. The code has one approver list per policy.

## D. The policy as a whole
- **D1. Draft progress.** Store, per draft, which steps are set up, so "Continue setup" opens on the first one not set up and the page says "4 of 6 steps set up".
- **D2. Changes not live yet.** Keep a pending version of the sections of a policy that is on: applied on Save, dropped on Discard (as the automations' "Changes not live yet").
- **D3. Bulk balance adjust.** One call for the ticked people (today one balance at a time: `POST /time-off/balances/{id}/adjust`). Bulk add and bulk remove exist.
- **D4. Already there, used as is:** archive settles requests (`TimeOffLeaveSettlementService.settlePolicy`); unarchive brings a draft back; delete only a draft with no history (`TIME_OFF_POLICY_IN_USE`); duplicate needs a name that is unique in the category and copies rules, not people; "Everyone who matches" uses the live rules (`LiveAssignmentService`, `GRANT_TIME_OFF_POLICY`). Note: time off policies are not in `LiveAssignmentLogic.REVERSIBLE` — someone who stops matching keeps the policy until removed by hand. That is accepted.

## E. Categories
- **E1.** Store an icon and an order per category (`LeaveType` has neither).
- **E2.** Archiving a category with policies that are on: block it and offer to move them to another category ("Move and archive").
- **E3.** Delete a category that never had anything in it (the code has only archive / unarchive).

## F. Countries and the law
- **F1. Ready sets by country.** For every country in the list (37 — the list is in `screens/time-off-settings-main/spec.md`), a set of policies from its law. A new company gets the set of the country picked at sign-up (`CompanySetup.countryCode`) as drafts; if it has legal entities in other countries, the first-visit note offers those too. The sets are loaded in the next iteration with Ulia, from the country research (Docs artifact "Time off by country: what the law asks and what noddo must support"); the names and numbers on the frames are sample data.
- **F2. Policies from a country's law are read only** and follow the law; "Make a copy to change" gives an ordinary editable policy.
- **F3. When the law changes.** Versions of a country's set; a change applied on its date; a record of what it did (who got how much); the note on the Time off page until someone hides it (hidden for everyone). Several policies changed on one date give one note and one window. A change that lowers something never takes away what people have: balances stay, the new number is used from each person’s next period.
- **F4. Country flags.** Round flag images, one per country (not in SPEC, not in Hugeicons).

## G. Busy times
- **G1. Company-wide, not per policy.** `TimeOffPolicyRestriction` is stored per policy (`policyId`); a busy time works for every policy.
- **G2. One rule.** "Nobody" = no one can be away on the dates (BLACKOUT, or COVERAGE_CAP with `maxUsersAway` 0); "Only a few" = up to [n] people or [n] % of them, always or on dates, every year or once.
- **G3. New on the rule:** the categories it covers (sick is never stopped), a percent limit, who it is for (everyone / some teams / some departments — counted in each team on its own), the note people see, Stop the request / Warn.

- **G4. Edit and delete.** A row opens the same window filled in ("Edit busy time", Save); the bin deletes after a confirm. Deleting frees the days: people can ask again; time off already booked stays as it is.
- **G5. View only.** Whoever may see but not change time off settings gets the list without Add; rows do not open.

## I. Who changed a policy, and what
- **I1. The line.** The policy page shows "Last changed on {date} by {name}" under the rules. The data is there (`TimeOffPolicy` is an `AuditableEntity`: `updatedAt`, `updatedBy`); return the date and the person's name with the policy. Changes of approval, people rules and turning on / off count as changes too, so take the newest policy event, not only `updatedAt` of the row. No line while the policy has no change yet.
- **I2. The history.** "See what changed" lists every change of this policy, newest first: who, when, and per changed setting "was → now". The activity log already stores it (`TIME_OFF_POLICY_UPDATED` and the other policy events, `metadata.changes` with before / after, `actorName`, filter by `objectId`). Needed: one read for a policy's history, open to anyone who may change time off settings (not only to those who may open Settings › Logs); each changed field mapped to its rule on the Rules tab (Days, Balance, Requests, Changes, Time at work, Name and look, Approval) and its values worded as the value chips there; turning on / off as "Policy · Turned on / Turned off".
- **I3. Policies from a country's law** have no people's changes: their line reads "Last changed on {date} · See what changed" and opens the law window of that change (F3).

## J. Windows on a small screen
- **J1.** The shared Dialog scales a window that does not fit: scale = max(0.8, viewport width ÷ 1710) on the dialog box only; if it still does not fit, the body scrolls. The rule is in the package README.

## H. Emails
- **H1.** Three emails (`time-off-emails`), built with `LoginEmailLayout` like the reminder email; their pictures drawn by `design/email-images.mjs` per colour preset (and by the web app for a company's own colour, as the ring rows).

## Not in this package (decided: later)
- Importing balances and past time off: a one-time action in its own place in Settings, designed later. The import kind "Leave balances" already exists (`LeaveBalancesKind`); nothing links to it from Time off.
- Sick pay by a percent that changes by day: after the country research.
- The Inbox note of A4: when the Inbox design is approved.
- Ukraine under martial law (holidays inside leave count): only when noddo has companies from Ukraine.
