---
status: built
screen: notes-weekday
owner: Ulia
updated: 2026-12-08
---

# The weekday on a day label (Q-80)

Frame N1. Decided by Ulia 8 Dec: **C — this year.**

## What changes
- A day label carries the weekday for **every date in the current year** ("Thu, 12 Nov"); a date in another year has no weekday and carries its year ("14 Dec 2025").
- Replaces the built 21-day window (`WEEKDAY_DAYS = 21` in `NotesTab.tsx`).
- **The same rule for every list with day labels** (inbox, requests, history).

---

## Built
- One rule in the date formatter: a short date "with its weekday" names the weekday only when no year is written — "Thu, 12 Nov" this year, "14 Dec 2025" otherwise; a range the same ("25–27 Nov 2025"); a caller that hides the year keeps the weekday. Notes' 21-day window is gone, and every list that asked for weekdays (the inbox, requests, balance history, the time off panel and cards) follows it.
