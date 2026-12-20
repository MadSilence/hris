---
status: built
screen: forms-page
owner: Ulia
updated: 2026-12-15
---

# Forms page

## What it is for
An admin keeps the company's forms here: finds one, opens it in the editor, sends it, or adds a new one. The second tab, Sent, is its own spec (`forms-sent`).

## Where it lives
Sidebar › **Forms**, after Documents (icon `Task01Icon`). Seen by people whose role has the Forms resource (see `TASKS-forms.md` § Access). Anyone else who opens the address gets the product's no-access screen (K5).

## Layout
Top to bottom (exact values: `measurements/forms-page/M2-Forms-icon-colour-white-tile.md`):
1. **Page header**: title "Forms", primary button **Add form** (`Add01Icon`) top-right.
2. **Tabs** (the product's tab track): Forms {n} · Sent {n}.
3. **Search** ("Search forms") and **category chips**: All · Onboarding · Offboarding · Feedback · Requests · Events · Personal. One chip is on at a time.
4. **Groups by category**, in the chips' order. Group heading: the category name, the count, and on the right "All {n} forms ›" when the category has more than 8 forms. A group shows at most 8 cards (two rows of four), A–Z. "All {n} forms" turns on that category's chip (M4) — there is no separate category page.
5. **Form card** (new component `form-card`): white, radius and shadow as measured, the form's icon in the form's colour on a white bordered tile, the name (one line, ellipsis, full name in `title`), then two lines: "{n} questions" and "Sent {n} times" / "Not sent yet". Hover shows ⋯ top-right.

With one category chosen (M4) the page shows only that group, all its cards, no "All N forms" link.

## States
| State | What the reader sees | Image |
|---|---|---|
| Loading | Skeleton cards in the groups' places | K3 |
| Empty (nothing yet) | Does not exist: a company starts with ready forms (see `TASKS-forms.md` § Starter forms) | — |
| No results | Illustration "no results", "No forms match “{query}”", "Try another word, or check the spelling." | K2 |
| Error | The product's page error, as `forms-answers` AS2 with "We couldn’t load the forms" | — |
| No permission | "Not available to you" / "Ask an admin of your company for access." / Go to home | K5 |
| Normal | Groups of cards | M2 |
| One category | That category's cards only | M4 |
| Long content | Names cut with an ellipsis on one line; cards keep their size | K4 |
| noddo AI open | The page narrows, cards re-flow to fewer columns; rule: board "Automation screens" S0/S0b | M2-…-ai |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Add form | Header | Opens the editor with a new form (`forms-editor` Z01) | No |
| Open a form | Click on a card | Opens the editor | No |
| Send | Card ⋯ | Opens the Send window (`forms-send`) over this page | No |
| Edit | Card ⋯ | Opens the editor | No |
| Duplicate | Card ⋯ | The product's duplicate confirm (rules/ACTIONS_AND_MENUS § 7), name "{name} (copy)" | Yes |
| Delete | Card ⋯ | Confirm, 440 wide (D1): "Delete “{name}”?" / "It leaves the Forms page. What was already sent stays in Sent, with the answers." / **Keep it** · **Delete form** (red fill). The form is removed; its sendings and their answers stay in Sent and on profiles | Yes |
| Search | Search box | Filters cards by name as you type, across categories | No |
| Category chip | Chips | Shows that category only | No |

## Words
See `words.md`. Counts: "1 question" / "{n} questions"; "Sent 1 time" / "Sent {n} times"; "Not sent yet"; "All {n} forms".

## Values
- Card grid: 4 columns at 1710, gap and sizes in the measurements. Cards never stretch: on wider windows the grid keeps its column width.
- Card icon tile: white, 1 px border `--gray-100`, the icon in the form's colour (see `CHANGES-TO-SPEC.md` § 1).

## Changes to SPEC
`CHANGES-TO-SPEC.md` § 1 (form colours), § 5 (form icons).

## New components
`form-card` — `components/form-card.md`. Also used nowhere else yet.

## Open questions
None.

---

## Built
Built 15 Dec, walked in the app.
- **Where to see it:** Sidebar › Forms. Code: `components/modules/forms/page/`.
- **Differs from the design:** the search box says "Search in forms", as every search in the product names what it
  searches. Duplicate asks first, naming the copy, then opens it in the editor.
- **Images of the real screen:** in `built/`: Forms, K1, K2 at 1470 and 1710, on the sample company.

---

# 15 Dec 2026 — Forms page — changes to the 14 Dec spec

Added 15 Dec 2026 — approved by Ulia (board "Forms", page "★ New — for review"). This folder **replaces the same-named frames** of `forms-page` in the 14 Dec Forms package (M2, M4, K1, K4, M2-…-ai). K2, K3, K5 are unchanged. The rest of the 14 Dec spec stays.


## What changed
1. **Card: the icon stands at the top**, level with the form's name (`.nq-c` aligns to the start, not the centre).
2. **Card: one line under the name** — "{n} questions · Sent {n} times" (or "{n} questions · Not sent yet"). Inter 13/18, `--text-tertiary`; the dot "·" sits in a 13-wide gap between the two parts.
3. **Narrow card** (for example with noddo AI open, M2-…-ai): when the line does not fit, it becomes **two lines with no dot** — first "{n} questions", then "Sent {n} times". Each part never breaks inside itself.
4. **Card menu**: Send · Edit · Duplicate · Archive, and Delete (red, under a divider) only for a form nobody has answered. Archive is an ordinary item, no divider before it. See `forms-archive`.
5. **"Archived {n}"** appears at the right end of the search-and-chips row as soon as one form is archived. See `forms-archive`.
6. This applies to the Forms page cards only. The cards on the profile's Forms tab stay as they are.

## States
Unchanged from 14 Dec, plus the archived view (`forms-archive`).

## Words
`words.md`. New: "{n} questions · Sent {n} times" on one line; "Archive".

## Changes to SPEC
None.

15 Dec corrections built: the card (icon top, one line, two when narrow), the menu by the rule (Delete only for a form nobody answered), "No category" last, Add form keeping the category chip in the URL.
