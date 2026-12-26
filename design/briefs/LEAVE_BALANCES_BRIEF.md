# Brief: leave balances by hand, and leave brought from another system

**From the owner's side. Input for drawing, not a spec.** It says what the product already does, what the owner has
decided and what is open. A screen is drawn into `screens/<name>/spec.md` by the protocol in `../HANDOFF.md`.

Two jobs: HR corrects one balance or many, and a company moving to noddo brings the balances its old system held.
Both work today on screens nobody designed.

## 1. Correcting a balance by hand

**What exists**
- **One person**: the profile's *Time off*, a policy's balance history, *Adjust balance*. Plus or minus, the amount in the
  policy's unit, the date, the reason; "Balance after" follows as one types.
- **Many people**: a policy's *People* tab, the ticked people, *Adjust balances*. One change for all, the same fields, and a
  table of everybody's balance now and after. Whoever has no balance to change is skipped, and the message says how many.
- A correction is a line in the history with who made it and why. It is never edited or deleted: a wrong one is put right
  by another.
- An unlimited policy has nothing to correct.
- Only whoever manages people's time off sees the buttons.

**States to draw** — empty; amount or reason missing; a result below zero; many people with some who have no balance; saving;
refused; saved; leaving with something typed in.

> Note for the designer: may the window for many people take a different amount for each, or does that belong to the import?

## 2. Bringing balances from another system

**What exists** — Settings, *Import*, *Leave balances*, the third card after *Structure* and *People*. A CSV or Excel file with a
template: email, leave type, policy, balance, and optionally how much of it was carried over and the day the balance is for.
- **The number is what the person has left on that day**, not something to add. noddo books the difference, so the same file
  twice changes nothing the second time.
- Leave approved for later is taken off by itself.
- The file is checked first, and applied whole or not at all.
- The check refuses: a person, leave type or policy that is not there; a person who does not have the policy; an unlimited
  policy; the same person and policy twice; a day in the future; carried days already expired.

**Decided** — a way in for leave from other systems is needed, and drawn together with the corrections.

**Not there yet**
- **Past leave itself** — who was away and when. Only the balance is brought, so the calendar and the history start empty.
- Giving people their policies from the file. They have to have them before the import.

**States to draw** — nothing chosen; columns matched, some not; the check passed; errors in some rows; applying; done, with how
many changed and how many were already right; the same file again.

> Note for the designer: is past leave worth its own kind of import, or is a balance on a day enough to move in with? If it is,
> draw what a past absence needs: person, leave type, first and last day, half days. Ask in `../QUESTIONS.md`.
