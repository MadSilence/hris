---
slug: bulk-edit
title: Bulk edit
summary: Change one field for many people at once in the People table, for a selection or for everyone matching your filters.
audience: [admin]
routes: ["/organization/people"]
keywords: [bulk edit, mass update, select, status, department, role, policy]
updated: 2026-12-11
---

Bulk edit applies one change to many people in one go, for example moving a group to a new office or giving them a role.

## Pick the people

In the [People](/organization/people) table, tick the checkbox on each row you want, or tick the box in the header to select every loaded row. A bar replaces the toolbar and shows how many people are selected.

If your filters match more people than the table has loaded, the bar offers **Select all N**. Choose it to act on everyone who matches the current search and filters, not only the rows on screen. **Clear selection** undoes the selection.

## Make the change

1. In the selection bar, press **Edit**.
2. Choose a **Field**.
3. Choose an **Action**: **Set** or **Clear** for most fields, **Add** or **Remove** for roles and time off policies.
4. Pick or enter the **Value**, then press **Apply**.

Changing **Status** asks you to confirm first, because it can change who has access.

## What you can change

What the list offers depends on your role:

- **Status**, **Hire date**, **Probation end**, **Contract end**, **Termination date** and **Employment type**
- **Department**, **Office**, **Legal entity** and **Job**, if you may edit those
- **Role** (add or remove), if your role lets you manage people's access
- **Time off policies** (add starts the policy today, remove ends it today)
- Custom fields you are allowed to edit for the whole company

Teams, managers and person fields are not offered here. Change those on each profile or from the team's own page.

## When some people are outside your access

If some of the selected people are outside what your role covers, nothing is changed straight away. The dialog lists who is outside your access and offers **Apply to N allowed** to change only the others, or **Back to selection** to adjust.

## Large changes

A change to many people runs in the background, and the dialog shows its progress. When it finishes, the table refreshes with the new values. A job changed this way shows **Bulk edit** as the reason in the person's position history.

To add new people from a spreadsheet instead, see [Import people from a file](/help/import-people).
