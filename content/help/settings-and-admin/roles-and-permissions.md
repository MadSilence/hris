---
slug: roles-and-permissions
title: Roles, permissions, scopes and field access
summary: How roles decide what each person can open and change, over whom, and which profile fields they see.
audience: [admin]
routes: ["/settings/people/roles", "/settings/people/roles/*"]
keywords: [roles, permissions, access, scope, field access, admin, system owner, rights]
updated: 2026-12-22
---

Everything a person can do in noddo comes from the roles they hold. You manage roles in Settings under **Employee roles & access**, or go straight to [Roles and permissions](/settings/people/roles).

## The roles every company has

Four roles always exist and cannot be renamed, archived or deleted:

- **System Owner** has full access to everything. Its rights cannot be changed, and the last owner cannot be removed. Only a System Owner can give or take this role. Billing and going live stay the owner's alone: no other role can be given them.
- **Admin** runs the company day to day. You can adjust its rights.
- **Default User** is held by everyone and cannot be taken off a person. Its rights decide what every employee can do.
- **Manager** is held by everyone who has people reporting to them, and by nobody else. noddo gives it with the first report and takes it with the last; you cannot give or take it by hand, but you can change what it allows. A manager reaches everybody below them, not only their direct reports; approving requests stays with the direct manager.

## Adding a role

Select **Add role**. Start from scratch, or tick **Choose from a template** to begin with a ready setup; you see exactly what the template creates before anything is applied. From a role's menu you can also edit its name, duplicate it, archive it or delete it.

## Archiving, restoring and deleting a role

Before you archive or delete a role, the confirmation lists everyone who will lose it, the flows that give it and the leave policies that ask it. Nobody is notified.

- **Archiving** takes the role from everyone, keeps its permissions, and pauses the flows that give it. A leave policy that asked this role when nobody in its chain could answer asks Admin from then on.
- **Restoring** brings the role back with nobody holding it. Its flows stay paused: the confirmation shows, for each, who it would give the role to today, or why it cannot be turned on yet — for example, the department it looks at was deleted, or its owner left. Turn each one on yourself when it is right.
- **Deleting** works like archiving, and cannot be undone.

## Permissions and scopes

Open a role and go to **Permissions**. Each row is an area of the product, and each column is an action: **View**, **Edit**, **Manage**, and for profiles **Block**. In every cell you choose how far the right reaches:

- **Own record**, **Direct reports**, or both
- **My team**, **My department** (with or without the sub-teams and sub-departments)
- **My office**, **My legal entity**
- **Whole company**
- **Custom filter…** reaches everyone who matches the conditions you set, such as everyone in one country.

"My department" means something different for each person holding the role: it follows their own department. A custom filter reaches the same people for everyone.

The **Notifications** group in the same list decides which notification categories the role's holders may switch off for themselves. See [Notifications](/help/notifications).

Changes are collected as you go. Select **Review & Save** to see them all before they apply. Changing a role that touches company settings asks you to confirm it is you.

## Field access

The **Field access** tab decides which profile fields the role can see and edit: for the person's **Own** profile, their **Direct reports**, **Everybody below** them, and the **Whole company**. A field the role cannot see is left out for its holders, in profiles, lists and exports alike — never shown in part. First and last name are always visible. Fields marked **Sensitive** are never granted automatically, and showing one beyond a person's own profile asks you to confirm it is you.

## Giving roles to people

On a role's **Assigned users** tab, select **Assign**. Or use the **Users** tab on the roles page and open a person to tick their roles; the **Resolved permissions** and **Resolved field visibility** tabs show what their roles add up to before you save.

You can give a role to the people you may manage, and only to them: someone who manages one department gives roles in that department. Giving or taking Admin — or any role that can change company settings — needs the right to manage roles, and asks you to confirm it is you. A flow that gives a role reaches whoever comes to match it, so it needs someone who manages the whole company; and no flow does more than its owner could do by hand.

You can also ask the assistant: "give Maria the Payroll role", "who may see salaries?", "why can't Tom see time off?". It answers from the roles and shows any change as a card you apply yourself.

Related: [Custom attributes](/help/custom-attributes), [Logs](/help/logs).
