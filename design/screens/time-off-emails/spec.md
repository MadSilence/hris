---
status: built
screen: time-off-emails
owner: Ulia
updated: 2026-12-23
---

# Time off emails — approved, not approved, doctor’s note

## What it is for
Three emails to the person: their time off was approved; it was not approved, with the reason; a reminder to upload the doctor's note.

## Where it lives
Email, sent on behalf of the company. Built exactly like the approved emails (`sign-in-emails`, `reminder-email-picture`, `forms-emails`): canvas Mist, card 600 radius 20, the company band, body padding 32 40 36, one pill button 52 high on the left, small print under a hairline, the noddo footer.

## Frames
Approved by Ulia on the board "noddo · Time off", 21–22 Dec 2026. Board codes (1, 9c, BT1, LW2, H3…) are the first part of each board title below. Each frame: `export/<frame>.html`, `images/<frame>.png` (1710 × 1112), 2× in `../../renders-2x/time-off-emails/`, every element measured in `../../measurements/time-off-emails/<frame>.md`.

| Frame | What it shows (board title) |
|---|---|
| `TT-30a-MailApproved` | 6 · Time off approved |
| `TT-30b-MailDeclined` | 7 · Time off not approved, with the reason |
| `TT-30c-MailDoctorNote` | 8 · Reminder to upload the doctor’s note |

## Layout
- **Picture in the band — no white sheet.** On the company colour one calendar leaf: 164 × 136, white, radius 23, shadow 0 10 28 rgba(11,11,12,.28); a header strip 30 high in the accent tint (16 % accent in white); two rings 8 × 22 at a quarter and three quarters of its width, in the 30 % accent tint, standing 8 above the leaf; in the middle of the body one sign 64:
  - approved — a circle in the company colour, white Tick02 32, stroke 2.4;
  - not approved — a Mist circle, Cancel01 30 in text-secondary (no red);
  - doctor's note — a tile radius 18, pending background, 1.5 dashed pending border, FileImport 30 in the pending text colour.
- **No words, letters or numbers in a picture** (product rule from 22 Dec): noddo is translated, pictures are not. One static image per email and company colour, drawn by `design/email-images.mjs` like the others.
- **Body:** heading Inter Tight 600 28/34; one line of text; a card (hairline, radius 14, padding 14 16) with the policy's dot, its name in 600 15/22 and the dates under it 13/18; the button; hairline; small print.

## States
| State | What the reader sees | Image |
|---|---|---|
| Normal |  | TT-30a-MailApproved, TT-30b-MailDeclined, TT-30c-MailDoctorNote |
| Narrow (< 480) | As every noddo email: the card edge to edge, paddings 20, the button full width, the picture scales with the band | — |
| Light company colour | As the login emails: Gray 50 band, the leaf keeps its white with a 1 px Gray 200 border | — |
| Declined with no reason | The sentence ends after the policy name: "Meryem Alaoui declined your Annual leave." | — |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Open my time off | Approved | Opens the person’s Time off tab | No |
| Pick other days | Not approved | Opens Request time off | No |
| Upload note | Doctor’s note | Opens the upload for that request | No |

## Words
Every string of every frame is in `words.md` next to this spec, word for word from the frames.

## Values
Exact values of every element (position, size, font, colour with its token, border, radius, padding, gap, shadow, icon by Hugeicons name): `measurements/time-off-emails/<frame>.md`. Measurements win over pictures; this spec wins over the export.

## Changes to SPEC
None — the picture uses tokens only.

## New components
None.

## Notes
The doctor's note reminder goes out once a day until the file is uploaded. Subjects: "Your time off is approved: Mon 30 Nov – Fri 4 Dec" · "Your time off wasn’t approved: Mon 30 Nov – Fri 4 Dec" · "Please upload your doctor’s note".

## Open questions
None in `QUESTIONS.md`. What the product must get for this screen is in `../../TASKS-time-off.md`.

---

## Built
- **Where to see it:** sent on approval, on decline and for the doctor’s note.
- **Differs from the design:** None known.
- **Images of the real screen:** none yet.
