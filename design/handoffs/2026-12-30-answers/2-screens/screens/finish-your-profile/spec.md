# Finish your profile — the card on Home and its window

status: ready
answers: 4 (`1-answers/ANSWERS-2026-12-30.md`)
approved by Ulia: 30 Dec 2026
frames: Q30-04a-HomeCard, Q30-04b-Window — drawn at 1710 × 1112

## What it is for
noddo asks every person for five fields of their own, once, without a company setting: mobile phone, personal email, date of birth, home address, emergency contact.

## Where it lives
Home › Waiting on you (the card, Q30-04a). Fill in opens the window over the page the person is on (Q30-04b), the same window as a data request (Fill in your details), with only the missing fields.

## What to build

- Card: the Waiting on you card of a data request. Icon as the request card; title "Finish your profile"; second line "From noddo" (no person); no date on the right; big line "{n} fields left"; quiet line with the missing fields joined in this order: date of birth, mobile phone, personal email, home address, emergency contact ("Date of birth, mobile phone, personal email, home address and emergency contact"); ← Skip on the left, Fill in on the right.
- Which fields: only those of the five that are empty AND the person may change (freely or with approval). View-only ones never count. When none is left, the card is gone. Emergency contact counts as one field.
- Skip: the card hides for 30 days. After the third Skip it never comes back. The fields stay fillable on the profile; a company can still send a Request.
- Window: title "Finish your profile", under it "Fill in what’s missing. All of it can wait"; sections and fields as on the profile (Personal: Date of birth, Mobile phone, Personal email, Home address; Emergency contact: Name, Relationship, Phone); approval hints as on the data request ("An admin approves this before it’s saved"); footer "You can save now and add the rest later" · Cancel · Save.
- Save saves what is filled; the card updates its count or goes. Fields that wait for approval count as done.
- The welcome (first login) no longer asks for these fields.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `Q30-04a-HomeCard` — picture `images/Q30-04a-HomeCard.png` (2×: `../../renders-2x/finish-your-profile/Q30-04a-HomeCard@2x.png`), page `export/Q30-04a-HomeCard.html`, values `../../measurements/finish-your-profile/Q30-04a-HomeCard.md`.
- `Q30-04b-Window` — picture `images/Q30-04b-Window.png` (2×: `../../renders-2x/finish-your-profile/Q30-04b-Window@2x.png`), page `export/Q30-04b-Window.html`, values `../../measurements/finish-your-profile/Q30-04b-Window.md`.

The measurements win over the picture; this spec wins over the export. Sidebar, AI tab and page shell are the approved ones (`DESIGN_SYSTEM.md` § 5) and are not part of this change.

## States
Loading, empty, error and no permission are those of the approved screen this changes; they don't change. Count 1: "1 field left". Long address or long names wrap in the quiet line (2 lines max, then …).

## Actions
Fill in → the window. Save → saved, the same toast as saving the data request window (Fill in your details). Skip → the next card in Waiting on you.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- Finish your profile
- From noddo
- {n} fields left
- 1 field left
- Date of birth, mobile phone, personal email, home address and emergency contact
- Skip
- Fill in
- Fill in what’s missing. All of it can wait
- Personal
- Date of birth
- Mobile phone
- Personal email
- Home address
- Emergency contact
- Name
- Relationship
- Phone
- An admin approves this before it’s saved
- You can save now and add the rest later
- Cancel
- Save

## Components
Existing: Waiting on you card (data request, RF-5), data request window (RF-6).

## Changes to SPEC
None.

## Needs from the backend
A "Finish your profile" item per person from the five fixed fields (empty and editable by the person); Skip count and the date it was last skipped; hidden after the third Skip.
