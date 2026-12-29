# Time off — saving changes to a policy people have

status: built
answers: O3 (`1-answers/ANSWERS-2026-12-23.md`)
approved by Ulia: 23 Dec 2026
frames: TT-41a-SaveDaysChanged, TT-41b-SaveOtherChanged — drawn at 1710 × 1112

## What it is for
When a policy people already have changes, the Save window asks only what is needed.

## Where it lives
Settings › Time off › a policy › Change › Save (replaces the one-line TT-05c text when there is something to ask).

## What to build

- Title "Save changes to ● {policy}?" (dot before the name). Line: "{n} people have this policy. Time off already booked stays as it is."
- Only when the number of days changes: "Days go from {old} to {new} a year. When do people get the {diff} more?" — When their year renews (default) · Now, their share · Now, all of them (TT-41a). For fewer days: the same question about when the change applies.
- Always: "When do the new rules start?" — Today (default) · On a date ("The policy keeps its rules until then"), the approved date picker (TT-41a, TT-41b).
- The recount of requests already sent is removed.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `TT-41a-SaveDaysChanged` — picture `images/TT-41a-SaveDaysChanged.png`, page `export/TT-41a-SaveDaysChanged.html`, values `measurements/TT-41a-SaveDaysChanged.md`.
- `TT-41b-SaveOtherChanged` — picture `images/TT-41b-SaveOtherChanged.png`, page `export/TT-41b-SaveOtherChanged.html`, values `measurements/TT-41b-SaveOtherChanged.md`.

The measurements win over the picture; this spec wins over the export. Sidebar, AI tab and page shell are the approved ones (`DESIGN_SYSTEM.md` § 5) and are not part of this change.

## States
Loading, empty, error and no permission are those of the approved screen this changes; they don't change.

## Actions
Save changes → saved with the picked options; On a date → the change waits (E2 "changes not live yet").

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- Save changes to {policy}?
- {n} people have this policy. Time off already booked stays as it is.
- Days go from {old} to {new} a year. When do people get the {diff} more?
- When their year renews
- Everyone gets {new} at the start of their next year
- Now, their share
- They get part of the {diff} days for the months left this year
- Now, all of them
- Everyone gets {diff} more days today
- When do the new rules start?
- Today
- On a date
- The policy keeps its rules until then
- Cancel
- Save changes

## Components
Existing: window, radio rows.

## Changes to SPEC
None.

## Needs from the backend
Pro-rata grant on a mid-year increase; a dated policy change.

## Built
- **Where to see it:** Settings › Time off › a policy with people › Change › Save.
- **Kept beside the frame, agreed by both owners:** the question about the short period before a moved renewal date, the line that a new unit
  converts every balance, and the waiting requests that need nobody else once the approvers change.
- **On the *Approval* tab** the same title opens only when the new way to approve finishes waiting requests: the list with a tick per
  request and nothing else, no question about the day.
- **Went with the recount:** the settings "Most in a year" and "In effect from".
- **Laid over its frames** at 1710 × 1112; 1470 × 956 not compared.
