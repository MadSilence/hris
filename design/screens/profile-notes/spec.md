---
status: built
screen: profile-notes
owner: Ulia (design) · drawn with Claude
updated: 2026-11-27
---

# Employee profile › Notes

Added 2026-11-25 — approved by Ulia. Added 2026-11-27 — approved by Ulia: Unpin (N08d), Link copied (N18), opening a note from a link (N19–N21), the placeholder without "…", the task dialog at 560.

Approved (every state has a green "Done" sticky on the board "noddo · Profile", page "Notes · for review").

## What it is for
HR, the manager chain and anyone else with access to a person's Notes tab keep short, dated notes about that person: what was agreed, what they asked for, what to remember. Writing must feel like a notepad: the field is always open, Enter adds the note, everything sits on one timeline, newest first. A note can be shown to the person, pinned, made into a task, linked to, edited or deleted by its author.

## Where it lives
Employee profile → tab **Notes** (last tab). The profile header and the tab bar are the existing built components and are not part of this package.

Who sees what:
- **Anyone with access to the Notes tab** writes notes and sees all notes on it.
- **The person themselves** sees only notes shown to them (N15). Their own Notes tab appears only once the first note is shown to them; they cannot write there.
- **No access:** the tab is not in the tab bar (no locked state is drawn).
- **Only the author** edits a note, shows it to / hides it from the person, or deletes it (N08 vs N08b). **Exception: the System Owner (super admin) can do everything** on any note (N08c). Anyone with access can pin, make it a task and copy the link.

## Layout (top to bottom) — see `images/N01-Tab.png`
The content column is left-aligned in the tab area with 40 px of air on the left, max width 1040 (at 1470 wide it takes the free width up to 1040 — NX10).

1. **The note field** (composer) — **new component**. Card radius 16, 1 px `--border-divider`, padding 16/20/12, white. Placeholder "Write a note about Rūta". Its edges line up with the pinned note's tint (−12 px from the text column). Bottom bar: icon buttons Bold · List · Numbered list · Mention · Attach (ghost, 32, Hugeicons — see `measurements/`), then on the right the switch "Visible to Rūta" (off by default) and the primary button **Add note** (sm, 32). Grows while typing up to 10 lines, then scrolls inside; the bar stays in view (NX05).
2. **Bar** — "All notes" + count (tertiary) on the left; search field "Search notes" (240, 32, radius 8) on the right.
3. **Pinned** label (12/16 500 tertiary + hairline), then pinned notes. A pinned note has a soft accent tint (accent 3% over white, radius 12, padding 12) and a grey pin icon after the author's name — no word.
4. **Day label** ("Thu, 19 Nov"; earlier years "28 Oct 2025") with a hairline, then the notes of that day.
5. **Note** — **new component**: avatar 28, author name 14/20 500, text 14/20 (bold, bulleted and numbered lists, links, @mentions as accent chips), files under the text (file chip, pictures as 3 previews). Right side: "Visible to Rūta" (eye + text, tertiary) when shown to the person, then ⋯ (ghost icon 32). Under the text: the task link chip when the reader is the assignee or the creator (N07d/N07e).
6. Toasts bottom-left (SPEC § 13.7).

Existing components used: Button (pri / sec / ghost / icon), Switch, Search field, menu (radius 10, level 2, 4 px padding, items 32), Dialog (radius 20, level 3, padding 24), Toast with Undo/Open, `EmptyState` + `ErrorState` with illustrations (`notes`, `no-results`, error ring), `Skeleton`, Avatar (initials rule § 5), Icon (Hugeicons 16, stroke 1.75).

