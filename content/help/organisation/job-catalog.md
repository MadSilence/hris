---
slug: job-catalog
title: Job catalog, levels and grades
summary: Organise positions into job families, give each position a level from a career track, and assign people to positions.
audience: [admin]
routes: ["/settings/general/job-catalog", "/settings/general/job-levels"]
keywords: [job catalog, job title, position, job family, level, grade, career track, seniority]
updated: 2026-12-11
---

The job catalog is the list of positions people can hold. It lives under **Settings**, **Job catalog**, in two parts: **Job catalog** for families and positions, and **Job levels** for career tracks and their levels. Changing it is for administrators, or anyone whose role allows it.

## How it fits together

- A **job family** groups related positions, such as Engineering or Sales.
- A **job** (position) belongs to one family and has a name, an optional code, an optional short description and an optional **Level**.
- A **track** groups levels into a progression, for example Individual Contributor with levels from junior to principal.

A person's level always comes from their job: to change someone's level, give them a different position. The level appears as a column and a filter on the People table.

## Families and jobs

- **Add job family** creates a family. **Expand all** and **Collapse all** open or close every family.
- Turn on **Edit family** on a family to see its actions: **Add job**, edit, duplicate, archive, unarchive and delete. **Done editing family** closes them.
- From a job's actions you can edit it, **Duplicate** it (everything is copied except the code, which must stay unique), and **Assign people** to it.
- Duplicating a family copies it with all its positions; job codes are not copied.
- **Export job catalog** downloads every family with its positions, levels, status and the number of people in each.

Job codes are optional but must be unique in your company.

## Archive or delete

**Archive** keeps a job or family in the catalog, marked archived, but it can no longer be assigned. Archiving a family archives its jobs too. Archived families appear when you switch to the archived view; archived jobs stay in their family's list with an archived badge.

**Delete** removes it permanently. In both cases, people holding the position lose it — the dialog tells you how many first — and their profile shows no job until you assign a new one. The change is recorded in each person's job history.

## Levels and tracks

On **Job levels**, **Add track** creates a career track, and **Add level** adds a level at the bottom of a track. Use the arrows to move a level up or down. Each track shows how many employees and positions sit on its levels.

Renaming a level renames it on every position that uses it. Deleting a level takes it off those positions, but nobody loses their job. A delete is refused if two positions that differ only by that level would become identical. Deleting a track deletes its levels too.

To give many people a position at once, see [Bulk edit](/help/bulk-edit) or [Import people](/help/import-people). To use a job in a rule, see [Agents & flows](/help/automations).
