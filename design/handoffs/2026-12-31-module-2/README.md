# noddo: package for Petya, module 2, Deletion and archive

From Ulia (design), 31 Dec 2026. Comes after `noddo-for-petya-2026-12-31-final.zip` and replaces nothing in it. If you have an earlier `noddo-for-petya-2026-12-31-module-2.zip` (15 frames), this one replaces it.

## Read in this order
1. `FIXES.md`: what is broken, what differs, the new screens, the tasks for the backend.
2. `screens/<name>/spec.md`: one per new or changed screen, all `ready`.
3. `EVAL-RUN-MODULE-2.md` and `NODDO-AI-EVALS-MODULE-2.md`: how noddo AI answered, and the cases and grader rules to add to `NODDO-AI-EVALS.md` of the last package.
4. `UX-AUDIT-MODULE-2.md`: the whole audit.

## The 1:1 rule
A screenshot of the build at 1710 × 1112, sidebar open, light theme, 100% zoom, laid over the board picture shows no difference. Compare with `tools/overlay.html`. Then check that the layout holds at 1470 × 956 and 1440 × 932.
- Measurements win over pictures. The spec wins over the export, which is a reference picture and never a source of code.
- Names, dates and numbers on the frames are sample data.

## What's inside
| Folder | What |
|---|---|
| `screens/` | 19 frames in 8 folders: spec, words, page, picture |
| `measurements/` | every element of every frame, with tokens and Hugeicons names |
| `renders-2x/` | the frames at double size |
| `components/` | 13 crops with their values; open `index.html` |
| `live-pictures/` | the Delete folder window: as built and as approved (DA-17) |
| `icons.md`, `tokens.css`, `tokens.json` | icons used and the design tokens |

## Who decided what
Ulia approved every frame. She left RL1 and the toast after moving people to her Claude's judgment, and they are to be built.

**Marked (proposed)**: words and rules written by Ulia's Claude, not reviewed by her one by one. Build them as written:
- toasts "{name} restored", "{n} files restored", "{n} files deleted", "{title} moved to trash";
- in Delete role: the lines for one person, for nobody, and for when the count fails;
- the toasts for "Leave them without a department" and "Take them out of this team";
- in Deleting a task: who sees Delete, that nobody is told, and the line when it fails.

## Not in this package
- The new Manage hub › Posts design behind PT1. It comes with the Settings package; here it is only the Trash link.
