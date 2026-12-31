---
status: built
screen: settings-home
owner: Ulia
updated: 2026-12-31
---

# Settings — home (item changes of 31 Dec)

Added 2026-12-31 — approved by Ulia (every frame here has a green Done on board "noddo · Settings").

## What it is for
The approved Settings home (shipped 22 Dec, refreshed in SH2 on 31 Dec-b). This folder only carries the item list as it is now.

## Where it lives
`/settings`.

## Layout
Items now (N01, N02, N03, N09, SH2 all show them):
- Company: Company · Appearance · Offices and legal entities · Subscription.
- Organization: Departments · Teams · Job catalog · Profile fields.
- Security: Roles and access · Login and SSO · Data and privacy · Logs.
- Data: Import and export · Integrations (Soon) · API (Soon). **No Templates** (NO-TEMPLATES-PAGE-IN-SETTINGS). **No Notifications** anywhere (NT-1).
- Calendar: Time off · Public holidays. Attendance: Working hours · Overtime. Salary: Pay periods.
- Documents: Document templates · Categories · **Folders** (new page, folder 12).
- Company hub: **Who can post** · Must-read pages — both open Manage hub (folder 13): Who can post → Manage hub › Settings (HL1, back link "Settings"); Must-read pages → Manage hub › Pages with "Only must read" ticked (MH4, back link "Settings").
- Lifecycle: Process templates → Lifecycle › Templates (LK3).
No arrow or other mark on items that open inside a feature.

Rules for every Settings page (Ulia, 17–31 Dec):
- Settings pages never autosave. Save is always shown and just says "Save"; saving shows the nodding ring inside the button, then "All changes are saved." beside it.
- Top-left is the nested trail of the whole path (Settings › …); Settings titles keep their own big custom size in the accent colour — never resize them.
- Every button that creates something starts with the plus icon (add-01). Every dropdown field is its own search.
- Windows open centred and close with the × only — no Cancel button (WX-1 in FIXES.md); × / Esc / a click outside closes at once, no "Save your changes?" on top of a window.
- Success toasts: green check, no period.
- Empty, nothing-found and error states sit in the centre of the free area (of the page or of the sheet, as drawn). "Couldn't load": only the message, and Try again is the primary (accent) button.
- View only: the page as is without the actions the person can't do (never a disabled button); values as text, field names lighter (tertiary) than values.
- With the AI panel open the content re-centres in the space left; widgets never stretch.
- Lists: one header row with column names written once; hairline rows, no line above the first row or under the last.

## States
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/settings-home/`, every element measured in `../../measurements/settings-home/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| N01-Home | Settings — shared groups on top, features below | `images/N01-Home.png` |
| N02-Hover | Pointer over a setting | `images/N02-Hover.png` |
| N03-WhatsNew | What’s new opened | `images/N03-WhatsNew.png` |
| N09-AIPanel | With the AI panel open | `images/N09-AIPanel.png` |
| SH2-AirLineWine | Settings: more air above the lower headings; What’s new line in the company colour, fading out on the right | `images/SH2-AirLineWine.png` |
| LK3-ProcessTemplates | Lifecycle › Process templates — opens Lifecycle › Templates (approved on the Lifecycle board) | `images/LK3-ProcessTemplates.png` |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Who can post | Company hub group | opens Manage hub › Settings, back link "Settings" | no |
| Must-read pages | Company hub group | opens Manage hub › Pages with "Only must read" ticked, back link "Settings" | no |
| Process templates | Lifecycle group | opens Lifecycle › Templates | no |

## Words
Every string: `words.md`. Reuse word for word.

## Values
In `measurements/` with their tokens; spec wins over export, measurements win over pictures. Frames are 1710×1112 (MacBook Air 15); tall frames are whole pages. Check at 1440×932 and 1470×956 too.

## Changes to SPEC
None.

## Open questions
None.

## Note on the sidebar in the pictures
Build with the product's real sidebar and its current order.

---

## Built
- **Where to see it:** `/settings`.
- **Differs from the design:**
  - **Folders and Overtime are shown as Soon**: they have no page yet.
  - **Who can post opens Manage hub › Settings**; the block it leads to comes with that page.
- Not laid over its frames in a browser yet.