## States
| State | What the reader sees | Image |
|---|---|---|
| Normal | Field on top, pinned first, then day by day | N01 |
| Typing | Text formatted as you go (bold, list); Add note appears active; Enter adds, Shift+Enter new line | N02 |
| Visible to Rūta on | Switch on; the note will show in her tab | N03 |
| Just added | Lands right under the field with a soft tint for a moment; field empties | N04 |
| @ mention | People dropdown (people with access to Notes); a mention does not share the note | N05 |
| @ many matches | List shows 6 and scrolls; long names cut with … | NX06 |
| @ no match | One quiet line "No one called “Pex”"; Esc or keep typing, text stays | NX07 |
| Files | Clip icon or drop on the field; chips under the text with upload progress | N06 |
| File can’t be added | Red outline, reason in place of the size ("Over 25 MB — not added"); the note can still be added without it | NX08 |
| Many files | Chips wrap; pictures show 3 then "+3" | NX04 |
| ⋯ own note | Edit · Pin to top · Unpin · Show to Rūta · Make it a task · Copy link · Delete | N08 |
| ⋯ someone else’s note | Pin to top · Make it a task · Copy link | N08b |
| ⋯ System Owner on someone else’s note | Full menu (here "Hide from Rūta" because the note is shown) | N08c |
| ⋯ pinned note | "Pin to top" becomes "Unpin" | N08d |
| Link copied | Toast "Link copied" | N18 |
| Opened from a link | The person’s Notes tab scrolled to the note; accent outline (2 px) + accent 6% tint that fade after 3 s. A note shown to the person opens the same way in their own view | N19 |
| Linked note was deleted | Tab as usual + neutral banner (Banner, Mist) "This note was deleted. Here are the other notes about Rūta." | N20 |
| Link without access | The product’s private page: policies illustration, "This page is private" / "Ask an admin for access.", Go to home · Go back; the note is never shown | N21 |
| Make it a task | ⋯ → dialog: the note quoted; Task (first line, editable); For (you by default); Due (optional) · Cancel / Create task | N07, N07b |
| Task for someone without Notes access | One quiet line under For: "Daan can’t see notes about Rūta. He’ll see the task, not the note." | N07c |
| Task created | Toast "Task created" + Open; the note gets the link "Task for Lena Novak · due Fri, 4 Dec ›" | N07d |
| Task done | Link shows a tick and turns grey: "Task for Lena Novak · done" | N07e |
| Edit | The note turns into the same field in place; Cancel / Save | N09 |
| Edited | "Edited" when the author changed it; "Edited by {name}" when someone else (System Owner) did | NX09 |
| Author left the company | Grey avatar, name + "No longer at Acme" | NX09 |
| Deleted | Goes at once; toast "Note deleted" + Undo; no confirm dialog | N10 |
| Search | Matching notes stay in time order, matches highlighted; pinned not pulled up; count "1 note" | N11 |
| No results | `no-results` illustration, "Nothing called “contract”", "Try a different word." | N12 |
| Empty | Field still on top; `notes` illustration centred in the free space; "No notes yet" / "Anything you write about Rūta stays here, newest first." | N13 |
| Long note | Folds after 6 lines with a fade and "Show more"; pictures as previews | N14 |
| Long name / long link | Author cut with … before "Visible to Rūta" and ⋯ (full name in a tooltip); long words and links break | NX01 |
| Many pinned | First 3, then "Show 2 more pinned" | NX02 |
| Many notes | Page scrolls; more load at the end (grey rows); no pages | NX03 |
| The person’s own view | Only notes shown to them, no field, no ⋯; line "Notes your team shared with you. Only they can write here." | N15 |
| Loading | Field ready at once; skeleton rows below | N16 |
| Error | Field stays; error in the middle: "We couldn’t load the notes" / "Nothing is lost. Try again in a moment." / Try again | N17 |
| No permission | Tab not shown | — |
| Small laptop 1470×956 | Same layout, column takes the free width up to 1040 | NX10 |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Add note | Button or Enter | Adds on top of today, field empties, soft tint for a moment | No |
| Visible to Rūta | Switch in the field | The new note is shown to the person | No |
| Bold / List / Numbered list | Field bar, or Cmd+B, "- ", "1. "; Cmd+I italic; pasted links become links | Formats | No |
| Mention | @ or the button | Picks a person with Notes access; notifies them; does not share the note | No |
| Attach | Clip or drop | Uploads under the text; 25 MB limit per file | No |
| Search | Search notes | Filters in place | No |
| Pin to top / Unpin | ⋯ | Moves to / out of Pinned (first 3 shown) | No |
| Show to Rūta / Hide from Rūta | ⋯ (author, System Owner) | Changes what the person sees | No |
| Make it a task | ⋯ | Dialog → task; note links to it; link seen only by the assignee and the creator, never by the person | No |
| Copy link | ⋯ | Copies the note’s link (the profile’s Notes tab + the note id); toast "Link copied". Opening it: N19 / N20 / N21 | No |
| Edit | ⋯ (author, System Owner) | In place, Cancel / Save | No |
| Delete | ⋯ (author, System Owner) | Deleted at once, toast with Undo | No (Undo) |
| Show more | Long note | Unfolds | No |

## Words
Every product string is in `words.md` (state by state). Product strings:

Write a note about Rūta · Bold · List · Numbered list · Mention · Attach · Visible to Rūta · Add note · All notes · Search notes · Pinned · Edit · Pin to top · Unpin · Show to Rūta · Hide from Rūta · Make it a task · Copy link · Delete · Task · For · Due (optional) · No due date · Cancel · Create task · {name} can’t see notes about Rūta. He’ll / She’ll / They’ll see the task, not the note. (by the person’s pronoun; "They’ll" when none is set) · Task created · Open · Task for {name} · due {date} · Task for {name} · done · Save · Edited · Edited by {name} · No longer at Acme · Note deleted · Undo · Link copied · This note was deleted. Here are the other notes about Rūta. · This page is private · Ask an admin for access. · Go to home · Go back · 1 note / {n} notes · Nothing called “{query}” · Try a different word. · No notes yet · Anything you write about Rūta stays here, newest first. · Show more · Show {n} more pinned · +{n} · Uploading… {n}% · Over 25 MB — not added · No one called “{query}” · Notes your team shared with you. Only they can write here. · We couldn’t load the notes · Nothing is lost. Try again in a moment. · Try again

