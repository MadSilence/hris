# Settings › Data and privacy — files of people who left (interim)

status: draft
answers: E-3 Retention
approved by Ulia: 12–14 Dec 2026
frames: E3-Setting, E3-DueForDeletion — drawn at 1710 × 1112

> Draft: an interim screen (Ulia, 14 Dec). The behaviour is final; the look, and the empty, loading and error states and the confirm before Delete, come with the Settings round. Until then use the product’s standard states and the standard delete confirm.

## What it is for
GDPR: a company must not keep leavers’ data for ever. noddo counts the years, lists who is due, and a person deletes. Nothing is deleted without a person pressing Delete.

## Where it lives
Settings › Data and privacy (new item) and its page "Due for deletion".

## What to build

- **Build now.** The behaviour is final; the look is interim and will be redrawn with the Settings round.
- Block "Files of people who left": "Keep them for [6] years after the last day" — a typed number field (96 wide), default 6.
- Row "Due for deletion now" with "{n} people · admins get a task when someone is due" and the secondary button "See who".
- Page "Due for deletion": back link "Data and privacy"; a list of leavers (checkbox · person with job · last day · "Profile, documents, pay" · "Keep one more year"); every row ticked by default; red primary "Delete {n} people’s files" top right, counting the ticked rows.
- Admins get a task when a person becomes due.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `E3-Setting` — picture `images/E3-Setting.png` (2×: `../../renders-2x/data-retention/E3-Setting@2x.png`), page `export/E3-Setting.html`, values `../../measurements/data-retention/E3-Setting.md`.
- `E3-DueForDeletion` — picture `images/E3-DueForDeletion.png` (2×: `../../renders-2x/data-retention/E3-DueForDeletion@2x.png`), page `export/E3-DueForDeletion.html`, values `../../measurements/data-retention/E3-DueForDeletion.md`.

The measurements win over the picture; this spec wins over the export.

## States
Drawn: the setting with 3 people due; the list with 3 rows, all ticked. Nothing ticked: the red button is left out (never disabled). **Not drawn (interim screen):** nobody due, loading, error, and what Delete asks before it deletes.

## Actions
See who — opens the list. Keep one more year — moves that person’s date one year on; the row leaves the list. Delete {n} people’s files — deletes the profile, documents and pay data of the ticked people; **nothing is ever deleted without this press**. The number field saves like the other Settings fields.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- Data and privacy
- Files of people who left
- After this time, noddo lists them for you to delete. Nothing is deleted on its own.
- Keep them for
- years after the last day
- Countries set their own minimum, often 3 to 10 years. Check yours.
- Due for deletion now
- {n} people · admins get a task when someone is due
- See who
- Due for deletion
- Delete {n} people’s files
- They left more than {years} years ago. Check each one, then delete. This can’t be undone.
- Person
- Last day
- What goes
- Profile, documents, pay
- Keep one more year

## Components
Existing: settings block, number field, frameless table, checkbox, buttons.

## Changes to SPEC
None.

## Needs from the backend
New: the retention setting (years), the "due" list (last day + years < today), "keep one more year" per person, the delete job (profile, documents, pay), the admin task when someone becomes due.

## Built
- **Where to see it:** Settings › People › Data and privacy, and its page Due for deletion (`/settings/people/data-privacy/due`). Code: `components/modules/settings/modules/dataPrivacy/`.
- **Differs from the design:** the interim states are the product's standard ones — the empty list, skeleton rows, the error with Retry, and `ConfirmActionModal` before Delete. The "Due for deletion now" row and its list show only to someone who may delete profiles. A person the delete refuses stays on the list with the reason above it; the others are deleted. The number field saves with a Save button that appears once it changes.
- **Images of the real screen:** none yet — not walked.
