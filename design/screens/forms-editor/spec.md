---
status: built
screen: forms-editor
owner: Ulia
updated: 2026-12-15
---

# Form editor

## What it is for
An admin builds a form: gives it a name and a look, adds questions, and leaves with a form ready to preview and send. It works like Google Forms: questions are cards in one centred column.

## Where it lives
Its own page, opened from the Forms page (Add form, a card, Edit) and from a Lifecycle template's questionnaire task (Edit form / New form — then Back returns to the template). Same access as the Forms page.

## Layout
(`measurements/forms-editor/Z08-Type-one.md`)
1. **Editor header** (`editor-header`): back arrow · the form's icon tile · the form's name · "Saved" with a tick (saves by itself, as the Automations editor; while saving "Saving…") · on the right **Preview** (`ViewIcon`, secondary) and **Send** (`SentIcon`, primary).
2. **The page under it is tinted with the form's colour** — always, there is no white option (`CHANGES-TO-SPEC.md` § 3). A soft fade under the header.
3. **Column, 760 wide, centred, cards 12 apart:**
   - **Form header card** (`form-head-card`): a band in the form's colour with the **Look** button (`PaintBoardIcon`) top-right; the form's icon on a white tile overlapping the band; the title (Inter Tight 600) and the description. Both are typed in place. A new form shows "Form title" as the placeholder and "+ Add a description".
   - **Question cards.** One is open at a time (accent border); the others are folded.
   - **Add question** (`add-question`, dashed, full width) under the last card.
4. The noddo AI tab on the right edge, as everywhere.

### A folded question
The question text with the Wine star when required, its description if any, and a quiet preview of its answer field. If it has a condition, a chip above the text: "Only if “{question}” is {answer}" (`GitBranchIcon`). Hover shows a drag handle on top (`DragDropHorizontalIcon`): drag to reorder, a line shows where it lands (Z17).

### The open question (`question-card-open`)
Top to bottom: drag handle · the question field ("Type the question") · the description line, if turned on · the "Show only if" row, if turned on · the answer area of its type · the **strip**: type menu on the left (icon + name + chevron); on the right four icon buttons — Add a description (`TextAlignLeftIcon`), Show only if… (`GitBranchIcon`), Duplicate (`Copy01Icon`), Delete (`Delete02Icon`) — then **Required** with a switch. Each icon button has a tooltip with its name (Z13b). A turned-on description / condition button shows as pressed.

