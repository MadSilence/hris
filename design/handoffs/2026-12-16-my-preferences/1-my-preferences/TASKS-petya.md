# Tasks for Petya — what the product must do for My preferences

These are things the new page needs that the product may not hold or do yet. Each is a task, not a question:
if it already works, tick it and move on.

- **T-1 Personal date format, time format and week start.** Each person can keep the company's or pick their own
  (Same as the company · 16 Dec 2026 · 16/12/2026 · 12/16/2026 · 2026-12-16; 24-hour · 12-hour; Monday · Sunday ·
  Saturday). Every date, time and calendar in the product then follows the person's choice.
- **T-2 Language list = the localisation list.** The Language menu shows "Same as the company (…)" and then the product's
  languages A–Z, each in its own language: Čeština, Deutsch, Eesti, English, Español, Français, Italiano, Polski,
  Português, Română, Українська. **Remove Russian** from the product entirely (it is never offered).
- **T-3 Everything saves at once.** No Save button on this page: every pick and every switch saves on change, then
  "✓ Saved" shows beside the title for ~2 s. On failure the control goes back and the error toast with Retry shows (MP28).
- **T-4 Birthday year.** A second switch "Show the year too" (off by default); when on, colleagues see the year as
  well. Replaces "Show my birthday on Home" in My preferences (the Home header colour stays in Edit home).
- **T-5 One delegate, no dates.** "Delegate my approvals while I’m on leave" + one person for all leaves. While the
  person is on leave, requests waiting on them also go to that person. "Delegated to you" lists whose approvals come
  to you now (MP07). The line manager is first in the picker.
- **T-6 Notifications.** Tasks can be switched off (only System is always on). Switching "In the app" off switches
  "By email" off. A category the company locked shows "Managed by your organization".
- **T-7 Daily email at any hour.** All 24 hours (now: check the list); the person's time zone.
- **T-8 Personal calendar link.** Each person gets a private subscription link (iCal) with their own time off, and —
  by two switches — their team's time off and the public holidays. "Reset link" makes a new link and kills the old one.
  The link updates with every change.
- **T-9 Later (not now): connect Google / Outlook calendar by a button** instead of the link.
- **T-10 Ways to log in.** Show only providers the company offers. A provider that is the person's only way in can't be
  disconnected (no Disconnect shown). A person with no password gets "Set a password".
- **T-11 Two-step login.** Remembered devices with Forget; New backup codes; no Switch off when the company requires it.
- **T-12 Single sign-on part.** Only in a company with SSO; "Connect {provider}" goes to the provider and back.
- **T-13 Admin acting as somebody else.** Hide Two-step login and Logged-in sessions; Ways to log in shows
  "Not shown while you act as somebody else."
- **T-14 Password rules.** At least 8 characters, a capital letter, a number and a symbol — checked as the person
  types, each rule ticked when met (MP40, MP41). Use the same rules wherever a password is set (reset, sign-up).
- **T-15 Delegate who left.** When the picked delegate leaves the company, clear the choice and show the note (MP36).
- **T-16 Forget all** remembered devices (MP51) — the product already has it; show it only with two or more devices.
