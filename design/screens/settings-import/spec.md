---
status: built
screen: settings-import
owner: Ulia
updated: 2026-12-31
---

# Settings › Import and export — Import tab

Added 2026-12-31 — approved by Ulia (every frame here has a green Done on board "noddo · Settings").

## What it is for
A company moving to noddo brings anything it has (files, policies, documents) and noddo AI sorts it out; old spreadsheet templates stay for those who like them.

## Where it lives
Settings › Data › Import and export, tab Import.

## Layout
Steps: start — drop your files, or fill in a template (MN1) → noddo reads the files (MN2) → "noddo found all this" with Look · Fix · Bring it in (MN3) → done (MN4).
- Fix table (MN5): names plus only the columns with errors, wrong cells in red with what is wrong, fixed right there; looks like the people table.
- Balances without policies (MN6): noddo offers a policy for each kind of leave in the file.
- Look · people (MN7): First and Last name stay in place, the other columns on tabs Main · Job · Contact · Personal (MN7b); a name opens the person in a window with the same tabs (MN7c); the table never runs under the AI tab.
- Look · policies (MN8): the rules noddo read and who gets each; a policy opens in place and can be changed (MN8b); "Unused days" list (MN8c). Balances (MN9), past leaves (MN10), departments and teams (MN10b), all editable in the cell.
- A dropped template (MN11) goes through the same steps. Bringing in (MN12) shows progress; the person can leave. File problems (MN13), nothing to bring in (MN14), fix table with the AI panel (MN15).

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
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/settings-import/`, every element measured in `../../measurements/settings-import/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| MN1-Start | Start: drop your files, or fill in a template | `images/MN1-Start.png` |
| MN2-Reading | Right after the drop: noddo reads the files | `images/MN2-Reading.png` |
| MN3-Found | When reading is done: what noddo found — look, fix, bring it in | `images/MN3-Found.png` |
| MN4-Done | Done | `images/MN4-Done.png` |
| MN5-FixTable | Fix: names and only the columns that need a fix, wrong cells in red with the reason | `images/MN5-FixTable.png` |
| MN6-NoPolicy | Balances dropped, no policies yet: noddo offers a policy for each kind of leave | `images/MN6-NoPolicy.png` |
| MN7-LookPeople | Look · people: names stay, the other columns sit on tabs | `images/MN7-LookPeople.png` |
| MN7b-JobTab | 7b · Another tab pressed: Job | `images/MN7b-JobTab.png` |
| MN7c-Person | 7c · A name clicked: the whole person in a window, same tabs | `images/MN7c-Person.png` |
| MN8-LookPolicies | Look · time off policies: the rules noddo read, and who gets each | `images/MN8-LookPolicies.png` |
| MN8b-PolicyOpen | 8b · A policy clicked: it opens in place and can be changed | `images/MN8b-PolicyOpen.png` |
| MN8c-UnusedDays | 8c · The “Unused days” list open: what happens to days nobody took | `images/MN8c-UnusedDays.png` |
| MN9-LookBalances | Look · leave balances: days left per person, per policy | `images/MN9-LookBalances.png` |
| MN10-LookHistory | Look · past leaves: the history that goes to each person | `images/MN10-LookHistory.png` |
| MN10b-LookStructure | 10b · Look · departments and teams | `images/MN10b-LookStructure.png` |
| MN11-TemplateDropped | A filled-in template dropped: the same steps, only what was in it | `images/MN11-TemplateDropped.png` |
| MN12-BringingIn | After “Bring it in”: progress, the person can leave | `images/MN12-BringingIn.png` |
| MN13-FileProblems | A file noddo couldn’t read, one that didn’t upload, a long file name | `images/MN13-FileProblems.png` |
| MN14-NothingFound | Nothing to bring in | `images/MN14-NothingFound.png` |
| MN15-AIPanel | Fix table — with the AI panel open | `images/MN15-AIPanel.png` |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Drop files / Fill in a template | start | starts reading | no |
| Fix | found | opens the fix table | no |
| Bring it in | found | imports; progress | no |

## Words
Every string: `words.md`. Reuse word for word.

## Values
In `measurements/` with their tokens; spec wins over export, measurements win over pictures. Frames are 1710×1112 (MacBook Air 15); tall frames are whole pages. Check at 1440×932 and 1470×956 too.

## Changes to SPEC
Needs noddo AI reading of any file (people, policies, balances, past leaves, structure) — task for Petya, as in claude/import/MOVE-TO-NODDO-2026-12-30.md.

## Open questions
None.

## Note on the sidebar in the pictures
Build with the product's real sidebar and its current order.

---

## Built
Where to see it: Settings › Import and export › Import.

Built without noddo AI: files are recognised by their columns, one file of each kind at a time, or a ZIP of them.

What differs from the frames:
- Not built, since they need the AI to read a document: the "Leave policy, handbook" chip, time off policies read from a file (MN8, MN8b, MN8c) and the AI panel (MN15).
- A file whose columns are not recognised asks "What is in it?"; a required column that was not found asks to match the columns. "Match columns" is also on every table.
- The tabs of people are Main, Job, Personal and Other: the company's own fields do not say whether they are contacts. A tab with no column is not shown.
- Past leaves have First day and Last day as two columns, so each is typed in its own cell. Departments have a column for the one they sit in.
- How many people a department has is counted only when a people file is dropped with it.
- Under what was found: how many people start later or have no email, and the checkbox that invites everybody. "Start over" asks first.
- A window keeps its Cancel button, as every other window does now.
- When something did not come in, the end says so instead of "Your company is in", with the reasons and the rows to download.
