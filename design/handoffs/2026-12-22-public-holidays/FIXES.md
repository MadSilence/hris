# Fixes and product-wide rules — package of 22 Dec 2026 (Public holidays)

Decided by Ulia on 22 Dec while reviewing Public holidays. Words: noddo voice & tone guide; US English; sentence case; toasts without a period; an approved string is reused word for word.

## § 1 Product-wide

- **TW-1 · The task window: Due is one line under the title.** Everywhere a task opens (Profile › Tasks, the Tasks page, a Lifecycle process, Home):
  - the title stands 10 under the process label;
  - right under the title — under the description, when there is one — 8 below, ONE line: `Due {date}` · the late or status pill · a dot · `About {avatar} {name}` (or `Who does it`, `Who signs`, as that window had);
  - "Due", "About", "Who does it", "Who signs" and the dot are 14/24 400 text-tertiary; the date and the name 500 text-primary; the pill stands right after the date;
  - a third fact (Upload: "Goes to Documents › Personal") goes on its own second line, without a dot;
  - a task with no process has no label on top: the title and × share the first line;
  - everything below is unchanged.
  → `2-task-window-due-line/` (TX1–TX6 from board "noddo · Profile"; TT-1…TT-5 and PR-TW-A from board "Lifecycle").
  Not touched: the task windows of the preboarding link page.

- **MP-1 · My preferences › Calendar: holidays are always in a person's own link.** A person's own link for calendar apps always carries their time off, the public holidays of their own calendar and the company days off. The switch that turned public holidays on or off in that link is removed, with its line of text. The switch for teammates' approved time off stays as it is. Nothing else on the page changes. No new frame: the page is the approved one without that row.

## § 2 New screens (all approved by Ulia)
See `README.md` for the table of folders; `DIFFERENCES.md` for what changes in the built module; `TASKS.md` for what the product has to learn.

## § 3 Rules of this feature that hold on every screen
- A button beside a country never repeats the country's name ("Add", not "Add Lithuania").
- Removing a person from a calendar is a grey ×; deleting a holiday is a red bin; a Remove or Delete button in a window that asks is red.
- A country's calendar carries the chip **Official**, an own one **Custom**.
- In an address the order is Country · City + Postal code · Street and house.
- Hints go one sentence per line.
- No archive of calendars.
