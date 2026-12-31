---
status: built
screen: document-signing-details
owner: Ulia
updated: 2026-12-31
---

# Details the signer fills in

## What it is for
Some documents need something only the signer knows: a phone, an address, a bank account. It is placed in the template as **To fill in** (13 of the editor) and typed here, before signing.

## Where it lives
The built signing pages (`documents-signing`: G02 for the company, G09 for a guest). Only the parts below are new. A document with nothing to fill in is as built.

## Layout
- **S1** The panel has two steps, Your details and Sign. A field for each thing, in the order of the text; the places in the document are marked. What noddo knows (the guest's email) is filled in. **Continue** at the bottom; Decline comes with step 2, on a phone it is there from the start.
- **S2** The values are in the document, the panel shows them with **Change**, then Sign and Decline as built.
- **S4** Somebody in the company: what is in their profile comes from there, nothing to type. "Something wrong? Update your profile, then come back to sign." What the profile doesn't hold is asked as in S1 (proposed).
- **P1–P3** On a phone: the document first, **Continue**, the details on their own screen, back in the document, **Sign**.

## States
| State | Image |
|---|---|
| To fill in | S1, P1 |
| Something is empty or not right: the error under the field, the place is marked too | S3, P2 |
| Filled | S2, P3 |
| From the profile | S4 |

Everything is required. Email and phone are checked by their format. Values are kept for this signer, printed in the signed PDF and in the certificate, and are not saved to the profile.

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Continue | S1, P1 | checks, then S2 | no |
| Change | S2 | back to S1 with the values | no |

## Words
`words.md`. Errors: "Enter your {thing}".

## Values
`measurements/document-signing-details/`. The error line starts at the field's left edge (`FieldError`).

## Changes to SPEC
None.

## New components
None.

## Open questions
None.

---

## Built
- **Where to see it:** the signing page of a document whose template has **To fill in**: `/documents/sign/{id}` for the company, the link in the email for a guest.
- **Differs from the design:**
  - On a phone P3 has no *Change* button: pressing the mark in the document opens its field.
  - A guest’s email is shown and cannot be changed.
  - An empty field and a wrong format say the same sentence.
  - A long value is printed smaller, and only then cut with ….
  - The words are neutral where the document is a policy and not a contract.
- **Images of the real screen:** none yet.
