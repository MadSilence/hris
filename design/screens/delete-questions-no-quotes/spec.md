---
status: built
screen: delete-questions-no-quotes
owner: Ulia (design) · drawn with Claude
updated: 2026-12-31
---

# A name in a question is never in quotes

## What it is for
One look for every question that names a thing.

## Where it lives
Every window that asks: Delete, Archive, Unarchive, Remove. The picture shows Forms.

## Rule
**Delete {name}?**, with no quotation marks. The name is the thing's own, in full, and wraps if it is long.

Keys that have quotes today:
- `forms.page.delete.title`
- `hub.manage.confirm.archiveTitle`
- `hub.manage.confirm.deleteTitle`
- `reports.mine.delete.title`
- `settings.documentCategories.deleteTitle`
- `assistant.chatScreen.deleteLine`

A thing with no name reads "Untitled": "Delete Untitled?".

Quotes stay where somebody's typed words are repeated: "Nothing called “contrakt”".

## Layout
The window in the picture: 440 wide, radius 24, padding 32, title 20/28 600, text 15/22, Cancel · Delete form.

## States
Only the title changes. Everything else is that window's own.

## Actions
None new.

## Words
Delete {name}? · Archive {name}? · Unarchive {name}? · Remove {name}?

For a form nobody was sent: "It’s deleted and can’t be undone". No period: it is one sentence.

## Changes to SPEC
None. Add the rule to `rules/NAMING.md`.

## New components
None.

## Frames
Drawn at 1710 × 1112. Every element is measured. Measurements win over the picture; this spec wins over the export. The sidebar, the AI tab and the page around the change are the approved ones and are not part of it.

- `NM1-NoQuotes`: picture `images/NM1-NoQuotes.png` (2×: `../../renders-2x/delete-questions-no-quotes/NM1-NoQuotes@2x.png`), page `export/NM1-NoQuotes.html`, values `../../measurements/delete-questions-no-quotes/NM1-NoQuotes.md`.

## Built
- **Where to see it:** any window that asks about a named thing. The words: `messages/en/`; `test/catalogues.test.ts` refuses a question with a name in quotes.
- **Differs from the design:** the window keeps today's width. A form with no name reads "Untitled form", its name everywhere else; hub pages and posts read "Untitled".
- **Images of the real screen:** none yet.
