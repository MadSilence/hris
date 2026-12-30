---
status: built
screen: first-login
owner: Ulia
updated: 2026-12-30
---

# First login

> Frames, words and measurements: `design/handoffs/2026-12-30/1-first-login/`. Paths below are from there.
> Replaces `first-run-welcome` and `first-run-photo`.

## What it is for
The first minutes of an invited person: four short steps (Hi, photo, a bit about you, all set), then Home. It replaces the welcome that is live now.

## Where it lives
Right after the first login of an invited person, once. In the company's own color; the frames show Wine. A company-wide right is not needed: it is always the person's own profile.

## Frames
| # | Screen | When | File |
|---|---|---|---|
| 1 | Hi | First screen after an invited person’s first login | `01-WV-1-hi` |
| 2 | Add your photo | Step 2: the phone code and the computer option at once, file rules written upfront | `02-WV-3-add-your-photo` |
| 3 | A bit about you | Step 3: preferred name and languages (the drawn date of birth is asked on Home); the line with time and language under them | `03-WV-4-a-bit-about-you` |
| 4 | All set | Last screen, all rings run one wave | `04-WV-6-all-set` |
| 5 | Photo came from the phone | Step 2 after the phone sent the photo | `05-WV-3c-photo-came-from-the-phone` |
| 6 | Kept the initials | Step 3 when the person kept the initials | `06-WV-3b-kept-the-initials` |
| 7 | Time and language window | Opened from Change time or language | `07-WV-5b-time-and-language-window` |
| 8 | Phone, Hi | 375 wide | `08-PW-1-phone-hi` |
| 9 | Phone, add your photo | The ring itself is the button and opens the phone’s photo picker | `09-PW-2-phone-add-your-photo` |
| 10 | Phone, photo uploaded |  | `10-PW-3-phone-photo-uploaded` |
| 11 | Phone, a bit about you |  | `11-PW-4-phone-a-bit-about-you` |
| 12 | Phone, time and language | Bottom sheet | `12-PW-5-phone-time-and-language` |
| 13 | Phone, all set |  | `13-PW-6-phone-all-set` |
| 14 | Phone, upload failed | Try again is written in the ring | `14-PW-2e-phone-upload-failed` |
| 15 | Phone, the code has changed | Somebody scanned a code that was just replaced | `15-PW-7-phone-the-code-has-changed` |
| 16 | Wrong file | The chosen photo is over 5 MB | `16-WV-3e-wrong-file` |

## Layout
1. **Hi** (1). One button, Let's go. No Skip.
2. **Add your photo** (2). Two ways side by side in weight: From your phone with the code already on the screen, and From this computer. Under them Keep my initials. On the right the person's card with a ring where the photo goes; the ring opens the file picker too.
3. **A bit about you** (3). Preferred name, Languages you speak. The date of birth in the frames is not asked here: *Finish your profile* on Home asks for it (Ulia). Under the fields one quiet line: "18:26 in Vilnius", "noddo in English", Change time or language. The card fills in while the person types.
4. **All set** (4). The card tilts, all rings run one wave. Go to Home.
The back arrow is at the top left from step 2 on. There is no "Step 1 of 4".

## States
| State | What the reader sees | Frame |
|---|---|---|
| Normal | | 1–4 |
| The photo came from the phone | "Your photo is in", Next, Choose another. No remark about the photo | 5 |
| Kept the initials | Step 3 with the initials in the ring | 6 |
| Time and language | Window over step 3; on a phone a bottom sheet | 7, 12 |
| Wrong file | "This photo is over 5 MB. Pick a smaller one" under the rules | 16 |
| Upload failed on a phone | Try again inside the ring, "Couldn’t upload the photo" under the card | 14 |
| An old code was scanned | "This code has changed" on the phone | 15 |
| Nothing to ask in step 3 | The step is skipped | |
| Loading | The step appears at once; Next shows its ring while it saves (SPEC § 12) | |
| Saving failed | The shared toast; the person stays on the step with what they typed | |
| A long name | Wraps to two lines on the card, centered | |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Next | 2, 3, 5, 6 | Saves the step and goes on. Every field may stay empty | no |
| Keep my initials | 2 | Goes on without a photo | no |
| Choose a photo, Try again | phone, the ring itself | Opens the phone's own photo picker | no |
| Change time or language | 3 | Opens 7; the new language applies at once after Save | no |
| Go to Home | 4 | Home. The welcome never shows again | no |

## Rules
- **The code renews by itself** when its time is up. There is no expired state and no button. A new code kills the old one, unless a phone has its page open: that one keeps working for 15 minutes from its opening.
- **File:** PNG, JPG or WEBP, up to 5 MB (`AvatarUploadValidator`). No minimum size.
- Photos from a phone are often over 5 MB: they are made smaller on the phone before sending, not refused.
- The card shows the job and the department, and leaves out what is not there.
- **Local time** is guessed from the browser and saved only when the person changes it.
- The welcome does not ask how to log in next time and offers no password: that is *My preferences* (Ulia). See `one-login-button`.

## Motion
- Three colored rings on every screen but the last; each nods twice in a 40 s loop at uneven moments, never together.
- All set: every ring, one after another, one wave every 5 s.
- `prefers-reduced-motion`: everything stands still.

## Changes to SPEC (confirmed by Ulia, 30 Dec)
- § 8 Radii: buttons and fields on the first-login screens are 14, not 8.
- § 11 Motion: the nod on these screens as above.

## Words
`words.md`: every string of every frame. Strings that are not in `messages/en` word for word stand on lines of their own.

## Values
`measurements/`: every element of every frame with its token. Components are the product's own (`rules/DESIGN_SYSTEM.md` § 5) unless named under "New components".

## Open questions
None.

---

## Built
- **Where to see it:** an invited person's first login, `/welcome`; the phone's page `/m/avatar` from the code on the photo step.
- **Differs from the design:**
  - No date of birth field and no empty Birthday row on the card.
  - The phone's layout starts below 1024 px of window width, without the QR code.
  - A used or expired code keeps its own sentence, "This code has expired"; only a replaced one reads "has changed".
  - A computer refuses a photo over 5 MB; only a phone makes it smaller.
  - The time and language window closes without asking to save.
- **Images of the real screen:** none yet; walked by the assistant beside the frames at 1710.
