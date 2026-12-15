# Forms — more tasks for the code side (on top of the 14 Dec tasks)

Tasks, not questions: the screens are approved and need this to exist.

## Model
- **Form.archived** (archived-at, archived-by). Archived forms: off the Forms list and its counts, shown only with "Archived" on; not offered in "Send a form", in Lifecycle questionnaire tasks, or to noddo AI. Sendings and answers of an archived form are untouched; open sendings stay open.
- **Form.category may be empty** ("No category"). The Forms page shows such forms as a last group "No category". A form created while a category chip is on takes that category.
- **Form.hasAnswers** — true once any sending of the form has a submitted answer set (anonymous ones count). The card menu and the archived card menu need it; the list endpoint returns it per form.
- **Archived count** — the Forms list endpoint returns how many forms are archived (the chip is not rendered at 0).
- **Header image upload** — JPG, PNG, WebP up to 10 MB; upload progress and failure states.

## Behaviour
- **Delete** is refused by the server for a form with answers, whatever the client shows.
- **Archive / Unarchive** endpoints; Unarchive returns the form to its category.
- **Duplicate** of an archived form makes a normal copy.
- **Anonymous threshold**: for an anonymous sending the answers endpoints return no answers, no summary and no export while fewer than 3 people have answered; only the counts.
- **Fill-in without an account**: a signed link per recipient who has no account yet (preboarding), opened without logging in; the same link is behind the form task on their preboarding page. The link stops working when it is replaced by a newer one; a closed sending shows "This form is closed". When the person gets an account, their answers belong to that person (profile Forms tab).
- **Home**: a sent form is a "Waiting on you" card for its recipient until it is submitted or the sending closes; Skip only moves to the next card.
- **"See who"**: the Send window can list the people a team, a filter or Everyone resolves to right now, with search.

## Access
Unchanged from 14 Dec. Archive, Unarchive and Delete need the same right as editing a form.
