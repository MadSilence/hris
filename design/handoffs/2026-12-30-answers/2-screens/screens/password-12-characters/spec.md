# Password: at least 12 characters, nothing else

status: ready
answers: 20 (`1-answers/ANSWERS-2026-12-30.md`)
approved by Ulia: 30 Dec 2026
frames: RG1-Desktop, RG1-Phone, RG1-States, RG1-Both, RF3-Desktop, RF3-Phone, RF3-States, RF6-Desktop, RF6-States, V15-ChangePassword, V18-SetPassword, G09-ChangePasswordErrors, G10-SetPasswordShort — drawn at 1280 × 800 / 1710 × 1112 / 2104 × 560 / 2624 × 820 / 375 × 812 / 544 × 760

## What it is for
One password rule everywhere: at least 12 characters. No capital, number or symbol rules.

## Where it lives
Invitation (G1 Desktop, Phone, States, Both), set a new password after a reset (F3 Desktop, Phone, States; F6 Desktop, States), My preferences Change password and Set a password (frames 13, 16, 40, 41).

## What to build

- Login pages: the hint under the password field is "Use at least 12 characters" (no period). Too short → the same text in red as the field error.
- My preferences windows: one live line under the new password, "At least 12 characters", red cross until met, green tick when met (as frame 53, Remove password).
- The server checks 12 too; nothing else is checked.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `RG1-Desktop` — picture `images/RG1-Desktop.png` (2×: `../../renders-2x/password-12-characters/RG1-Desktop@2x.png`), page `export/RG1-Desktop.html`, values `../../measurements/password-12-characters/RG1-Desktop.md`.
- `RG1-Phone` — picture `images/RG1-Phone.png` (2×: `../../renders-2x/password-12-characters/RG1-Phone@2x.png`), page `export/RG1-Phone.html`, values `../../measurements/password-12-characters/RG1-Phone.md`.
- `RG1-States` — picture `images/RG1-States.png` (2×: `../../renders-2x/password-12-characters/RG1-States@2x.png`), page `export/RG1-States.html`, values `../../measurements/password-12-characters/RG1-States.md`.
- `RG1-Both` — picture `images/RG1-Both.png` (2×: `../../renders-2x/password-12-characters/RG1-Both@2x.png`), page `export/RG1-Both.html`, values `../../measurements/password-12-characters/RG1-Both.md`.
- `RF3-Desktop` — picture `images/RF3-Desktop.png` (2×: `../../renders-2x/password-12-characters/RF3-Desktop@2x.png`), page `export/RF3-Desktop.html`, values `../../measurements/password-12-characters/RF3-Desktop.md`.
- `RF3-Phone` — picture `images/RF3-Phone.png` (2×: `../../renders-2x/password-12-characters/RF3-Phone@2x.png`), page `export/RF3-Phone.html`, values `../../measurements/password-12-characters/RF3-Phone.md`.
- `RF3-States` — picture `images/RF3-States.png` (2×: `../../renders-2x/password-12-characters/RF3-States@2x.png`), page `export/RF3-States.html`, values `../../measurements/password-12-characters/RF3-States.md`.
- `RF6-Desktop` — picture `images/RF6-Desktop.png` (2×: `../../renders-2x/password-12-characters/RF6-Desktop@2x.png`), page `export/RF6-Desktop.html`, values `../../measurements/password-12-characters/RF6-Desktop.md`.
- `RF6-States` — picture `images/RF6-States.png` (2×: `../../renders-2x/password-12-characters/RF6-States@2x.png`), page `export/RF6-States.html`, values `../../measurements/password-12-characters/RF6-States.md`.
- `V15-ChangePassword` — picture `images/V15-ChangePassword.png` (2×: `../../renders-2x/password-12-characters/V15-ChangePassword@2x.png`), page `export/V15-ChangePassword.html`, values `../../measurements/password-12-characters/V15-ChangePassword.md`.
- `V18-SetPassword` — picture `images/V18-SetPassword.png` (2×: `../../renders-2x/password-12-characters/V18-SetPassword@2x.png`), page `export/V18-SetPassword.html`, values `../../measurements/password-12-characters/V18-SetPassword.md`.
- `G09-ChangePasswordErrors` — picture `images/G09-ChangePasswordErrors.png` (2×: `../../renders-2x/password-12-characters/G09-ChangePasswordErrors@2x.png`), page `export/G09-ChangePasswordErrors.html`, values `../../measurements/password-12-characters/G09-ChangePasswordErrors.md`.
- `G10-SetPasswordShort` — picture `images/G10-SetPasswordShort.png` (2×: `../../renders-2x/password-12-characters/G10-SetPasswordShort@2x.png`), page `export/G10-SetPasswordShort.html`, values `../../measurements/password-12-characters/G10-SetPasswordShort.md`.

The measurements win over the picture; this spec wins over the export. Sidebar, AI tab and page shell are the approved ones (`DESIGN_SYSTEM.md` § 5) and are not part of this change.

## States
Loading, empty, error and no permission are those of the approved screen this changes; they don't change.

## Actions
None new.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- Use at least 12 characters
- At least 12 characters

## Components
Existing: login password field with hint, My preferences password checklist (one line).

## Changes to SPEC
None.

## Needs from the backend
Password minimum 12 characters (as Petya already has), no other rules.
