---
status: built
screen: time-off-assign-policy
owner: Ulia
updated: 2026-12-23
---

# Assign a policy from the profile

## What it is for
On a person with no time off policy, their Time off tab offers "+ Assign policy". The admin picks one policy and the date it starts.

## Where it lives
Profile › Time off, the left card of a person with no policy (repo `profile-time-off` Q08). A centred window.

## Frames
Approved by Ulia on the board "noddo · Time off", 21–22 Dec 2026. Board codes (1, 9c, BT1, LW2, H3…) are the first part of each board title below. Each frame: `export/<frame>.html`, `images/<frame>.png` (1710 × 1112), 2× in `../../renders-2x/time-off-assign-policy/`, every element measured in `../../measurements/time-off-assign-policy/<frame>.md`.

| Frame | What it shows (board title) |
|---|---|
| `TT-29e-AssignPolicy` | 5 · + Assign policy on someone with no policy |
| `TT-36a-AssignNothingPicked` | AS1 · Assign pressed with nothing picked: only the line under the list |
| `TT-36b-AssignMany` | AS2 · Many policies: a search on top, sorted by category, the list scrolls |
| `TT-36c-AssignEmpty` | AS3 · No policy is on yet, with the time off picture |
| `TT-36d-AssignError` | AS4 · Couldn’t assign |

## Layout
Title "Assign a policy to Rūta". A radio list of every policy the company has that is on: colour dot · name · its one-line rule · category on the right; one the person already has is faded with "Already has it". Under the list "She gets it from [Today, 22 Dec 2026]" (the approved date picker). Footer: Cancel · Assign.
- **Many policies (AS2):** when the list does not fit, a search field "Find a policy" on top (the product search field), the policies grouped under their category names (label rows, not clickable), most-used category first; the list scrolls inside the window, the date row and the footer stay.
- **Nothing picked (AS1):** Assign pressed with no policy picked — the standard field error under the list, "Pick a policy" (12/16 danger text with AlertCircle 14, no period). The radios are not coloured red.
- **No policy is on yet (AS3):** in place of the list — the time off illustration (with its accent ring), "No policies to assign yet", "Turn a policy on in Settings, then assign it here", button **Open Time off settings**; footer only **Close**.
- **Error (AS4):** the line above the footer in danger text with AlertCircle: "We couldn’t assign the policy. Nothing changed — try again." The window stays open with the choice kept.

## States
| State | What the reader sees | Image |
|---|---|---|
| Normal |  | TT-29e-AssignPolicy |
| Field error | Nothing picked | TT-36a-AssignNothingPicked |
| Long content | Many policies: search and categories | TT-36b-AssignMany |
| Empty | No policy is on | TT-36c-AssignEmpty |
| Error | Couldn’t assign | TT-36d-AssignError |
| Loading | The window opens with the list already loaded with the profile; no state of its own | — |
| No results | Search finds nothing: the product NoResults in the list area — "Nothing called “{query}”" / "Try a different word" | — (standard component) |
| No permission | "+ Assign policy" is left out | — |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Assign | Footer | Gives the policy from the date; toast as approved for the profile. Nothing picked → the field error (never a disabled button) | No |
| Open Time off settings | Empty state | Goes to Settings › Time off | No |

## Words
Every string of every frame is in `words.md` next to this spec, word for word from the frames.

## Values
Exact values of every element (position, size, font, colour with its token, border, radius, padding, gap, shadow, icon by Hugeicons name): `measurements/time-off-assign-policy/<frame>.md`. Measurements win over pictures; this spec wins over the export.

## Changes to SPEC
None.

## New components
None.

## Notes
The pronoun in "She gets it from" follows the person’s pronouns setting (`names-and-pronouns`). "Open Time off settings" is shown only to someone who may open Settings › Time off; otherwise the empty state has no button.

## Open questions
None in `QUESTIONS.md`. What the product must get for this screen is in `../../TASKS-time-off.md`.

---

## Built
- **Where to see it:** Profile › Time off › Assign policy.
- **Differs from the design:** the line under a policy does not name the doctor’s note; the date has no "Today" before it; search and categories appear above six policies; the warnings (nobody to approve, no start date) and the choice to keep or move an existing policy stay.
- **Images of the real screen:** none yet.
