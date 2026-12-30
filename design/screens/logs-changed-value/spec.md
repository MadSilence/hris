---
status: built
screen: logs-changed-value
owner: Ulia
updated: 2026-12-30
---

# Logs: how a changed value is shown

> Frames, words and measurements: `design/handoffs/2026-12-30/6-answers-part-4/screens/logs-changed-value/`. Paths below are from there.

## What it is for
An old and a new value read at a glance.

## Where it lives
Settings › Logs, an opened row. **Only the opened row is delivered here.** The page around it in the frame is a draft and is not to be built: Ulia designs Logs later.

## Frames
Approved by Ulia, 30 Dec 2026. Drawn at 1710 × 1112.

| Frame | State | Files |
|---|---|---|
| B4-06-Logs | A salary change is opened | `export/B4-06-Logs.html` · `images/B4-06-Logs.png` · `../../renders-2x/logs-changed-value/B4-06-Logs@2x.png` · `../../measurements/logs-changed-value/B4-06-Logs.md` |

## Layout
- The details open under the row: `--surface-subtle`, radius `--radius-card`, padding 20 24, rows 14 apart.
- Label 160 wide, `--text-tertiary`; the value beside it.
- A change: old value `--text-secondary`, 10, `ArrowRight02Icon` 16 `--text-tertiary`, 10, new value 600. For money also the percentage: `--status-approved-text` when it goes up, `--text-secondary` when it goes down.
- The word "became" goes, everywhere in Logs and in its export (there: "€3,000 → €3,300").

## States
| State | What the reader sees |
|---|---|
| Changed | old · arrow · new |
| Added | Only the new value |
| Removed | old · arrow · "Empty" in `--text-tertiary` |
| Values of a person who was erased | "Removed with the person’s data", as now |
| Long value | Wraps under itself, the label stays on top |
| Loading, error, no permission | As built |

## Words
Every string of the frames is in `words.md`. The other cases are in the tables above.

## Changes to SPEC
None.

---

## Built

- **Where to see it:** Settings › Logs, an opened row: `components/modules/settings/modules/logs/components/ChangesDiff`.
- **Differs from the design:**
  - Nothing. The page around the row is as it was, as asked.
- **Images of the real screen:** none yet; walked by the assistant beside the frames at 1710.
