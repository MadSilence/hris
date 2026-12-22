# Public holidays — the design against the brief and the built module

Decided by Ulia on 22 Dec 2026 while designing from `briefs/PUBLIC_HOLIDAYS_BRIEF.md`. § numbers are the brief's. Where this file and the brief disagree, this file is the design.

## Goes away
- **The precedence chain** own → office → legal entity → company default (§ 7). The company picks **one way** for everyone (T-1). **Legal entities have no holiday calendar**: no binding, no field on a legal entity's page, no line about it in any dialog.
- **The Holiday calendar section on top of Settings › Public holidays** (§ 4.2) and the calendars table with columns Calendar · Country / Region · Days · Years · Status (§ 4.3). The page is the Calendars tab as drawn, and the company's calendar is set in Who gets what › The same for everyone and in Settings › Company.
- **Deactivate, Archive, Unarchive** of calendars (§ 6) and the archived view. A country's calendar is **removed** (it stays in the list of countries); an own calendar is **deleted**. This is on purpose different from the product-wide archive flow built on 22 Dec: calendars have no archive.
- **Editing a country's calendar** (§ 8.1): no Edit, no "Edited" marker, no "Revert to provider", no list of removed provider days. A country's calendar is only to look at; to change holidays the company makes a copy, which is an own calendar.
- **The year editor that saves a whole year at once**, **Load {year}** and **Reopen to correct** (§ 8.1). Holidays of an own calendar are added (several at once) and edited one by one; a country's years fill by themselves; a year that has ended is only to look at.
- **Search in a calendar's holiday list** (§ 8.1).
- **The "Manually" page** with name, country, region, substitution rule and the days, and "Please add at least one holiday day." (§ 5.2). An own calendar starts from a small window and may be empty.
- **Country and Region as fields of an own calendar** (§ 5.3). An own calendar has a name and an icon.
- **The substitution rule as a setting of a country's calendar** (§ 5.3). It follows the country's law and is shown as text (T-4). It stays a setting only on an own calendar.
- **The Run log link and the three-step "Holiday Calendar for {place}" dialog** with its review (§ 7). Changes on Who gets what are made in place and kept by Save; switching the way asks once (frame 2c).
- **"Get the link", shown once** (§ 11). The Details tab has the link in a field with Copy.
- **The two switches of a person's own link** in My preferences › Calendar, as far as holidays go (§ 11): public holidays and company days off are always in the link (FIXES MP-1). The teammates' switch stays.
- **Drift questions** — Apply / Dismiss, Keep ours / Take theirs, and their notification and email (§ 9, § 10; brief Q4). See "Source changes" below.

## New
- **Who gets what**: one way for the company — The same for everyone · By office · By country · Custom mix — and the people picked by hand.
- **The first opening**: the question asked once.
- **By country**: the country comes from the home address; a missing country's calendar is added by itself; people are asked for their address in a task and an email.
- **No public holidays** as something a person, or a line of the mix, can have.
- **Company days off**: one list for the whole company, on top of any calendar.
- **Make your own calendar** with an icon; **Add holidays**, several at once; **Copy from {year}**.
- **A calendar's People tab** with Change calendar and Remove; **Add people** by hand only.
- **The Details tab**.
- **The same change from noddo AI** (a change card), from the profile and from the office page.
- **On the profile**: Holiday calendar in Personal info › Employment; the line under the Time off calendar and the year window.

## Changed
- **Add calendar** is one window for several countries at once, the countries where people live first; regions are picked in the row, **several at a time**, shown by **name** (brief Q1: names, T-3).
- **The company's calendar** is changed in two places that show the same value: Who gets what › The same for everyone, and Settings › Company.
- **Duplicate** of a country's calendar is "Make a copy to edit"; by default everyone moves to the copy.
- **Deleting a holiday** says what it does in three lines (frame 12b).
- **A moved holiday** (brief Q3): outside the calendar's page as built — only the day off itself; on the calendar's page its card adds "Moved from Sun, 26 Dec".
- **Where a calendar is given out** (brief Q5): the People tab ("Gets it from") and Who gets what.

## Source changes (§ 9)
A country's calendar cannot be edited by the company, so nothing the source sends can clash with the company's version, and there is nothing to ask the customer. Changes from the source go in by themselves, as built since 20 Dec; people whose time off changes hear it from Time off. What is left is T-2: an answer that drops more than half a year is not applied and goes to noddo's own support.

## Kept as built
- Time off entered later for a date before a calendar was removed or deleted is counted by the calendar the person has now (brief Q2, option a). There is no archive to keep the history.
- Export of all calendars (the Download button).
- Where holidays work outside Settings (§ 12): Time off, the company calendar, Attendance, Home, Automations.
- Who may open the page.
