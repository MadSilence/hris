---
status: built
screen: delete-profile
owner: Ulia
updated: 2026-12-30
---

# Delete a profile

> Frames, words and measurements: `design/handoffs/2026-12-30/6-answers-part-4/screens/delete-profile/`. Paths below are from there.

## What it is for
Says what goes with the profile and hands over the person's approvals before the profile is deleted.

## Where it lives
Profile › ⋯ › Delete profile, `organization.profile.delete`. Who may delete and when does not change.

## Frames
Approved by Ulia, 30 Dec 2026. Drawn at 1710 × 1112.

| Frame | State | Files |
|---|---|---|
| B4-01-DeleteProfile | A person is picked | `export/B4-01-DeleteProfile.html` · `images/B4-01-DeleteProfile.png` · `../../renders-2x/delete-profile/B4-01-DeleteProfile@2x.png` · `../../measurements/delete-profile/B4-01-DeleteProfile.md` |
| B4-02-DeleteProfilePick | The list of people is open | `export/B4-02-DeleteProfilePick.html` · `images/B4-02-DeleteProfilePick.png` · `../../renders-2x/delete-profile/B4-02-DeleteProfilePick@2x.png` · `../../measurements/delete-profile/B4-02-DeleteProfilePick.md` |

## Layout
The simple window of DESIGN_SYSTEM § 7: radius 24, 32 inside, title Inter Tight 22/30 600, `--shadow-3`, scrim over everything but the AI tab. 520 wide.
- Title, 8, one line 14/20 `--text-secondary`.
- 20 under it the list, rows 14 apart: icon 18 `--text-secondary`, 12, text. Only what is really there; nothing with 0. Icons: `File02Icon`, `Calendar03Icon`, `Money03Icon`, `ClockIcon`, `Note01Icon`; the other kinds keep the icons they have now.
- Hairline with 28 above and 24 below, only when the person approves for others.
- Then the heading 600, the line under it, 16, and the person field (40 high).
- 32 to the footer: Cancel · Delete profile, on the right.
- The field is itself the search (DS-1). A row in the list: avatar 24, name 500, job in `--text-tertiary`, 40 high. The field shows the picked person's avatar too.

## States
| State | What the reader sees |
|---|---|
| Loading | "Checking what is attached to this profile…", as now |
| Check failed | "What is attached to this profile could not be checked", no list, as now |
| Nothing attached | "This can’t be undone." and no list |
| The person approves nothing | No hairline, no person field |
| Several policies | "{n} requests in {policy}, {policy} are waiting. Who takes them over?" |
| Approves, nothing waits | "Kate is a step in {policies}. Who takes it over?" |
| Nobody picked | Field error under the field, `--danger-text`: "Pick a person". The button is not disabled |
| No results in the list | The product's "Nothing called “{query}”" |
| Long name | Title wraps to two lines; a name in the field or the list is cut with "…" |
| No permission | The menu item is left out, as now |

## Actions
Delete profile deletes and hands the steps over, as now. Cancel, Esc or a click outside closes.

## Words
Every string of the frames is in `words.md`. The other cases are in the tables above.

## Changes to SPEC
None.

---

## Built

- **Where to see it:** Profile › ⋯ › Delete profile: `components/modules/organization/modules/profile`.
- **Differs from the design:**
  - The reasons why a person can’t be deleted, the line about direct reports and the refusal of "the same person" stay as they were; the frames don’t show them.
- **Images of the real screen:** none yet; walked by the assistant beside the frames at 1710.
