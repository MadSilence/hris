---
slug: export
title: Export
summary: Download the People table, or another list, as a CSV or XLSX file that shows exactly what you see on screen.
audience: [admin]
routes: ["/organization/people"]
keywords: [export, download, csv, xlsx, excel, spreadsheet]
updated: 2026-12-11
---

You can download the people you are looking at, and many other lists in noddo, as a spreadsheet.

## Export the People table

1. In [People](/organization/people), set up the table the way you want: search, filters, the **Drafts** toggle, columns and sort. See [The People table](/help/people-table).
2. Open **More actions** (the three dots at the top of the page) and choose **Export table**.
3. Choose whether to **Export all columns**. When it is off, the file has the columns shown in the table, in the same order. When it is on, it has every column you are allowed to see, including hidden ones.
4. Choose a **Format** and press **Export**.

The file contains the people in the table, in the same order, limited to the people you may also edit. A **Status** column is always included, even if you hid it, so a former employee is never mistaken for a current one. Values are written as you read them: option labels instead of codes, and people by name.

You only ever get what you are allowed to see. A column you cannot read is left out of the file rather than exported empty.

## CSV or XLSX

- **XLSX** (recommended) opens straight in Excel or Google Sheets, with real dates and numbers that sort correctly.
- **CSV** is lightweight, good for a quick look or for loading into another tool. It opens correctly in Excel, accents and other alphabets included.

In both formats, a value that looks like a spreadsheet formula is written as plain text, so opening the file never runs anything.

The file is named after what it holds plus today's date, for example people-20261210.xlsx.

## Other lists you can export

The same **Export** button and format choice appear on other lists in settings, including roles, offices, legal entities, departments and teams, the job catalog, custom attributes and public holiday calendars. A list export includes archived records, marked in a **Status** column, and the button usually says how many rows it will export.

## Who can export

Exporting needs edit rights on what you export, not just the right to view it. If you don't see the option, ask an administrator. See [Roles and permissions](/help/roles-and-permissions).

To bring people in from a spreadsheet instead, see [Import people from a file](/help/import-people).
