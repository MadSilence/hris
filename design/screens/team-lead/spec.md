# Team lead — built-in role and the row on the profile

status: built
answers: Q-116.2, Q-116.3 (`1-answers/ANSWERS-2026-12-22.md`)
approved by Ulia: 23 Dec 2026
frames: M1-AlsoReportsTo, M2-TeamLeadRole — drawn at 1710 × 1112

## What it is for
In a matrix structure the person who leads someone day to day is not always their line manager. Whoever is set as a team's Lead gets the built-in role Team lead, with rights over that team's people.

## Where it lives
Settings › Roles and access (the built-in roles list) and Person profile › Personal info › Employment.

## What to build

- Built-in role **Team lead**, "From teams", "Sees and approves for the people in the teams they lead". It sits under Manager ("From reporting lines", "Sees and approves for their direct reports" — kept as is) in the roles list (M2).
- Whoever is a team's Lead gets it automatically; it goes when they stop being Lead.
- Employment shows a **Team lead** row under Manager: avatar, name, and the team name next to it. One lead per team; a person in two teams shows two leads (M1).
- The file name M1-AlsoReportsTo is kept from the board; the frame shows the Team lead row.

## Layout and values
Every element of every frame is measured: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name.

- `M1-AlsoReportsTo` — picture `images/M1-AlsoReportsTo.png` (2×: `../../renders-2x/team-lead/M1-AlsoReportsTo@2x.png`), page `export/M1-AlsoReportsTo.html`, values `../../measurements/team-lead/M1-AlsoReportsTo.md`.
- `M2-TeamLeadRole` — picture `images/M2-TeamLeadRole.png` (2×: `../../renders-2x/team-lead/M2-TeamLeadRole@2x.png`), page `export/M2-TeamLeadRole.html`, values `../../measurements/team-lead/M2-TeamLeadRole.md`.

The measurements win over the picture; this spec wins over the export. Sidebar, AI tab and page shell are the approved ones (`DESIGN_SYSTEM.md` § 5) and are not part of this change.

## States
Loading, empty, error and no permission are those of the approved screen this changes; they don't change. No team or a team with no Lead: no Team lead row.

## Actions
A lead's name opens their profile.

## Words
Product copy, sentence case, US spelling. `{…}` is data. Names, dates and numbers in the frames are sample data (all strings of the frames: `words.md`).

- Team lead
- From teams
- Sees and approves for the people in the teams they lead
- Manager
- From reporting lines
- Sees and approves for their direct reports

## Components
Existing: role row in Roles and access, person row in Employment.

## Changes to SPEC
None.

## Needs from the backend
Task: the Team lead built-in role, given from a team's Lead, with see/approve rights over that team's people. Profile needs each team's lead.

## Built
- **Where:** the role — Settings › Roles and access (`components/modules/settings/modules/roles`); the row — a profile's
  Personal info › Employment (`profile/components/PersonalInfoContainer`); the approver — a time off policy's approval steps.
- **"Approves" comes from the policy.** The role reads its teams' time off and attendance; a request reaches the lead
  when the policy names "Team lead" as an approver. For a person in two teams both leads are asked, and the request is approved after the second.
- **On this role's page the "Team" column means the teams they lead**, not every team they are in.
- **Differs from the design:** the lead's own profile does not name them as their own team lead. The row is shown to
  whoever may see the person's teams.
- **Laid over its frames** at 1710 × 1112; 1470 × 956 not compared.
