---
status: built
screen: public-profile-edit
owner: Ulia
updated: 2026-12-16
---

# Profile › Public profile — edit mode

Added 16 Dec 2026 — approved by Ulia (board "noddo · Profile", page "Public profile", every frame with a green "Done").

## What it is for
The person (or whoever may edit profiles) fills in the colleague-facing part: About, pronouns, where they are based, how to say their name, links, skills, languages, whether the birthday shows.

## Where it lives
Public profile › the Edit pill bottom right. One edit mode for the whole tab, the same pattern as Personal info.

## Layout (US2)
The page keeps its shape; the card stays a **live preview** of what is typed. Fields appear where the words were:
1. **About** — a text area in the right column of the stage; counter "123 / 160" on the right above the field (`--text-tertiary`; at 160 it stops accepting characters).
2. Under About, one row of three fields: **Pronouns** (free text, e.g. "she/her") · **Based in** (type-to-search city list, UZ1) · **How to say your name** (recording field).
3. **Links** — LinkedIn is always offered as its own field (`Linkedin` icon); every other link is a field with × (`Cancel`), added with "Add link" (`Add`).
4. **Good at** — a field "Add a skill" above the tags; each tag gets × .
5. **Speaks** — each language = language menu + level menu + × ; "Add language" (`Add`) under them.
6. **Dates** — Birthday with a switch "Show on profile"; At {Company} since stays plain text.
7. Not editable here (plain text, as on the page): name, job, team, work email, phone, start date (they come from Personal info and the team); Works with (from the team).
8. The bottom-right pill becomes "N changes · Cancel · Save" (the Personal info component).

Fields: product field, 40 high, radius 8, border `--border-strong` (DESIGN_SYSTEM § 7), 15/22.

## Small states of editing
- **Based in menu (UZ1)** — typing filters cities: "Vilnius" + "Lithuania" (country `--text-tertiary` beside it). The last row is always **"Nomad"** with "No fixed place" — for people with no fixed place.
- **Skill suggestions (US3)** — while typing, the company's existing skills come first, each with how many people have it ("Figma · 6 people", "FigJam · 2 people"); one click picks it. The last row "Add “{text}” as a new skill" is offered only when the typed text is not already a skill (case and spaces ignored). **UY3** — a skill nobody has: the menu has that one row only.
- **Level menu (UY1)** — the five levels in a small menu under the field, the current one ticked (`Tick02`). Menu = product menu (SPEC § 13.7: radius 10, level 2, padding 4, rows 32, radius 8, highlighted row `--accent-subtle`).
- **Add language (UY2)** — a new row with two menus that say "Pick one"; a row with nothing picked is not saved; a language already in the list is not offered again.
- **Name recording**
  - UT4 — no recording: the field is a link "Record your name" (`Mic`); the card has no sound pill.
  - UT5 — recording: noddo asks the browser for the microphone; the field shows the voice as moving bars and counts seconds "0:01", small text "Up to 10 seconds"; a small primary button **"Save"** with a tick (`Tick02`) ends and keeps it; it also ends by itself at 10 seconds.
  - US2 — recorded: play (`Play`) + length "0:02" + × (removes it), and the link "Record again" under the field. No bars here.
  - UX1 — microphone blocked: one red line under the field "Allow the microphone in your browser to record your name"; everything else can still be saved.
- **Link error (UY4)** — Save with a link that is not a link: the field turns red, line "This doesn’t look like a link"; nothing is saved until it is fixed or removed.
- **Discard (UY5)** — Cancel with changes: confirm 400 "Discard 2 changes?" / "They won’t be saved." / Keep editing · Discard.
- **Saved** — back to the page, toast "Changes saved" (page spec, UY6).
- **Light look (UX2)** — the same edit mode with the white card as the live preview.

## States
| State | What the reader sees | Image |
|---|---|---|
| Loading / error / no permission | as the page (`../public-profile-page/spec.md`); no Edit pill while loading, for others without the right, or on an inactive person | |
| Empty | own empty profile → "Fill in profile" opens this mode with empty fields | |
| No results | Based in / skill search with no match: the city list shows only "Nomad"; skills show only "Add “{text}” as a new skill" (UY3) | images/UY3-SkillNew.png |
| Error | UY4 (link), UX1 (microphone) | |
| Normal | US2, UX2 | images/US2-Edit.png |
| Long content | About at 160 characters; many skills wrap; many languages list down (as UT1) | |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Edit | pill | this mode | no |
| Record your name / Record again | recording field | microphone → recording | no |
| Save (tick) | while recording | keeps the recording | no |
| × on recording / link / skill / language | field | removes it (saved with Save) | no |
| Add link / Add language | under the list | a new empty row | no |
| Pick a skill / Add “{text}” as a new skill | skill menu | adds the tag (a new skill joins the company list on Save) | no |
| Save | pill | saves; toast "Changes saved" | no |
| Cancel | pill | leaves; with changes asks "Discard N changes?" | yes, with changes |

## Words
All strings: `words.md`. Fixed copy: About · {n} / 160 · Pronouns · Based in · Nomad · No fixed place · How to say your name · Record your name · Record again · Up to 10 seconds · Save · Allow the microphone in your browser to record your name · Links · Add link · This doesn’t look like a link · Good at · Add a skill · {n} people / 1 person · Add “{text}” as a new skill · Speaks · Add language · Pick one · Elementary · Limited working · Professional working · Full professional · Native or bilingual · Dates · Birthday · Show on profile · At {Company} since · {n} change / {n} changes · Cancel · Discard {n} changes? · They won’t be saved. · Keep editing · Discard · Changes saved.

## Values
Measured: `../../measurements/public-profile-edit/`. Components: `../../components/` (edit-field, skill-suggestions, level-menu, based-in-menu, changes-pill, discard-window, business-card, business-card-light). Menus SPEC § 13.7; dialog § 13.7 (400); fields DESIGN_SYSTEM § 7.

## Changes to SPEC (as drawn, approved by Ulia)
- Fields 40 high (SPEC § 6: 36).
- Changes pill is pill-shaped (SPEC § 8 no pill buttons) — same exception as Personal info.

## New components
- **NameRecorder** (none / recording / recorded / blocked).
- **SkillPicker** (type-to-search with counts + "Add as a new skill").
- **CityPicker** (city + country, "Nomad" last).

## Open questions
None.

## Tasks for the code
- New skills added by people join the company's Skills list; dedupe ignoring case and spaces; per-skill people counts for the menu.
- City list with country and time zone for Based in, plus the value "Nomad".
- Audio upload for the name recording (≤ 10 s), playback on the card.
- Language list with five levels; pronouns; links (LinkedIn + any URL, validated); "Show birthday on profile"; About max 160.

## Built
Laid over US2, US3, UY1–UY4 and UZ1. What differs:

- The side margin is the app's 48, not 32, so the tabs start 16 further in and the pill sits higher and further left; field borders, the status badge's icon and weight, and the date icon on the left are the kit's.
- **A language's two menus are 126 and 205 wide**, so the longest level is never cut.
- **A link the server refuses marks every other link too**: it does not say which one.
- **Pronouns are in Edit only for whoever may write them** — the person themself. The field is the pronouns menu (LI-1), not free text; its column is 168 wide so *Prefer not to say* fits.
- Cancel with changes: Leaving with changes asks *Save your changes?* · "You have {n} unsaved changes" · Don’t save · Save. It replaces "Discard {n} changes?".
