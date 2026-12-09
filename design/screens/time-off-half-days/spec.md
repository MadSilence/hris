---
status: built
screen: time-off-half-days
owner: Ulia
updated: 2026-12-08
---

# Time off — half days and a request across the period boundary (Q-75)

Changes to built screens (profile-time-off request window, company-calendar), decided by Ulia 8 Dec. Frames H1, H2, H4.

## What changes
- **Never "morning / afternoon" — "first half / second half"** (people have custom working days).
- **One day picked (H1):** label "Part of the day", segmented control "Full day · First half · Second half" under the month.
- **A range (H2):** "First day": "Full day · Second half"; "Last day": "Full day · First half" — two segmented rows under the month, as built.
- **Dates in words:** "10 Dec, first half"; "9 Dec second half – 11 Dec first half" — everywhere a request is written: card, All requests, the request in full, Cancel, Decline, balance history, notifications.
- **Across a period boundary (H4): ONE balance row, not two.** Left "−3 working days" with the small line "1 of them comes from 2027"; right the big number "23" with "days left in 2026". Only when the policy splits by year. The two stacked rows that were built go. No figure for the next period, no carry-over note.
- **The picking month** follows the new product-wide rule `../../RULE-DATE-PICKING.md` (capsule range, half ends, today without a ring, weekend tiles).

## States
Only the request window's middle part changes; every other state of the window is as built. Drawn: one day, first half (H1); a range with halves at both ends (H2); a range across New Year (H4).

## Words
See `words.md`. New strings: Part of the day · Full day · First half · Second half · First day · Last day · "{date}, first half" · "{date} second half – {date} first half" · "1 of them comes from {year}" · "days left in {year}".

## Changes to SPEC
The date-picking rule (`RULE-DATE-PICKING.md`) — product-wide, into SPEC's date picker section.

---

## Built
Built as drawn, not yet checked over the PNGs:
- **Words.** "First half / Second half" replace "morning / afternoon" in every place a request is written — the window's switches, the card, All requests, the request in full, Cancel, Decline, balance history, Who's out, the in-app notifications, the email texts, the calendar export and the calendar feed; the settings hint and the refusal for a wrong pair of halves too. One day: the visible label "Part of the day" beside "Full day · First half · Second half" (H1); a range: "First day: Full day · Second half", "Last day: Full day · First half" (H2), the label column 96 wide in both.
- **The balance row** carries the picked dates in words under the change when a half is picked ("Thu, 10 Dec, first half", "9 Dec second half – 11 Dec first half").
- **Across a period boundary (H4):** one row in the request window and in the request in full — "−3 working days", "1 of them comes from 2027", "23", "days left in 2026". A period that is not a calendar year is named by its dates instead ("… come from the period starting 1 Apr 2027", "days left until 31 Mar 2027").
- **Not drawn, our default:** when the *next* period is the short one, the row turns red and the small line says by how much ("2 of them come from 2027, which is 1 day short"); the big number stays this year's.
- **The picking month** follows `RULE-DATE-PICKING.md`: cells 42, rows 4 apart, one capsule holding the end circles, square at a week's edge; the half end a ring with its half in `--accent-ring`, the other half white; today `--accent-muted` without a ring; days off on a `--surface-subtle` tile with a tertiary number. The same in the shared date picker (every DatePicker / DateRangePicker), which reads the company's working week.
