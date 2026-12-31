---
slug: roles-and-permissions
title: Roles and access
summary: How roles decide what each person can open and change, over whom, and which profile fields they see.
audience: [admin]
routes: ["/settings/people/roles", "/settings/people/roles/*"]
keywords: [roles, permissions, access, scope, field access, compare roles, admin, system owner, rights]
updated: 2026-12-31
---

Everything a person can do in noddo comes from the roles they have. If somebody has several roles, they add up. You manage roles in Settings under **Roles and access**, or go straight to [Roles and access](/settings/people/roles).

## The roles every company has

Five roles always exist and cannot be renamed, archived or deleted:

- **System owner** can do everything. That cannot be changed, and the last owner cannot be removed. Only a System owner can give or take this role. Billing and going live stay the owner's alone: no other role can be given them.
- **Admin** runs the company day to day. You can change what it allows. It does not open [Logs](/help/logs) unless a System owner gives it that right.
- **All employees** is for everyone and cannot be taken off a person. What it allows, every employee can do.
- **Manager** is for everyone who has people reporting to them, and nobody else. noddo gives it with the first report and takes it with the last; you cannot give or take it by hand, but you can change what it allows.
- **Team lead** is for everyone who is the lead of an active team, and nobody else. It comes with leading a team and goes when they stop; you cannot give or take it by hand, but you can change what it allows. It reaches the people in the teams they lead.

## What you may change

Nobody gives more than they have:

- You can change a role, and give or take it, only if it allows nothing you cannot do yourself.
- You cannot change a role you have. Ask someone else who manages roles. All employees, Manager and Team lead are the exceptions, since almost everyone has them.

Where a role is closed to you, its page says why.

## Adding a role

Select **Add role**. Start from scratch, or tick **Choose from a template** to begin with a ready setup; you see exactly what the template creates before anything is applied. To start from a role you already have, open it and select **Duplicate**.

## What a role can do

Open a role. On the **Access** tab each row is a part of the product and each column says whose: their **Own**, their **Direct reports**, the **Same team**, the **Same department**, the **Whole company**, or **Other** people you choose.

1. Click a box and pick a level. The menu says what each level lets them do. A higher level includes the lower ones.
2. In **Direct reports** you can include everyone below them; in **Same department** you can include sub-departments.
3. In **Other** you choose people by conditions, or by name. **Their office** and **Their legal entity** follow whoever has the role.
4. Select **Save**. noddo lists the changes in plain words, and how many people they reach, before anything applies.

For things people make — documents, notes, forms, reviews, processes, reports, news and handbook pages — the middle level covers the ones they made themselves, and **Manages** covers everybody's.

Grey boxes are what everyone already has through All employees. **What the role can do** shows only what this role adds; **Everything** shows every row. A change to company settings asks you to confirm it is you.

## Profile fields

The **Profile fields** tab decides which fields on a profile the role sees and changes, and whose. A field the role cannot see is left out everywhere: on profiles, in lists and in exports. First and last name are always visible. A new field marked **Sensitive** goes to Admin only, and showing one beyond a person's own profile asks you to confirm it is you.

## Comparing roles

The **Compare** tab puts up to four roles beside each other. Drag them into the order you like, or switch to **Only differences**. You can change a box right there; all the changes are reviewed and saved together.

## Giving roles to people

- From a role: select **Add people**. Under **Only for a while** you can set the first and last day.
- From a person: open the **People** tab on the roles page, or the person's profile, and tick their roles.

You can give a role to the people you manage profiles for, and only to them. A flow that gives a role reaches whoever comes to match it, so it needs someone who manages the whole company; and no flow does more than its author may do by hand.

You can also ask the assistant: "give Maria the Payroll role", "who may see salaries?", "why can't Tom see time off?". It answers from the roles and shows any change as a card you apply yourself. Anybody may ask it why they cannot see something themselves; only a System owner or an Admin is told about somebody else.

## Archiving, unarchiving and deleting a role

Before you archive or delete a role, the confirmation lists everyone who has it, the flows that give it and the leave policies that ask it. Nobody is notified.

- **Archiving** leaves the role with its people but it stops giving them anything. Their profiles show it as archived. Nobody new can get it, starts planned for later are canceled, and the flows that give it are turned off. A leave policy that asked this role when nobody in its chain could answer asks Admin from then on.
- **Unarchiving** gives everyone who still has the role its access back at once: the confirmation says how many people that is. You can unarchive a role only if it allows nothing you cannot do yourself. Its flows stay off: the confirmation shows, for each, who it would give the role to today, or why it cannot be turned on yet. Turn each one on yourself when it is right.
- **Deleting** takes the role from everyone, and cannot be undone. A deleted role can’t be brought back.

Related: [Custom attributes](/help/custom-attributes), [Logs](/help/logs).
