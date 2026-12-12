# noddo — for Petya — 11 Dec 2026

This round has one fixes list and seven parts of approved screens. Everything in it was approved by Ulia. Nothing in it is open.

**The rule is 1:1.**
- Lay a screenshot of the built screen, taken at the frame's size, over the frame's PNG (`tools/overlay.html`). The two should show no difference.
- Measurements win over pictures. The spec wins over the export.
- Check every state at 1710 × 1112, 1470 × 956 and 1440 × 932.

## Start here
1. **`1-fixes/FIXES-2026-12-11.md`** — everything found live on 11 Dec, plus the fixes Ulia queued during the day. Do **§ 0 Fix first** first:
   - the wrong AI answer;
   - Draft with AI;
   - Share making a silent copy;
   - the Attendance month cut at 1710;
   - the time-off balance lookup;
   - chart types;
   - the white bar on Attendance;
   - Appearance Save feedback.

   Then **§ 1**, every difference area by area: sidebar order, Attendance, Reports, Org chart, AI, Agents & flows, Company hub, Inbox, Documents. **§ 2** maps fixes to the new screens.
2. **`2-attendance/`** — five screens:
   - the tab's day squares, round 2;
   - Log hours usability;
   - overtime approval (new, only when the company turns it on);
   - public holidays as days off;
   - the profile's "Waiting on you" strip.
3. **`3-company-hub/`** — three screens:
   - making sections and pages right in the Handbook;
   - the page editor without versions;
   - Manage hub Settings in two columns and the Overview tile.

   Team leads no longer post.
4. **`4-agents-and-flows/`** — two screens:
   - the editor saves by itself: no naming window, × leaves at once, active changes are kept until Save changes;
   - one Draft badge for the whole product.
5. **`5-time-off/`** — a request over days already off: no red stop.
6. **`6-ai-and-chat/`** — three screens:
   - draft cards for flows, reports and Lifecycle templates, with Open in editor;
   - chat folders that can be named, renamed and deleted;
   - the account menu.
7. **`7-reports/`** — Share and Edit on a ready report, and a report with many groups.
8. **`8-people/`** — two screens:
   - org chart card for a person with no job title;
   - the People filter showing the usual fields first.

## What each part contains
- **`screens/<screen>/`**
  - `spec.md`: what it is for, the frames, the layout, every state, the actions, values, and changes to SPEC.
  - `words.md`: every string, word for word.
  - `export/*.html`: the board pages, standalone, with `export/assets/*.css`.
  - `images/*.png`: 1× pictures at the frame's own size.
- **`measurements/<screen>/<frame>.md` and `.json`** — every element of every frame. For each: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, and the icon by its Hugeicons name.
- **`renders-2x/`** — 2× pictures.
- **`sizes.json`** — each frame's size.
- At the root:
  - `ICONS.md`: every icon by name;
  - `tokens/`: tokens.css and tokens.json from styles/noddo;
  - `tools/overlay.html`.

## Rules everywhere
- Never disabled buttons.
- Picked chips and tabs are --accent-muted with accent text, never Ink.
- A dropdown's own field is its search.
- Toasts have no period.
- US English and sentence case.
- No year in dates of the current year.
- The sidebar inside the older frames is just a picture. The Company order to build is in FIXES § Sidebar (SB-1).
- The account menu changes only the menu. My preferences is not redesigned in this round.

## Not in this package
- Lifecycle redesign: its own package.
- Company settings, including the overtime pay setting and "Overtime needs approval": not designed yet. Until then, overtime approval is off.
- Login & SSO settings: not designed yet.
- Home "No time-off policy yet" for an admin: to be drawn.
- The NeetoCal booking window: Ulia handles it.

After your round, Ulia's checker re-tests everything live the same way.
