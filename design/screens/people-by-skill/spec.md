---
status: built
screen: people-by-skill
owner: Ulia
updated: 2026-12-16
---

# Finding people by skill — People list filter + Search "Skills" group

Added 16 Dec 2026 — approved by Ulia (board "noddo · Profile", page "Public profile": US1, UZ5, green "Done").

## What it is for
"Who here is good at Figma?" — three ways in, one result: Organization › People filtered by the skill.

## Where it lives
1. Clicking a skill tag on any Public profile.
2. Search (⌘K): the new group **"Skills"** (UZ5).
3. Organization › People › Filter › Skills, by hand (the existing filter on fields).
All three open Organization › People with the filter "Skills: {skill}".

## Layout
### US1 — Organization › People with the filter
- The built People page, unchanged, with the filter pill "Skills · Figma" (the built Filter pill, DESIGN_SYSTEM § 7) and "Clear all".
- With a Skills filter on, the table gets a **Skills column** after Team: the matching skill first, as a tinted tag (accent-subtle fill, `--accent-text`), then the person's other skills as plain tags; the cell keeps one line and the rest of the tags stay hidden (no "+N"). The column goes away when the filter is cleared (unless the person added it in Columns).
- Everything else (views, Search, Group, Columns, rows) as built.

### UZ5 — Search (⌘K) "Skills" group
- The Search window exactly as built (560, radius 20, shadow-3), with one new group **"Skills"**, right after **People**.
- Row = the same shape as a Departments row: skill name on the left (14/20), a small grey fact on the right (12/16 `--text-tertiary`): "{n} people" / "1 person". Highlighted row `--accent-subtle`.
- Picking a row opens Organization › People with "Skills: {skill}".
- Matching ignores case ("figma" finds "Figma").
- The dialog's description for screen readers: "Search people, skills, teams, offices, jobs, policies and pages."

## States
| State | What the reader sees | Image |
|---|---|---|
| Loading | the built People table loading | |
| Empty / No results | the built People "no results" state with the filter on (a skill nobody has any more) | |
| Error | built People error | |
| No permission | as the built People page; Search shows only what the reader may open | |
| Normal | US1, UZ5 | images/US1-SkillPeople.png, images/UZ5-SearchSkill.png |
| Long content | many skills: the cell stays one line, the matching skill always first | |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Skill tag | Public profile | People with "Skills: {skill}" | no |
| Skills row | Search | the same | no |
| × on the filter pill / Clear all | People | removes the filter, the Skills column goes | no |

## Words
`words.md`. New copy: Skills · {n} people / 1 person · Skills · {skill} (filter pill) · Search people, skills, teams, offices, jobs, policies and pages. (screen readers).

## Values
Measured: `../../measurements/people-by-skill/`. Components: `../../components/` (skills-filter-chip, search-skills).

## Changes to SPEC
None.

## New components
None (built table, Filter pill, Search rows).

## Open questions
None.

## Tasks for the code
- Search: a Skills result source (skill name + people count), placed after People.
- People list: the Skills column appears with a Skills filter; matching skill first.
- Not in this package: the Settings place where an admin merges and renames skills (not drawn yet).

## Built
The People list with a Skills filter, and Skills in Search, laid over US1 and UZ5. What differs:

- The list opens on people who work here, as every People list; *Show joining and inactive* brings the others.

- The side margin is the app's 48, not 32, so the tabs start 16 further in and the pill sits higher and further left; field borders, the status badge's icon and weight, and the date icon on the left are the kit's.
