# Forms — tasks for the code side (data the screens need)

These are tasks, not questions: the screens are approved and need this to exist.

## Model
- **Form**: name, description, category (Onboarding · Offboarding · Feedback · Requests · Events · Personal), colour (company accent or one of 11), icon (one of 16), header (none · colour · image + the image), ordered questions; counts: questions, times sent.
- **Question**: type (short, long, number, date, yes/no, one choice, several choices, profile field, scale, file), text, description, required (default on), options (choice types), profile field link (profile field type — options come from the field), scale style (numbers with two end labels · stars), condition "show only if {earlier question} is {answer}" (one per question).
- **Sending**: the form's version as it was when sent (later edits don't touch it), recipients (people, Everyone, or a people filter resolved at send time), due date (optional), message (optional), anonymous, state open/closed with closed-at, who sent it (never shown to recipients).
- **Answer set** per recipient: answers, answered-at; answers typed but not submitted yet are kept. Anonymous: answers are stored without a link to the person; only "answered / not yet" is kept per person.

## Behaviour
- Send and Close now are undoable (Send: held on the server; Close now: a reversal).
- A sending closes by itself at the end of its due date.
- **Deleting a form** removes the form only: its sendings and their answers stay in Sent and on profiles.
- Submit writes Profile field answers into the person's profile and completes the Inbox task. Answers can't be changed after Submit.
- Sending creates an Inbox task and the email E1 per person; Remind sends E2 (at most one a day per person).
- Lifecycle questionnaire tasks pick one of the company's forms instead of holding their own questions; "Edit form" / "New form" there open this editor and Back returns to the template. Existing questionnaires become forms.
- noddo AI can draft a form (`forms-ai-draft`), following `ai-draft-cards`.
- noddo AI answers about forms, sendings and answers within the asker's access; never names who gave an anonymous answer.
- Download of answers uses the product's export.

## Access
- A new resource **Forms** in roles: manage forms and sendings, see answers.
- Profile › Forms and a person's answers: the person, admins, and everyone with access to the whole process the form came from. Anonymous sendings never appear on a profile.

## Starter forms
A new company is not empty: it gets ready forms in each category (list them with Ulia — `claude/NOT-BARE-SYSTEM-TODO`).

## Files
File answers use the product's upload limit and types (as Documents); the limit is the number shown in "Files can be up to {n} MB."
