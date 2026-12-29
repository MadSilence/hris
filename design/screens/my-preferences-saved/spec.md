---
status: built
screen: my-preferences-saved
owner: Ulia
updated: 2026-12-29
---

# My preferences: “Saved”

This is already specified in the repo. The frames are here so the built screen can be laid over them. Everything around the named elements is only context.

## Frames
| Frame | State | Files |
|---|---|---|
| V4-Saved | Right after a change (here the time zone) | `export/V4-Saved.html` · `images/V4-Saved.png` · `measurements/V4-Saved.md` |

Repo spec: `my-preferences` (MP04).

## What to check
- There is no Save button and no toast. Every change is saved at once.
- "Saved" with `Tick02Icon` 14 appears to the right of the page title for about 2 seconds, then goes: 13/18 400 `--text-tertiary`, gap 4. Look: `../../handoffs/2026-12-29/components/saved`.
- Several quick changes keep one "Saved"; its time starts again.

## States
| State | What the reader sees |
|---|---|
| At rest | Only the title |
| Saved | V4 |
| Could not save | As in the repo spec, unchanged |

## Changes to SPEC
None. **Open questions:** none.

## Built
- **Where to see it:** the account menu › My preferences, after any change.
- **Differs from the design:** nothing.
