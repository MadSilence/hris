# noddo — package for Petya, 30 Nov 2026

From Ulia and her Claude, for Petya and his Claude Code. Start here.

## The 1:1 rule
A screenshot of the built screen at **1440 × 932**, laid over the board PNG (`tools/overlay.html`, difference mode), shows **no difference**. Check every state, and at 1470 × 956 too. Ulia's checker re-tests live after your round; only the differences come back.

Precedence: **measurements win over pictures; the spec wins over the export; this package wins over older specs** it names as replaced.

## What's inside
| Folder | What | Build |
|---|---|---|
| `1-news-post-dialog/` | **New screen:** a news post opens in a dialog over the page you were on (desktop + phone sheet). 10 states. Replaces the separate post page (`company-hub` § One post). | now |
| `2-sidebar/` | **New sidebar structure:** Search as a field, Chat under Home (coming soon page for now), groups "Personal" and "Company". | now |
| `3-fixes-qa-2026-11-30/` | **Live check of your builds of 20–29 Nov** — § 0 fix first, § 1 every difference by screen, § 2 Ulia's decisions of 30 Nov and answers to your choices of 23 Nov, § 3 what landed (don't touch). | now |
| `4-product-wide/` | **Rules for the whole product** decided 25–30 Nov (back button, step-up, email change, fades, dates, plus / check icons, "Optional", date picker, grow rule W4 …). | now |
| `tools/overlay.html` | Board PNG vs your screenshot: opacity + difference | — |

Each screen folder: `screens/<name>/export/*.html` (open in Chrome at the window size), `images/*.png` (1440 × 932; the sidebar also at its board size 1710 × 1112), `spec.md`, `words.md`; next to it `measurements/` (every element of every state: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, Hugeicons name; 2× renders) and `components/` (2× crops + computed values + the board's CSS rule).

## Rules everywhere (short)
- Words: noddo voice & tone guide; toasts without a period; US English; a string approved once is reused word for word; sentence case; first names in sentences, full names in lists.
- Dates: "30 Nov" (year only for another year); one date with its weekday "Mon, 30 Nov"; European order except US companies.
- Nothing disabled; a dropdown's field is its search; empty states centred in the free area; success tick always green; icons = Hugeicons by name; no "HR" in system words; no Russian anywhere a person can see.
- Back goes to where you just were. Scroll edges fade, never cut hard.

## Not in this package
- **Profile › Tasks tab** — a separate package follows.
- Not yet checked live (need data, Ulia's inbox or phone): approval chains with several approvers, cancel-ask / short balance, signing end to end, all emails, two-step setup and backup code, logo upload.
- The general AI chat (Chat in the sidebar shows the coming soon page until it is designed).
