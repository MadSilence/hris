# Settings › Attendance — people who don’t log hours (interim)

status: draft
answers: AT-1a
approved by Ulia: 12–14 Dec 2026
frames: AT1-WhoDoesntLog — drawn at 1710 × 1112

> Draft: an interim screen (Ulia, 14 Dec). The behaviour is final; the look and the empty, loading and error states come with the Settings round. Until then use the product’s standard states.

## What it is for
The only place to turn Attendance back on for a person, and a list of everyone who has it off.

## Where it lives
Settings › Attendance, a new block. Today that page has only the working day and a person’s weekly hours.

## What to build

- Block title "People who don’t log hours", second line "Everyone else logs hours.", "Add person" (secondary, plus icon) on the title row.
- One row per person: avatar 32 · name 14/20 500 · job 12/16 tertiary · secondary sm button "Turn Attendance on".
- Approved as an interim screen: the behaviour stays, the look is redrawn with the Settings round.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `AT1-WhoDoesntLog` — picture `images/AT1-WhoDoesntLog.png` (2×: `../../renders-2x/settings-attendance-who-logs/AT1-WhoDoesntLog@2x.png`), page `export/AT1-WhoDoesntLog.html`, values `../../measurements/settings-attendance-who-logs/AT1-WhoDoesntLog.md`.

The measurements win over the picture; this spec wins over the export.

## States
Drawn: three people. **Not drawn (interim screen):** nobody in the list, loading, error.

## Actions
Turn Attendance on — turns it on at once and the row leaves the list; the person gets the tab, the widget, the menu item and the reminders back. Add person — the person picker (the field is the search); picking someone turns their Attendance off, the same as the switch in Change schedule.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- People who don’t log hours
- Everyone else logs hours.
- Add person
- Turn Attendance on

## Components
Existing: settings block, person row, buttons, person picker.

## Changes to SPEC
None.

## Needs from the backend
New: the list of people with "logs hours" off, and the two actions.

## Built
Laid over the frame at 1710 × 1112: the block matches; it stands under the rest of the Working hours page.

- **Images of the real screen:** in `built/`: AT1 at 1470 and 1710, on the sample company.
