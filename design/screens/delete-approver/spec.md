# Delete a person who approves time off

status: built
answers: O14.5 (`1-answers/ANSWERS-2026-12-23.md`)
approved by Ulia: 23 Dec 2026
frames: O14-5-DeleteApprover — drawn at 1710 × 1112

## What it is for
Deleting an approver hands their steps to someone else instead of refusing.

## Where it lives
Person profile › ⋯ › Delete (the built delete window).

## What to build

- When the person is an approver, a grey block: "{First name} approves time off for others" — "A step in {policies} · {n} requests are waiting" — "Who takes these steps" (the field is the search). The rest of the window stays as built (deleted / kept lists).
- Waiting requests and the policy steps move to the person picked.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `O14-5-DeleteApprover` — picture `images/O14-5-DeleteApprover.png`, page `export/O14-5-DeleteApprover.html`, values `measurements/O14-5-DeleteApprover.md`.

The measurements win over the picture; this spec wins over the export. Sidebar, AI tab and page shell are the approved ones (`DESIGN_SYSTEM.md` § 5) and are not part of this change.

## States
Loading, empty, error and no permission are those of the approved screen this changes; they don't change.

## Actions
Delete → steps handed over, person deleted.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- {name} approves time off for others
- A step in {policies} · {n} requests are waiting
- Who takes these steps
- This deletes {name} and their history, and cannot be undone

## Components
Existing: window, field picker.

## Changes to SPEC
None.

## Needs from the backend
Hand over a deleted person's approval steps and waiting requests.

## Built
- **Where to see it:** a person's profile › Delete, for somebody who approves time off.
- **Laid over its frames** at 1710 × 1112; 1470 × 956 not compared.
- **Differs from the design:** the window is 400 wide with no ✕, as every confirm with a Cancel; the approval steps stand below the list of what goes with the profile; there is no "Kept" line. The block shows only when a step stays behind: setting somebody inactive already moves their steps to the manager.
- The window is "Delete {full name}?" · "This can’t be undone. These go with the profile:" with a line and an icon for each thing there is; documents go to the trash; the block that hands the approval steps over and a refusal stay as built. *Delete profile*, then "{full name} deleted", no Undo.
