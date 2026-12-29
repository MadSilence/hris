# Time off request — approvers by name

status: built
answers: U6 (`1-answers/ANSWERS-2026-12-23.md`)
approved by Ulia: 23 Dec 2026
frames: U6a-RequestGoesTo, U6b-OwnRequestNames — drawn at 1710 × 1112

## What it is for
The person always sees who approves, by name, before and after sending.

## Where it lives
Request time off window footer; the person's own request opened in full.

## What to build

- Before sending: "Goes to {first}, then {second}" (all steps, in order) (U6a).
- After sending, waiting: "Waiting for {current approver}" — "Step {n} of {m} · {name} approved · then {next}" (U6b). Approved: "Approved by …" with every name, as Q30b.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `U6a-RequestGoesTo` — picture `images/U6a-RequestGoesTo.png`, page `export/U6a-RequestGoesTo.html`, values `measurements/U6a-RequestGoesTo.md`.
- `U6b-OwnRequestNames` — picture `images/U6b-OwnRequestNames.png`, page `export/U6b-OwnRequestNames.html`, values `measurements/U6b-OwnRequestNames.md`.

The measurements win over the picture; this spec wins over the export. Sidebar, AI tab and page shell are the approved ones (`DESIGN_SYSTEM.md` § 5) and are not part of this change.

## States
Loading, empty, error and no permission are those of the approved screen this changes; they don't change.

## Actions
None new.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- Goes to {name}, then {name}
- Waiting for {name}
- Step {n} of {m} · {name} approved · then {name}

## Components
Existing: request footer, status block.

## Changes to SPEC
None.

## Needs from the backend
The full approval chain with names for the requester.

## Built
- **Where to see it:** the request window, and a request that waits.
- **Added:** when the approvers may answer in any order the lines read "Goes to {name} and {name}" and "Waiting for {name}, {name} ·
  0 of 2 approved". A step that has nobody by name is called by its role.
- **Laid over its frames** at 1710 × 1112; 1470 × 956 not compared.
