---
slug: leave-types-and-policies
title: Leave types and policies
summary: Set up the kinds of leave your company offers and the policies that hold the rules - quota, renewal, counting, requests and approvals.
audience: [admin]
routes: ["/settings/time/leave-type", "/settings/time/leave-type/*/policies", "/settings/time/leave-type/*/policies/*"]
keywords: [leave type, policy, vacation policy, sick leave, quota, approval chain, settings, time off setup]
updated: 2026-12-10
---

Time off is set up in three layers:

- A **leave type** says what the leave is: Vacation, Sick, Parental and so on.
- A **policy** inside a type holds the rules: how much, how it is earned, how it is counted and who approves.
- An **assignment** gives a policy to people. See [Give a policy to people](/help/assign-policies).

One type can hold several policies; a person can have only one active policy of each type. An administrator manages them under **Settings**, **Time & time-off**, **Time off**, or at [Leave types](/settings/time/leave-type).

## Leave types

Press **Add leave type** and give it a **Name**, an optional **Description** and a **Category** (Vacation, Sick, Parental, Unpaid or Other), which is used for icons and reports. Archiving a type stops it from being used for new requests; existing requests keep it, and you can unarchive it any time.

## Policies

Open a leave type to see its policies, then press **Add policy**. The policy window walks through these steps, and you can jump to any of them:

- **Basics**: name, unit, effective date, whether the leave is paid, and whether it is **Private**, so colleagues see only "Time off" instead of the type.
- **Entitlement**: the **Yearly quota** or an unlimited quota, whether it is granted **Upfront** or **Accrued**, and when the balance renews.
- **Accrual**, **Carryover & balance** and **Tenure rewards**: how days are earned, what is carried into the next period, whether balances may go negative, and extra days for years of service. See [Accrual, balances and adjustments](/help/accrual-and-balances).
- **Counting**: calendar days or working days, and whether public holidays inside a request use up balance.
- **Requests**: minimum and maximum length, half days, overlapping requests, notice, and requests in the past.
- **Approvals**: whether approval is needed, the **Approval chain** (the employee's manager or a specific person per step), how they decide (in order, all in any order, or any number of them), and the **Fallback approver** role for steps nobody else can decide.
- **Eligibility**: a waiting period, counted from the hire date, before new joiners can take this leave.
- **Restrictions**: dates when nobody may be away, and caps on how many people of the same team, department or company may be away at once. Each can refuse those days or only warn.
- **Editing**: who may change requests, and whether a change goes back for approval.

Finish with **Save as draft** or **Save & activate**. A draft is offered to nobody until you press **Activate**. A policy that requires approval but names nobody cannot be activated.

## Changing a policy later

Edits apply to new requests. Before saving, the window tells you how many existing absences were counted under the current rules; those are not recalculated.

From the list you can also **Duplicate** a policy (the copy starts as a draft), **Archive** it (it stops being offered and comes back as a draft if unarchived), or **Delete** it, which works only for a draft with nobody assigned.
