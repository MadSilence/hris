---
status: built
screen: lifecycle-outside
owner: Ulia
updated: 2026-12-16
---

# Lifecycle outside Lifecycle: Home Processes widget, profile Tasks lines, profile ⋯

## What it is for
Preboarding is no longer a process. Every place outside Lifecycle that showed preboarding now shows the onboarding (planned before the start day), and the profile header offers Invite / Resend invitation and Start onboarding.

## Where it lives
Home › Processes widget (home-processes, HW09) · Profile › Tasks (profile-tasks, TG11, TG14) · Profile header ⋯ (profile-header, AQ-08).

## Layout
1. **Home › Processes** (FX-1): a planned onboarding replaces the preboarding row — Medium “Onboarding · starts {d Mon}”, Large “Starts {d Mon}”; bar onboarding green #4BAE76. Chips (Large): “{n} onboarding” counts planned ones too; “{n} starts next week” / “{n} start soon” stay (scheduled, Calendar03); “{n} overdue” as is. Subtitle “Onboarding and offboarding in progress: who is where, and what is late.” The Ocean blue #5B8FE0 and `--process-preboarding` go.
2. **Profile › Tasks** (FX-2, FX-3): the process line before the start day is the onboarding line: green, Login03 icon, “Onboarding · starts {Tue, 1 Dec} · {done} of {total} done · Open ›”. While the person has no account, the line adds in #2342A0 “Her tasks are on her link page” with a link-square-02 icon 14 (tooltip “Open the page”) that opens the link page in a new tab. `ProcessLine` kind “preboarding” goes.
3. **Profile header ⋯** (FX-4 joining, FX-5 draft): Draft = View in org chart · Start onboarding | Delete profile (red). Joining (invited) = View in org chart · Manage account · Start onboarding | Cancel invitation (red cancel-01). The primary button right before ⋯: Draft “Invite”, Joining “Resend invitation”. **No Edit button in the profile header** (decided 20 Nov and again 16 Dec — old TG11/QR3s exports that show one are wrong).

## States
| State | Frames |
|---|---|
| Normal | FX-1…FX-5 |
| Others | As in home-processes and profile-tasks specs already built |

### Every frame in this folder
| Frame | What it shows | Size | Picture |
|---|---|---|---|
| `FX-1-home-processes` | 2 · Home › Processes widget without preboarding | 1710×1720 | `images/FX-1-home-processes.png` |
| `FX-2-profile-tasks-onboarding` | 3 · Profile › Tasks: an onboarding before the first day | 1710×1112 | `images/FX-2-profile-tasks-onboarding.png` |
| `FX-3-profile-tasks-all-processes` | 4 · Profile › Tasks: the process lines | 1710×1112 | `images/FX-3-profile-tasks-all-processes.png` |
| `FX-4-profile-menu-joining` | 5 · Profile ⋯ for a joining person | 1710×1112 | `images/FX-4-profile-menu-joining.png` |
| `FX-5-profile-menu-draft` | 6 · Profile ⋯ for a draft | 1710×1112 | `images/FX-5-profile-menu-draft.png` |

Each frame: `export/<frame>.html` (open in a browser), `images/<frame>.png` (1×), `../../renders-2x/lifecycle-outside/<frame>@2x.png`, `../../measurements/lifecycle-outside/<frame>.md` (every element: position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Start onboarding | Profile ⋯ | Opens Start a process with the person filled in | No |
| Open the page | Profile Tasks line icon | Opens the person’s link page in a new tab, as they see it | No |
| Invite / Resend invitation | Profile header | As built (AQ-08) | No |

## Words
Every string on these frames: `words.md` (per frame, in reading order). Rules: toasts have no period; US spelling; sentence case; approved strings are reused word for word.

## Values
- As measured; only the words, colours and items above change against the built screens.

## Changes to SPEC
- “Her tasks are on her link page” uses #2342A0, the former preboarding blue (exception as drawn, same as the chip).

## New components
None — built from existing components (`rules/DESIGN_SYSTEM.md` § 5): PageTitle, pill tabs, SearchBox, FilterChip/FilterPopover, ArchivedToggle, StatusBadge, InlineAlert, ChoiceMenu, DatePicker, DialogContent, EmptyState/ErrorState, TaskDialog, Combobox (people with avatars).

## What the product must do (tasks for Petya)
- Admins and superadmins can still tick the person’s tasks themselves (profile-tasks § Ticking).
- Overdue tasks report (report-overdue-tasks): counted over onboarding and offboarding tasks; drop “preboarding” from its description.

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
- **Where to see it:** Home › Processes (FX-1), a profile's Tasks tab (FX-2, FX-3), the profile header's menus (FX-4,
  FX-5), Settings › Automation (its lifecycle tabs removed). Built 2026-12-16, not walked yet; each screen's own spec
  (`home-processes`, `profile-tasks`, `profile-header`) records its change.
- **Differs from the design:**
  - **Start onboarding keeps Rocket01**, not Login03: Login03 is already *Log in as* in the same menu (Q-98).
- **Images of the real screen:** in `built/`: FX-2, FX-1 at 1470 and 1710, on the sample company.
