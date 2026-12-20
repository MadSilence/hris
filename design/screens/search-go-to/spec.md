---
status: built
screen: search-go-to
owner: Ulia
updated: 2026-12-16
---

# Search (⌘K) — "Go to" icons (fix SR-1)

Approved by Ulia 16 Dec 2026 (board "noddo · Profile", page "Public profile", UZ6, green "Done"). Seen live in the sandbox the same day.

## What it is for
With nothing typed, Search shows "Go to" — the list of pages. Today every row has the same file icon, so the list is hard to scan.

## Where it lives
Search window (sidebar Search / ⌘K), nothing typed.

## Layout
- Unchanged window (560, radius 20, top 12vh, scrim; input 48; group heading 12/16 500 `--text-tertiary`; rows 36, radius 8, padding 8; highlighted row `--accent-subtle`).
- **Fix:** each row has its page's own icon — the same Hugeicons icon as that page's item in the sidebar, 16, `--icon-secondary`. As drawn: Home `Home` · Chat `AiMagic` · Inbox `Inbox` · Tasks `CheckList` · Organization `UserGroup` · Calendar `Calendar03` · Attendance `Clock` · Salary `Money03` · Reports `ChartColumn` · Company hub `Megaphone` · Documents `File02` — and for the rest (Lifecycle, Reviews, Forms, Agents & flows) the icon their sidebar item has. Names per element: `../../measurements/search-go-to/`.
- Nothing else changes.

## States
| State | What the reader sees | Image |
|---|---|---|
| Normal (nothing typed) | Go to with own icons | images/UZ6-SearchGoTo.png |
| Others (typing, no results, people…) | as built | |

## Actions
As built.

## Words
No new words.

## Values
Icons SPEC § 9 (16, stroke 1.75).

## Changes to SPEC
None.

## New components
None.

## Open questions
None.

## Built
In Search, laid over UZ6. What differs:

- **The order follows the sidebar.**
- **Images of the real screen:** in `built/`: UZ6 at 1710, on the sample company.
