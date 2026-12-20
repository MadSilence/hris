---
status: built
screen: lifecycle-start-process
owner: Ulia
updated: 2026-12-16
---

# Start a process window (with mentor)

## What it is for
An admin starts an onboarding or an offboarding for a person, picks the template and the managers, and sees what tasks it will make.

## Where it lives
Lifecycle › Start a process (no person yet) and Profile ⋯ › Start onboarding (person filled in).

## Layout
1. Centred window **760 wide** (changed from 600, 16 Dec, every frame), title “Start a process”, × top right; 40 padding, 28 between blocks, fields 44 high.
2. **Person** — the field is the search (SQ-P): “Search people”, rows with avatar 28, name, “job · team” (a new hire: “starts Thu 24 Dec”). Picked: avatar + name + “· starts Thu 24 Dec” / “· last day Thu 31 Dec”.
3. **Process** — two picture cards, **Onboarding** (Login03, green tile) · **Offboarding** (Logout03, yellow tile); both offered for every person. For a person who has not logged in yet, a grey note under the cards: “{First name} hasn’t logged in yet. Her tasks before the first day are on a page behind a link. Once she logs in, what’s left moves to her Tasks in noddo.” (pronoun by the person; “Their” when unknown).
4. **Template** — select, name + “· {n} tasks”.
5. **Onboarding manager** and **Mentor** side by side (two equal columns, 16 apart; labels 8 above the fields). Manager defaults to the line manager: “John Davis · line manager” (no pronouns). Mentor is optional: “Pick a mentor”; picked = avatar + name + “· job”. Offboarding: “Offboarding manager” only.
6. **Tasks** — one tile per phase with tasks: big number over the phase name (“3 / Before start”, “3 / Day 1”, “2 / Month 1”; offboarding By last day · Last day · Later), chevron in the corner; a click opens that phase’s tasks under the tiles (hairline rows: title · who · date), read-only.
7. Footer: Cancel · “Start onboarding” / “Start offboarding”.

## States
| State | Frames |
|---|---|
| Loading (tasks) | SQ13 |
| A task needs somebody | SQ2, SQ11 (pressed Start: red select + “Choose who does the task, or remove it”) |
| No start date / email yet | SQ9: “Start date” (“Every task is dated from it. It is saved on the profile.”) and “Email” (“The link to her tasks before day 1 is sent here.”) |
| Offboarding, no last day | SQ14: “Last day” field |
| Refusal | SQ10: “This person already has an onboarding in progress.” and only Cancel |
| Normal | SQ1, SQ7, SQ8, SQ-P, MN-2, MN-2a |
| Mentor warning | MN-2b, MN-2c |
| Long content, all five phases | SQ12 |

### Every frame in this folder
| Frame | What it shows | Size | Picture |
|---|---|---|---|
| `SQ1-Start-simple` | 1 · Start a process | 1710×1112 | `images/SQ1-Start-simple.png` |
| `SQ2-Start-simple-needs` | 2 · Start a process: a task needs somebody | 1710×1112 | `images/SQ2-Start-simple-needs.png` |
| `SQ7-Start-tile-open` | 3 · Start a process: a tile opened | 1710×1112 | `images/SQ7-Start-tile-open.png` |
| `SQ8-Start-offboarding` | 4 · Start a process: offboarding | 1710×1112 | `images/SQ8-Start-offboarding.png` |
| `SQ9-Start-no-date` | 5 · Start a process: no start date or email yet | 1710×1112 | `images/SQ9-Start-no-date.png` |
| `SQ10-Start-refusal` | 6 · Start a process: nothing to start | 1710×1112 | `images/SQ10-Start-refusal.png` |
| `SQ11-Start-needs-error` | 7 · Start a process: pressed Start, task still needs somebody | 1710×1112 | `images/SQ11-Start-needs-error.png` |
| `SQ12-Start-long` | 8 · Start a process: long names, all five phases | 1710×1112 | `images/SQ12-Start-long.png` |
| `SQ13-Start-loading` | 9 · Start a process: tasks loading | 1710×1112 | `images/SQ13-Start-loading.png` |
| `SQ14-Start-off-no-last-day` | 10 · Start a process: offboarding, no last day yet | 1710×1112 | `images/SQ14-Start-off-no-last-day.png` |
| `SQ-P-person-picker` | Person field open: search, avatars, job · team | 1710×1112 | `images/SQ-P-person-picker.png` |
| `MN-2-start-mentor` | Mentor picked: Onboarding manager and Mentor side by side | 1710×1112 | `images/MN-2-start-mentor.png` |
| `MN-2a-start-mentor-empty` | No mentor picked: nothing else shows (fine) | 1710×1112 | `images/MN-2a-start-mentor-empty.png` |
| `MN-2b-start-no-mentor` | Start pressed with no mentor while the template has mentor tasks: warning + “Mentor’s tasks” | 1710×1112 | `images/MN-2b-start-no-mentor.png` |
| `MN-2c-mentor-tasks-choice` | “Mentor’s tasks” open: Give them to the onboarding manager / Don’t add them | 1710×1112 | `images/MN-2c-mentor-tasks-choice.png` |

