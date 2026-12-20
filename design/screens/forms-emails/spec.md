---
status: built
screen: forms-emails
owner: Ulia
updated: 2026-12-15
---

# Form emails

## What it is for
Tell a person they were sent a form (E1) and remind them (E2). Both go together with the Inbox task. Slack comes later.

## How they are built
As the document emails (`documents-signing-emails` G14, `attendance-reminder` R01): mail frame, company band 264 high with the logo, a picture rising from the band's bottom edge, body, one button, small print, footer.

**The button — new rule for every noddo email (Ulia, 14 Dec):** fully round (radius 9999), 52 high, padding 0 32, Inter 600 16/22, the chevron 16 after the label, accent fill; it stands on the left, on the same line as the heading and the text. Narrow (< 480): full width. The other emails (login, signing, Attendance) get the same button in the next fixes package. Sender: **noddo <no-reply@noddo.so>**, the noddo symbol as the avatar. No person is named anywhere.

**The picture** (`components/email-band-picture.md`, approved 14 Dec): a white sheet 376 wide, radius 16 on top, starting 30 px under the logo row and cut by the band's bottom edge.
- a strip 52 high in `--accent-muted` across its top;
- the form icon (`Task01Icon`, 26, accent) on a white tile 52 × 52, radius 14, soft shadow, at left 24 / top 24, overlapping the strip;
- one grey title line (132 × 8, `--gray-200`) right of the tile;
- a row of five circles 48 px, spread across the sheet's width inside 24 px margins: four white with a 1 px `--gray-200` border, the fourth filled with the accent, a white tick (`Tick02Icon`, 22), lifted 4 px, scaled 1.12, with a soft accent shadow.
No words, numbers or dates in the picture. It is one static image, the same for every form.

## Words
| | E1 — sent | E2 — reminder |
|---|---|---|
| Subject | {Company} asks you to fill in {form name} | Reminder: {form name} is due {Fri, 18 Dec} (no due date: "Reminder: fill in {form name}" — D8) |
| Heading | {Company} asks you to fill in a form | {Form name} is still waiting for you |
| Text | Please answer a few questions. — or the sender's message, when one was written | Please answer it by {Fri, 18 Dec}. (no due date: "Please answer a few questions." — D8) |
| Form card | {form name} / "{n} questions · answer by {Fri, 18 Dec}" (no due date: "{n} questions") | the same |
| Button | Open form | Open form |
| Small print | The link is only for you. If you weren’t expecting it, ignore this email. | the same |
| Footer reason | You get this because {Company} sent you a form. | the same |

The form card's icon tile shows the form's own icon in the form's colour.

## States
Narrow (< 480) and light company colours: as the login emails (`claude/email-rules` → `sign-in-emails`).

---

## Built
Built 15 Dec, walked in the app.
- **Where to see it:** the email a recipient gets on Send and on Remind. Code: `hris-api` `NotificationEmailComposer` (`Paper.FORM`), words in `i18n/emails.properties`.
- **Differs from the design:** the form card's tile is a solid square in the form's colour, not its icon. The round
  button is in every noddo email.
