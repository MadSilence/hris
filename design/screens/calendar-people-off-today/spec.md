---
status: built
screen: calendar-people-off-today
owner: Ulia
updated: 2026-12-21
package: Ulia's package of 21 Dec, not kept
---

# Calendar: people off today, the header, My team

Board: "noddo · Calendar" › page "★ New — for review". All four frames have a green Done sticky. Frames 1710×1112.
Sidebar in the pictures may be an older copy: build the sidebar as shipped.
The product-wide rules R-1 … R-7 are in `../../rules/`. The frames below were removed once built; they are in Ulia's archive of 21 Dec.

## Frames
- `OT5-ViewsRowLink` — `images/OT5-ViewsRowLink.png`, 2× `renders-2x/OT5-ViewsRowLink@2x.png`, page `export/OT5-ViewsRowLink.html`, values `measurements/OT5-ViewsRowLink.md`
- `OT6-ViewsRowOn` — `images/OT6-ViewsRowOn.png`, 2× `renders-2x/OT6-ViewsRowOn@2x.png`, page `export/OT6-ViewsRowOn.html`, values `measurements/OT6-ViewsRowOn.md`

The measurements win over the picture; this spec wins over the export.

## OT5 / OT6 · "{n} people off today" — status: ready
Approved 17 Dec (CO-1).
- Where: the right end of the saved-views row (Everyone · My team · … · + Save as a view), right-aligned to the page edge, above Week · Month.
- Off (OT5): a quiet link — `Calendar03Icon` 14 + "{n} people off today", 13/18 500 `--accent-text`, no border, no fill. One person: "1 person off today". Not shown when nobody is off.
- On (OT6): a pill — `--accent-subtle` fill, radius 999, padding 5 8 5 12, same icon and words + `Cancel01Icon` 14. The board shows only the people who are off today (any leave; public holidays don't count). × or a second click shows everyone again. The rest of the toolbar and views don't change.
- "Today" = the viewer's today in their time zone; n counts people within the current view.

## CO-2 · Share / print / download on the title line
The three buttons at the right of the Calendar header are aligned to the **top** — on the same line as the "Calendar" title (header `align-items: flex-start`), not to the bottom of the title + subtitle block.

## CA-1 · "My team" view (build as drawn)
The approved views row has **My team** beside Everyone (see OT5). Live, a manager opens the calendar on "Everyone 60" and reaches the team only through Filter → build the My team view as drawn.

## Words (new or changed, for the whole area)
"{n} people off today" · "1 person off today" · "You’re off · {leave name}" · "{dates} · approved" / "· pending" · "Booked".

## Changes to SPEC
None.

## Built
- **Where to see it:** Calendar, the views row.
- **Differs from the design:** Counts approved leave only, a requested cancellation included — a pending request is not "off" (`(claude)/NEED_TO_DISCUSS.md` § 115). My team for a manager is everybody below them.
- **Images of the real screen:** owed — built and tested, never run; pictured at the round's walk.
