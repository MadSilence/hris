# Toasts

Eight frames on the board were the same page with only a toast added. They are not shipped as whole screens:
here is each toast cropped at 2× with its words, its trigger and what its action does. All are the product's one
toast (`UndoCard`, SPEC § 13.7, `design/rules/ACTIONS_AND_MENUS.md` § Undo): white, 1px border, radius 10, level-2 shadow,
44 high, padding 0 6 0 12, gap 10, 14/20; a round 20 mark (Pine tick; red cross for the error); the action in the accent, no icon.
**Bottom left, 24 from the sidebar's edge and 24 from the bottom** (`DESIGN_SYSTEM.md`: Toaster). Past tense, no period; five seconds;
the Undo ones last as long as the Undo works.

| Board frame | Toast | Text | Action | What the action does | When | Picture |
|---|---|---|---|---|---|---|
| 92 | ReportPinned | Report pinned | Undo | reversal: unpins | Pin to the top, in a report's or card's menu | `ReportPinned@2x.png` (209 × 44 at 1×) |
| 110 | LinkCopied | Link copied | — |  | Copy link in Share | `LinkCopied@2x.png` (142 × 44 at 1×) |
| 111 | PublicLinkTurnedOff | Public link turned off | Undo | reversal: turns it back on, same address and end date | Turn off link in Share | `PublicLinkTurnedOff@2x.png` (253 × 44 at 1×) |
| 114 | ReportDeleted | Report deleted | — | no Undo — it was confirmed | Delete report, after the confirm | `ReportDeleted@2x.png` (163 × 44 at 1×) |
| 119 | ReportSaved | Report saved | — |  | Save report in the editor; the editor closes and the report opens in its window | `ReportSaved@2x.png` (153 × 44 at 1×) |
| 120 | SaveFailed | We couldn’t save the report. Your changes are kept | Try again | the error form: a red round mark with a cross in place of the green tick | Save report did not go through; the editor stays as it was | `SaveFailed@2x.png` (481 × 44 at 1×) |
| 93 | AddedToHome | Added to Home | Open Home | opens Home | Add to Home, after the size is picked | `AddedToHome@2x.png` (263 × 44 at 1×) |
| 115 | RemovedFromHome | Removed from Home | Undo | reversal: puts the widget back in its place | Remove from Home in a report's menu | `RemovedFromHome@2x.png` (256 × 44 at 1×) |
