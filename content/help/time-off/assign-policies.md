---
slug: assign-policies
title: Give a policy to people (by hand, by filter, from a date)
summary: Assign a time off policy to one person, to a hand-picked group, or to everyone who matches a filter, starting on the date you choose.
audience: [admin]
routes: ["/settings/time/leave-type/*/policies/*", "/organization/people/*/time-off"]
keywords: [assign policy, assignment, live rule, filter, effective date, end assignment, eligibility]
updated: 2026-12-12
---

People can request time off only under a policy they have been given. One rule holds however a policy is given — to one person, to a group or by a live rule: a person holds one active policy of each leave type, only active policies are given (not drafts or archived ones), and a policy that renews on the hire anniversary needs the person's hire date. One person is refused with the reason; in a group, the people it does not fit are skipped and the rest are assigned.

## One person, from their profile

Open the person's profile and go to the **Time off** tab. If your role allows it, press **Assign policy** (it is not offered on your own profile) (on an empty tab it sits under **No time off policy yet**). Choose the **Policy**, set **Effective from**, check the **Yearly entitlement**, and press **Assign policy**. The opening balance is granted right away, so the person can request leave as soon as the window closes.

## Several people, from the policy

Open the policy from [Leave types](/settings/time/leave-type), go to its **Assignments** tab and press **Assign people**. Then choose one of two ways.

**By hand.** Tick the people you want, using **Filter** and search to find them. Set **Effective from** and, if the assignment should end, **Effective to**. People picked by hand are assigned once, and no rule takes that away later. Up to 300 people can be picked at a time.

**By filter.** Set filters such as department, office or legal entity, then tick **Select everyone who matches**. This creates a live rule: everyone who matches now gets the policy from today, and anyone who starts matching later gets it from the day they match. People who stop matching lose only what the rule gave them. You can find, change or switch off the rule later; see [Agents & flows](/help/automations).

Press **Review** (it reads, for example, **Review 12 people**) to see how many people will be assigned and how many will be skipped, and why: for example, they already have it, have another policy of the same leave type, have no hire date for an anniversary policy, or have left the company. Then press **Add 12 people** or **Create live rule**. People who have left can be found but not assigned; people who have not started yet are assigned normally.

## Warnings before you assign

The window warns you when:

- the policy's approval chain has nobody to sign for someone, for example a manager step for a person with no manager. The assignment works, but their requests are refused until somebody can approve them;
- the policy renews on the hire anniversary and someone has no hire date. Set the hire date first; until then they are skipped.

## Seeing and ending assignments

The **Assignments** tab shows how many people are assigned and from when. Use **Show ended** to include past assignments, and **History** to see every assignment and removal, by hand or by rule, and who made it.

To take someone off the policy, press the cross next to their name and confirm **End assignment**. The balance the person already has is kept.

People are notified when a policy is assigned to them or ended. To create policies, see [Leave types and policies](/help/leave-types-and-policies).
