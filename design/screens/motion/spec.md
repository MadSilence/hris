---
status: ready
screen: motion (product-wide)
owner: Ulia
updated: 2026-12-31
---

# Where noddo moves

**Approved 31 Dec by Ulia (Done):** 1, 2, 3, 4, 5, 7, 9. Board "noddo · Friendly details", page "Motion · Done". Not taken: 6 (time off approved) and 8 (charts drawing on open).

**The rule.** Something moves only after a person has done something, and only once. It moves for a reason: to show that it worked, or where a thing went or came from. On the board each motion loops; in the product each one plays once. Under `prefers-reduced-motion` everything stands still. The exports open with the motion running: the frame's CSS is the spec of each motion. `:not(#z)` and `!important` there are only for the board.

| # | Export | Moment | What moves | In the build on 31 Dec |
|---|---|---|---|---|
| 1 | MO-1-ApproveOnHome | Approve on Home | Press → the ring nods once → the card leaves → the next card straightens up → the counter moves | Only the card leaves (`deck-approve`) |
| 2 | MO-2-TaskDone | Task done | The tick draws → the text is struck through → the row closes up | Nothing moves |
| 3 | MO-3-OnboardingProgress | Onboarding progress | The bar grows to its new value (500–700 ms) | Nothing moves |
| 4 | MO-4-RowLeavesUndo | A row leaves a list | The row collapses; Undo brings it back the same way | The list jumps |
| 5 | MO-5-NewRowTinted | A new row | It opens in place and stays tinted for 1.5 s | Only a new note (`note-just-added`) |
| 7 | MO-7-SaveBarToast | Save on a page with the save bar | The ring nods inside Save → the bar leaves → the usual toast bottom left: "Changes saved" | The ring and the toast exist; the bar vanishes at once. Settings › Profile fields shows no toast after Save |
| 9 | MO-9-FirstHint | First-time hint | Card, then line, then outline, in turn (the line 500–700 ms) | The hint is built; its line doesn't move |

**Every list.** 4 and 5 hold for every list in the product, not only Documents.

**Timings** are the SPEC § 11 tokens (100–300 ms) unless the table says otherwise.

**Left still on purpose:** moving between pages, tabs, menus, the sidebar, tables when they open, cards on hover, confetti.

## Words
"Changes saved" (toast, no period).

## Changes to SPEC
SPEC § 11 says the nod is the one motion and everything else stands still. Ulia approved 1 (the next card and the counter), 2, 3, 4, 5, 7 and 9 as drawn: each is an exception to § 11.
