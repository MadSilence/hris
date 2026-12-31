---
status: built
screen: document-for-many-people
owner: Ulia
updated: 2026-12-31
---

# One document for many people

## What it is for
A policy or an agreement goes to a team or to everyone. Each person gets their own copy with their own details to sign.

## Where it lives
**Documents › Send for signature**, beside Request, on every tab. It is not in People. For whoever may manage documents; each person only if you may manage theirs.

## Flow
1. **37** The button. **38** The window, 1120 wide: **Document** is a field and a search. Only templates somebody signs in noddo. The last item, **A file already in Documents**, opens the built picker (`documents-section` D14).
2. **39 To** works as in `forms-send`: people, teams, Everyone, Filter, "{n} people get it · See who". On the right the document as each person gets it, with arrows through them.
3. **Send to {n} people** closes the window at once. **40** Toast "Sending to {n} people…"; in Out for signature one row with a progress line. The person can go anywhere, no window opens by itself.
4. **41** One sending is one row: "{n} people", "{signed} of {all} signed"; "{n} didn't get it" when somebody was left out.
5. **42** Somebody was left out: an item in the sender's Inbox under Waiting on you, **See who**. Everybody got it: nothing in the Inbox. **42a** The same line on top of Documents, on every tab except Out for signature. Both go away when everybody got it or the sender clears the item.
6. **44** The row opened, the page of `forms-answers`: Signed, Haven't signed, Due, Sent to; the people, search, All · Haven’t signed · Signed. **Remind {n} people**, once a day for each person. **Cancel signing** asks first (`documents-send-for-signature` S09). A person opens the document with its Signing panel (S07).
7. **43 See who:** each person with why. What can be filled in is filled in right here, **Save and send**; it is saved to the profile too.

Why somebody didn't get it: "{Field} is empty" with Fill in · "You can't manage these documents".

## States
| State | What the reader sees | Image |
|---|---|---|
| Just opened | "Pick a document to see it here" | 38 |
| Send with no document, or nobody in To | the error under that field, as in `forms-send` D2 | — |
| Sending | the row in progress | 40 |
| Sent, some left out | the row, the Inbox, Documents | 41, 42, 42a |
| Sent to everybody | the row without the chip | 41 |
| Nothing out for signature, no results, loading, error, no permission | as built in `documents-section` D07–D12 | — |
| Many people | the list on 44 scrolls and loads in parts | 44 |

A person's document in the example (39) goes to one signer. A template with two signers starts one signing per person, all in the same row.

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Send to {n} people | 39 | sends in the background | no, the number is on the button |
| Remind {n} people | 44 | those who haven't signed | no |
| Cancel signing | 44 | nobody else can sign | yes |
| Save and send | 43 | fills the field, sends to that person | no |

## Words
`words.md`. One: "1 person didn't get {document}", many: "{n} people didn't get {document}".

## Values
`measurements/document-for-many-people/`.

## Changes to SPEC
None.

## New components
**The notice line on a page** (42a): the warning colors of `InlineAlert`, one line, an action on the right.

## Open questions
None.

---

## Built
- **Where to see it:** Documents › Send for signature; the row in *Out for signature* opens `/documents/sendings/{id}`.
- **Differs from the design:**
  - The page of a sending follows the built page of form answers, with its way back and its header.
  - The row has no ⋯ menu; its status is "—" when nobody got the document.
  - A guest who signs is asked for once and signs every copy.
  - After sending from another tab you stay on that tab, with the toast.
  - The arrows on the right walk the first 500 people.
  - *Signed* counts the people whose copy everybody has signed.
  - Somebody added after *Save and send* gets the version of the template the sending was made from.
  - *Send again* on a declined copy starts an ordinary signing for that one person.
  - Left out for “They have no manager to sign it”, and for a signer with no email: our sentences.
- **Images of the real screen:** none yet.
