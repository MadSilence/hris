---
status: built
screen: menu-item-why-window
owner: Ulia
updated: 2026-12-23
---

# A menu item that can't be done — a window says why

answers: Q-126 (`1-answers/ANSWERS-2026-12-22.md`)
approved by Ulia: 23 Dec 2026
frames: W1-CopyMenu, W2-InUseWindow — drawn at 1710 × 1112

## What it is for
Product-wide rule: a menu item is never disabled. Pressing it opens a window that says why it can't be done and what to do, with a way there.

## Where it lives
First case: Forms › a form copy that a flow uses › ⋯ › Delete.

## What to build

- Delete stays a normal item in the menu (W1).
- Pressing it opens "This copy is in use" — "The {flow} flow sends “{copy}”. Take it out of the flow first, then delete it." — Close · **Open the flow** (W2).

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `W1-CopyMenu` — picture `images/W1-CopyMenu.png` (2×: `../../renders-2x/menu-item-why-window/W1-CopyMenu@2x.png`), page `export/W1-CopyMenu.html`, values `../../measurements/menu-item-why-window/W1-CopyMenu.md`.
- `W2-InUseWindow` — picture `images/W2-InUseWindow.png` (2×: `../../renders-2x/menu-item-why-window/W2-InUseWindow@2x.png`), page `export/W2-InUseWindow.html`, values `../../measurements/menu-item-why-window/W2-InUseWindow.md`.

The measurements win over the picture; this spec wins over the export. Sidebar, AI tab and page shell are the approved ones (`DESIGN_SYSTEM.md` § 5) and are not part of this change.

## States
Loading, empty, error and no permission are those of the approved screen this changes; they don't change.

## Actions
Open the flow → the flow editor. Close → back.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- This copy is in use
- The {flow} flow sends “{copy}”. Take it out of the flow first, then delete it.
- Close
- Open the flow

## Components
Existing: simple window.

## Changes to SPEC
None.

## Needs from the backend
Which flows use a form copy.

## Built

- **Where to see it:** Company hub › Forms › a copy a flow sends › ⋯ › Archive or Delete.
- **Differs from the design:**
  - Archive opens the same window, ending "then archive it".
  - A copy a process template sends says "template", with *Open the template*.
- **Images of the real screen:** none yet.
