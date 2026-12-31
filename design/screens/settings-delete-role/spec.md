---
status: built
screen: settings-delete-role
owner: Ulia (design) · drawn with Claude
updated: 2026-12-31
---

# Delete role

## What it is for
Somebody deleting a role sees who loses it, and that it can't be taken back.

## Where it lives
Settings › Roles and access › a role's ⋯ › Delete role, and the row's ⋯ in the list. Who can delete a role doesn't change.

## Layout
The approved archive-role window (`settings-archive-delete`, A10), with other words and a red button. 480 wide, radius 24, padding 32, title 20/28 600, text 15/22 `--text-secondary`, Cancel · Delete role on the right.

These lines of today's window go: "What this affects", the "0 people" line, "Who: …", "would be left with All employees only", the assignment rule line, "Nobody is notified…", and the paragraph about archiving instead.

## States
| State | Text |
|---|---|
| People have it | 6 people lose this role and what it lets them do. This can’t be undone. (RL1) |
| One person | 1 person loses this role and what it lets them do. This can’t be undone. |
| Nobody has it | It’s deleted and can’t be undone |
| Counting | Cancel and the title at once; "Checking what depends on this role…", as today |
| Couldn't count | People who have this role lose it and what it lets them do. This can’t be undone. |
| A long name | wraps to a second line, never cut |
| No permission | no Delete role in the menu |

An archived role has the same window. No advice to archive.

## Actions
| Action | What happens | Confirms? |
|---|---|---|
| Delete role | the role goes, the list opens; toast "{name} deleted" | this is the question |
| Cancel, ×, click outside | closes | no |

## Words
Delete {name}? · the lines above · Cancel · Delete role · {name} deleted

## Changes to SPEC
None.

## New components
None.

## Frames
Drawn at 1710 × 1112. Every element is measured. Measurements win over the picture; this spec wins over the export. The sidebar, the AI tab and the page around the change are the approved ones and are not part of it.

- `RL1-DeleteRole`: picture `images/RL1-DeleteRole.png` (2×: `../../renders-2x/settings-delete-role/RL1-DeleteRole@2x.png`), page `export/RL1-DeleteRole.html`, values `../../measurements/settings-delete-role/RL1-DeleteRole.md`.

## Built
- **Where to see it:** Settings › Roles and access › a role's ⋯ › Delete role. Code: `components/modules/settings/modules/roles/dialogs/DeleteRoleModal/`.
- **Differs from the design:** the window keeps today's width (the new sizes wait for an answer). The assignment-rules line shows while a rule gives the role, since whether it goes waits for an answer. One line this spec does not name also stays: groups of an identity provider that give the role.
- **Images of the real screen:** none yet.