### The ten types
| Type | Icon | Open card | Image |
|---|---|---|---|
| Short answer | `TextIcon` | One-line field preview "Short answer" | Z02 |
| Long answer | `TextAlignJustifyLeftIcon` | Tall field preview "Long answer" | Z04 |
| Number | `HashtagIcon` | Short field "Number" | Z05 |
| Date | `Calendar03Icon` | Short field "Day, month, year" (the person gets the product's date picker) | Z06 |
| Yes or no | `CheckmarkCircle02Icon` | Two buttons: Yes (tick), No (cross) | Z07 |
| One choice | `RadioButtonIcon` | Options with radio marks, × to remove one, "Add option" | Z08 |
| Several choices | `CheckmarkSquare02Icon` | Options with checkbox marks, ×, "Add option" | Z09 |
| Profile field | `UserIcon` | "Saves the answer to [field ▾]" + hint "The answer fills in this field on the person’s profile. The options come from the field." The options are read from the field and can't be edited here | Z10 |
| Scale 1 to 5 | `SlidersHorizontalIcon` | "Show as": 1 to 5 · Stars. As numbers: five pills and two end labels to type ("A little" … "Very"). As stars: five stars, no labels | Z11, Z11b |
| File | `Attachment01Icon` | "The person adds a file here" | Z12 |

There is no Dropdown type and no separate "save to profile" switch: Profile field covers both. No quiz / correct answers.

### Adding a question
- A new form (Z01): under the header card, "Add the first question" / "Pick what kind of answer you need." and the ten types as a grid of buttons (`first-question-types`).
- Later (Z03): Add question opens the same grid in place, titled "Add a question". Picking a type adds an open card with the caret in the question field.

### Show only if… (Z15)
A row inside the open card: "Show only if [an earlier question ▾] is [one of its answers ▾]" and × to remove. Only earlier questions of the types Yes or no, One choice, Several choices and Profile field can be picked. One condition per question.

### Look (X4, `look-popover`)
Opens under the Look button, 440 wide. Three blocks:
- **Header**: None · Color · Image (three picture buttons). Image shows an upload slot in the band (X5); the icon tile stays over it.
- **Color**: one row of 12 swatches — the company's accent first, then the 11 form colours (`CHANGES-TO-SPEC.md` § 1). A new form starts in the company's accent.
- **Icon**: 16 icons in two rows (`CHANGES-TO-SPEC.md` § 5).
There is no Background choice: the page is always the light tint of the form's colour.

## States
| State | What the reader sees | Image |
|---|---|---|
| Loading | The header and skeleton cards on the tinted page | ES1 |
| New, empty | Header card with placeholders + the type grid | Z01 |
| Error | Illustration, "We couldn’t load the form", "Nothing is lost. Try again in a moment.", Try again | ES2 |
| No permission | "Not available to you" / "Ask an admin of your company for access." / Go to home | ES3 |
| Normal | Cards | X3, Z02–Z12 |
| Long content | Long title, long question and long options wrap; nothing is cut | ES4 |
| noddo AI open | The drawer opens on the right, the column moves left and stays 760 | Z08-…-ai |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Type anything | Any field | Saves by itself; "Saved" | No |
| Back | Header | Leaves at once (to Forms, or to the Lifecycle template it was opened from) | No |
| Preview | Header | Opens `forms-preview` | No |
| Send | Header | Opens the Send window over the editor (`forms-send`) | No |
| Change type | Strip | Menu of the ten types; text typed in the question stays | No |
| Duplicate question | Strip | A copy appears under it, open | No |
| Delete question | Strip | Removed at once; the product's Undo toast (rules/ACTIONS_AND_MENUS § 8): "Question deleted" + Undo | No |
| Required | Strip | Switch; new questions start Required on | No |
| Reorder | Drag handle | Drag and drop | No |

Editing a form that was already sent changes only later sendings: each sending keeps the version it went out with.

## Words
See `words.md`.

## Values
Column 760; card radius, paddings and the strip in `components/question-card-open.md`; header band 120 high.

## Changes to SPEC
`CHANGES-TO-SPEC.md` § 1 colours, § 2 the required star, § 3 the tinted page, § 5 icons.

## New components
`form-head-card`, `question-card-open`, `question-card-folded`, `first-question-types`, `look-popover`, `add-question` — each in `components/`.

## Open questions
None.

---

## Built
Built 15 Dec, walked in the app.
- **Where to see it:** Forms › Add form, or a card's Edit. Code: `components/modules/forms/editor/`.
- **Differs from the design:** the card's title is 24/32 (the system has no 28/36); the header's tile is the white
  bordered tile, not band-filled. A blank name saves ("Untitled form"); only Send asks for one. A condition is dropped
  when its earlier question no longer offers the chosen answer; Delete's Undo brings both back. Without EDIT the page
  is read-only. The fade under the header is not built.
- **Images of the real screen:** in `built/`: C1, C4 at 1470 and 1710, on the sample company.

---

# 15 Dec 2026 — Form editor — changes and additions to the 14 Dec spec

Added 15 Dec 2026 — approved by Ulia (board "Forms", page "★ New — for review"). The Z… frames here **replace the same-named frames** of the 14 Dec package; C… and U… are new. The rest of the 14 Dec spec stays.


## 1. The open question's bottom strip — new order (all Z frames)
Left to right: **type menu** · **Required** (label + switch, 4 after the type menu) · free space · **Description** · **Show only if** · thin divider · **Duplicate** · **Delete**. Delete is always the rightmost button with Duplicate beside it, so several questions can be deleted in a row without moving the pointer. Icons and sizes unchanged (`measurements/forms-editor/Z08-Type-one.md`, component `question-strip`).

## 2. No fade over the header card
The top of the editor page had a 64-high fade over the scrolled content. It is removed: nothing lies over the form's header card, here, in Preview, in fill-in, on the phone.

## 3. Category (C1–C3)
- A quiet pill button right after the form's name in the editor header: the category's name + chevron (`ArrowDownIcon` 14). Component `category-pill`.
- Click → menu of the six categories (Onboarding · Offboarding · Feedback · Requests · Events · Personal), the current one with a check on the right (C2). Picking saves at once ("Saved").
- A new form reads **"No category"** (C3). On the Forms page such forms stand in a last group "No category" (same group heading and cards). A form created while a category chip was on gets that category straight away.
- "No category" is not in the menu: once a category is picked, the form always has one.

## 4. Changing a question's type (C4)
The type menu of the open question lists the ten types with their icons (Short answer · Long answer · Number · Date · Yes or no · One choice · Several choices · Profile field · Scale 1 to 5 · File); it opens above the strip. Changing type keeps the question text, description, Required and, between One choice and Several choices, the options.

## 5. Header picture (U1–U3) — Look › Header › Image
| State | The band shows | Image |
|---|---|---|
| Nothing added | dashed drop area in the band: `ImageIcon`, "Drop a picture here or **choose one**" (link in accent) | U1 |
| Uploading | "Uploading {file name}…" with the product's small spinner; Look stays reachable | U2 |
| Failed | "We couldn’t add the picture." + link **Try again** | U3 |
| Added | the picture fills the band, cover, centred (14 Dec X5) | 14 Dec |
Accepts JPG, PNG, WebP up to 10 MB (the product's file rule). Too big or a wrong type → the same U3 line.

## 6. An archived form in the editor
See `forms-archive` E3.

## States
Unchanged otherwise (14 Dec: ES1–ES4, AI open Z08-…-ai).

## Words
`words.md`.

## Changes to SPEC
None.

15 Dec corrections built: the category pill and its menu, the archived badge (the product's `StatusBadge` "archived") with Unarchive in Send's place, the strip order, the picture's drop area. **Differs:** the uploading state is a spinner with the file's name, as the spec says, not the progress bar of the measurements.
