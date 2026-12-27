---
status: built
screen: sidebar
owner: Ulia (design) · drawn with Claude
updated: 2026-11-30
---

# App sidebar — new structure

Added 2026-11-30 — approved by Ulia (board "noddo · Sidebar", page Sidebar, artboard **SB-G4-OutlineSoft**, green "Done" sticky). Changes **only** the order, the search slot, the Chat item and two group labels. Everything else in the sidebar stays as built (item style `.side .ni` / SPEC § 13.6, active item = `--accent-muted` fill + accent text, counters, the company switcher, Settings, the profile block, collapse / fold behaviour).

## What it is for
The one way around noddo. Grouping the items into "Personal" and "Company" makes it obvious what is about me and what is about the company; Search becomes a real field; Chat gets its own place right under Home.

## Where it lives
Every page of the app, left, as today (`images/SB-G4-Sidebar@1710.png` at 1710 × 1112, `images/SB-G4-Sidebar.png` at 1440 × 932). Items a person has no access to are not shown (as today); a group label whose items are all hidden is not shown either.

## Layout — top to bottom
1. **Company switcher** — as built (logo tile 32, company name, collapse button).
2. **Search as a field** (new look, sidebar only): height **36**, background **transparent** (no fill), 1 px **`--border-field`** #DADADF, radius **`--radius-control`** (8), padding **0 10**; Hugeicons `SearchIcon` 20 in `--text-tertiary` (#6B6B70), then "Search" 14/20 **400** `--text-tertiary`; on the right "⌘K" as plain hint text (`--type-hint`, `--text-tertiary`) — **no chip, no border**. **12** px below it before Home. Clicking anywhere on it opens the existing command search (as ⌘K does).
3. **Home**.
4. **Chat** — Hugeicons **`AiMagicIcon`** (ai-magic) 20; label and icon always in **`--accent-text`** (this is not the selected state; when Chat is the open page it also gets the usual selected fill).
5. Group label **"Personal"**: 12/16 **500** `--text-tertiary`, padding 0 8, margin **16** above / **4** below. Items: **Inbox** (with its counter), **Tasks**.
6. Group label **"Company"** (same style). Items in this order: **Organization, Calendar, Attendance, Company hub, Documents, Processes, Reviews, Reports, Automations**.
7. Spacer (flex), then **Settings**, then the **profile block** — as built.

Icons as drawn (measured by name in `../../measurements/sidebar/SB-G4-Sidebar-SIDEBAR.md`): Home `HomeIcon` · Chat `AiMagicIcon` · Inbox `InboxIcon` · Tasks `CheckListIcon` · Organization `UserGroupIcon` · Calendar `Calendar03Icon` · Attendance `ClockIcon` · Company hub `MegaphoneIcon` · Documents `File02Icon` · Processes `WorkflowSquare03Icon` · Reviews `StarIcon` · Reports `ChartColumnIcon` · Automations `FlashIcon` · Settings `SettingsIcon` · collapse `SidebarLeftIcon`. Where the built sidebar already uses another icon for an item, keep the built one — this design does not change icons.

## States
| State | What the person sees |
|---|---|
| Normal | As the board |
| Selected page | The usual selected item (accent-muted fill, accent text and icon) |
| Fewer rights | Hidden items disappear; a label with nothing under it is not shown |
| Folded sidebar | Not changed by this design: as built (64 wide, icons only), the icons in the new order |
| **Chat opened** | **Chat is not designed yet** (Ulia, 30 Nov): the item is shown and opens `/chat` with the product's **coming soon** page — `EmptyState` with the **coming-soon** illustration (M), title **"Chat is not available yet"**, line **"We’re building it — nothing to set up yet."** (the approved coming-soon words), centred in the page |
| Long company name | Cut with … as today |

## Actions
| Action | Result |
|---|---|
| Click Search field / ⌘K | Opens the command search (existing) |
| Click Chat | `/chat` — the coming soon page until the chat is drawn |
| Any other item | As today |

## Words
Search · ⌘K · Home · Chat · Personal · Inbox · Tasks · Company · Organization · Calendar · Attendance · Company hub · Documents · Processes · Reviews · Reports · Automations · Settings · Chat is not available yet · We’re building it — nothing to set up yet.

## Values
Every element measured in `../../measurements/`, crops in `../../components/`. Board CSS rules for the three new pieces:
```css
.side .ni.srch{height:36px;margin-bottom:12px;font-weight:400;color:var(--text-tertiary);padding:0 10px;background:transparent;border:1px solid var(--border-field);border-radius:var(--radius-control)}
.side .ni.srch .i{color:var(--text-tertiary)}
.side .ni.srch .kbd{border:none;background:none;padding:0}
.side .ni.chat-acc,.side .ni.chat-acc .i{color:var(--accent-text)}
.side .sgl{font:500 12px/16px var(--font-text);color:var(--text-tertiary);padding:0 8px;margin:16px 0 4px}
```

## Changes to SPEC
- § 13.6 sidebar: the search slot is a transparent bordered field (no fill, no ⌘K chip); new group labels "Personal" / "Company"; Chat item always in `--accent-text`.

## New components
None (variants of the existing sidebar item).

## Open questions
None. (What Chat becomes is the next AI design round; until then the coming soon page.)

## Built
*Filled by the code side when the screen is built.*

- **Where to see it:** every page of the app. `app/(app)/AppShell.tsx` (the items, their order, groups and gates) and
  `components/layout/Sidebar/Sidebar.tsx` (the search field, the group labels, Chat's accent); `/chat` is
  `app/(app)/chat/page.tsx`, the coming-soon `EmptyState`. Built 2026-11-30 (the 30 Nov round, D1–D3).
  Walked 2026-11-30 and 2026-12-02.
- **Built as drawn:** Home · Chat, then *Personal* (Inbox with its counter, Tasks) and *Company* (Organization, Calendar,
  Attendance, Company hub, Documents, Forms, Lifecycle, Salary, Reviews, Reports, Agents & flows); a label whose items are all hidden is not
  drawn; folded, the labels go and the icons keep the order. Search is the 36 bordered transparent field with the
  shortcut as plain text, 12 above Home. Chat is always in `--accent-text`, the selected fill on top when `/chat` is
  open. Every item keeps its existing permission gate.
- **Differs from the design:**
  - Ulia's order of 8 Dec replaces the one above: Salary joins after Attendance, Processes is **Lifecycle**,
    Automations is **Agents & flows** and closes *Company*. The code has all of it except the place of Salary, which
    stands after Lifecycle. Forms came later and has no drawn place.
  - The shortcut reads "⌘K" on an Apple keyboard and "Ctrl K" elsewhere, as before.
  - Items stay 32 high, as built (the board draws 34); the spec changes only the order, the search slot, Chat and the
    labels.
  - The built icons stay, as the spec allows (Home `Home01Icon`, Attendance `Clock01Icon`, Documents `File01Icon`,
    Settings `Settings01Icon`); Chat's `AiMagicIcon` is new.
- **26 Dec, the demo card (DB4):** `components/modules/demo/DemoCard` above Settings; there is no bar on top. *Go live* only for who may go live; going live, a failure, read-only and the trial's last days use the same card; folded, the rocket alone with the words in its tooltip. At 1280×800 the owner's menu scrolls above the card.
