---
slug: public-holidays
title: Public holidays and holiday calendars
summary: Create holiday calendars from a country template, edit their days, decide who gets which calendar, and keep them up to date.
audience: [admin]
routes: ["/settings/time/public-holidays", "/settings/time/public-holidays/new", "/settings/time/public-holidays/*"]
keywords: [public holidays, holiday calendar, bank holidays, template, region, half day, subscribe]
updated: 2026-12-21
---

Public holidays shorten leave requests and lower the hours expected in attendance. They live in holiday calendars under **Settings**, **Public holidays**, open to whoever may edit holiday calendars; deleting a whole calendar takes the right to manage them.

## Create a calendar

Press **Add calendar** and choose:

- **From template** — pick a country and, optionally, a **Region** to add the days that apply only there. You preview the holidays before creating the calendar.
- **Manually** — name the calendar and add every day yourself.

A calendar covers many years. Calendars made from a template fill next year's days automatically. On a calendar's page, **Load {year}** fetches a year from the template, and you can add a year's days by hand.

## Edit the days

Open a calendar and start editing on the **Holidays** tab. Each day has a date, an optional end date for holidays that last several days, a name, and a length — **Full day** or **Half day**. A half-day holiday is the afternoon off; leave over it is charged half a day.

If you change or remove a day that came from the template, it is marked **Edited**, and removed days are listed under **Removed provider days**. **Revert to provider** puts the template's version back.

A year that has ended is closed to changes: days already worked were counted with its holidays. To correct a mistake, open the year and press **Reopen to correct**. It stays open for one save, or until the end of the day.

**Holiday on a Non-working Day** decides what happens when a holiday falls on a weekend: no substitution, move it to the next, previous or nearest working day, or owe a day and choose the date by hand.

When the template's holidays change for a year that already has days, the change is applied by itself and leave over the changed days is recalculated. Two changes wait for an administrator instead, who gets a notification: a change to a day you had edited (**Take theirs** or **Keep ours**), and an answer that drops most of the year (**Apply changes** or **Dismiss**).

If the template's source stops answering, the days already in the calendar stay as they are. After two monthly updates in a row fail, whoever may edit holiday calendars is told once; in December they are also told when next year is still empty, so it can be loaded or typed by hand.

## Who gets which calendar

Each person gets one calendar, chosen in this order:

1. A calendar assigned to them directly, from a calendar's **Assigned people** tab.
2. Their office's calendar.
3. Their legal entity's calendar.
4. The company default, set at the top of the **Public holidays** page.

Set an office's or legal entity's calendar on its page under **Holiday calendar** — see [Offices and legal entities](/help/offices-and-legal-entities). The dialog previews who is affected. A change applies from today; leave before today keeps its price.

## Activate, archive and delete

From a calendar's row menu on the **Public holidays** page you can **Deactivate** it (it stops counting for everyone, but people stay assigned) or **Activate** it again, **Duplicate** it, **Archive** it, or **Delete** it. **Unarchive** brings an archived calendar back as inactive, so nothing changes until you activate it. Deleting is permanent; the dialog first shows how many people, days and subscription links are affected. Its people move, from today, to the next calendar that applies to them — their office's, their legal entity's or the company default — and their leave from today on is recalculated with it; leave before today keeps its price. An office, legal entity or company default that gave out the deleted calendar is left with none, so set it again if its people should get another one.

## Subscribe and export

**Subscribe in your calendar app** gives a link for your own calendar app. The link is shown only once, when it is made — copy it then. If you lose it or it leaks, **Create a new link**; the old one stops working. You can also export calendars.

See where holidays show up in [Company calendar](/help/company-calendar) and [Accrual and balances](/help/accrual-and-balances).
