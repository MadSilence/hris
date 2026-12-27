---
status: ready
screen: settings-fixes-2026-12-26
owner: Ulia
updated: 2026-12-26
---

# Settings — screens approved 26 Dec

**Added 26 Dec 2026, approved by Ulia.**

These are five fixes to Settings screens that are already built. They come from the live check of 25–26 Dec. Each frame has a green Done sticky on the board "noddo · Settings": DB4 is on the page "Demo banner", and SG1c, SG2a, JC2 and ONF2 are on the page "★ New · for review".

- Frames are 1710×1112.
- The sidebar in the pictures is the board's copy; build the sidebar as shipped.
- Measurements win over pictures, and this spec wins over the export.

---

## DB4-SidebarBottom — the demo banner becomes a sidebar card (FIXES DB-1)

### What it is for
In a demo company, people still need to know it is a demo, how long the trial lasts and how to go live. The top bar did this but took 57 px from every page and added a scroll. The card takes none.

### Where it lives
At the bottom of the sidebar, 8 above Settings, on every page, for everyone in a demo company. A live company never shows it.

### Layout
- The card: white `--surface-card`, 1px `--border-divider`, radius `--radius-popover` (10), padding 12.
- Row 1: a rocket icon (`Rocket01Icon` 16, `--accent-text`) and "This is a demo company with sample people." in 13/18 `--text-primary`.
- Row 2: "{n} days left in the trial." in 13/18 `--text-tertiary`.
- Row 3: "Go live", 13/18 500 `--accent-text`, followed by `ArrowRightIcon` 14.
- There is **no top bar** in a demo any more.
- The "Viewing as {name}" bar stays on top as it is. See FIXES DB-1 for the shell fix.

### States
| State | What the reader sees | Image |
|---|---|---|
| Normal (demo company) | The card | DB4-SidebarBottom |
| Live company | No card | — |
| Loading, empty, no results, error, no permission | Not applicable: the card belongs to the sidebar | — |
| Long content | No names in the card; the text wraps inside it | — |

### Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Go live | card | Opens Settings › Subscription | No |

### Words
| Where | Text |
|---|---|
| Card | This is a demo company with sample people. |
| Card | {n} days left in the trial. |
| Link | Go live |

The card holds two sentences together, so both keep their periods.

### Values
All values are in `components/demo-card.md`. The sidebar is left out of `measurements/`.

---

## SG1c-GroupHint — Group of fields set apart in the type menu (SL-U1)

### What it is for
"Group of fields" is not a plain type: it holds fields that repeat. Placed among the plain types, it read as one of them.

### Where it lives
Settings › Profile fields › add or change a field › the type menu (PF2a). Admins with the Profile fields right.

### Layout
- The type grid stays as on PF2a, in three columns.
- Group of fields leaves the grid. It sits alone on the last row of the menu, set apart by extra space (gaps are in the measurements).
- The hint "Fields that repeat, like Emergency contact" sits to the right of its name: 12/16 `--text-tertiary`.

### States
| State | What the reader sees | Image |
|---|---|---|
| Normal | The menu open, Date picked | SG1c-GroupHint |
| All other states | Unchanged from PF2a | — |

### Actions
Picking Group of fields works as built.

### Words
| Where | Text |
|---|---|
| Hint | Fields that repeat, like Emergency contact |
| Save row on the page | You have unsaved changes · Save |

---

## SG2a-TwoButtons — "Save your changes?" (SL-U2)

### What it is for
It opens when someone leaves a page with unsaved changes. It had three buttons in one line in a small window; now it has two.

### Where it lives
On every page with the floating save bar: Roles and access, Profile fields and editing a profile.

### Layout
- A centred dialog (the existing Dialog, as on DR9).
- A title and one line of text.
- In the footer, on the right: secondary "Don't save" and primary "Save".
- **No "Keep editing".** The × in the corner, Esc and a click outside close the dialog and keep the person on the page, with their changes.

### States
| State | What the reader sees | Image |
|---|---|---|
| Normal | The dialog over the Roles page | SG2a-TwoButtons |
| Saving | The nodding ring in Save (C03) | — |

### Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Save | footer | Saves, then leaves | No |
| Don't save | footer | Drops the changes and leaves | No |
| × / Esc / click outside | — | Stays on the page, with the changes | No |

### Words
| Where | Text |
|---|---|
| Title | Save your changes? |
| Text | You changed {thing}. Save the changes before you leave. — {thing} is what was changed, e.g. "Manager" |
| Buttons | Don't save · Save |

---

## JC2-EmptyOutline0 — Job catalog cells (SL-7, U-JC)

### What it is for
Each cell has to say plainly whether a level is not used by the role, used but empty, or held by people.

### Where it lives
Settings › Job catalog (JR1).

### Layout
For each role, one cell per level:
- **Level not used by the role:** an empty cell, with no dot and nothing in it.
- **Level used, nobody in it yet:** an outlined "0" pill. It is the same size as the count pills: white, 1px `--border-field`, `--text-secondary`.
- **Level with people:** the filled count pill, as now.

Everything else is as on JR1.

### States
| State | What the reader sees | Image |
|---|---|---|
| Normal | Role rows showing all three kinds of cell | JC2-EmptyOutline0 |
| Others | Unchanged from JR1 | — |

### Words
No new words.

---

## ONF2-TrailOnly — "Not found" said once (FIXES NF-1)

### What it is for
A person opens an item that no longer exists. They should learn that once and get back to the list.

### Where it lives
Every item page in Settings that can be missing: office, legal entity, department, team, role and holiday calendar. Anyone who can open that page sees this state.

### Layout
- **No page title**, as on the could-not-load state that Ulia approved on 17 Dec.
- The trail ends at the parent page, as a link: "Settings › Offices and legal entities". There is no crumb for the missing item.
- A centred empty state (the existing EmptyState):
  - the item's illustration, with its accent ring (the office here);
  - "{Thing} not found";
  - "It may have been deleted";
  - a secondary button, "Open {things}".

### States
| State | What the reader sees | Image |
|---|---|---|
| Not found | As drawn | ONF2-TrailOnly |

### Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Open offices | empty state | Opens the list (Offices and legal entities) | No |

### Words
| Where | Text |
|---|---|
| Title | Office not found · Legal entity not found · Department not found · Team not found · Role not found · Calendar not found |
| Line | It may have been deleted |
| Button | Open offices · Open legal entities · Open departments · Open teams · Open roles · Open calendars |

---

## Changes to SPEC
None.

## New components
None.

## Open questions
None.
