# Forms — what changed since the 14 Dec package

All approved by Ulia, 15 Dec 2026.

## 1. Deleting → archive (replaces the 14 Dec rule)
- Was: any form could be deleted; its sendings stayed in Sent.
- Must be: a form with at least one submitted answer **cannot be deleted, only archived**. A form nobody has answered can be archived or deleted, from anywhere. `screens/forms-archive`.
- The delete confirm's text is now: "Nobody has answered it, so no answers are lost. This can’t be undone." (D1).

## 2. Submit on the left
- Was: Submit at the bottom-right of the form.
- Must be: on the left under the last card — Preview, fill-in, phone, new joiner. With errors, the hint follows the button. `screens/forms-fill-in`, `screens/forms-preview`.

## 3. The open question's strip
- Was: type menu · … · Required at the right.
- Must be: type menu · Required · space · Description · Show only if · divider · Duplicate · **Delete last**. `screens/forms-editor`.

## 4. No fade over the header card
- Was: a 64-high white-to-clear fade at the top of the editor, Preview and fill-in pages lay over the form's header card.
- Must be: no fade or gradient there at all. Content simply scrolls under the page's header row. This touches every editor, Preview and fill-in frame of 14 Dec by a few pixels at the card's top corners; no new pictures for those that changed in nothing else.

## 5. Forms page cards
- Was: the icon centred on the card's height; "{n} questions" and "Sent {n} times" on two lines.
- Must be: the icon at the top, level with the name; **one line** "{n} questions · Sent {n} times"; a narrow card falls to two lines with no dot. `screens/forms-page`. The profile Forms tab's cards do not change.

## 6. Added, was missing
- The form for a person with no account yet — `screens/forms-new-joiner`, `forms-new-joiner-phone`.
- Category next to the form's name; "No category" — `screens/forms-editor` § 3.
- Changing a question's type; header picture states — `screens/forms-editor` § 4, § 5.
- "Send a form": pick which one; "See who" — `screens/forms-send`.
- Sent: no results — `screens/forms-sent`.
- Anonymous form with fewer than 3 answers — `screens/forms-answers`.
- The form on Home — `screens/forms-home-card`.

## 7. "Made with noddo" on link pages of a form
On the new-joiner page it stands directly on the form's tinted page (no white strip). Grey logo on a light page, white logo on a dark one.

## Changes to SPEC
None beyond the 14 Dec list.
