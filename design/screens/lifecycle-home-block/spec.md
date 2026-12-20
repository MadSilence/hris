---
status: built
screen: lifecycle-home-block
owner: Ulia
updated: 2026-12-16
---

# Home: “my process” block for the person the process is about

## What it is for
A new hire (or a leaver) sees their own onboarding (offboarding) first on Home: how far along it is, who to ask, and what is next for them.

## Where it lives
Home, right under the header and above every widget, full content width (1200). Only for the person the process is about; not a widget they can remove. Disappears when the process is finished or canceled.

## Layout
1. Card: radius 28, padding 24/28, white, the widgets’ shadow.
2. Left part, 400 wide: title (Inter Tight 20) + chip — onboarding “Your onboarding” + “Week {n}” (green tint); offboarding “Before you leave” + “{n} days to go” (amber #FCE7BF / #583C0C) · sub line “Started {weekday}, {d} {Month}” / “Your last day is {weekday}, {d} {Month}” · “{done} of {total} done” with a 6 px bar (green / amber #E3AA48) · at the bottom small avatar + “{name}, your onboarding manager” (offboarding manager); when there is a mentor, under it “{name}, your mentor” (MN-4).
3. Right part: “Next for you” + link “All your tasks” (opens Tasks); the next three open tasks (circle, type icon, title, “by {date}”). All done (HP-3): no hairline under the header, “You’re all set for now” / “Everything on your list is done. New tasks show up here.” with a green tick circle 40, centred.

## States
| State | Frames |
|---|---|
| Loading | HP-5 |
| Normal | HP-1 onboarding, HP-2 offboarding, MN-4 with mentor |
| All mine done | HP-3 |
| Long content | HP-4 (one line, ellipsis) |

### Every frame in this folder
| Frame | What it shows | Size | Picture |
|---|---|---|---|
| `HP-1-home-onboarding` | 3 · Home: your own onboarding comes first | 1710×1112 | `images/HP-1-home-onboarding.png` |
| `HP-2-home-offboarding` | 4 · Home: your own offboarding comes first | 1710×1112 | `images/HP-2-home-offboarding.png` |
| `HP-3-home-all-mine-done` | 6 · Home › all your tasks are done | 1710×1112 | `images/HP-3-home-all-mine-done.png` |
| `HP-4-home-long` | 7 · Home › long names | 1710×1112 | `images/HP-4-home-long.png` |
| `HP-5-home-loading` | 8 · Home › loading | 1710×1112 | `images/HP-5-home-loading.png` |
| `MN-4-home-mentor` | Home block: “Emma Brown, your mentor” | 1710×1112 | `images/MN-4-home-mentor.png` |

Each frame: `export/<frame>.html` (open in a browser), `images/<frame>.png` (1×), `../../renders-2x/lifecycle-home-block/<frame>@2x.png`, `../../measurements/lifecycle-home-block/<frame>.md` (every element: position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| A task row | Right part | Opens the task window | No |
| All your tasks | Right part | Opens Tasks | No |

## Words
Every string on these frames: `words.md` (per frame, in reading order). Rules: toasts have no period; US spelling; sentence case; approved strings are reused word for word.

## Values
- Block width = the widgets’ grid (1200 max); left part 400.

## Changes to SPEC
- None.

## New components
None — built from existing components (`rules/DESIGN_SYSTEM.md` § 5): PageTitle, pill tabs, SearchBox, FilterChip/FilterPopover, ArchivedToggle, StatusBadge, InlineAlert, ChoiceMenu, DatePicker, DialogContent, EmptyState/ErrorState, TaskDialog, Combobox (people with avatars).

## What the product must do (tasks for Petya)
- A “my process” query for the signed-in person (the process they are the subject of).

## Open questions
None — every item here was decided by Ulia. Product changes are in `../../FIXES-lifecycle.md` and `../../TASKS-lifecycle.md`.

## Rules that hold on every screen here
- Icons: Hugeicons Stroke Rounded (free set), stroke 1.75 — names are in `../../measurements/<folder>/<frame>.md` and `../../icons/ICONS.md`. No other icon set.
- Buttons are never disabled. Dialogs open centred (no side panels). Toasts have no period.
- People menus always show avatars. Dates: “Mon, 7 Dec” style, no year in the current year.
- The AI tab stays on the right edge of every app screen (the 9 Dec design).
- Words: every string is in `words.md`, word for word; US spelling, sentence case.
- Pictures are at the board's own frame size (desktop 1710×1112 = MacBook Air 15; two frames at 1470×956 = Air 13; phones 375/390). Measurements win over pictures; this spec wins over the export.

---

## Built
- **Where to see it:** Home, above the widgets, for the person a running process is about. Code:
  `components/modules/home/components/MyProcessBlock`, from `GET /lifecycle/my-process`. Built 2026-12-16, not walked
  yet.
- **Differs from the design:** built as Q-94 recommends — "{done} of {total}" counts the person's own tasks; "Week {n}"
  counts from the start date; before it, "Starts {date}"; a block that fails to load is hidden.
- **Images of the real screen:** in `built/`: HP-1 at 1470 and 1710, on the sample company.
