---
status: built
screen: automation-lighter-save
owner: Ulia
updated: 2026-12-11
---

# Agents & flows editor — lighter save and leave

## What it is for
No naming window and no forced save: a draft saves itself, × leaves at once, rename and icon right in the header; an active flow's changes are kept until Save changes. Approved 11 Dec (AU1–AU3; AU-1, AU-2).

## Where it lives
The automation / flow editor (canvas).

## Frames
| Frame | Size | What it shows (board title, word for word) |
|---|---|---|
| `AU1-Draft-autosaves` — `export/AU1-Draft-autosaves.html`, `images/AU1-Draft-autosaves.png` | 1440×900 | Automations · lighter: a draft saves by itself (“Saved” next to it) — no Save draft and no naming window. × leaves at once. The name is suggested from the steps and sits in the header: click it to rename, click the icon to change it |
| `AU2-Rename-in-place` — `export/AU2-Rename-in-place.html`, `images/AU2-Rename-in-place.png` | 1440×900 | Automations · renaming right in the header (Enter saves, Esc puts it back), and the icon as a small menu under the tile (the same icons as today) — what the naming window asked, without a window. Description goes: the sentence on top already says what it does |
| `AU3-Active-changes-kept` — `export/AU3-Active-changes-kept.html`, `images/AU3-Active-changes-kept.png` | 1440×900 | Automations · an active one you changed: the changes are kept for you (“Changes not live yet · Saved”), × leaves at once with no window; they go live only with Save changes, Discard drops them — as the page editor in Company hub |

## Layout
- AU1 draft: "Saved" next to the name as it saves itself — no Save draft, no "Name your automation" window. The name is suggested from the steps. × leaves at once.
- AU2: click the name to rename in the header (Enter saves, Esc puts it back); click the icon tile → a small menu of the same icons as today. No description field — the sentence on top says what it does.
- AU3 active one changed: "Changes not live yet · Saved"; × leaves with no window; changes go live only with "Save changes"; "Discard" drops them (as the hub page editor).

## States
States this change does not touch stay exactly as the built screen and its approved spec.

| State | What the reader sees | Image |
|---|---|---|
| Draft | AU1 | AU1-Draft-autosaves |
| Renaming | AU2 | AU2-Rename-in-place |
| Active, changed | AU3 | AU3-Active-changes-kept |
| Saving failed | The product's standard save-error toast with Try again; nothing is lost. | — |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Type / change a step | Canvas | Saves by itself; "Saved" | No |
| × | Header | Leaves at once | No |
| Save changes | Header (active) | Changes go live | No |
| Discard | Header (active) | Drops the kept changes | No |

## Words
Every string is in `words.md` next to this spec (word for word from the frames). Sample names and dates are sample data.

## Values
See measurements (1440×900 frames). Exact values of every element (position, size, font, colour with its token, border, radius, padding, gap, shadow, icon by Hugeicons name): `measurements/automation-lighter-save/<frame>.md`.

## Changes to SPEC
None.

## New components
None.

## Open questions
None.

---

## Built
- **Where to see it:** Sidebar › Agents & flows › open or start a flow. Code: `components/modules/automations/editor/` (`AutomationEditor.tsx` — saving by itself and leaving; `frame/EditorHeader.tsx` — the name, the icon menu, "Saved", "Changes not live yet").
- **Differs from the design:** The suggested name comes from what starts the flow (its trigger), not from its steps. × first sends whatever is not yet saved, then leaves; if that save fails, the editor stays, with the save-error toast and Try again.
- **Images of the real screen:** in `built/`: AU1 at 1440 and 1470.
