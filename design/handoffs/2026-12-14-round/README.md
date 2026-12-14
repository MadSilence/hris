# noddo — package for Petya, 14 Dec 2026

From Ulia (design). **One package with everything since 11 Dec:** the answers to both question files, every screen drawn for them, the bugs found, the new product-wide rules, and the icon fixes. Nothing else is waiting anywhere.

## The 1:1 rule
A screenshot of the build over the board picture must show no difference. Take it at the size the frame was drawn at (1710 × 1112 for almost all of them — each `spec.md` and each measurement file says its size), sidebar expanded, light theme, 100 % zoom, and compare with `tools/overlay.html`. Then check that the layout holds at 1470 × 956 and 1440 × 932.
- The measurements win over the pictures.
- The spec wins over the export HTML (the export is a reference picture, never a source of code).
- Ulia's checker re-tests live after the round.

## What's inside

| Folder | What | Read |
|---|---|---|
| `1-answers/` | Answers to QUESTIONS of 10–11 Dec (65 items) and of 14 Dec (11 items). All answered; each drawn answer names its screen folder. | first |
| `2-fixes/` | `FIXES-2026-12-14.md`: § 0 broken behaviour (Reports in a narrow window, two sidebar items lit), § 1 rules and differences, § 2 the table of screens, § 3 new backend work. `ICONS-2026-12-14.md`: the icon rule and IC-1 … IC-11. `pictures/`: live screenshots. | second |
| `3-screens/` | 29 frames in 23 folders, drawn and approved 12–14 Dec. Per folder: `spec.md`, `words.md`, `export/*.html`, `images/*.png`. Plus `measurements/` (every element), `renders-2x/`, `components/` (21 crops with computed values, open `components/index.html`), `icons.md`, `assets/` (the CSS and tokens the exports use). | to build |
| `4-icons-remade/` | 25 frames of the 11 Dec package, re-sent because their icons were moved to Hugeicons. Same screens, same specs as on 11 Dec. | to replace |
| `tools/overlay.html` | Board picture against your screenshot: opacity and difference. | to check |

## Rules everywhere (new in this package)
- **Nothing about the product's functionality is settled without Ulia** — including items marked *Decided* by the owners or built by the code side's own choice.
- **R-1** The required star is always Wine #6E1630, a fixed value, never the accent.
- **R-2** Every icon is Hugeicons · Stroke Rounded. Nothing hand-drawn, no other set, no text characters as icons.
- **R-3** A layout follows the width it has, never the state of the AI panel.
- **R-4** No attendance where it doesn't apply: a person who doesn't log hours, or a company with Attendance off, has none of it anywhere. Nothing is ever shown "not counted".
- Toasts have no period. US spelling. "Log in", never "sign in". A wording approved once is reused word for word.

## Decided on 14 Dec (evening) — already in the specs
- **Share note** (share-note): "{First name} won’t see who is behind the numbers, only the totals." The frame says it too.
- **Re-hire with no start date** (rehire): the field error "Pick a start date."
- **Two interim Settings screens** (data-retention, settings-attendance-who-logs): `status: draft`. Build the behaviour, which is final, with the product's standard empty, loading and error states and the standard delete confirm; the look comes with the Settings round.
- **"Logs hours" turned off** (change-schedule-logs-hours): hours already logged are kept, never deleted; hidden with the rest of their Attendance and back when it is turned on again.
- **Report quick-change chips without a pointer** (report-quick-change): shown while the header has keyboard focus, and always on touch.
- **"Logged by" when several people logged one day** (logged-by): still marked; everyone other than the person is named once — "Logged by Mary Johnson, Peter Brown". The person themselves is never named.
- **One-time bonus before it is paid** (SA-B1): it looks like any other bonus in On top of salary; it is counted in its pay period and shows as a line in that period's block (Current pay period, bottom left of the Salary tab).

## Not in this package
- Company Settings redesign (incl. "Pay period starts on day", overtime pay, the final look of Data and privacy and of Settings › Attendance), Login & SSO settings, Lifecycle redesign.
- Support entry (E-4): waits for Intercom; nothing to build.
- Document template editor, Notifications, the Chat screen: not drawn yet.

## Honest notes
- The repo (`design/`, `styles/noddo/`) could not be read from the session that built this package, so the specs give values as tokens from the measurements and do not cite SPEC section numbers, and they were not checked line by line against `design/HANDOFF.md`. If a spec contradicts a rule in `design/rules/`, that is a question for `design/QUESTIONS.md`, not something to resolve by guessing.
- RR-7 (a menu with no shadow) was not found in Reports; see answer 10 of 14 Dec.
