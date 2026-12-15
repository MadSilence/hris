# Salary — several scheduled changes

status: building
answers: C-1
approved by Ulia: 12–14 Dec 2026
frames: C1-TwoScheduled, C1-TwoScheduledMenu — drawn at 1710 × 1112

> The icons of the "On top of salary" rows are not part of this change — keep them as built.

## What it is for
A person can have more than one salary change scheduled (a raise in April, another in October). All of them are visible and each can be edited or cancelled.

## Where it lives
Profile › Salary: the salary panel and Salary history.

## What to build

- The panel shows one pill "{n} scheduled" (calendar icon 14, outlined in accent-muted) and next to it "· next {amount} from {date}" (14/20 tertiary).
- One scheduled change keeps the approved look (the single "Scheduled" line).
- Salary history draws **every** scheduled change as its own dashed step with its label ("€4,500 scheduled · +7.1%").
- The pill opens a menu (frame C1-TwoScheduledMenu): for each change — amount 14/20 600 + "from {date}", second line "+{x}% from {previous amount}" (12/16 tertiary), then two menu items, "Edit" and "Cancel this change" (red). A hairline between changes.
- The trend mark is `arrow-up-02` / `arrow-down-02` 14 (fix IC-6), not a text arrow.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `C1-TwoScheduled` — picture `images/C1-TwoScheduled.png` (2×: `../../renders-2x/salary-several-scheduled/C1-TwoScheduled@2x.png`), page `export/C1-TwoScheduled.html`, values `../../measurements/salary-several-scheduled/C1-TwoScheduled.md`.
- `C1-TwoScheduledMenu` — picture `images/C1-TwoScheduledMenu.png` (2×: `../../renders-2x/salary-several-scheduled/C1-TwoScheduledMenu@2x.png`), page `export/C1-TwoScheduledMenu.html`, values `../../measurements/salary-several-scheduled/C1-TwoScheduledMenu.md`.

The measurements win over the picture; this spec wins over the export.

## States
Loading, empty, no results, error and no permission are the ones of the approved screen this frame changes — they do not change. Long names cut with … as on that screen. No scheduled change: no pill.

## Actions
Edit — opens Change salary filled with that change. Cancel this change — works exactly as cancelling the single scheduled change does today (same confirm, same toast).

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- {n} scheduled
- · next {amount} from {date}
- {amount} from {date}
- +{x}% from {amount}
- Edit
- Cancel this change
- {amount} scheduled · +{x}%

## Components
Existing: status pill, menu. **New:** the scheduled-changes menu (crop: `components/salary-scheduled-menu.md`).

## Changes to SPEC
None.

## Needs from the backend
Several future salary changes per person; edit and cancel each.

## Built
- **Where to see it:** Profile › Salary of a person with two or more changes ahead (the demo company seeds a few:
  an April review and an October step). Code: `components/modules/salary/profile/SalaryPanel.tsx` (the pill and its
  menu, `ScheduledListPill`), `components/StepChart.tsx` and `profile/PeriodAndHistory.tsx` (`chartPoints`) for the
  dashed steps, `profile/AllChangesDialog.tsx` (Edit · Cancel on each scheduled line), `profile/SalaryTab.tsx` (the
  cancel confirm).
- **Differs from the design:**
  - The pill has the card shadow at rest and the accent ring only while its menu is open, as the measurements draw
    it; the spec's "outlined in accent-muted" is read as that pressed ring.
  - "Cancel this change" is a standard 32 px menu item with the hairline above it, not the 48 px of the export: the
    menu kit's items are one height.
  - Without the right to edit, the pill still opens the list (amount, date, change) with no Edit or Cancel; the
    design draws only the editor's menu.
  - A change ahead in another currency has "New currency" as its second line instead of a percentage; the history
    stops its dashed steps at the first change in another currency or basis, because the axis is one currency's.
  - A label that would touch the current amount or an earlier scheduled label moves to the right of its dot, or is
    left out — the dashed step and dot stay.
  - The cancel confirm names what is kept from that date: the change scheduled before it, or the current salary.
- **Left:** images of the real screen (`built/`) — the screen has not been run in the app yet.