"Rūta" is the person’s first name everywhere. Dates: "Thu, 19 Nov"; other years "28 Oct 2025".

## Values
All measured per state in `../../measurements/profile-notes/*.md` (position, size, font, colour + token, radius, padding, gap, shadow, Hugeicons name) and per component in `../../components/`. Key ones:
- Column: max 1040, 40 px left air; composer and pinned tint extend 12 px past the text column.
- Composer: radius 16 (§ 8), border `--border-divider`, padding 16/20/12, Add note button sm 32 (§ 13.2).
- Search 240×32, radius 8, `--border-field` (§ 13.3).
- Day label 12/16 500 `--text-tertiary` + hairline `--border-divider`.
- Menu 240 wide, radius 10, level 2, padding 4 (§ 13.7).
- Toast radius 10, level 2, bottom-left (§ 13.7).

## Changes to SPEC
1. **Pinned tint** — accent 3% over white (`color-mix(in srgb, var(--accent) 3%, var(--surface-page))`). SPEC has `--accent-subtle` only; this is a lighter tint for a whole row. Propose a token `--accent-faint`.
2. ~~Make it a task at 520~~ — resolved: the dialog is 560 (SPEC § 13.7), board updated.
3. **Just-added and opened-from-link highlight** (N04, N19): the faint accent tint (and for N19 a 2 px accent outline) — the new note briefly shows the same faint accent tint, fading out over 1.2 s (§ 11 motion: ease-out).

## New components
- **Note composer** — the always-open rich-text field (states: empty, typing, with files, file error, editing in place, 10-line max then inner scroll). Could later serve comments elsewhere.
- **Note** — author row, text, files, right meta (visibility, ⋯), task link, Edited label; variants pinned, just added, folded long, person view (no ⋯).
- **Task link chip** — check icon + "Task for {name} · due {date}" + chevron; done = tick, grey.

## Open questions
None. Tasks themselves (the Tasks tab, the task page that "Open" leads to) are not designed yet; "Open" opens whatever task view exists today.

## Built
*Filled by the code side when the screen is built.*

- **Where to see it:** the person profile → Notes, `/organization/people/{id}/notes` — `components/modules/notes/`
  (`NotesTab`, `editor/NoteComposer`, `view/NoteCard`, `view/MakeTaskDialog`, `view/TaskLinkChip`). Built 2026-11-27
  (`(claude)/development_plan/PROFILE_NOTES_PLAN.md`). **Walked 2026-11-27** at 1710 × 1112, 1470 × 956 and
  1440 × 932, measured against the boards' values (`(claude)/HISTORY.md` § "Profile → Notes"); not yet looked at by a
  person. The full package (measurements, components, `tools/overlay.html`) is
  in `design-packages/2026-11-27/` beside the repositories.
- **Differs from the design:**
  - The switch is the system's `Switch` (32 × 20), not the board's 28 × 16: the spec names the existing component.
  - The search reads "Search", not "Search notes": every list's search box says the one word (Q-50 is still open).
  - Cmd+I keeps italic in the text, and it is drawn upright: the system has no italics (SPEC § 5).
  - The pinned tint is accent 3 % over the page, written in `globals.css` until the package carries `--accent-faint`
    ("Changes to SPEC" 1); the 12 corner of a note, a file chip, a picture and the quote has no role in the package and
    is named there too (`note-r12`).
  - A day label carries its weekday for the last three weeks ("Thu, 19 Nov") and not before ("28 Oct") — the rule the
    boards suggest, ours to name; earlier years add the year ("28 Oct 2025").
  - Somebody who may read the notes but not write them (PN3) sees no field and only Copy link in ⋯ — not drawn.
  - N07c always says "They’ll" (PN4: pronouns are a custom field, not a system one).
  - Make it a task leaves ⋯ once the note has a task; its link shows only to the assignee and to whoever made it.
  - "Open" in Task created goes to Tasks (`/tasks`), today's task view.
  - The person's own line (N15) carries the people glyph (`UserGroupIcon`); the board's icon has no name in `ICONS.md`.
  - A link to a hidden note opened by the person themself is the private page (N21), as for anybody else.
- **Images of the real screen:** not added — the walk measured the page rather than saving screenshots.
