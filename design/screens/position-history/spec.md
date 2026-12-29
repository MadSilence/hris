# Profile › Employment — position history window

status: built
answers: Q-103 (`1-answers/ANSWERS-2026-12-22.md`)
approved by Ulia: 23 Dec 2026
frames: PH-E-Window, PH-E1-Loading, PH-E2-OnlyStarted, PH-E3-LongList, PH-E4-Error, PH-E5-LongNames — drawn at 1710 × 1112

## What it is for
A person's position changes (job, level, team, manager, department) can be seen in one place, newest first.

## Where it lives
Person profile › Personal info › Employment card. "History" (link, with the clock icon) in the card header, right of "Since {date}". Opens a centred window.

## What to build

- Employment card header: "Since {start date}" · "History" link. The link shows only when at least one change happened after Started; otherwise there is no link at all (PH-E2).
- History opens a centred window "{First name}’s position history", under it "{job} since {date} ({duration})". ✕ top right, no Close button.
- The changes, newest first. Each change: a ring on one vertical line that joins them all, its title (Promotion, Moved to another team, Started…), "{date} · by {name}", then each changed value as "{field} {old} → {new}" (old in tertiary, new in primary). The current position ends in a filled ring.
- Rows are divided by hairlines that start at the text column, so the line on the left is never cut.
- Loading (PH-E1): the title shows at once, grey rows joined by the line where the changes come.
- Error (PH-E4): the something-broke picture, "We couldn’t load the history", "Nothing is lost. Try again in a moment.", Try again.
- Long list (PH-E3): the title stays, the list scrolls inside the window and fades out at the bottom.
- Long names (PH-E5): lines wrap; the arrow stays next to the new value.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `PH-E-Window` — picture `images/PH-E-Window.png` (2×: `../../renders-2x/position-history/PH-E-Window@2x.png`), page `export/PH-E-Window.html`, values `../../measurements/position-history/PH-E-Window.md`.
- `PH-E1-Loading` — picture `images/PH-E1-Loading.png` (2×: `../../renders-2x/position-history/PH-E1-Loading@2x.png`), page `export/PH-E1-Loading.html`, values `../../measurements/position-history/PH-E1-Loading.md`.
- `PH-E2-OnlyStarted` — picture `images/PH-E2-OnlyStarted.png` (2×: `../../renders-2x/position-history/PH-E2-OnlyStarted@2x.png`), page `export/PH-E2-OnlyStarted.html`, values `../../measurements/position-history/PH-E2-OnlyStarted.md`.
- `PH-E3-LongList` — picture `images/PH-E3-LongList.png` (2×: `../../renders-2x/position-history/PH-E3-LongList@2x.png`), page `export/PH-E3-LongList.html`, values `../../measurements/position-history/PH-E3-LongList.md`.
- `PH-E4-Error` — picture `images/PH-E4-Error.png` (2×: `../../renders-2x/position-history/PH-E4-Error@2x.png`), page `export/PH-E4-Error.html`, values `../../measurements/position-history/PH-E4-Error.md`.
- `PH-E5-LongNames` — picture `images/PH-E5-LongNames.png` (2×: `../../renders-2x/position-history/PH-E5-LongNames@2x.png`), page `export/PH-E5-LongNames.html`, values `../../measurements/position-history/PH-E5-LongNames.md`.

The measurements win over the picture; this spec wins over the export. Sidebar, AI tab and page shell are the approved ones (`DESIGN_SYSTEM.md` § 5) and are not part of this change.

## States
All drawn: normal (PH-E-Window), loading (PH-E1), nothing changed — no link (PH-E2), long list (PH-E3), error (PH-E4), long names (PH-E5). No permission: whoever can't see Employment doesn't see the card, so not the link either.

## Actions
History → opens the window. ✕ or Esc → closes. Try again → reloads the list.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- History
- {First name}’s position history
- {job} since {date} ({duration})
- Promotion
- Moved to another team
- Started
- {date} · by {name}
- We couldn’t load the history
- Nothing is lost. Try again in a moment.
- Try again

## Components
Existing: simple window (✕ top right), the something-broke illustration, skeleton rows. The timeline (rings on a line) is drawn in `components/history-window`.

## Changes to SPEC
None.

## Needs from the backend
A list of a person's position changes with who made each and when (job, level, team, manager, department; old and new values). If it is not kept yet, please add it.

## Built
- **Where:** a profile › Personal info › Employment, the "History" link; `profile/components/Employment/PositionHistoryWindow`.
- **Differs from the design:** several fields changed on one day are one row. A row with no author on record says no "by".
  An empty old value reads "None", a deleted one "Deleted".
- **Laid over its frames** at 1710 × 1112; 1470 × 956 not compared.
- **Also differs:** the window is titled "{name}’s job history".
