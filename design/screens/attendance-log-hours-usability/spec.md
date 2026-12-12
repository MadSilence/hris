---
status: built
screen: attendance-log-hours-usability
owner: Ulia
updated: 2026-12-11
---

# Profile › Attendance tab — picking days and logging (usability round)

## What it is for
Makes Log hours forgiving: picking days by click (second click drops a day), Shift-click or drag for a range; days that already have hours are no longer a red stop — the card offers Keep their hours (default) or Replace them; time off inside a range is said out loud; Logged days rows open the day. Approved 11 Dec.

## Where it lives
Profile › Attendance tab, left card (Log hours, Copy to other days) and the Logged days table.

## Frames
| Frame | Size | What it shows (board title, word for word) |
|---|---|---|
| `AT-N01-PickClick` — `export/AT-N01-PickClick.html`, `images/AT-N01-PickClick.png` | 1710×1112 | 1 · Picking days: a click picks a day, a second click drops it (1 Dec dropped); Shift-click or drag picks a range. One quiet line under the row says so |
| `AT-N02-HasHours-Keep` — `export/AT-N02-HasHours-Keep.html`, `images/AT-N02-HasHours-Keep.png` | 1710×1112 | 2 · The days picked include days that already have hours: no error — the card says which, and lets you choose. “Keep their hours” is picked by default, so Log adds hours only to the 5 empty days |
| `AT-N03-HasHours-Replace` — `export/AT-N03-HasHours-Replace.html`, `images/AT-N03-HasHours-Replace.png` | 1710×1112 | 3 · Same, “Replace them” picked: one line says what happens to those days; Log writes all 8 days |
| `AT-N04-LeaveInside` — `export/AT-N04-LeaveInside.html`, `images/AT-N04-LeaveInside.png` | 1710×1112 | 4 · A range across time off: the leave stays on the row as it is, and the card says it is left out — no silent gaps |
| `AT-N05-CopyHasHours` — `export/AT-N05-CopyHasHours.html`, `images/AT-N05-CopyHasHours.png` | 1710×1112 | 5 · Copy to days where some already have hours: the same choice as in Log hours — keep them (default) or replace them; the button counts the days that change. Picking works as in Log hours: a click drops a day from the range (26 Nov dropped) |
| `AT-N06-RowOpensDay` — `export/AT-N06-RowOpensDay.html`, `images/AT-N06-RowOpensDay.png` | 1710×1112 | 6 · A row in Logged days can be clicked: the day opens in the card on the left, exactly as a click on its square; the row stays marked |

## Layout
- One quiet hint line under the strip while picking: "Click a day to pick it, click again to drop it. Shift-click or drag for a range." (AT-N01, words.md).
- Log hours card: when picked days include days with hours, a block names them and shows two chips "Keep their hours" (picked by default) · "Replace them"; with Replace, one line says what happens; the Log button counts the days written (AT-N02, AT-N03).
- Time off inside a range: the leave stays on the row; the card says those days are left out (AT-N04).
- Copy to other days: the same keep/replace choice; the button counts the days that change; a click drops a day from the range (AT-N05).
- Logged days rows are clickable: the day opens in the left card exactly as a click on its square; the row stays marked (AT-N06).

## States
States this change does not touch stay exactly as the built screen and its approved spec.

| State | What the reader sees | Image |
|---|---|---|
| Loading / Error / No permission | As shipped (U14, U15, U11). | — |
| Normal | Picking, keep, replace, leave inside, copy, row opens day. | AT-N01…N06 |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Click a day / again | Strip | Pick / drop | No |
| Shift-click, drag | Strip | Range | No |
| Keep their hours / Replace them | Card | Chip choice; default Keep | No |
| Log | Card | Writes the counted days; toast as shipped | No |
| Click a Logged days row | Table | Opens that day in the card | No |

## Words
Every string is in `words.md` next to this spec (word for word from the frames). Sample names and dates are sample data.

## Values
See measurements; chips = the product chip (SPEC § 13), picked = --accent-muted fill + accent text (never Ink). Exact values of every element (position, size, font, colour with its token, border, radius, padding, gap, shadow, icon by Hugeicons name): `measurements/attendance-log-hours-usability/<frame>.md`.

## Changes to SPEC
None.

## New components
None.

## Open questions
None.

---

## Built
- **Where to see it:** a person's profile › Attendance: Log hours, a logged day › Copy to other days, Logged days.
- **Differs from the design:**
  - **Replace them is held for Undo.** Taking a day's hours off is a removal, so the write waits on the server for five
    seconds behind the toast's Undo, as deleting a span does; until then the days still show their old hours. Keep their
    hours writes at once and has no Undo, as logging always had.
  - A click on a logged day opens that day, so a pick that takes in logged days is a drag or a Shift-click that starts
    on an empty one. A weekend day or a holiday without hours is not a square to click, so it takes hours only through
    Log hours on the day itself.
  - The heading of picked days that are not consecutive reads from the first to the last ("8–22 Dec"); the count under it
    is exact. Picked days with hours are listed as runs of dates joined by commas when they are not consecutive.
  - The overtime line counts only what the write leaves: kept days are not written, replaced ones start from nothing.
  - A Shift-click picks the working days from the last day clicked, plus the day clicked whatever it is.
  - Dropping the last picked day in Log hours closes the form.
  - A weekend day or a holiday with hours shows its logged square on its grey column, on the strip and on the
    Attendance page (owners' answer).
  - The page sits under the demo company's banner, and the leave's band carries the policy's name.
- **Images of the real screen:** `built/` — AT-N01 to AT-N06 at 1710, and AT-OffDayLogged (strip and page) for a
  holiday and a Saturday with hours; overlaid on the frames by the assistant.
