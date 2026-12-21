---
status: built
screen: hub-unread-and-recent
owner: Ulia
updated: 2026-12-21
package: Ulia's package of 21 Dec, not kept
---

# Company hub: unread dot, Recently updated

Board: "Company hub — concept" › page "★ New — for review". All frames have a green Done sticky. Frames 1710×1112.
Sidebar in the pictures may be an older copy: build the sidebar as shipped.
The product-wide rules R-1 … R-7 are in `../../rules/`. The frames below were removed once built; they are in Ulia's archive of 21 Dec.

## Frames
- `HB-D-UnreadDot` — `images/HB-D-UnreadDot.png`, 2× `renders-2x/HB-D-UnreadDot@2x.png`, page `export/HB-D-UnreadDot.html`, values `measurements/HB-D-UnreadDot.md`
- `HB-E-RecentList` — `images/HB-E-RecentList.png`, 2× `renders-2x/HB-E-RecentList@2x.png`, page `export/HB-E-RecentList.html`, values `measurements/HB-E-RecentList.md`

The measurements win over the picture; this spec wins over the export.

## HB-D · Unread news dot — status: ready
Decided 21 Dec. Every unread news post (pinned card and rows) has a dot right after its title: 8×8, radius 999, `--accent`, 8 left of it, vertically centred on the title's first line. It goes once the person opens the post. Every unread post gets it, however old. `aria-label="Unread"`.

## HB-E (9a) · Recently updated — status: ready
Decided 21 Dec.
- 48 under the section cards. No divider above it.
- Label "Recently updated" 12/16 `--text-tertiary` (as today).
- Each page on its own row 48 high: page icon 16 `--icon-tertiary` · name 14/20 `--text-primary` · right: "{section} · {date}" 12/16 `--text-tertiary`; hairline `--border-divider` above the first row and under every row.

## Changes to SPEC
None.

## Built
- **Where to see it:** Company hub › News, Recently updated.
- **Differs from the design:** None known. A post is read when it is opened.
- **Images of the real screen:** owed — built and tested, never run; pictured at the round's walk.
