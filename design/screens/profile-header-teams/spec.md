---
status: built
screen: profile-header-teams
owner: Ulia
updated: 2026-12-16
---

# Profile header — a person in several teams

Added 16 Dec 2026 — approved by Ulia (board "noddo · Profile", page "Public profile", UV3, green "Done"). A change to the **built profile header on every profile tab**.

## What it is for
A person can be in several teams (Team is a MANY field). The header fact must not get long or cut names.

## Where it lives
The profile header, the "Team" fact (between Manager and With us), on every tab.

## Layout (UV3)
- One team: unchanged — label "Team", value the team name.
- Two or more teams: label **"Teams"**, value **"{n} teams"** ("3 teams"). Pointing at it (and keyboard focus) opens the **light tooltip** (DESIGN_SYSTEM § 7) under it with every team, one per line, in the person's order.
- Same icon as now (`UserMultiple` in its tile).
- On the Public profile the card lists all teams after the job, and Works with shows each team as its own group (see page spec).

## States
| State | What the reader sees | Image |
|---|---|---|
| Normal, one team | as built | |
| Several teams | "3 teams" + tooltip | images/UV3-TeamsCount.png |
| No team | the fact is not shown (as built) | |
| Long team names | only in the tooltip; it wraps at its max width | |
| Loading / error / no permission | as the profile | |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Hover / focus "{n} teams" | header | tooltip with all teams | no |

## Words
Team · Teams · {n} teams.

## Values
Measured: `../../measurements/profile-header-teams/`. Component: `../../components/teams-tooltip`. Tooltip = light tooltip, DESIGN_SYSTEM § 7.

## Changes to SPEC
None.

## New components
None.

## Open questions
None.

## Built
In the profile's header and on the business card. Nobody in the sample company is in several teams, so UV3 is checked by tests only.

- **Images of the real screen:** none — it needs a person in two teams.
