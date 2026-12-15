---
status: built
screen: flow-send-a-form
owner: Ulia
updated: 2026-12-15
---

# Agents & flows — the "Send a form" step and waiting for the answer

answers: B8 (`1-answers/ANSWERS-2026-12-15.md`)
approved by Ulia: 15 Dec 2026
frames: B8-AddStep, B8-StepWindow, B8-FormList, B8-WaitUntilAnswered — drawn at 1440 × 932

## What it is for
A flow can send one of the company's forms and wait until it's answered.

## Where it lives
Agents & flows › a flow in the editor: Add a step menu, the step window, and Wait until.

## What to build

- Add a step menu: "Send a form" with the Forms icon (task-01), after Send for signature. No "New" tag.
- Step node: "Send a form" · the form's name · "{who} · {n} days to answer".
- Step window "Send a form": Form · Who gets it · Time to answer ({n} days). Under them, the existing "Who sees what" example card: "Fill in {form}" / "Due {date}" / "{First name} gets it by email too."
- Form field: the field is the search. The chosen form shows its **own icon tile** (24, white, 1 px #EAEAEC, radius 6, the form's own colour and icon from Forms, icon 14).
- Open list (B8-FormList): "Search forms" on top, the company's forms A–Z, each with its own icon tile, the chosen one with accent-subtle and a check (tick-02). Last item after a divider: "New form" with plus-sign in accent-text.
- Right of the field, same row, gap 8: a square secondary button 36 × 36 with pencil-edit-02 16; tooltip and aria-label "Edit form".
- **Edit form opens the Forms editor in a new browser tab on a copy of the form** that only this step uses ("{form} (copy)", can be renamed there). The step then points to the copy; every other place keeps the original. If the form is already this step's own copy, Edit opens it directly — no second copy. The same rule holds for the Lifecycle Questionnaire task (replaces the 10 Dec "same tab, ‹ Back to {template}" rule).
- Under the row one hint line (12/16 secondary).
- New form opens the Forms editor in a new tab with a new empty form; when it's saved it is picked in this step.
- Wait until: "Wait for" offers "{form} is answered" (with the form's icon tile) for each Send a form step above it, hint "From step {n}." · Wait at most {n} days · "If it's not answered by then": Go on with the next steps · Stop · Stop and tell someone (picked) · Tell: people chips (e.g. Their manager).
- The flow sentence on top reads the steps: "When {trigger}, noddo sends {form}, waits until it's answered, then {next step}."

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `B8-AddStep` — picture `images/B8-AddStep.png` (2×: `../../handoffs/2026-12-15-answers-from-design/renders-2x/flow-send-a-form/B8-AddStep@2x.png`), page `export/B8-AddStep.html`, values `measurements/B8-AddStep.md`.
- `B8-StepWindow` — picture `images/B8-StepWindow.png` (2×: `../../handoffs/2026-12-15-answers-from-design/renders-2x/flow-send-a-form/B8-StepWindow@2x.png`), page `export/B8-StepWindow.html`, values `measurements/B8-StepWindow.md`.
- `B8-FormList` — picture `images/B8-FormList.png` (2×: `../../handoffs/2026-12-15-answers-from-design/renders-2x/flow-send-a-form/B8-FormList@2x.png`), page `export/B8-FormList.html`, values `measurements/B8-FormList.md`.
- `B8-WaitUntilAnswered` — picture `images/B8-WaitUntilAnswered.png` (2×: `../../handoffs/2026-12-15-answers-from-design/renders-2x/flow-send-a-form/B8-WaitUntilAnswered@2x.png`), page `export/B8-WaitUntilAnswered.html`, values `measurements/B8-WaitUntilAnswered.md`.

The measurements win over the picture; this spec wins over the export.

## States
Loading, empty, error and no permission are those of the approved screen this changes; they don't change. No forms in the company: the list shows only "New form". A form archived after the step was set: the field shows it with the Archived pill and the flow can't be turned on until another form is picked (existing check-before-turn-on rule). Long form names are cut with … in the field and the list.

## Actions
Pick a form → field updates, node updates. Edit form → new tab, copy. New form → new tab, new form. The window saves by itself (Saved in the header).

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- Send a form
- Form
- Search forms
- New form
- Edit form
- Edit opens a copy of the form in a new tab. Only this step uses the copy.
- {form name} (copy)
- Who gets it
- The person
- Time to answer
- days
- Fill in {form name}
- Due {date}
- {First name} gets it by email too.
- {n} days to answer
- Wait for
- {form name} is answered
- From step {n}.
- Wait at most
- If it’s not answered by then
- Go on with the next steps
- Stop
- Stop and tell someone
- Tell
- Their manager

## Components
Existing: step window, picker list (pop), icon button, Forms icon tile, radio list, chips. No new component.

## Changes to SPEC
None.

## Needs from the backend
Flow step type `send_form` (form_id, recipient, days_to_answer) and a wait condition `form_answered` (step ref, max days, on-timeout action). Copy a form for a step: a new form record linked to the step, named "{name} (copy)".

## Built
Built 15 Dec, not yet seen live. **Where to see it:** Agents & flows › a flow › Add a step › Send a form. Code: `components/modules/automations/settings/steps/FormSteps.tsx`.
- **Differs from the design:** Wait until offers each Send a form step above it as "{form} is answered · from step {n}" in the same Task pick that lists task and signing steps, rather than a separate "Wait for" list. The hint under the form says "Only this flow uses the copy": a copy belongs to the flow, so two Send a form steps of one flow share it (Q-85). Edit form shows once the flow is saved for the first time. New form is picked in the step once the new tab saves the form.
- **Images of the real screen:** owed after the walk.
