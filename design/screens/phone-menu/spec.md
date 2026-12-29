---
status: built
screen: phone-menu
owner: Ulia
updated: 2026-12-29
---

# The menu on a phone

Added 29 Dec 2026, approved by Ulia. **For now only:** phone views of the whole product are designed later, so this stays simple and reuses what is built.

## What it is for
On a phone nobody can open the menu today: its button is inside the menu. A bar on top gives it a button.

## Where it lives
Every page with the sidebar, below 768 px (`useIsMobile` in `components/desact/use-mobile.ts`). From 768 up nothing changes. Login, signing and link pages have no sidebar and no bar.

## Layout
## Frames
| Frame | State | Files |
|---|---|---|
| PM-1-Closed | The bar, menu closed | `export/PM-1-Closed.html` · `images/PM-1-Closed.png` · `measurements/PM-1-Closed.md` |
| PM-2-Open | The menu open | `export/PM-2-Open.html` · `images/PM-2-Open.png` · `measurements/PM-2-Open.md` |

**The bar (new, in `AppShell`):** 56 high, white, 1 px `--border-divider` under it, padding 0 8, gap 4. It stays on top while the page scrolls.
- Menu button 44 × 44 with `Menu01Icon` 22. It calls the existing `toggleSidebar`.
- The name of the current section as in the sidebar ("Home", "Calendar"), 17 px 600, takes the free width, one line, cut with "…".
- Inbox, 44 × 44 with `InboxIcon` 20. A dot 9 with a 2 px white border, `--accent`, only when something is unread. Opens the inbox.

**The menu:** the sheet the sidebar already becomes on a phone (`components/desact/sidebar.tsx`), with these values:
- opens from the left over the page, 312 wide, at most the screen's width less 56, full height, `--sidebar-bg`
- the page behind is dimmed with rgba(11, 11, 12, .4)
- top: company logo and name, then a close button 44 × 44 (`Cancel01Icon`) in place of the fold button
- Search 44 high, with no keyboard shortcut in it
- the same items, groups, order, counters and rights as the sidebar on a computer. The look of a row is the shipped one; only its height is 44. Where the frame and the shipped sidebar differ, the shipped one is right
- Settings and the person stay at the bottom; the list between scrolls

No slide or bounce: the sheet appears as sheets do in the product now, and at once with reduced motion.

## States
| State | What the reader sees |
|---|---|
| Closed / open | PM-1 / PM-2 |
| Nothing unread | No dot on Inbox, no counter in the menu |
| Items don't fit | The list scrolls between Search and Settings |
| Few rights | Items the person can't open are left out; an empty group loses its name |
| Long section or company name | One line, cut with "…" |
| Page loading or error | The bar and the menu stay and work |
| Demo or "logged in as" banner | Above the bar, as now |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Menu button | Bar | Opens the menu, focus moves to the close button | No |
| × , the dimmed page, Esc | Menu | Closes it, focus returns to the menu button | No |
| An item | Menu | Opens the page and closes the menu | No |
| Search | Menu | Closes the menu and opens the search window | No |
| The person | Menu | The account menu, as shipped | No |
| Inbox | Bar | Opens the inbox | No |

`phone-menu-working.html` opens and closes, to try it on a phone.

## Changes to SPEC
- The bar's title is 17 px 600: SPEC has no such size.
- The sheet is 312 wide; the sidebar token stays as it is for desktop.

## Not part of it
The grey blocks, the pages themselves on a phone, the AI tab (stays as built).

## Open questions
None.

## Built
- **Where to see it:** any page with the sidebar under 768 px. Code: `components/layout/PhoneBar`, `components/layout/Sidebar`,
  `components/desact/sidebar.tsx`.
- **Differs from the design:** a page outside the menu is named by itself: "My profile", "My preferences", else the company's name (Q-149).
