---
status: built
screen: lifecycle-emails
owner: Ulia
updated: 2026-12-16
---

# Emails to the new hire: welcome and one reminder

## What it is for
A warm, light welcome when an onboarding starts for someone with no noddo account, leading to their link page; one reminder if they haven’t done their tasks.

## Where it lives
Sent by noddo <no-reply@noddo.so>. Kind **Moment**, built exactly like the approved invitation email M2 (`design/screens/sign-in-emails`) and claude/email-rules.md.

## Layout
1. Company band with the logo; two-tone heading Inter Tight 600 44/46 (second line `color-mix(accent 35%, white)`); the row of six rings cut by the band’s bottom edge (2nd and 5th light, 5th dropped 9 px). Never scatter rings.
2. Body 16/26; one pill button (52 high, padding 0 32, chevron after the label, on the left; full width on a phone); hairline; small print; the usual company footer.
3. Welcome — Subject “Welcome to {Company}, {First name}!” · Heading “Welcome to {Company}, / {First name}” · Text “We’re so glad you’re joining {Company}. Your first day is **{Weekday}, {d Month}**.” ¶ “A few small things are waiting for you before then.” · Button “Get started” · Small print “The link is only for you.” · Footer reason “You get this because you’re joining {Company}.”
4. Reminder — Subject “Almost there, {First name}! A few things before {Weekday}” · Heading “Almost there, / {First name}” · Text “Your first day at {Company} is **{Weekday}, {d Month}**.” ¶ “A few small things are still waiting for you before then.” · Button “See what’s left”. Same small print and footer.

## States
| State | Frames |
|---|---|
| Desktop | NW-F-welcome, NW-R1-reminder |
| Phone | NW-F2-welcome-phone, NW-R2-reminder-phone |

### Every frame in this folder
| Frame | What it shows | Size | Picture |
|---|---|---|---|
| `NW-F-welcome` | 1 · Welcome to Acme, Anna | 1710×1112 | `images/NW-F-welcome.png` |
| `NW-F2-welcome-phone` | 2 · The same email on a phone | 375×812 | `images/NW-F2-welcome-phone.png` |
| `NW-R1-reminder` | 3 · Reminder | 1710×1112 | `images/NW-R1-reminder.png` |
| `NW-R2-reminder-phone` | 4 · Reminder on a phone | 375×812 | `images/NW-R2-reminder-phone.png` |

Each frame: `export/<frame>.html` (open in a browser), `images/<frame>.png` (1×), `../../renders-2x/lifecycle-emails/<frame>@2x.png`, `../../measurements/lifecycle-emails/<frame>.md` (every element: position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Get started / See what’s left | Button | Opens the person’s link page | No |

## Words
Every string on these frames: `words.md` (per frame, in reading order). Rules: toasts have no period; US spelling; sentence case; approved strings are reused word for word.

## Values
- Keep “{d Month}” on one line (non-breaking space).

## Changes to SPEC
- None (the Moment kind as built).

## New components
None — built from existing components (`rules/DESIGN_SYSTEM.md` § 5): PageTitle, pill tabs, SearchBox, FilterChip/FilterPopover, ArchivedToggle, StatusBadge, InlineAlert, ChoiceMenu, DatePicker, DialogContent, EmptyState/ErrorState, TaskDialog, Combobox (people with avatars).

## What the product must do (tasks for Petya)
- Welcome: sent when an onboarding starts for a person without an account; resend from the process ⋯.
- Reminder: **one** only, two days before the due date of the person’s first open task, only if they still have open tasks and have not logged in; not sent when that date is already past at the start; never twice.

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
- **Where to see it:** Mailpit, when an onboarding starts for a person with no account (the welcome), on *Send {name}
  the link again*, and the reminder. Code: `hris-api` `EmailService.sendJoinerWelcome` / `sendJoinerReminder`, words
  in `i18n/emails.properties` (`joinerWelcome.*`, `joinerReminder.*`); the reminder's schedule is
  `JoinerReminderScheduler`. Built 2026-12-16, not walked yet.
- **Differs from the design:**
  - No welcome when the page has nothing on it (Q-93); *Send again* and *Copy link* still can.
  - The reminder goes once, two days before the first open task on the page; a task with no date counts from the start
    date (Q-93). With no first name or company name the greeting is the plain one.
- **Images of the real screen:** not taken yet.
