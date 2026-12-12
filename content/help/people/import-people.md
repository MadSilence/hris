---
slug: import-people
title: Import people from a file
summary: Bring your people into noddo from a CSV or XLSX file, one new person per row, with nothing written until the file is free of errors.
audience: [admin]
routes: ["/settings/general/import"]
keywords: [import, upload, spreadsheet, csv, xlsx, migration, structure, leave balances]
updated: 2026-12-11
---

Import is for moving in. It creates new people from a spreadsheet. It never changes anyone who is already in noddo: if a row's email already belongs to somebody, that row is an error. To change existing people, use [Bulk edit](/help/bulk-edit).

Open it from **Settings**, then **Import & export**, or from the **More actions** menu on the [People](/organization/people) page, then **Import people**. If your role allows it, you can also import your **Structure** (departments and teams) and opening **Leave balances**. Import the structure first, then people, then balances.

## 1. Prepare the file

Press **Download XLSX template**. It has one column per field you may fill, lists to pick from, and an Instructions sheet. A **CSV template** is there too. Use CSV saved as UTF-8 or XLSX, up to 5 MB and 2,000 rows. Only the first sheet is read.

Every person needs a **First name** and **Last name**. Email is the key for each person. A **Manager** is given by email, and can be someone else in the same file. Department, team, office, legal entity and job must already exist in noddo, written by their names.

## 2. Upload and match columns

Upload the file. Our own template is matched automatically. For any other file, match each **Column in the file** to a field, or leave it **Not imported**. Tell noddo how your file writes text dates and decimals, then press **Check file**.

## 3. Fix errors

The check lists every problem in every row, and nothing is imported until there are none. Fix rows right on the page and press **Save and check**, or remove a row. You can also **Download file with errors**, fix it in your spreadsheet and upload it again.

## 4. Confirm and import

The summary says how many people will be created. Everyone is created as a draft. Anyone with a hire date after today is **Joining** until that day. People without an email cannot be invited. Uploading the same file again would create them a second time.

Tick **Invite everybody with an email once the import is done** if you want invitations to go out. Nobody else is notified, and onboarding does not start by itself. Invitations go out only if every row is created; if they don't, the report offers to invite the people created. Then press the import button, for example **Import 40 people**.

The import runs in the background, so you can leave the page. One import runs at a time.

## 5. Check the report

The report shows who was created and whether anyone was invited. A row can still fail if something changed after the check, and the others are created anyway. Use **Open people** to go to the People table, where the new people are under **Drafts**, or **See it in the logs**.

You can **Discard import** at any step before importing. Nothing has been written by then.
