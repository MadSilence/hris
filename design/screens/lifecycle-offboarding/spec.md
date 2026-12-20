---
status: built
screen: lifecycle-offboarding
owner: Ulia
updated: 2026-12-16
---

# Offboarding: template editor and process page

## What it is for
The same editor and process page as onboarding, with offboarding words, phases and colours.

## Where it lives
Lifecycle › Templates › an offboarding template; Lifecycle › Ongoing › an offboarding.

## Layout
1. Editor (OF-E1): header “Standard offboarding” + Offboarding label. Phases “By last day” · “Last day” (accent column, wine underline) · “Later” (“After the last day”). Rows “The leaver” (“Mark Wilson in a preview”), “Offboarding manager” (“Line manager by default”), named people; “Add person”. Due chips “10 days before”, “By the last day”, “Last day”, “3 days after”.
2. Process (OF-P1): title “Offboarding for {name}”; meta “{template} · Last day {date} · {manager}, offboarding manager”; rows The leaver · Offboarding manager · named people; the “Last day” column and the progress bar in the offboarding colour (bar #E3AA48, column bg #FFF8EC, heading #7A4800).
3. Last day moved (OF-P2): “**The last day moved from {old} to {new}.** Move the {n} open tasks with it? Done tasks stay where they are.” Keep dates · Move tasks.
4. Canceled because the termination was taken back (OF-P3): pill Canceled, “Canceled {date}, when the termination was taken back”; open tasks struck through with “Canceled”.

## States
| State | Frames |
|---|---|
| Normal | OF-E1, OF-P1 |
| Date moved | OF-P2 |
| Canceled | OF-P3 |
| Other states | As onboarding (folders lifecycle-template-editor, lifecycle-process-page) |

### Every frame in this folder
| Frame | What it shows | Size | Picture |
|---|---|---|---|
| `OF-E1-editor` | 1 · Offboarding: the template editor | 1710×1112 | `images/OF-E1-editor.png` |
| `OF-P1-process` | 2 · Offboarding: a process in progress | 1710×1112 | `images/OF-P1-process.png` |
| `OF-P2-last-day-moved` | 3 · Offboarding: the last day moved | 1710×1112 | `images/OF-P2-last-day-moved.png` |
| `OF-P3-canceled-taken-back` | 4 · Offboarding: canceled, the termination was taken back | 1710×1112 | `images/OF-P3-canceled-taken-back.png` |

Each frame: `export/<frame>.html` (open in a browser), `images/<frame>.png` (1×), `../../renders-2x/lifecycle-offboarding/<frame>@2x.png`, `../../measurements/lifecycle-offboarding/<frame>.md` (every element: position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Keep dates / Move tasks | Banner | Keep closes and keeps every date; Move shifts the open tasks by the same number of days | The banner is the question |

## Words
Every string on these frames: `words.md` (per frame, in reading order). Rules: toasts have no period; US spelling; sentence case; approved strings are reused word for word.

## Values
- Offboarding colours as above (tokens in the measurements).

## Changes to SPEC
- None.

## New components
None — built from existing components (`rules/DESIGN_SYSTEM.md` § 5): PageTitle, pill tabs, SearchBox, FilterChip/FilterPopover, ArchivedToggle, StatusBadge, InlineAlert, ChoiceMenu, DatePicker, DialogContent, EmptyState/ErrorState, TaskDialog, Combobox (people with avatars).

## What the product must do (tasks for Petya)
- The Terminate dialog’s “Processes they manage” step is on the profile board (not here). When someone is picked in End employment, the leaver’s tasks move to them automatically.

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
- **Where to see it:** an offboarding template in Lifecycle › Templates, and an offboarding's process page. Code: the
  same editor and process page as onboarding, with the offboarding's phases (*By last day*, *Last day*, *Later*).
  Built 2026-12-16, not walked yet.
- **Differs from the design:**
  - OF-P3 reads as drawn, "Canceled {date}, when the termination was taken back", from the process's own cancel reason;
    a process canceled by hand reads only "Canceled {date}".
  - An offboarding has no Mentor row.
  - Starting one needs a recorded termination (SQ14, Q-89): the start window sends to *End employment* first.
- **Images of the real screen:** in `built/`: OF-E1 at 1470 and 1710, on the sample company.
