# Email "Reminder: log your hours" — the picture

status: building
answers: 14 Dec · 1
approved by Ulia: 12–14 Dec 2026
frames: Q1-ReminderEmail — drawn at 1440 × 1000

## What it is for
The picture in the band of the reminder email. It replaces the clocks picture. No words, dates or numbers in it, so it works in every language and with any first day of the week.

## Where it lives
The reminder email, the band on top (built exactly like the signing emails: same band, logo row, card, button, footer).

## What to build

- White card 376 wide, starts 30 under the logo row, cut by the band’s bottom edge.
- One row of five day tiles, centred, 32 from the card’s top, wider than the card — the two outer tiles are cut by the card’s edges. Tiles 74 × 88, radius 14, 12 apart.
- Two logged days: accent-tint fill, a tick (`tick-02`, 20).
- The empty day in the middle is the focus: 84 × 104, radius 16, white, dashed border in the pending colour, lifted 4 with a soft shadow, `clock-add` 28 in pending text.
- Two days ahead: white, hairline border, nothing inside.
- The band takes the company’s accent; the tiles’ tint follows it.
- Only the picture changes. The subject, the heading, the line with the days, the button and the footer stay as built.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `Q1-ReminderEmail` — picture `images/Q1-ReminderEmail.png` (2×: `../../renders-2x/reminder-email-picture/Q1-ReminderEmail@2x.png`), page `export/Q1-ReminderEmail.html`, values `../../measurements/reminder-email-picture/Q1-ReminderEmail.md`.

The measurements win over the picture; this spec wins over the export.

## States
One picture for every reminder.

## Actions
Unchanged.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- No new words.

## Components
Email parts as the approved login / signing emails (claude/email-rules.md).

## Changes to SPEC
None.

## Needs from the backend
None.

---

## Built
- **Where to see it:** The "Reminder: log your hours" email: `hris/design/email-images.mjs` draws `public/email/paper/missing-hours-{preset}.png`; `EmailImages.paper` and `LoginEmailLayout` place it.
- **Differs from the design:**
  - One picture per accent preset (the tiles' tint); a company's own HEX gets a neutral grey one, as the signing emails' sheet does.
  - The dashed edge of the lifted day is drawn 4–3, the email can't take CSS.
- **Images of the real screen:** not yet — owed by the walk of the round.
