# Roles and access — the access model (Ulia, 22 Dec 2026)

Tasks for Petya, all decided. The screens are in `screens/settings-roles/`; frame **RK02d (4d)** lists every row, its levels and what each level lets people do — build the menus from it.

## RR-1 · Nobody gives more than they have (security — fix first)
- System owners can do anything.
- Anyone else with Manages on Roles and access can change only roles that sit **below** them: a role whose every right is inside their own rights. They can't give any role or person more than they have, and can't change the role they are in.
- Groups pushed by the identity provider follow the same rule (System owner, Admin and the default role are never given by a group — as today).

## RR-2 · Log in as someone else (security — fix first)
- Nobody can log in as someone who has more rights than they have.
- Out of the box only System owners and Admins have it; off in every other role.

## RR-3 · The rows (37) and the code
Groups and rows: People (Profiles, Documents, Notes, Salary) · Time (Time off, Company calendar, Attendance) · Lifecycle (Processes, Templates) · Reviews (Review cycles and forms, Review results) · Forms (Forms, Form answers) · Company hub (Company news, Handbook) · Company (Departments, Teams, Offices, Legal entities, Public holidays, Job catalog, Reports) · Admin (Company settings, Profile fields, Time off policies, Roles and access, Document categories, Document templates, Agents and flows, Logs, Billing, Single sign-on, Integrations, Outside AI clients, Assistant, Log in as someone else, Mute notifications).
One row may stand for several codes — set them together:
| Row | Codes |
|---|---|
| Public holidays | ORG.PUBLIC_HOLIDAY_CALENDAR + ORG.PUBLIC_HOLIDAY_TEMPLATE (templates = the country lists you pick from) |
| Job catalog | JOBS.FAMILY + JOBS.LEVEL_GROUP + JOBS.LEVEL + JOBS.TITLE |
| Review cycles and forms | REVIEWS.CYCLE + REVIEWS.FORM |
| Form answers | FORMS.ANSWERS + PEOPLE.FORMS (per person, by column) |
| Templates (Lifecycle) | PEOPLE.LIFECYCLE_TEMPLATES |
| Attendance | Own column → PEOPLE.ATTENDANCE EDIT; other columns' "Logs time" → PEOPLE.ATTENDANCE_FOR_OTHERS EDIT (no separate checkbox) |
| Company news / Handbook | HUB.NEWS / HUB.HANDBOOK — see `HUB-RIGHTS.md` (HUB.CONTENT goes) |
| Mute notifications | the six NOTIFICATION.* codes as six checkboxes (add NOTIFICATION.SYSTEM to the frontend registry — it has words but no entry) |

## RR-4 · Levels
- **Whoever can make something can also change and delete what they made. Manages = everyone's, plus the settings.**
- Two levels (Sees / Manages) where EDIT vs MANAGE meant nothing to people: Departments, Teams, Offices, Legal entities, Public holidays, Job catalog, Company settings, Profile fields, Time off policies, Roles and access, Lifecycle templates. Manages = EDIT + MANAGE.
- Time off: Sees · **Requests** (asks for time off for the people in that column, changes and cancels requests — EDIT) · Manages (adjusts balances). Approvers come from the time off policy, not from roles.
- Lifecycle processes: Sees · **Starts** (starts; closes and deletes the ones they started) · Manages (any process).
- Notes: Sees · Writes (writes, pins, makes tasks; changes and deletes their own) · **Manages — deletes any note** (add MANAGE to PEOPLE.NOTES).
- Forms: Sees · **Sends** (builds, sends, reminds, closes; deletes their own; sees the answers summary of their own forms, anonymous answers included) · Manages (anyone's forms and every summary). Named answers of particular people follow the "Form answers" row by column; anonymous answers never show by name.
- Reports: Sees · Creates (creates, shares, exports; changes and deletes their own) · Manages (anyone's reports; publishes outside the company).
- Review cycles and forms: Sees (who has written, never what) · Runs (makes forms and cycles, launches, reminds; deletes their own) · Manages (anyone's, archives).
- Documents: Sees · Changes (uploads; renames and deletes what they uploaded) · Manages (deletes any, makes folders).
- Profiles · Manages: removes people; **adds people only in the Whole company column**.
- Moving a person between departments / teams is **Profiles · Changes** only (their Department / Team fields). Departments / Teams · Manages is the structure (add, rename, delete, nest).

## RR-5 · The Own column shows only what makes sense
- Salary: Sees only. Time off: **no Own column** — everyone with a policy assigned always requests and sees their own (not a permission). Profiles: no Manages, no Blocks. Notes: no Own column.

## RR-6 · Always true, whatever the role says
- An approver from a time off policy always sees the request they approve.
- A flow does only what its author may do; if the author loses a right the flow uses, the flow **pauses** and the author gets a notification.

## RR-7 · Other people (frames 9, 9c, 9d)
- Every level is the product's condition builder (field · condition · value · ×, "and", "Add a condition") + "{n} people · See who" or "Nobody else". One short line under the title: "Anyone beyond the boxes in the row."
- "Their office" / "Their legal entity" are the **first value** of the Office / Legal entity field (hint "Where each person with this role works"), combinable with real offices — MY_OFFICE / MY_LEGAL_ENTITY; the rest is CUSTOM. The value field is its own search.
- The condition shows the product's words: "is" for any-of, "+ sub-units" for including sub-units.

## Open for Petya
- The screen always sends the lower actions with the higher one. Does any meaningful combination break?
