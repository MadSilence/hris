# noddo — package for Petya, 22 Dec 2026 · Public holidays

Start here. Everything in this archive is approved by Ulia (each frame has a green Done on its board). Build it **1:1**: a screenshot of the built screen at the frame size over the frame's PNG (`tools/overlay.html`) shows no difference.

Public holidays is already built from `briefs/PUBLIC_HOLIDAYS_BRIEF.md`. This design **changes the module**, not only its look: read `DIFFERENCES.md` first — it lists what goes away, what is new and what moves.

## What's inside
| File or folder | What |
|---|---|
| `DIFFERENCES.md` | The design against the brief and the built module, point by point |
| `TASKS.md` | T-1 … T-14: what the product has to learn for this design (data, rules, behaviour) |
| `FIXES.md` | Two product-wide fixes decided in the same round: TW-1 the task window's Due line, MP-1 My preferences › Calendar |
| `1-public-holidays/` | The feature: 15 screens, 94 frames |
| `2-task-window-due-line/` | TW-1 with its frames: 12 |
| `tokens.css`, `tokens.json` | the design tokens (same as styles/noddo) |
| `tools/overlay.html` | board PNG vs your screenshot: opacity + difference |

### 1-public-holidays
| Folder | Screen | Frames | Status |
|---|---|---|---|
| `1-public-holidays/screens/public-holidays-add-calendars` | Add calendars | 5 | ready |
| `1-public-holidays/screens/public-holidays-home-address` | Public holidays — asking for the home address | 6 | ready |
| `1-public-holidays/screens/public-holidays-country-calendar` | A country's calendar | 6 | ready |
| `1-public-holidays/screens/public-holidays-custom-calendar` | An own calendar or a copy — editing holidays | 5 | ready |
| `1-public-holidays/screens/public-holidays-details` | A calendar — the Details tab | 3 | ready |
| `1-public-holidays/screens/public-holidays-calendars` | Settings › Public holidays — Calendars | 10 | ready |
| `1-public-holidays/screens/public-holidays-first-opening` | Public holidays — the first opening | 9 | ready |
| `1-public-holidays/screens/company-days-off` | Company days off | 5 | ready |
| `1-public-holidays/screens/public-holidays-calendar-people` | A calendar — the People tab | 9 | ready |
| `1-public-holidays/screens/public-holidays-other-places` | A person's holiday calendar from other places | 5 | ready |
| `1-public-holidays/screens/public-holidays-own-calendar` | Make your own calendar | 7 | ready |
| `1-public-holidays/screens/profile-holiday-calendar` | A person's holiday calendar on the profile | 5 | ready |
| `1-public-holidays/screens/public-holidays-remove-delete` | Remove a country's calendar · delete your own | 6 | ready |
| `1-public-holidays/screens/public-holidays-who-gets-what` | Settings › Public holidays — Who gets what | 10 | ready |
| `1-public-holidays/screens/public-holidays-other-years` | A calendar in other years | 3 | ready |

### 2-task-window-due-line
| Folder | Screen | Frames | Status |
|---|---|---|---|
| `2-task-window-due-line/screens/task-window` | The task window — Due as one line under the title | 12 | ready |

Each feature folder: `screens/<screen>/spec.md` (from SCREEN_SPEC_TEMPLATE), `words.md` (every string), `export/*.html` (standalone frames, open in a browser), `images/*.png` (1× at frame size); `renders-2x/` (2×); `measurements/` (every element of every frame: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, Hugeicons name — `.md` table + `.json`); `icons/ICONS.md`.

## Rules
- **Spec wins over the export; measurements win over pictures.**
- Frames are drawn at **1710×1112** (MacBook Air 15); check every state at 1710×1112 and 1470×956. Two frames have their own size: 15b (1470×832, Air 13 in a browser window) and 47 (the email, 1440×1000).
- The **sidebar in the frames is a stand-in** — build with the real sidebar and its current order.
- Not icons to rebuild: the AI tab and help button on the right edge (`ap-ear`, `ap-sup` — the shipped 9 Dec design), round flags, avatars — measurements mark them "custom".
- Product-wide rules that hold here too: a dropdown field is its own search (DS-1); "Add …" buttons that create something carry the plus (AP-1); noddo AI stays usable over dialogs (AI-1); buttons are never disabled — what does not apply is left out; dialogs open centred and the dim covers the sidebar; toasts sit bottom-left of the content area and have no period; "Cancel · main action" stand together on the right of a window, extra actions on the left.
- Words: noddo voice & tone guide; US English; sentence case; an approved string is reused word for word. The company-wide days are **Company days off**. The wording is **Make your own calendar** everywhere.
- Ulia's checker re-tests live after the round.

## Not in this package
- The Inbox card and email about a country's holidays changing at the source: the design leaves the company nothing to answer there (see `DIFFERENCES.md` § Source changes). "Time off re-priced" belongs to Time off.
- A phone layout of these screens.
- Repeating rules for an own calendar's holidays ("the first Monday of March every year"): not for launch.
