# Product-wide rules from this round (Ulia, 10 Dec 2026)

Apply everywhere, not only in Attendance.

## 1. The Filter button is a pill
The toolbar's **Filter** button is fully rounded (`border-radius: 9999px` — `--radius-pill`), the same radius as the filter chips (`afchip`) and the saved-view pills, so the button and the chips it creates read as one group.
- Only the corners change. Secondary button, height 36, `FilterHorizontalIcon` 16, label "Filter"; with filters on, the count inside ("Filter 2") and the chips to its right; hover, pressed and focus as any secondary button (the focus ring follows the pill).
- Where: every Filter button — Calendar, Organization › People, Salary, Documents, Tasks, Attendance, and any list that gets one later.
- Not changing: the Search field stays rectangular; Group, Columns, Export, Share, Today keep their shape.
- Seen on: `screens/attendance-page` C06 (Filter with the chip "Team: Design").
- Changes to SPEC § 13.2: the Filter button is the one button with radius pill.

## 2. System emails: the sender is always noddo
- Every email the product sends has the sender **noddo** — the noddo symbol as the avatar (Wine fill, white ring), name "noddo".
- The subject is free. Inside the email nothing changes: the company's band, logo and colour, and the footer "Sent by noddo on behalf of {company}".
- **Change in built emails:** the signing emails (`design/screens/documents-signing-emails` G14–G16) and the company emails of `design/screens/sign-in-emails` (e.g. M5 "Your Acme account is locked") show the sender "Acme <no-reply@acme.noddo.so>" — change the sender to noddo. noddo's own emails (M1 …) already have it.
- Where a person's name stays: document emails keep the name of the person who asks ("Lena Novak asks you to sign"). The Attendance reminder names nobody.
- ⚠ The address: the voice guide § 10.2 says `hello@noddo.so`, the built emails use `no-reply@noddo.so`. Ulia leans to no-reply — **your call, Petya**; the boards show `no-reply@noddo.so`.

## 3. Clock times have two-digit hours
"09:00", "17:00", "Pick a time after 09:00" (voice guide § 5.5, 24-hour clock). Durations stay H:MM ("8:00", "120:00") as `rules/FORMS_AND_FIELDS.md` says.
