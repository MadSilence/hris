---
status: ready
screen: time-off-assign-policy
owner: Ulia
updated: 2026-12-31
---

# Assign policies: several at once

This changes the built `time-off-assign-policy`. Everything not named here stays: search and categories with many policies, no policy is on yet, couldn't assign, long names.

## What it is for
A new person usually needs several policies: vacation, sick leave, parental leave. They are given in one go.

## Where it lives
Profile › Time off › Assign policy. The same rights as today.

## Layout (frame AS-Multi-B, 640 wide, radius 24, padding 28)
- Title "Assign policies to {First name}", on your own profile "Assign policies to yourself".
- Each policy has a **checkbox** in place of the radio button, then the color dot, the name, its rule in one line, the category on the right. One the person already has: faded, "Already has it".
- **The year is already running:** the question is inside each ticked policy that gives days for a year. "The year is already running. For it {First name} gets" and three choices: "{n} days, the share ahead" · "All {n} days" · "Nothing until {date}". The one chosen at first is the one chosen today. A policy with no limit has no such line.
- It is always this way, with one policy too. **The long block under the date goes.**
- One date for all: "{First name} gets them from", the date picker.
- Footer: Cancel · "Assign policy" for one, "Assign {n} policies" for more. No × in the corner: the footer has Cancel.

## States
| State | What the reader sees |
|---|---|
| Normal | AS-Multi-B |
| Nothing ticked | the button says "Assign policies"; pressed, the error "Pick a policy" under the list, as built |
| One of them couldn't be assigned | the others are given; the window stays with that one and "We couldn't assign {policy}. Try again" (proposed) |
| All other states | as built |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Assign | footer | gives every ticked policy from the date, each with its own choice for this year | no |

## Words
`words.md`. Names, dates and days are samples.

## Values
`measurements/time-off-assign-policy/AS-Multi-B.md`.

## Changes to SPEC
None.

## New components
None: the choice is the product's segmented control.

## Open questions
None.

## Backend
Several policies for one person are allowed already, only the same one twice is refused. One call for each ticked policy is enough, or one call for all.
