---
slug: logs
title: Logs
summary: The company's read-only audit log of who did what, when and what changed, with filters, search and export.
audience: [admin]
routes: ["/settings/admin/logs"]
keywords: [logs, audit, audit log, history, activity, journal, who changed]
updated: 2026-12-24
---

The audit log records everything that happens in your company: every change people make, sign-ins, refused attempts, exports, and the work flows and background jobs do. Find it in Settings under **Admin**, then [Logs](/settings/admin/logs).

Only System owners can open it, and people whose role includes the Logs right. No role has that right to begin with, Admin included: a System owner gives it. Anyone who can open it sees every entry in full, so give this right carefully.

## Reading the list

Each row says **When**, **Who** did it, **What** they did, **On what**, and **About whom**. Newest entries come first; scroll down to load older ones. Nothing is deleted from the log over time.

Names are kept as they were at the moment, so an entry still reads correctly after a person or department is renamed or deleted. When a person is deleted, or their data is erased, their entries stay: the date, the event and the names of the fields are still there, the person's name becomes a neutral one, and each value reads **Removed with the person's data**.

Some entries were made by the system rather than a person, for example a time-off renewal or a flow. The row says what applied the change. An entry made by somebody logged in as another person names both. An entry made through an outside AI assistant says so.

## Opening an entry

Select a row, or the arrow at its end, to open it in place. You see what changed, each value before and after, plus the details behind it: the actor's role at the time, whether a person, the system or an integration did it, the IP address and device, and references to the records involved.

The log is read-only. Nothing can be edited or removed from this page.

## Finding something

- **Search** matches the names on the entries: who did it, what it was done to, and whom it was about.
- **From** and **To** limit the period.
- **Module** and **Action** narrow it to one area and one kind of event. Actions are grouped by module.
- **Kind** picks the type of change, such as created or deleted.
- **Done by** shows only what **A person**, **The system** or **An integration** did.
- **Through** shows only what was done through **An outside AI assistant**.

Use **Clear** to reset the filters.

## Exporting

**Export** downloads the entries that match your current filters as a CSV file, up to the newest 50,000. If there are more, the last row says so: choose a shorter period to export the rest. The export itself is recorded in the log.

Related: [Roles and access](/help/roles-and-permissions), [Export](/help/export).
