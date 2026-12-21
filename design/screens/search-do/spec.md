---
status: built
screen: search-do
owner: Ulia
updated: 2026-12-21
package: Ulia's package of 21 Dec, not kept
---

# Search also does things: the Do group

Board: "noddo · People" › page "review" (all frames below have a green Done sticky).
Sidebar in the pictures may be an older copy: build the sidebar as shipped.
The product-wide rules R-1 … R-7 are in `../../rules/`. The frames below were removed once built; they are in Ulia's archive of 21 Dec.

## Frames
- `SR-A1-DoTimeOff` — `images/SR-A1-DoTimeOff.png`, 2× `renders-2x/SR-A1-DoTimeOff@2x.png`, page `export/SR-A1-DoTimeOff.html`, values `measurements/SR-A1-DoTimeOff.md`
- `SR-A2-DoAdd` — `images/SR-A2-DoAdd.png`, 2× `renders-2x/SR-A2-DoAdd@2x.png`, page `export/SR-A2-DoAdd.html`, values `measurements/SR-A2-DoAdd.md`

The measurements win over the picture; this spec wins over the export.

## SR-A1 / SR-A2 · Search also does things — status: ready
Decided 21 Dec (SR-1). Search (⌘K) shows a **Do** group first when the query matches an action, then People, Pages, etc. as today.
- SR-A1 (employee, query "time off"): Do → "Request time off". SR-A2 (admin, "add"): Do → "Add person", "Add task".
- Only actions the person may do are listed. A row: action icon in the square tile as in "Go to", the action name, Enter runs it (opens the same window as the button elsewhere).
- Group label "Do" in the group-label style of the menu.
- Also SR-2 (content): no results for any query → "Nothing found for “{query}”" (was "No results · Try a different name.").

## Changes to SPEC
None.

## Built
- **Where to see it:** Search (Ctrl/Cmd + K), the Do group.
- **Differs from the design:** *Upload document* is left out — it needs a person first; the hints are our words (`(claude)/NEED_TO_DISCUSS.md` § 118).
- **Images of the real screen:** owed — built and tested, never run; pictured at the round's walk.
