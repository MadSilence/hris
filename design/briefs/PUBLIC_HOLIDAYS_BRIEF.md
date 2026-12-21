# Brief: Public holidays — everything the module does

For Ulia, to design the Public holidays screens from what is built. It describes **what the product does**, not how
today's screens look: they were built without a spec, so draw them as you see fit. Every rule here is read from the
code as it stands, and it was walked in the app.

How to read the marks:

- **⚠ Nuance** — works as intended, but easy to get wrong on a screen or to be surprised by.
- **❓ Question** — needs your answer (or both owners'). All of them are collected in § 15.

What is decided and why: `(claude)/DECISIONS.md` § "Public holidays". How it works inside:
`(claude)/technical_documentation/PUBLIC_HOLIDAYS.md`. Every word quoted below is today's wording in
`messages/en/timeOff.json` (`publicHolidays.*`, `binding.*`) and `messages/en/notifications.json` — change it freely in
the spec.

---

## 1. The idea in one paragraph

A company keeps **holiday calendars** — one per country or region, not per year ("Germany", "Germany — Bavaria").
Each calendar holds **days**, year by year; most come from a **provider** (a public holiday service) and keep
updating by themselves, and the company may edit, add or remove days on top. A calendar reaches people in two ways:
**by place** — an office, a legal entity or the whole company is given a calendar and everybody who works there
inherits it — or **by hand**, as a person's own. Holidays then do their work elsewhere: a request for leave does not
charge them, Attendance does not expect work on them, the company calendar and Home show them, and people can
subscribe to them in Outlook or Google Calendar. When a calendar changes, the leave already booked over the changed
days is counted again.

---

## 2. Vocabulary

| Word | Meaning |
|---|---|
| **Calendar** | A country or region's holidays, across all years. Has a name, a country, optionally a region, a substitution rule and a status |
| **Day** (holiday) | One date or a span of up to 31 days ("Christmas, 24–26 Dec"), with a name, full or half, inside one year |
| **Provider** / source | Where the days come from: Nager.Date (countries and regions) or, for countries it lacks, Google Calendar (country only). A calendar made by hand has none |
| **Template** | A provider's country or region, offered when a calendar is created |
| **Observed date** | The day people are actually off. Christmas on a Sunday may be observed on Monday — that is the substitution rule |
| **Substitution rule** | What happens to a holiday on a non-working day (§ 5.3) |
| **Override / Edited** | A provider day the company changed or removed. Shown as *Edited*; can be put back with *Revert to provider* |
| **Drift** | The provider changed days after they were loaded. Usually taken automatically; asked about only in two cases (§ 9) |
| **Binding** | A place's *Holiday calendar* field: the office, legal entity or company default whose people inherit the calendar |
| **Own calendar** | A calendar assigned to a person by hand. It replaces the inherited one, never adds to it |
| **Closed year** | Any year before the current one: leave was already counted with it, so it cannot be edited without reopening |
| **Subscription link** | A secret address that shows a calendar in an outside calendar app |

---

## 3. Who can do what

One right, `Public holiday calendars` (`ORG.PUBLIC_HOLIDAY_CALENDAR`), company-wide, three levels:

| Level | Gives |
|---|---|
| **View** | See calendars where one is picked: an office's field, the assignment dialog, a report, a subscription link |
| **Edit** | **Settings → Public holidays and everything in it**: create, duplicate, rename and change settings, activate, deactivate, archive, unarchive, Load year, Edit days, reopen a closed year, Revert to provider, answer a drift, assign people, export, see the delete's consequences. A place's binding also needs Edit on that office or legal entity. **The Settings item is shown only from Edit**. Holders are told about provider changes and failures (§ 10) |
| **Manage** | Deleting a calendar — and only that. (Deleting a *day* is an edit) |

Besides that:

- **A person's own holidays** are always theirs to see. Another person's need the company calendar's right
  (`People → Calendar`, view) over that person.
- **The calendar export** lists, on its people sheet, only the people the exporter may see — the same as the
  *Assigned people* tab.
- ⚠ The binding dialog's preview names only the people the reader may see, while its counts are the whole company's.

---

## 4. Settings → Public holidays — the list

The page has, top to bottom:

1. **Title and description** — "Public holidays", "Manage public holiday calendars and assign them to employees,
   locations or groups."
2. **The company default** — the *Holiday calendar* section for the whole company (§ 7): which calendar everybody
   gets when neither their office nor their legal entity gives one.
3. **The calendars table**: Calendar · Country / Region · Days · Years · Status, with a row menu. Active and archived
   calendars are separated (the archived view has its own empty text "Archived calendars will appear here.").
4. **Add calendar** — a menu with **From template** and **Manually** (§ 5). Shown only to Edit.
5. **Export** — all calendars to a spreadsheet (name, country, region, days, year, status, created by, created at).

**Row menu** (Edit only): Duplicate · Activate / Deactivate · Archive · Unarchive (on archived) · Delete (Manage
only). Each opens a dialog — the wording matters, see § 6. A row opens the calendar's page.

**States to draw**: loading; no calendars at all ("No public holiday calendars yet" — "Pick a template and the
holidays are added for you.", with *Add calendar*); no archived ones; a failed load; a reader without Edit (the page
is not reachable at all — they get the no-access page); a long calendar name; a calendar with a region.

⚠ A brand-new company is never empty: setup already built the country's calendar and made it the company default.

---

## 5. Creating a calendar

### 5.1 From a template

A dialog — "Choose public holiday template":

- **Template** — a searchable list of countries (and religious calendars from Google). Search matches the country's
  name and its code.
- **Region** — appears once a country with regions is picked: "National holidays only" or a region ("A region adds the
  days that apply only there on top of the national ones."). ⚠ Regions show as codes ("BY (DE-BY)") — the provider gives
  no names. ❓ Q1.
- **Details** of the pick: national or regional, country, language, the provider ("Public holidays in
  Germany from Nager.Date").
- **Use this template** → the new calendar page with this year's days already loaded.

States: the list loading; the regions failing ("The regions could not be loaded, so only the national holidays can be
used for now."); **the provider not answering** — the preview shows the failure and *Retry* instead of "No holidays
yet", and the editor stays usable below so the days can still be typed by hand; no templates at all.

### 5.2 Manually

The new calendar page with an empty editor: name, country, region, substitution rule, and the days. "Please add at
least one holiday day." if saved empty.

### 5.3 The calendar's settings (also *Edit calendar* later)

| Field | Notes |
|---|---|
| **Name** | Required, up to 120 characters, unique in the company. A rename that only changes letter case is a change |
| **Country**, **Region** | Region optional |
| **Holiday on a Non-working Day** | No substitution — the day is lost · Move to the next working day · Move to the previous working day · Move to the nearest working day · Owe a day, choose the date by hand |

⚠ "Non-working day" follows the **company's work week**, so a Friday–Saturday weekend works too.
⚠ Changing the rule moves the observed dates of every day, and leave from today on is counted again.

⚠ If the calendar is created but its days fail to save, the page says so ("The calendar was created, but its {year}
days were not saved") with **Open the calendar** — the calendar exists, the days do not.

---

## 6. Actions on a calendar — what each one does to people

This is the part people get wrong, so every dialog explains it. The difference between the four "take it out of use"
actions:

| Action | Its days count for its people? | People stay on it? | Reversible |
|---|---|---|---|
| **Deactivate** | No — "new leave requests over those dates will be one day longer" | Yes | Activate |
| **Archive** | No | Yes, assignments kept; nobody new can be assigned | Unarchive — comes back **inactive** on purpose, so nothing applies until somebody activates it |
| **Delete** (Manage) | — | **No**: each person falls, from today, to the next calendar that reaches them (their office's, their legal entity's, the company default) | No |
| **Duplicate** | — | Nobody is on the copy | — |

**Delete** first checks what depends on the calendar and lists it: how many people lose it, how many days go, how
many subscription links stop working. It also points to Archive as the way to keep everything. ⚠ A place whose field
handed out the deleted calendar is left with **None**; the journal names those places.
⚠ Leave already taken keeps its price; leave from today on is counted again against the calendar each person ends up
on. ❓ Q2.

**Duplicate** asks for a name (pre-filled "Germany (copy)", numbered when taken). The copy is a *manual* calendar —
no provider link — with all days, active, nobody assigned.

---

## 7. Bindings — the *Holiday calendar* field of a place

The same section appears in three places: an **office's** page, a **legal entity's** page and the top of
**Settings → Public holidays** (the company default).

**Precedence:** a person's **own** calendar → their **office's** → their **legal entity's** → the **company default**.
A UK-entity employee in the Berlin office gets the Berlin office's calendar. One calendar only — an own calendar
replaces the inherited one.

**The section** shows: the calendar given here (or none), "N people inherit it", **Set calendar** / **Change**, a
**Run log** link (the binding runs as a system automation; its log shows who received it), and when empty a line on
what people get instead ("People here get their legal entity's calendar, or the company default.").

**The dialog** — "Holiday Calendar for {place}":

1. Choose a calendar or none (a list of radio choices; arrow keys move between them).
2. **Review** — the preview, before anything is written:
   - "18 people will get Germany — Bavaria."
   - "3 people already have it by hand and will now inherit it."
   - "2 people keep their own calendar as an override." + their names ("Keeping their own: …").
   - "4 people keep their office's calendar, which comes first."
   - When clearing: "12 people will stop inheriting Germany from today and fall back to the next binding down."
   - "Nobody works here yet. Whoever joins will get Germany."
3. Apply. "A change applies from today, and leave before today keeps its price."

States: the paused binding — its calendar was archived: "Paused: this calendar is no longer available. Choose a calendar
again to apply it." ⚠ Its people keep the calendar they had until the field is set again.

⚠ **Archiving or deleting an office or legal entity removes its binding**; restoring the place does **not** bring it
back — the field reads empty.
⚠ A **remote office** (people working anywhere in a country) is bound like any office.
⚠ People who join, move offices or change legal entity get the right calendar by themselves, from the day of the move.

---

## 8. The calendar page

Header: the calendar's name, status, **Edit calendar** (§ 5.3), **Subscribe in your calendar app** (§ 11), **Export
calendar**. Two tabs: **Holidays** and **Assigned people**.

### 8.1 Holidays

- **Year** selector and a count ("24 Holidays").
- **Load {year}** — fill an empty year from the provider ("Loaded 12 days for 2027."; "2027 already has days —
  nothing was changed.").
- **Search** by name or date.
- The table: Date (a span shows "24–26 Dec · 3 days"), Name, Length (Full day / **Half day**); when the substitution
  rule moved a day, the legal date with a quiet "observed 27 Dec" beside it.
- **Edit** switches the whole year into an editor: rows of date, end date, name, full/half; *Add holiday day*; *Remove
  holiday*; **Save** writes the **whole year at once**. Field errors: name required, date required, end before start,
  "Overlaps "Christmas" (24–26 Dec)."
- **Edited** marker on a provider day the company changed; its tooltip says what the provider has ("The provider has
  Boxing Day on 26 Dec."). Row menu: **Revert to provider** ("Boxing Day is the provider's version again. 3 leave
  requests were recalculated.").
- **Removed provider days** — a list under the table of provider days the company deleted, each with Revert.

**A closed year** (any year before this one): "2025 has ended, so its holidays are closed to changes. Leave already
taken was counted with them." — no Edit, no Load year, no Revert. **Reopen to correct** → a confirmation → the year
is open for one save, today only ("2025 is open for one correction today. It closes again when you save.").
⚠ An old year with no days at all is not closed — nothing was counted with it.

States: no days for the year ("No holidays for 2027" — "Add holiday days for 2027, or load them from the source
above."); no search match; loading; the page failing; the Edited marks failing to load (the days show, with a line
that the marks are missing); a save refused because somebody else saved first.

⚠ **Only this page shows both dates.** Everywhere people meet the holiday — Time off, the company calendar, Attendance,
a subscribed calendar — a substituted day is just the observed day, with no "moved from". ❓ Q3.
⚠ **A half-day holiday is always the afternoon.** There is no "which half".
⚠ Revert is offered only outside Edit.

### 8.2 Assigned people

"People who have this holiday calendar assigned to them" — a list with search, and **Assign** (the product's
standard assignment dialog: by person, by group, or a live rule). Only people the reader may see are listed.
⚠ It does not say *why* somebody has the calendar (their own or inherited) — deliberately, on purpose for the
profile too.
⚠ Taking off a person's own calendar gives them back the inherited one. An inherited calendar cannot be taken off by
hand: change the place's field instead.

### 8.3 Export

Three sheets: General Information, Holidays, Assigned Users (only people the exporter may see).

---

## 9. When the provider changes or stops answering

Once a month the system checks every provider-linked calendar for this year and next:

- **An empty year** is filled.
- **A provider's new name** for a day is taken quietly, unless the company renamed that day.
- **Other changes** (a day added, moved, removed) are **taken automatically**, and the leave over them counted again.
  Nobody is told — people whose leave cost changes hear it from Time Off ("Time off re-priced").
- **Two cases ask instead** (a *drift*): the provider changed a day **the company edited** (a *conflict*), or the answer
  **drops more than half the year** (more likely a broken answer). Holders of Edit get an actionable notification and
  an email: what changed, how many people follow the calendar, which leave requests touch those days.
  - An ordinary drift: **Apply** or **Dismiss** (dismiss means "keep ours" for those days).
  - A conflict: "The source now says X; yours says Y." — **Keep ours**, **Take theirs**, or edit the calendar. The
    company's version stays in force until somebody answers.
  - The first answer closes everyone's copy; the card then reads the outcome ("Your version was kept").
- **The provider not answering**: after **two monthly checks in a row** the editors are told once — "Holiday source
  not answering". In December, if next year is still empty, they are told at once ("2027 of Germany is still empty —
  load it, or add the days by hand.").

⚠ Today these questions live only in the notification card. There is no drift marker on the calendar page itself.
❓ Q4.

---

## 10. Notifications and emails

| What | Who | Actionable | Email |
|---|---|---|---|
| Holidays changed at the source (a drift) | holders of Edit | Apply / Dismiss | at once |
| Your holiday edits differ from the source (a conflict) | holders of Edit | Keep ours / Take theirs | at once |
| Holiday source not answering / next year still empty | holders of Edit | no | at once |
| Time off re-priced | the person, and whoever decides their leave | no | by their settings |

---

## 11. Subscription links

**Subscribe to "Germany"** — from the calendar page. Nothing is created until the person asks: **Get the link** →
the link is shown **once** ("Copy it now: for security, the link is shown only once."), with **Copy link**. Later the
dialog says a link exists and when it was made, and offers **Create a new link** (the old one stops working at once).

A person's **own** link lives in **My preferences → Calendar**: their time off, and by two switches of their own, their
public holidays and their teammates' approved time off ("Name — time off", never the type).

⚠ A link dies quietly (the app shows a 404) when its owner leaves, loses the right to see calendars, or the calendar
is deactivated or archived.

---

## 12. Where holidays appear outside Settings

| Place | What |
|---|---|
| **Time off** — request window | Holidays are not charged; a half-day holiday charges half ("27 Dec is a half-day holiday, so it counts as half a day") |
| **Company calendar** | Holidays marked per person, from each person's own calendar |
| **Attendance** | No work expected on a holiday; half the day's norm on a half-day holiday |
| **Home → Who's out** | A half-day holiday is treated as a working day |
| **Automations** | Trigger "a public holiday is N days away / comes / N days have passed", each person on their own calendar's holidays |
| **Reports** | The *Public holidays* dataset: days, days off, half days, by calendar, year, country, region, type, name |
| **First run** | Setup builds the country's calendar ("Building your public holiday calendar") |
| **Example company** | Germany for the Berlin headquarters, the United Kingdom for London, each office bound; one day edited so *Edited* shows |
| **A person's data export** | Their calendar history and assignments |
| **Profile** | Nothing — the profile does not say which calendar a person follows |

---

## 13. What needs a screen (function only)

1. Settings → Public holidays: the company default, the calendars list, its row actions and dialogs (§§ 4, 6).
2. Choose a template (§ 5.1), and the new-calendar page (§ 5.2).
3. Edit calendar settings (§ 5.3).
4. The calendar page: Holidays with the year editor, Edited, Removed provider days, closed and reopened years (§ 8.1).
5. Assigned people (§ 8.2).
6. The *Holiday calendar* section and its dialog on an office, a legal entity and the company default (§ 7).
7. Subscribe to a calendar (§ 11).
8. The drift, conflict and source-failing notification cards (§ 9) — these sit in the inbox, so they belong with its
   screens (`NOTIFICATIONS_BRIEF.md`).
9. Delete with its consequences; Deactivate, Archive, Unarchive, Duplicate (§ 6).

---

## 14. Nuances and traps, in one list

- A calendar is **not a year**: one calendar, many years.
- **An own calendar replaces the inherited one**, never both.
- **Changes apply from today**; leave before today keeps its price.
- **Unarchive brings a calendar back inactive.**
- **Deleting a calendar leaves the place's field at None.**
- **Restoring an office or legal entity does not restore its binding.**
- **Years before this one are closed**; reopening is for one save, today.
- **A year is saved whole**: the editor has no per-day save.
- **A half-day holiday is the afternoon**, always.
- **A substituted day looks like any other** outside the calendar page.
- **Regions are codes.**
- **The profile is silent about calendars.**
- **The settings page needs Edit**; View alone only lets you pick a calendar elsewhere.

---

## 15. Questions

| | Question | Options | Recommended |
|---|---|---|---|
| **Q1** | Regions show as codes ("BY (DE-BY)"). Also in the owners' list, `NEED_TO_DISCUSS.md` § 111 | (a) keep codes; (b) a short list of names kept in code for the countries we sell to; (c) names from another source | (b), once a customer outside Germany asks |
| **Q2** | Leave entered later for a date before a calendar was deleted is priced against the calendar the person is on now. Also in the owners' list, § 111 | (a) as built — Archive keeps the history; (b) keep a deleted calendar's days for history | (a) |
| **Q3** | Outside the calendar page, a substituted day shows only its observed date ("Boxing Day" on Monday 28 Dec, nothing about Saturday) | (a) as built; (b) a quiet "moved from Sat 26 Dec" where a person sees the day | Yours to draw |
| **Q4** | Drift questions live only in the notification card | (a) as built; (b) also a banner on the calendar page while one is open | (b) — whoever opens the calendar sees why it is waiting |
| **Q5** | The binding is a field on the office, the legal entity and the top of this page; the calendar page does not show where it is bound | (a) as built; (b) the calendar page lists the places that give it out | Yours to draw |

The owners also have open: whether the seeded *Manager* role should see calendars, so managers can read the holidays
report (`NEED_TO_DISCUSS.md` § 111).
