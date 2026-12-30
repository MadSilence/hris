---
status: built
screen: all-requests
owner: Ulia
updated: 2026-12-30
---

# Calendar: All requests

> Frames, words and measurements: `design/handoffs/2026-12-30/6-answers-part-4/screens/all-requests/`. Paths below are from there.

## What it is for
Everybody's requests in one list, each on one line.

## Where it lives
Calendar › All requests.

## Frames
Approved by Ulia, 30 Dec 2026. Drawn at 1710 × 1112.

| Frame | State | Files |
|---|---|---|
| B4-11-AllRequests | The full list | `export/B4-11-AllRequests.html` · `images/B4-11-AllRequests.png` · `../../renders-2x/all-requests/B4-11-AllRequests@2x.png` · `../../measurements/all-requests/B4-11-AllRequests.md` |

## Layout
The simple window of DESIGN_SYSTEM § 7: radius 24, 32 inside, title Inter Tight 22/30 600, `--shadow-3`, scrim over everything but the AI tab. **920 wide.** × in the corner, no footer.
- Title, 16, search 260 × 36 and the Policy and Status filters, 12.
- Rows 52 high with a hairline above. Columns: person 220 · dates 180 · policy 170 · length, takes the rest · status 110, right. 16 between them. Nothing in a row wraps.
- Avatar 24, 10, name 500. Length in `--text-secondary`.
- Dates: no year in the current year, otherwise "9–12 Feb 2027".

## States
| State | What the reader sees |
|---|---|
| Many | The list scrolls inside the window; title and filters stay |
| Long name, long policy | Cut with "…" and the full text on hover |
| Narrow window | `useDialogScale`, as other windows. Check at 1470 × 956 and with the AI panel open |
| No results, empty, loading, error | As built |

## Words
Every string of the frames is in `words.md`. The other cases are in the tables above.

## Changes to SPEC
None.

---

## Built

- **Where to see it:** Calendar › All requests: `CompanyRequestsDialog`.
- **Differs from the design:**
  - The window of the same idea on a profile (`AllRequestsDialog`) is another one and stays as it was.
- **Images of the real screen:** none yet; walked by the assistant beside the frames at 1710.
