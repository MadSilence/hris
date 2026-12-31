---
status: built
screen: time-off-assign-policy
owner: Ulia
updated: 2026-12-31
---

# Assign policies from the profile

## What it is for
On a person with no time off policy, their Time off tab offers "+ Assign policy". A new person usually needs several: vacation, sick leave, parental leave. They are given in one go, from one date.

## Where it lives
Profile › Time off, the left card of a person with no policy (repo `profile-time-off` Q08). A centred window.

## Frames
Approved by Ulia on the board "noddo · Time off", 21–22 Dec 2026. Board codes (1, 9c, BT1, LW2, H3…) are the first part of each board title below. Each frame: `export/<frame>.html`, `images/<frame>.png` (1710 × 1112), 2× in `../../renders-2x/time-off-assign-policy/`, every element measured in `../../measurements/time-off-assign-policy/<frame>.md`.

| Frame | What it shows (board title) |
|---|---|
| `AS-Multi-B` | **31 Dec · several at once; it replaces the radio list and the block under the date in the frames below** |
| `TT-29e-AssignPolicy` | 5 · + Assign policy on someone with no policy |
| `TT-36a-AssignNothingPicked` | AS1 · Assign pressed with nothing picked: only the line under the list |
| `TT-36b-AssignMany` | AS2 · Many policies: a search on top, sorted by category, the list scrolls |
| `TT-36c-AssignEmpty` | AS3 · No policy is on yet, with the time off picture |
| `TT-36d-AssignError` | AS4 · Couldn’t assign |

## Layout
Frame `AS-Multi-B`, 640 wide, radius 24, padding 28. Title "Assign policies to {First name}", on your own profile "Assign policies to yourself". A list of every policy the company has that is on: **checkbox** · color dot · name · its one-line rule · category on the right; one the person already has is faded with "Already has it". Under the list, one date for all: "{First name} gets them from" (the approved date picker). Footer: Cancel · "Assign policy" for one, "Assign {n} policies" for more. No × in the corner.
- **The year is already running:** the question is inside each ticked policy that gives days for a year, with one policy too: "The year is already running. For it {First name} gets" and "{n} days, the share ahead" · "All {n} days" · "Nothing until {date}". A policy with no limit has no such line.
- **Many policies (AS2):** when the list does not fit, a search field "Find a policy" on top (the product search field), the policies grouped under their category names (label rows, not clickable), most-used category first; the list scrolls inside the window, the date row and the footer stay.
- **Nothing ticked (AS1):** the button says "Assign policies"; pressed — the standard field error under the list, "Pick a policy" (12/16 danger text with AlertCircle 14, no period). The checkboxes are not colored red.
- **No policy is on yet (AS3):** in place of the list — the time off illustration (with its accent ring), "No policies to assign yet", "Turn a policy on in Settings, then assign it here", button **Open Time off settings**; footer only **Close**.
- **One could not be assigned:** the others are given; the window stays with that one, its choice kept, and "We couldn’t assign {policy}. Try again" inside it.

## States
| State | What the reader sees | Image |
|---|---|---|
| Normal | Several ticked, a question inside each | AS-Multi-B |
| Field error | Nothing picked | TT-36a-AssignNothingPicked |
| Long content | Many policies: search and categories | TT-36b-AssignMany |
| Empty | No policy is on | TT-36c-AssignEmpty |
| Error | One of them couldn’t be assigned | — |
| Loading | The window opens with the list already loaded with the profile; no state of its own | — |
| No results | Search finds nothing: the product NoResults in the list area — "Nothing called “{query}”" / "Try a different word" | — (standard component) |
| No permission | "+ Assign policy" is left out | — |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Assign | Footer | Gives every ticked policy from the date, each with its own choice for this year. Nothing ticked → the field error (never a disabled button) | No |
| Open Time off settings | Empty state | Goes to Settings › Time off | No |

## Words
Every string of `AS-Multi-B` is in `words.md` next to this spec, word for word.

## Values
Exact values of every element (position, size, font, colour with its token, border, radius, padding, gap, shadow, icon by Hugeicons name): `measurements/time-off-assign-policy/<frame>.md`. Measurements win over pictures; this spec wins over the export.

## Changes to SPEC
None.

## New components
None.

## Notes
"Open Time off settings" is shown only to someone who may open Settings › Time off; otherwise the empty state has no button.

## Open questions
None in `QUESTIONS.md`. What the product must get for this screen is in `../../TASKS-time-off.md`.

---

## Built
- **Where to see it:** Profile › Time off › Assign policy.
- **Differs from the design:**
  - A ticked policy of a category the person already has a policy in asks inside its own row whether to switch to it or keep both; *Assign* waits for the answer.
  - Two policies of one category may be ticked together.
  - The warnings, nobody to approve and no start date, stand inside the policy they are about.
  - The line under a policy does not name the doctor’s note; search and categories appear above six policies.
- **Images of the real screen:** none yet.
