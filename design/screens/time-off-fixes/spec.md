# Time off — fixes in approved frames

status: built
answers: TT-05c, O1, TF-02b, TT-08 (`1-answers/ANSWERS-2026-12-23.md`)
approved by Ulia: 23 Dec 2026
frames: TT-05c-SaveImpact, TT-22c-ArchivePolicy, TF-02b-TemplatesCountry, TT-08-StepAsking, TT-08d-RequestsAll — drawn at 1710 × 1112

## What it is for
Small changes in already shipped Time off frames.

## Where it lives
Settings › Time off.

## What to build

- TT-05c: the policy dot before its name in the title: "Save changes to ● Annual leave?".
- M2 (TT-22c) archive a policy: the line becomes "Time off approved for later stays as it is" (approved time off is not canceled).
- TF-02b: "We keep these up to date when the law changes. To change one, make a copy." A country policy is read only; the company edits a copy (TF-02d).
- TT-08 / TT-08d: Half days hint "First or second half too".

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `TT-05c-SaveImpact` — picture `images/TT-05c-SaveImpact.png`, page `export/TT-05c-SaveImpact.html`, values `measurements/TT-05c-SaveImpact.md`.
- `TT-22c-ArchivePolicy` — picture `images/TT-22c-ArchivePolicy.png`, page `export/TT-22c-ArchivePolicy.html`, values `measurements/TT-22c-ArchivePolicy.md`.
- `TF-02b-TemplatesCountry` — picture `images/TF-02b-TemplatesCountry.png`, page `export/TF-02b-TemplatesCountry.html`, values `measurements/TF-02b-TemplatesCountry.md`.
- `TT-08-StepAsking` — picture `images/TT-08-StepAsking.png`, page `export/TT-08-StepAsking.html`, values `measurements/TT-08-StepAsking.md`.
- `TT-08d-RequestsAll` — picture `images/TT-08d-RequestsAll.png`, page `export/TT-08d-RequestsAll.html`, values `measurements/TT-08d-RequestsAll.md`.

The measurements win over the picture; this spec wins over the export. Sidebar, AI tab and page shell are the approved ones (`DESIGN_SYSTEM.md` § 5) and are not part of this change.

## States
Loading, empty, error and no permission are those of the approved screen this changes; they don't change.

## Actions
None new.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- Save changes to ● {policy}?
- Time off approved for later stays as it is
- We keep these up to date when the law changes. To change one, make a copy.
- First or second half too

## Components
Existing.

## Changes to SPEC
None.

## Needs from the backend
Archiving a policy keeps approved future time off.

## Built
- **Where to see it:** the window that saves a policy, the window that archives one, the Requests step of a policy.
- **Not built:** the line about country policies (TF-02b), since there are no country policies yet.
- No picture yet: not compared with the frames in the running app.
