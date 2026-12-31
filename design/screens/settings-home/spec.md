---
status: built
screen: settings-home
owner: Ulia
updated: 2026-12-22
---

# Settings — home

Added 2026-12-22 — approved by Ulia (every frame here has a green Done on board "noddo · Settings").

## What it is for
Admins and anyone with a Settings right open it to find one setting fast. They leave on the page of that setting.

## Where it lives
Route `/settings`, from the sidebar's Settings item. People with no Settings right don't see the item (and the URL shows the 403 page). Someone with only some rights sees only their items (N08).

## Layout
1. Title "Settings" — centred, Inter Tight, in the **company colour** (accent text).
2. One white **sheet** (outlined, radius card, soft shadow) centred, not full width:
   - its **top row is the search**: magnifier + "Find a setting", full sheet width;
   - **shared groups on top** in four columns with hairline dividers: Company, Organization, Security, Data — each with its line icon (accent) and its items as links;
   - **features below**, quieter and smaller (same sheet, hairline between rows of three): Calendar, Attendance, Salary, Documents, Company hub, Lifecycle — each with the sidebar's icon and its items.
   - Items not built yet carry a "Soon" pill and are not links (Integrations, API).
3. **What's new** bar under the sheet: accent-subtle, radius; folded = ring dot + "What's new" + the latest update and its date + "{n} more ⌄" on the right; opened it unfolds **downwards** with several updates (N03).
Groups and items are as drawn in N01. Pages that are not redesigned yet keep opening their current page; Ulia moves items between groups as she redesigns each page.

Rules for every Settings page (Ulia, 17–22 Dec):
- Settings pages **never autosave**. Changes are kept only by **Save**, which is always shown on the page and just says "Save" (people may press it again to be sure).
- Saving shows noddo's **nodding ring** inside the Save button (never a spinner); then the line beside it says "All changes are saved."
- Ordinary pages keep the Save row **inside the card** (bottom of the sheet). Only long pages (Profile fields, Roles and access) use the floating save bar — see `FIXES.md` SB-1.
- The top-left of a Settings page is a **nested trail** of the whole path (Settings › Offices and legal entities › Vilnius office) — only in Settings; the rest of the product keeps "‹ back".
- Every button that **creates** something starts with the plus icon (`add-01`, 18): Add office, Add team, Add department, Add family… Buttons that don't create (Save, Try again) have none (AP-1).
- Every dropdown field is its own search (DS-1): click → cursor in the field, type to filter, never a search row inside the list.
- Dialogs open centred; the sidebar is dimmed under them too. Only a ✕ when there is no Cancel; a click outside closes a dialog with no unsaved input.
- Success toasts: green check, no period at the end.
- Empty, nothing-found and error states sit in the centre of the free area.
- Could not load: only the message (illustration, title, line, Try again) — no tabs or toolbar.
- View only: the page as is, without the actions the person can't do (no disabled buttons — the action is left out).
- With the AI panel open the content re-centres in the space left; widgets never stretch.

## States
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/settings-home/`, every element measured in `../../measurements/settings-home/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| N01-Home | 1 · Settings — shared groups on top, features below | `images/N01-Home.png` |
| N02-Hover | 2 · Pointer over a setting | `images/N02-Hover.png` |
| N03-WhatsNew | 3 · What’s new opened | `images/N03-WhatsNew.png` |
| N04-Search | 4 · Search — typed “work” | `images/N04-Search.png` |
| N05-NothingFound | 5 · Search found nothing | `images/N05-NothingFound.png` |
| N06-Loading | 6 · Loading | `images/N06-Loading.png` |
| N07-Error | 7 · Could not load | `images/N07-Error.png` |
| N08-Limited | 8 · Someone who sees only some settings | `images/N08-Limited.png` |
| N09-AIPanel | 9 · With the AI panel open | `images/N09-AIPanel.png` |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Click an item | sheet | opens that settings page | no |
| Type in Find a setting | top row | filters items live; matches bold; groups with no match hide (N04); nothing found = N05 with Clear search | no |
| 3 more ⌄ | What's new | unfolds the list under the sheet; ⌃ folds it | no |

## Words
Every string of every frame: `words.md` (English, sentence case, as drawn). Reuse them word for word.

## Values
All values are in `measurements/` with their tokens; the spec wins over the export, measurements win over pictures. Frames are drawn at 1710×1112 (MacBook Air 15); tall frames are whole pages.

## Changes to SPEC
- "Settings" title in the accent colour (Inter Tight) — Ulia 17 Dec, as drawn.
- What's new needs a source of noddo updates (title, date, one line, link) visible only to people with a Settings right — **task for Petya: add the data** (a simple list the team edits).

## Open questions
None blocking.

## Note on the sidebar in the pictures
The sidebar in these frames is a stand-in: build with the product's real sidebar and its current order (Organization · Calendar · Attendance · Company hub · Documents · Lifecycle · Salary · Reviews · Forms · Reports · Agents & flows).

---

## Built
Laid over the frames at 1710 × 1112 in the main states and windows; 1470 × 956, loading, error and the AI panel not compared. Differences from the frames:
- Company hub lists *Reminders and celebrations*.
- *Overtime* is shown as *Soon*: it has no page. *Who can post* is left out: posting is set in roles.
- Approvals, Notifications and Support left the menu: they were pages with nothing on them.
- The changes of 31 December (the air around the groups, the line under *What’s new*) are in the code and not seen running yet.
