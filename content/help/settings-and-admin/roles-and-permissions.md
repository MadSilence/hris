---
slug: roles-and-permissions
title: Roles, permissions, scopes and field access
summary: How roles decide what each person can open and change, over whom, and which profile fields they see.
audience: [admin]
routes: ["/settings/people/roles", "/settings/people/roles/*"]
keywords: [roles, permissions, access, scope, field access, admin, system owner, rights]
updated: 2026-12-11
---

Everything a person can do in noddo comes from the roles they hold. You manage roles in Settings under **Employee roles & access**, or go straight to [Roles and permissions](/settings/people/roles).

## The roles every company has

Three roles always exist and cannot be renamed or deleted:

- **System Owner** has full access to everything. Its rights cannot be changed, and the last owner cannot be removed. Only a System Owner can give or take this role.
- **Admin** runs the company day to day. You can adjust its rights.
- **Default User** is held by everyone and cannot be taken off a person. Its rights decide what every employee can do.

A **Manager** role is also created for you, as an ordinary role you can change or remove.

## Adding a role

Select **Add role**. Start from scratch, or tick **Choose from a template** to begin with a ready setup; you see exactly what the template creates before anything is applied. From a role's menu you can also edit its name, duplicate it, archive it or delete it. Archiving takes the role from everyone who holds it, but keeps its permissions so you can unarchive it later.

## Permissions and scopes

Open a role and go to **Permissions**. Each row is an area of the product, and each column is an action: **View**, **Edit**, **Manage**, and for profiles **Block**. In every cell you choose how far the right reaches:

- **Own record**, **Direct reports**, or both
- **My team**, **My department** (with or without the sub-teams and sub-departments)
- **My office**, **My legal entity**
- **Whole company**
- **Custom filter…** reaches everyone who matches the conditions you set, such as everyone in one country.

"My department" means something different for each person holding the role: it follows their own department. A custom filter reaches the same people for everyone.

The **Notifications** group in the same list decides which notification categories the role's holders may switch off for themselves. See [Notifications](/help/notifications).

Changes are collected as you go. Select **Review & Save** to see them all before they apply. Changing a role that touches company settings may ask you to confirm it is you.

## Field access

The **Field access** tab decides which profile fields the role can see and edit: for the person's **Own** profile, their **Direct reports**, and the **Whole company**. A field the role cannot see is simply left out for its holders, in profiles, lists and exports alike. First and last name are always visible. Fields marked **Sensitive** are never granted automatically, and people without access to one see a placeholder instead of its value.

## Giving roles to people

On a role's **Assigned users** tab, select **Assign**. Or use the **Users** tab on the roles page and open a person to tick their roles; the **Resolved permissions** and **Resolved field visibility** tabs show what their roles add up to before you save.

Related: [Custom attributes](/help/custom-attributes), [Logs](/help/logs).
