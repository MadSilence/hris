---
status: built
screen: no Templates page in Settings
owner: Ulia
updated: 2026-12-31
---

# No separate Templates page in Settings

**Decided and approved by Ulia, 31 Dec (Done).** The frames are TP1-FieldsAdded (board "noddo · Settings" › Organization) and TP2-RoleAlreadyYours (› Security).

## Decision
Templates live inside the feature they belong to. Settings has no Templates page of its own.

| Kind | Where it lives |
|---|---|
| Field sets (profile sections and fields) | Settings › Profile fields › the "Templates" button and its window (PM1, PM1b, approved 21 Dec) |
| Roles | Roles and access › Add role → the New role window (`1-roles-and-access`, frame 34) |
| Onboarding checklists | Lifecycle › Templates tab (approved 10 Dec) |
| Review forms | Reviews › adding a review form (to be checked against the Reviews board before it's built) |

## Tasks
- Remove the page Settings › General › Templates (`/settings/general/templates` and `/settings/general/templates/[key]`) and its item on the Settings home.
- Keep the templates themselves and applying them: each kind is offered inside its feature, as in the table.
- Links that open the catalogue with `?kind=` (for example from Profile fields) open that feature's own templates window instead.
- **No template versions in the interface.** Applying a template makes a copy that belongs to the company and isn't linked back. Nothing says "v4 available" or "Applied v3 · date". noddo improves templates quietly, and whoever starts from one later gets the current one.
- **No "Name taken" screen.** The preview with "Skip" / "Create as … (template)" goes. Instead:
  - **Profile fields (TP1).** A field the profile already has stays in the Templates window, greyed, with a tick in place of the checkbox and "Added" in the last column. It can't be picked again.
  - **Roles (TP2).** A template whose name the company already has is not shown a second time. The company's role stands in the list as "Your role". Starting from it makes a copy named "{name} (copy)".

---

## Built
- **Where to see it:** Settings has no *Templates* item; Settings › Profile fields › *Templates*, with a field the profile already has.
- **Differs from the design:** TP2 is not met: noddo ships one role template, Manager, which every company starts with, so the New role window has only the company's own roles.
- **Not seen running yet.**
