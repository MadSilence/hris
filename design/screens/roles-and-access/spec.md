---
status: built
screen: roles-and-access (UX review, module 1)
owner: Ulia
updated: 2026-12-31
---

# Roles and access — what changes after the module 1 review

**Added 31 Dec 2026 — approved by Ulia.** Every frame below has a green Done on its board. The full audit, with every finding and its severity, is `../UX-REVIEW-MODULE-1-ACCESS.md`. This spec covers the four drawn changes. Build fixes that need no drawing are in `FIXES.md` § B.

| Frame | Board › page | Size | Finding |
|---|---|---|---|
| AU2-LegendFoot (27) | noddo · Settings › ★ New · for review | 1710×1112 | AC-2: the key |
| AU5-ChosenPeople (30) | same | 1710×1112 | AC-4: "Chosen people" |
| AU7-EveryoneFolded (32) | same | 1710×1112 | AC-16: a role shows what it adds |
| NR1-NewRoleLikeFlows (34) | same | 1710×1112 | AC-1: the New role window |
| DM1-EmployeeCard (35) | same | 1710×1112 | AC-19: the demo card for an employee |

## How the three role-page frames fit together
The three role-page frames each show one decision. Build the role page with all three at once:
- the key at the **bottom** of the sheet, as in 27 (AU2);
- the last column called **Chosen people**, as in 30 (AU5). Frame 27 and frame 32 still say "Other" there: build "Chosen people" everywhere;
- what everyone has, **folded**, as in 32 (AU7).

Frame 30 shows the key under the search. That placement came from option 26, which was rejected: do not build it. The key goes at the bottom, as in 27.

### Bottom of the sheet (27 + 32)
- Left: the key. Right: the count.
- When the role has things from All employees, the folded row "What everyone has · {n}" sits above this line.
- The count reads:
  - for a role with nothing folded: "{n} of 37 things" (27);
  - for a role with a folded row: "{n} of 37 things, plus what everyone has. Everything else: no access." (32).
- The key's four swatches use the same boxes as the grid:

| Swatch | Label |
|---|---|
| grey fill | What everyone has |
| `--accent-muted` fill, accent border | What {Role} adds |
| white, `--border` | Click to give more |
| white, dashed `--border` | Chosen people |

- {Role} is the role's name: "What Manager adds", "What Team lead adds".

### What everyone has, folded (AC-16, 32)
- **Rows.** "What {Role} can do" lists only the rows where this role adds something. For Team lead that is Time off and Attendance (Sees on Teams they lead).
- **The folded row.** Every right the role only has because everyone has it (All employees) goes into one row: chevron-down · "What everyone has" · grey count. A click unfolds those rows in place, in their grey boxes, and the chevron turns up.
- **Everything.** The "Everything" switch still shows every row, unfolded.
- **Where it shows.** The folded row is only there when the role has something from All employees. All employees itself has no folded row.

### Chosen people (AC-4, 30)
- **Name.** The column header is "Chosen people", everywhere. The header icon stays.
- **Same column elsewhere.** The same name is used in Compare, in the cell window's title ("{Row}: chosen people") and in noddo AI answers.
- **Cell.** The cell is still the dashed box. Filled, it shows the condition: "Requests · Vilnius".

## New role window (AC-1, 34)
It opens from Roles › Add role. It is built like every other "create" window in noddo: New agent or flow (Agents & flows, AG2-N1) and New report. Same sizes, same parts, same classes. Measurements: `measurements/NR1-NewRoleLikeFlows.*`.

### Parts, top to bottom
1. **Header.** Title "New role", × on the right. There is no Cancel: × and a click outside close it.
2. **The AI field.**
   - Label: "Describe what this role does".
   - The noddo AI field: text, + · the hint "noddo AI drafts the access. You check it before saving" · mic · "Draft with AI".
   - It works like Draft with AI in New agent or flow: noddo AI drafts the role, and the new role's page opens with the AI panel and the draft to check.
   - Pressed with nothing typed: "Write a few words first" under the field (Q-162.10).
   - The sample text in the frame is an example of what a person types. It is not a placeholder.
3. **"Or start from a role or template".** A heading with a hairline to its right.
4. **Chips.** All (selected, light chip) · Your roles · Managers · Finance · IT · People.
5. **The cards.** Three per row. The list scrolls inside the window and fades at the bottom, as in New agent or flow.
   - **The company's own roles come first, then the templates.**
   - **An own role's card.** Top left: "Your role" in the accent text colour, 500. Top right: the count in grey ("4 people", which counts active people only). Then the role's name, then two lines with icons. Those two lines are the first two things the role gives, in the role page's words: Sees · Changes · Approves · Requests. Icons: `ViewIcon` for sees, `PencilEdit02Icon` for changes, `CheckmarkCircle02Icon` for approves.
   - **Which own roles show.** Every role the company has, except System owner.
   - **A template's card.** The category in grey, its name, two lines with icons.
   - **Duplicates.** A template with the same name as one of the company's roles is left out (Manager in the frame).
6. **Footer.** Hairline, then "Start from scratch" on the right.

### What happens
- **An own role or a template.** A click creates a copy named "{Name} (copy)" (as decided in NO-TEMPLATES, frame TP2) and opens its page on Access. The name is edited there, in the page title. The toast is "Role created". *(proposed)*
- **Start from scratch.** It creates "New role" with All employees only, and opens its page. *(proposed)*
- **Templates.** The ones on the board are examples. Ulia writes the real ones later, with noddo's other templates (Q-162.1). Until then the build shows the company's own roles and the templates it has.
- **Nothing found.** With a chip on that has nothing: "No {chip} templates yet", centred in the card area. *(proposed)*

## Demo card for an employee (AC-19, 35)
- **For an employee.** Anybody who cannot go live sees the sidebar demo card with only "This is a demo company with sample people." No trial days, no Go live.
- **For the System owner.** The card stays as built (DB4).

## Words
Every string on each frame is in `words.md`. The strings this spec adds that are not on a frame. Those marked *(proposed)* above are Claude's and were not reviewed by Ulia; tell her if one doesn't fit:
- Role created
- {Name} (copy)
- New role
- Write a few words first
- No {chip} templates yet
- {Row}: chosen people

## Changes to SPEC
None. Every value comes from the approved frames: the role page RK01, the create window AG2-N1 and the sidebar DB4.

## Built
- **Where to see it:** Settings › Roles and access. Code: `components/modules/settings/modules/roles/` (`page/` is a role's page, `NewRoleDialog.tsx` the window).
- **Draft with AI** opens the panel with the words; noddo AI answers with a card, and *Open* on it opens the new role's page unsaved, on Access. Nothing exists until
  *Save*. The page is not opened by itself: the person sees in the chat what was drafted first. A page of a draft that was reloaded says that the draft is gone.
- **A drafted role covers Access only.** Profile fields come with a copy of a role, or are set after it is saved.
- **The New role window** has no templates until their texts come, and Manager is left out as one of the company's roles: the chips are *All* and *Your roles*.
