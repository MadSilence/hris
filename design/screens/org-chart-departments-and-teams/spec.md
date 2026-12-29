---
status: built
screen: org-chart-departments-and-teams
owner: Ulia
updated: 2026-12-22
---

# Org chart — find my department, edit mode, show a team

Added 2026-12-22 — approved by Ulia (every frame here has a green Done on board "noddo · Settings").

## What it is for
Changes to the org chart decided with Settings: find your own department, edit departments right in the chart, and light up a team.

## Where it lives
Organization › org chart (Departments view and People view).

## Layout
- Departments view: **Find my department** (OC1) — like People's Find me; it scrolls to and marks the person's department (OC2).
- Edit mode in the Departments view (OC3, OC3b): drop a department on another to nest it inside.
- People view: **Show a team** (OT2b) — pick a team and its people light up wherever they sit, the rest fades (OT2). The button is not shown when the company has no teams. Teams are not a tree.
- The view switch (People / Departments) sits on the left, right of the tool rail.



## States
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/org-chart/`, every element measured in `../../measurements/org-chart/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| OC1-DeptFind | 1 · Departments — Find my department | `images/OC1-DeptFind.png` |
| OC2-DeptFound | 2 · Your department found and marked | `images/OC2-DeptFound.png` |
| OC3-DeptEdit | 3 · Editing — Design dropped on Go-to-Market goes inside it | `images/OC3-DeptEdit.png` |
| OC3b-DeptDropped | 6 · After the drop — Design now sits inside Go-to-Market | `images/OC3b-DeptDropped.png` |
| OT2-TeamHighlight | 2 · People view, a team picked — its people light up wherever they sit, the rest fades | `images/OT2-TeamHighlight.png` |
| OT2b-TeamPicker | 2 · “Show a team” opened — the button is not shown when the company has no teams | `images/OT2b-TeamPicker.png` |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Find my department | Departments view | scrolls and marks it | no |
| Show a team | People view | picker; picking highlights its members | no |

## Words
Every string of every frame: `words.md` (English, sentence case, as drawn). Reuse them word for word.

## Values
All values are in `measurements/` with their tokens; the spec wins over the export, measurements win over pictures. Frames are drawn at 1710×1112 (MacBook Air 15); tall frames are whole pages.

## Changes to SPEC
None.

## Open questions
None.

## Note on the sidebar in the pictures
The sidebar in these frames is a stand-in: build with the product's real sidebar and its current order (Organization · Calendar · Attendance · Company hub · Documents · Lifecycle · Salary · Reviews · Forms · Reports · Agents & flows).

---

## Built
Laid over the frames at 1710 × 1112 in the main states and windows; 1470 × 956, loading, error and the AI panel not compared. Differences from the frames:
- The line under a shown team says only its name, its people and their departments; nothing about folded branches.
- The team page opens the chart with the team shown (`?team=`).
