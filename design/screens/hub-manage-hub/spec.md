---
status: built
screen: hub-manage-hub
owner: Ulia
updated: 2026-12-31
---

# Company hub › Manage hub (refreshed)

Added 2026-12-31 — approved by Ulia (every frame here has a green Done on board "noddo · Settings").

## What it is for
People who post run the hub: overview, posts, handbook pages, settings. Refreshed look, same functions.

## Where it lives
Company hub › Manage hub; tabs Overview · Posts · Pages · Settings. Opened from Settings the back link reads "Settings"; inside Company hub, "Company hub".

## Layout
Full width like the other product pages, actions at the far right; on a very wide screen the content stops growing at a set maximum and stays left-aligned.
- Overview (MH1): numbers in one plaque like Reports (Posts this month, Drafts, Must-read pages open, Missed the deadline), then two cards Posts and Must-read pages. Loading (MH5), nothing posted yet (MH6: zeros, "No posts yet" + New post, "No must-read pages yet" + New page), AI panel (MH14).
- Posts (MH2): chips like Reports (All, Published, Scheduled, Drafts), rows in one card; search right. Loading (MH7), "No posts yet" / "Share news with the whole company." + New post (MH8), nothing found (MH9).
- Pages (MH3): the handbook's own section cards; must-read pages show "Must read · N of M"; an "Only must read" checkbox left of the search. From Settings › Must-read pages it opens ticked (MH4). Loading (MH11), "Start your handbook" / "Add a section like Policies or Benefits, then its pages." + New section (MH12), nothing found (MH13).
- Settings (HL1): Who can post (people and roles list, no line above the first row) · Must-read pages (reminders, tell the manager, onboarding task) · Celebrations with its switch in the heading · Save row. Celebrations off (HL2), Remind list open (HL3), loading, couldn't load, AI panel (HL6).
- Couldn't load (MH10): "We couldn’t load Manage hub", primary Try again, centred.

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
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/hub-manage-hub/`, every element measured in `../../measurements/hub-manage-hub/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| MH1-Overview | Manage hub › Overview | `images/MH1-Overview.png` |
| MH5-OverviewLoading | Manage hub › Overview — loading | `images/MH5-OverviewLoading.png` |
| MH6-OverviewEmpty | Manage hub › Overview — nothing posted yet | `images/MH6-OverviewEmpty.png` |
| MH14-AIPanel | Manage hub › Overview — AI panel open | `images/MH14-AIPanel.png` |
| MH2-Posts | Manage hub › Posts | `images/MH2-Posts.png` |
| MH7-PostsLoading | Manage hub › Posts — loading | `images/MH7-PostsLoading.png` |
| MH8-PostsEmpty | Manage hub › Posts — no posts yet | `images/MH8-PostsEmpty.png` |
| MH9-PostsNothingFound | Manage hub › Posts — nothing found | `images/MH9-PostsNothingFound.png` |
| MH3-Pages | Manage hub › Pages — handbook section cards; “Only must read” checkbox left of the search | `images/MH3-Pages.png` |
| MH4-PagesFromSettings | Pages opened from Settings › Must-read pages — “Only must read” ticked; back link Settings | `images/MH4-PagesFromSettings.png` |
| MH11-PagesLoading | Manage hub › Pages — loading | `images/MH11-PagesLoading.png` |
| MH12-PagesEmpty | Manage hub › Pages — no pages yet: “Start your handbook” | `images/MH12-PagesEmpty.png` |
| MH13-PagesNothingFound | Manage hub › Pages — nothing found | `images/MH13-PagesNothingFound.png` |
| HL1-Settings | Manage hub › Settings — opened from Settings | `images/HL1-Settings.png` |
| HL2-CelebrationsOff | Settings — celebrations off | `images/HL2-CelebrationsOff.png` |
| HL3-RemindOpen | Settings — Remind list open | `images/HL3-RemindOpen.png` |
| HL4-Loading | Settings — loading | `images/HL4-Loading.png` |
| HL5-Error | Settings — couldn’t load | `images/HL5-Error.png` |
| HL6-AIPanel | Manage hub › Settings — AI panel open | `images/HL6-AIPanel.png` |
| MH10-Error | Manage hub — couldn’t load, centred in the page | `images/MH10-Error.png` |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| New post / New page / New section | header, empty states | as built | no |
| Only must read | Pages | shows only must-read pages | no |
| Save | Settings tab | saves | no |

## Words
Every string: `words.md`. Reuse word for word.

## Values
In `measurements/` with their tokens; spec wins over export, measurements win over pictures. Frames are 1710×1112 (MacBook Air 15); tall frames are whole pages. Check at 1440×932 and 1470×956 too.

## Changes to SPEC
Bug: the approved Settings tab starts with "Who can post" (people and roles); the built page has no such block — build it (HUB-2 in FIXES.md).

## Open questions
None.

## Note on the sidebar in the pictures
Build with the product's real sidebar and its current order.

## Built
Company hub › Manage hub, `/hub/manage` and its tabs. Walked in a browser at 1440 wide, not laid over its frames.

Differs from the frames:
- no "Who can post" in Settings: it waits for an answer;
- a section card shows three pages and "N more pages", as the handbook does; while searching or with "Only must read" on, all that match;
- nothing can be dragged while a part of the pages is hidden, and the "New section" card is not shown then;
- every button that creates starts with the plus;
- no maximum width: its number is not decided.