Each frame: `export/<frame>.html` (open in a browser), `images/<frame>.png` (1×), `../../renders-2x/lifecycle-start-process/<frame>@2x.png`, `../../measurements/lifecycle-start-process/<frame>.md` (every element: position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Start onboarding / offboarding | Footer | Starts it and opens the process page; for a person with no account the welcome email goes out (folder lifecycle-emails) | No |
| Tile | Tasks | Opens/closes its tasks | No |
| Choose a person / Remove the task | “1 task needs somebody” card | Fixes a task whose person left | No |
| Start with no mentor, template has mentor tasks | Footer | Window stays; MN-2b shows the amber InlineAlert “No mentor picked. The template has 2 tasks for a mentor.” and the field **Mentor’s tasks** (ChoiceMenu): “Give them to the onboarding manager” (default) / “Don’t add them” (MN-2c). Press Start again to go. | — |
| Start with no mentor, no mentor tasks | Footer | Starts; nothing is asked (MN-2a) | No |

## Words
Every string on these frames: `words.md` (per frame, in reading order). Rules: toasts have no period; US spelling; sentence case; approved strings are reused word for word.

## Values
- Window 760, radius 24, padding 40; the two fields in a row: grid 1fr 1fr, gap 16.

## Changes to SPEC
- Window width 760 (simple windows are 520 in SPEC/§ 7; this is a large window — as drawn, approved 16 Dec).

## New components
None — built from existing components (`rules/DESIGN_SYSTEM.md` § 5): PageTitle, pill tabs, SearchBox, FilterChip/FilterPopover, ArchivedToggle, StatusBadge, InlineAlert, ChoiceMenu, DatePicker, DialogContent, EmptyState/ErrorState, TaskDialog, Combobox (people with avatars).

## What the product must do (tasks for Petya)
- Remove status-based limits on which process can be started; one onboarding per person at a time.
- Starting an offboarding can record the last day; starting with no start date/email records them on the profile.
- **Mentor**: store the mentor on the process; mentor tasks go to them; with no mentor, mentor tasks go to the onboarding manager or are left out, as picked.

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
- **Where to see it:** Lifecycle › *Start a process*, and the profile's *Start onboarding* / *Start offboarding*. Code:
  `components/modules/lifecycle/start/StartProcessModal`. Built 2026-12-16, not walked yet.
- **Differs from the design:**
  - The window is 760 wide (approved). The person search offers the start date from the
    person's hire date.
  - **SQ14 — an offboarding needs a recorded termination** (Q-89): with no last day, the window offers *End employment*
    first; a last day is never written without a termination. A last day changed here moves the termination already
    recorded.
  - The mentor reads "Mentor" everywhere (Q-92); with no mentor, the template's mentor tasks go to the onboarding
    manager or are not added, as picked.
  - Not drawn, built with the product's standard states: no template, no person found.
- **Images of the real screen:** in `built/`: SQ1 at 1470 and 1710, on the sample company.
