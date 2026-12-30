# What to build — 30 Dec 2026

From Ulia's review of part 4 of QUESTIONS_FOR_ULIA_2026-12-28. Built from noddo-web 0a6096e and noddo-api 443434a. The words and rules were read from the code; the 26 Dec and 29 Dec builds were not running in the sandbox, so nothing here was checked live.

## Drawn (spec in `screens/`)
| Id | What | Spec |
|---|---|---|
| B-6 | Delete profile: more air, people with avatars | `delete-profile` |
| B-13 | Request outside the policy: no red box, a row per rule, no Cancel, "Goes to {name}". "Outside the policy" everywhere, the approver included | `request-outside-policy` |
| B-17 | Logs: an arrow in place of "became" | `logs-changed-value` |
| B-18a | "start from scratch" asks before the drafts go | `time-off-remove-drafts` |
| B-18b | Balance history: the allowance in plain words | `balance-history-allowance` |
| B-20 | "Applies from" only after an overtime value changed | `overtime-applies-from` |
| B-21 | All requests: 920 wide, one line per row | `all-requests` |
| B-25 | A second policy of the same kind: two choices, the days left come along | `switch-policy` |

## No drawing needed
- **B-1 (4). "Company default"** is `--text-tertiary`, weight 400, after " · ". Accent is for buttons and links only. The same for "Only for {name}".
- **B-2 (5). Employee ID can be deleted** in Settings › Profile fields, like a field the company added: the same menu item and the same question with the number of people who have it filled in. Where it is used (import, export, reports, people columns, filters) it is left out once it is gone.
- **B-3 (7). A flow that stopped by itself is "Paused".** `pause` reason OWNER_LEFT, OWNER_LACKS_RIGHT or TARGET_GONE → "Paused", "· since {date}", the reason and its fix button as built. Turned off by a person (MANUAL) → "Off", as decided on 26 Dec. The badge, the card, the strip in the editor, the Status filter and the notifications say the same word. The Status filter gets both values.
- **B-4 (8). A range written with weekdays has the comma on both sides:** "Mon, 30 Nov – Fri, 4 Dec". Everywhere: windows, cards, notifications, emails. Not changed: "Mon–Fri, 16–20 Nov", ranges without weekdays ("16–20 Nov"), a column's day label ("Tue 1"). Please update `design/rules/NAMING.md`, "Ranges keep their own form".
- **B-5 (11). Lists of people open on everybody Active:** from the start date to the last day, both included. Somebody in their first days and somebody whose last day is set but not over are in the list. This is `UserEmploymentStatus.ACTIVE`; check that no list (role, policy, calendar, People) leaves these two groups out.
- **B-7 (18). No "Show joining and inactive" button.** Remove `showOthers`. People pick Joining or Inactive in Filter › Status.
- **B-8 (19). Steps that didn't work.** No "It failed:", no period after one sentence:

| Key in `automations.json` | New text |
|---|---|
| NO_ASSIGNEE | Nobody to give this step to |
| NO_APPROVER | Nobody to approve this step |
| MISSING_PLACEHOLDER | A field it uses is empty for this person |
| STRUCTURAL | It can’t run: {what} |
| DOCUMENT_NOT_SENT | The document couldn’t be sent to sign |
| FORM_NOT_SENT | The form couldn’t be sent |
| REVIEW_NOT_STARTED | The review couldn’t be started |
| EMAIL_NOT_SENT | The email couldn’t be sent |
| NOT_GIVEN | It couldn’t be given to this person |
| NOT_TAKEN_OFF | It can’t be taken off this person |
| AUTHOR_LEFT | The owner left, so the flow is paused |
| AUTHOR_LACKS_RIGHT | The owner can no longer do this, so the flow is paused |
| SKIPPED_ON_FAILURE | It didn’t work, so it was skipped. The run went on without it. |
| EARLIER_STEP_FAILED | A step before it didn’t work, so this one didn’t run |

- **B-9 (24). No page for an erased person.** Remove `ErasedNotice`. After erasing, the person is in no list, search, picker or org chart, and an old link opens the approved "not found" page ("Person not found" / "It may have been deleted." / "Open people"). Reports keep counting them without a name, as now. Settings › Data and privacy and the task for admins stay as built.

## Together with the other folders
- **Archive.** The archive windows of departments, teams, offices, legal entities, jobs and roles stay as built. Everything else is archived at once with Undo: `5-friendly-details`, 10 (UN-1).
- **Request time off.** B-13 is what the person sees before sending. The small window after sending and the path of approvers are `5-friendly-details`, 1 and 2.
- **Employee ID.** B-2 lets a company delete the field. Its default rights while it is there: `3-field-requests-and-approval`.
