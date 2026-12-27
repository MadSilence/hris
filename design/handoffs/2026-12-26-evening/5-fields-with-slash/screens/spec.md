---
status: ready
screen: fields-with-slash
owner: Ulia
updated: 2026-12-26
---

# Fields in text: "/" inserts a field, "@" mentions a person

**Added 26 Dec 2026 — approved by Ulia.** Every frame has Done.

| Frame | Board › page | Size |
|---|---|---|
| PH1-SendSlash, PH2-SendField, PH8-SendCommon, PH9-SendNotAll, PH12-SendTyped | Forms › 3 · Send a form | 1710×1112 |
| PH3-RequestSlash, PH4-RequestField, PH10-RequestCommon, PH11-RequestNotAll, PH13-RequestTyped | noddo · Documents › 4 · Requests | 1440×932 |
| A05-Notify | noddo · Documents › 7 · Signing in processes and automations | 1440×932 |
| S1-Step-notify, S1b-…, S1c-…, S9e-Sign-notify-after, G4-Email-step | Automation screens | 1440×900 / 932 |

## The rule (product-wide)
- **"/" inserts a field, "@" mentions one specific person.** @ mentions in Notes stay as they are.
- Typing "/" opens the list at the cursor; typing on filters it; the pick becomes a token. No "Insert a field" button. Each row shows the field and an example value on the right. Hint under the field, left: "Type / to insert a field" (12/16 tertiary).
- The list opens under the cursor; when it doesn't fit the window it gets shorter and scrolls.
- Fields work where a company writes one text for many people. With one person picked there is no hint and no list.

## Where
- Forms › Send a form, the message (PH1, PH2). Documents › Request from several people, the note (PH3, PH4). Both texts are filled in for each person when sent.
- Agents & flows moves to "/" (`TokenTextField`): the "Insert a field" button and "Type @ to insert a field" go (S1, S1b, S1c, S9e, G4, A05).
- Lifecycle: package 4.

## A field that is empty for somebody — never send a text with a hole
- **Sending to many:** the "/" list offers only the fields every chosen person has; no warning (PH8, PH10). Nobody chosen yet: only First name, Last name, Full name, Company.
- **People added after a field was put in, and one doesn't have it (PH9, PH11):** the token and the field turn red; the error names them: "Remove {Field}, {Name} doesn’t have one" / "{Name} and {Name} don’t have one"; from three, "{Name}, {Name} and {n} more don’t have one", all names on hover. It can't be sent until the token is removed.
- **Typing such a field anyway, "/job" (PH12, PH13):** one line that can't be picked: "You can’t use {Field}, {Name} doesn’t have one". The word typed without "/" is ordinary text, no error.
- Agents & flows: as built, the step fails by its "If it fails" setting.

## Words
words.md, frame by frame.

## Values
measurements/*.md and .json.

## Changes to SPEC
- **Form colors** (the teal form in PH1 … PH12): cover and icon tile #CFF1EC, page #EEF9F7, as drawn and approved by Ulia; keep the values, don't move them to the nearest token.
- The dot grid behind a flow (S1 … G4, A05) is the canvas pattern: 1 px dots #DADADF.

## New components
None (`TokenTextField` exists).

## Open questions
None.
