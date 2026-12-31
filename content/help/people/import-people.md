---
slug: import-people
title: Import people from a file
summary: Bring your departments, people, leave balances and past leave into noddo from spreadsheets, with nothing saved until every row is right.
audience: [admin]
routes: ["/settings/general/import"]
keywords: [import, upload, spreadsheet, csv, xlsx, zip, migration, structure, leave balances, leave history]
updated: 2026-12-31
---

Import is for moving in. It creates new people from a spreadsheet. It never changes anyone who is already in noddo: if a row's email already belongs to somebody, that row is an error. To change existing people, use [Bulk edit](/help/bulk-edit).

Open it from **Settings**, then [Import and export](/settings/general/import), or from the **More actions** menu on the [People](/organization/people) page, then **Import people**.

## 1. Prepare the files

There are four kinds of file: **Structure** (departments and teams), **People**, **Leave balances** and **Leave history**. Use the export of your old tool, your own spreadsheets, or press **Template** beside a kind and fill it in. Use CSV saved as UTF-8 or XLSX, up to 5 MB and 2,000 rows each. Only the first sheet is read.

Every person needs a **First name** and **Last name**. Email is the key for each person: managers, leads, balances and past leave all point to people by email. A department or a manager may come from another file you drop at the same time. Offices, legal entities and jobs must already exist in noddo, written by their names.

## 2. Drop them

Drop the files together, one of each kind, or a ZIP file with all of them. noddo tells what is in each from its columns. If it cannot, it asks you **What is in it?** If a column that must be filled was not found, match each **Column in the file** to a field.

## 3. Look and fix

noddo shows what it found. Nothing is saved yet. Press **Look** to see the rows and change a cell, or **Fix** where something is wrong: click a red cell, type the right value, then press **Check again**. You can also **Download file with errors** and fix it in your spreadsheet.

Balances may be for a kind of leave that has no policy yet. noddo then offers to make a policy for each one, or you can pick a policy you already have. Change the rules later in **Time off**.

## 4. Bring it in

Tick **Invite everybody with an email once the import is done** if you want invitations to go out. They go out only if every person's row is created. Then press **Bring it in**.

The files go in one after another in the background, so you can leave the page. One import runs at a time. People are created as drafts. Anyone with a start date after today is **Joining** until that day. If a file stops, the files after it do not go in either, and the page says what came in and what did not.

Past leave shows in each person's **All requests**, under **Before noddo**. It is history only and does not change any balance.

You can press **Start over** at any step before bringing the files in. Nothing has been saved by then.
