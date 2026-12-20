---
status: built
screen: public-profile-page
owner: Ulia
updated: 2026-12-16
---

# Profile › Public profile — the page

Added 16 Dec 2026 — approved by Ulia (board "noddo · Profile", page "Public profile", every frame with a green "Done"). Replaces the built Public profile tab completely.

## What it is for
The colleague-facing page: who this person is, how to reach them, what time it is for them, who they work with, what they are good at, which languages they speak, and their dates. Anyone in the company who may open profiles sees it; the person fills in their own.

## Where it lives
Profile › tab **Public profile** (first tab). Open to everyone in the company who may see people. No Edit button in the profile header on this tab — Edit is the bottom-right pill (as on Personal info), shown to the person themself and to whoever may edit profiles.

## Layout (UR1)
1. Profile header + tab track — built, unchanged, except several teams (see `../profile-header-teams/spec.md`).
2. **Stage** — 1320 max wide, centred, radius 32, fill = company accent at 5 % on white, padding 48 56, two columns 64 apart; soft accent rings in the background (decoration, as drawn).
   - **Business card** (left) 560 × 310, radius 24, padding 30 34, accent fill, shadow tinted with the accent; one large quiet ring cut by the corner (`--accent-muted` on the accent). On it, top to bottom:
     - the **preferred name** (never the legal first name when a preferred name exists), Inter Tight, white; after it the pronouns ("she/her", 13/18, white 70 %) and a small sound pill (`Volume02` + length "0:02") that plays the name recording; no pill when there is no recording;
     - "{Job} · {Team}" (two teams: "{Job} · {Team 1}, {Team 2}");
     - at the bottom: work email (`Mail`), phone (`Call02`), links (`Linkedin` for LinkedIn, the site's icon where Hugeicons has one — e.g. `Dribbble` — otherwise `Link01`) showing the handle.
     - No company logo, photo, initials, dots, sheen or glass.
   - **Right column**: About (15/22, up to 160 characters, up to four lines), then the time line: "14:32 in Vilnius" (600) and a small line under it "1 h ahead of you · works 9:00–17:30" (`--text-secondary`). Same time zone as the viewer: "Same time as you · works 9:00–17:30". The working hours come from the person's schedule (Attendance).
3. **Four columns** under the stage, one row, open (no cards), each with a heading (Section title):
   - **Works with** — "{Team} · {n} people", then teammates one under another (avatar 32, name 500, job `--text-secondary`), five people, then "See all {n}" (accent text) → Organization › People filtered by that team. With two or more teams, each team is its own group with its first two people. No manager here (the manager is in the header).
   - **Good at** — every skill as a tag (pill 30, 13/18 500, 1 px `--border-field`), wrapping down; never "+N more". Clicking a skill opens Organization › People with the filter "Skills: {skill}" (`../people-by-skill/spec.md`).
   - **Speaks** — one row per language: name 500, under it a five-segment bar (accent filled to the level) and the level name 13/18 `--text-secondary`. Levels (as on LinkedIn, the word "proficiency" left out): Elementary · Limited working · Professional working · Full professional · Native or bilingual. No flags.
   - **Dates** — round icon tile (36, accent tint) + label + value: Birthday "14 March" / "in 88 days" (`BirthdayCake`), At {Company} since "12 Jun 2023" / "3 years 5 months" (`Calendar03`). Birthday hidden by the person → not shown to others.
4. **Edit** pill bottom right (same component as Personal info) → `../public-profile-edit/spec.md`.

## Look: colour or light (UW1)
The card follows the **viewer's** Colour / Light choice (the same choice as on Home). Light: the card is white, ring in `--accent-muted`, name `--text-primary`, the job line `--accent-text`, contact icons `--icon-secondary`, softer shadow.

## Based in (UY7, UZ2)
- Not filled in → the time line is not shown at all (UY7).
- "Nomad" → in place of the city and time: a round icon tile (36, accent tint, `Globe02`), "Nomad" 600 and a small line "No fixed place"; no time is shown (UZ2).

## Inactive person (UX3)
Everything stays as it was (card with every contact, About, local time, skills, languages, birthday). Only: Works with is removed; the time line has no working hours ("14:32 in Vilnius" / "1 h ahead of you"); "At Acme" shows both dates and the length ("12 Jun 2023 – 31 Dec 2026" / "3 years 6 months"); no Edit; header chip "Inactive", header fact "Was with us".

## States
| State | What the reader sees | Image |
|---|---|---|
| Loading | UT2 — soft skeleton shapes in the same places (card, About lines, four columns); no Edit yet | images/UT2-Loading.png |
| Empty, own | US4 — the card shows what noddo knows (name, job · team, work email); in place of About one pale line "Tell people a little about you — what you do and what to ask you about." and the button "Fill in profile" (opens Edit); Good at and Speaks keep their place with "Add skills" / "Add languages" (accent text, `Add`) | images/US4-EmptyOwn.png |
| Empty, seen by others | US5 — empty parts are simply absent; nobody is asked to fill anything | images/US5-EmptyOthers.png |
| No results | — | |
| Error | UT3 — centred: something-broke illustration, "We couldn’t load the public profile" / "Nothing is lost. Try again in a moment." / Try again | images/UT3-Error.png |
| No permission | UX4 — the product-wide no-access page: title "Organization", policies illustration, "Not available to you" / "Ask an admin of your company for access." / Go to home; no profile header | images/UX4-NoAccess.png |
| Normal | UR1, UW1 (light), UT8 (two teams) | images/UR1-StageLaconic.png |
| Long content | UT1 — name on the card gets smaller and wraps to two lines; job · team wraps; a long email is shortened **in the middle** ("alexandra-marie.fitz…@acme.com") with a copy button (`Copy01`) beside it that copies the full address; About at 160 characters (four lines); skills wrap; languages list down | images/UT1-Long.png |
| Saved | UY6 — toast bottom left "Changes saved" | images/UY6-Saved.png |
| MacBook Air 13 | UT6 — the same layout, columns a little closer | images/UT6-Air13.png |
| AI panel open | UT7 — page 1230: header facts fold into a small list, card narrower, the four columns stay in one row, closer; nothing dropped | images/UT7-AIPanel.png |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Sound pill | card | plays the name recording | no |
| Email / phone / link | card | mailto / tel / opens the link in a new tab | no |
| Copy | next to a shortened email | copies the full address; toast "Email copied" | no |
| A skill tag | Good at | Organization › People, filter "Skills: {skill}" | no |
| A teammate | Works with | opens their profile | no |
| See all {n} | Works with | Organization › People, filter by that team | no |
| Fill in profile / Add skills / Add languages | own empty profile | opens Edit, focus on that part | no |
| Edit | pill | edit mode | no |
| Try again | error | reloads | no |

## Words
All strings: `words.md`. Fixed copy: Public profile · {n} people / 1 person · See all {n} · Works with · Good at · Speaks · Dates · Birthday · in {n} days · Today · At {Company} since · {n} years {n} months · {time} in {city} · {n} h ahead of you · {n} h behind you · Same time as you · works {from}–{to} · Elementary · Limited working · Professional working · Full professional · Native or bilingual · Nomad · No fixed place · Tell people a little about you — what you do and what to ask you about. · Fill in profile · Add skills · Add languages · We couldn’t load the public profile · Nothing is lost. Try again in a moment. · Try again · Not available to you · Ask an admin of your company for access. · Go to home · Was with us · Inactive · At {Company} · Changes saved · Email copied · Edit. ("Same time as you", "{n} h behind you" and "Email copied" follow the drawn "{n} h ahead of you" and the product's "Link copied".)

## Values
Measured: `../../measurements/public-profile-page/`. Components: `../../components/` (stage, business-card, business-card-light, skill-tags, teams-tooltip, edit-pill, toast); everything else is in the measurements. Type SPEC § 5, colours § 4, spacing § 6.

## Changes to SPEC (as drawn, approved by Ulia)
- Stage radius **32** and the 5 % accent tint (no token).
- Business card radius 24 with a **shadow tinted with the accent** — an exception to SPEC § 7 ("shadows are never tinted").
- Skill tags as pills (radius 9999) 30 high.
- Edit pill (pill-shaped button), as on Personal info.

## New components
- **BusinessCard** (colour / light; with or without the sound pill; long name).
- **ProfileStage**.
- **LanguageLevel** (five-segment bar + level name).
- **DateItem** (round tile + label + value; reused by Nomad).

## Open questions
None.

## Tasks for the code (data)
- Languages: a list per person, each with one of the five levels (today only "Primary language").
- Pronouns (text), name recording (audio up to 10 s), extra links (LinkedIn + any URLs), "Show birthday on profile" (bool).
- About: max 160 (today 600).
- Based in: a city from a list (with its country and time zone) or "Nomad"; the "Time zone" field is filled from the picked city — no separate field on screen.
- **Mentor** removed from the Public profile field group (a mentor is assigned in the onboarding process instead — comes with Lifecycle).
- Local time and "ahead / behind you" from the person's and the viewer's time zones; working hours from the person's schedule.

## Built
At `/organization/people/[id]/public-profile`, laid over UR1, US4, UT6, UT7 and UX3. What differs:

- The side margin is the app's 48, not 32, so the tabs start 16 further in and the pill sits higher and further left; field borders, the status badge's icon and weight, and the date icon on the left are the kit's.
- **No access** is the product's own page with its header, not the drawn “Not available to you”.
- **Working hours** follow the reader's time format: 09:00, drawn 9:00.
- **Fill in profile** is the standard button, not a pill.
- **Beside the AI panel** the card is 460 wide, drawn 420.
- **Images of the real screen:** in `built/`: UR1, UX3, UT7 at 1710; UT6 at 1440, on the sample company.
