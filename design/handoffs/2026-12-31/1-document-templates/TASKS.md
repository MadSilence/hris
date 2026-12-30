# What the backend needs: tasks T-1 … T-17

The drawings say what people see. This list says what is not there yet. Checked in noddo-api on 30 Dec 2026, by reading the code; nothing was run.

| # | Task | For | Today |
|---|---|---|---|
| T-1 | **To fill in**, a new block in the text: name, kind (text, email, phone, date, address), which signer. Always required. Values are kept per signer and printed in the signed PDF and the certificate | 13, S1–S4 | the text knows only field, signature and pageBreak |
| T-2 | A signer and their place in the text are added and removed together | 08, 09 | separate, so "no place to sign" can happen |
| T-3 | Each problem with its kind and its place in the text, so the screen can go to it | 15, 20 | problems come as sentences |
| T-4 | **Duplicate** a template | 49 | no such call |
| T-5 | Archive and unarchive, who and when. Archiving pauses the flows that send the template, as deleting does. The number of those flows is known before the question | 50, 51, 52, 53 | deleting pauses them; there is active / inactive instead of archive |
| T-6 | Import by a **Google Docs link**. A document open to anyone with the link should come as a file from `docs.google.com/document/d/{id}/export?format=docx`, so the built import can read it. Not tried on a real document yet. A closed one, or one whose owner has turned off downloading, shows 24. Fetch only from docs.google.com | 23, 24 | only a .docx file |
| T-7 | Import in the background: several documents, a row for each at once, its progress, Try again | 26, 28, 29 | one file, answered when it is read |
| T-8 | After an import noddo AI finds the blanks and suggests a field for each, with the words around it | 27 | only what was left out is listed |
| T-9 | **Draft with AI**: a draft with real fields and signatures, words nobody can fill are marked with what to write. The text comes as it is written. A marked word stops publishing | 54, 55, 20 | not built |
| T-10 | A change by noddo AI as a change to one block, kept or undone one by one | 11 | not built |
| T-11 | A block can be moved (drag and by keyboard), with undo | 11a, 11b | see the handbook editor |
| T-12 | Send for signature right from the window: makes the PDF and sends it to the template's signers in one step | 31, 32 | two steps |
| T-13 | An empty field typed in the window goes to the profile with the usual rights and approval | 34, 43 | making the document is refused |
| T-14 | **Sending to many in the background:** goes on when the person leaves, its progress can be read, no limit of 500 | 40 | `POST /documents/envelopes/send-many`: 500 at most, answers when all are done |
| T-15 | One sending has an id: one row, its numbers, its people, remind all, cancel all | 41, 44 | envelopes are separate |
| T-16 | Why somebody was left out says which field is empty | 43 | only a code |
| T-17 | The sender's Inbox item "{n} people didn't get {document}" and the line on Documents. Both go away together | 42, 42a | no such notification |

## Different from the brief
- **Archive** instead of active / inactive.
- No version numbers: a version is its date.
- **Sending to many starts in Documents**, not in People.
- The result is not a window: a row, and the Inbox when somebody was left out.
- "Sign on paper" instead of "Needs a qualified signature or paper".
- "Download" instead of "Export to Word".
- "Description" of a template is not shown anywhere.
- No separate "Check" by noddo AI in this round.
- Questions 10–13 of 28 Dec are answered by these screens.
