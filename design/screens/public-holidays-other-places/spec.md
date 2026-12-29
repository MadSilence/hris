---
status: built
screen: public-holidays-other-places
owner: Ulia
updated: 2026-12-22
---

# A person's holiday calendar from other places

Added 2026-12-22 — approved by Ulia (every frame here has a green Done on board "noddo · Public holidays").

## What it is for
The same change made where people expect it: by asking noddo AI, on a person's profile, on an office's page.

## Where it lives
The AI panel on Settings › Public holidays; a profile's Personal info in edit mode; a profile's Time off tab; Settings › Offices › an office.

## Layout
- **noddo AI** (25a): asked "Give everyone the holiday calendar of the country they live in", noddo answers with the approved change card (`ai-answers`): "Drafted by AI — review before applying", the title "Switch from By office to By country", the first people with "from → to", "Show all {n}", then what else happens ("Adds 4 calendars: …", "4 people picked by hand keep theirs", "3 people have no home address yet and get Lithuania" in the pending colour), **Dismiss** · **Apply**. Nothing changes until Apply. After it (25b): a green check and "Switched to By country · 14:32"; the page behind shows the new way.
- **Profile › Personal info, edit mode** (26): in Employment, after Work schedule, the field **Holiday calendar** with the calendar list; above the divider the countries, under it "Same as the {office} office" (back to the automatic one) and **No public holidays**. View mode shows the calendar's name with its round flag (`profile-holiday-calendar`).
- **Profile › Time off of a person with No public holidays** (26a): the calendar shows only company days off; the line under it reads "Company days off" with the building icon instead of "Holidays of {country}".
- **An office's page** (27): the Holiday calendar field approved in Settings › Offices. It gives the calendar to the office's people only while the way is By office (or a mix line names the office).

## States
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/public-holidays-other-places/`, every element measured in `../../measurements/public-holidays-other-places/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| 25a-AIDraft | 25a · Or ask noddo AI — it drafts the switch, nothing changes until Apply | `images/25a-AIDraft.png` |
| 25b-AIApplied | 25b · After Apply | `images/25b-AIApplied.png` |
| 26-ProfileEdit | 26 · The same from a person’s profile | `images/26-ProfileEdit.png` |
| 26a-OnlyCompany | 26a · Time off of a person with No public holidays — only company days off | `images/26a-OnlyCompany.png` |
| 27-Office | 27 · The same from an office — approved earlier in Settings | `images/27-Office.png` |

States every page of this feature shares, not redrawn per screen: **loading** — skeletons in the same places (frame 5 of `public-holidays-calendars`); **could not load** — only the message with Try again (frame 7 there); **no permission** — the product's no-access page; **long content** — names wrap to a second line and the row grows (frame 46 there); **with the AI panel open** — the content takes the width left (frames 8 and 9b).

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Apply | the AI card | makes the switch exactly as the card says; what it gives out counts as picked by the company's way, not by hand | the card is the confirmation |
| Change Holiday calendar | profile edit mode | saved with the profile's save bar; the person's calendar is then picked by hand | no |

## Rules
- noddo AI never says "I".

## Words
Every string of every frame: `words.md` (English, sentence case, as drawn). Reuse them word for word. Counts have both forms ("1 person" / "{n} people", "1 holiday" / "{n} holidays", "Add calendar" / "Add {n} calendars"). Sample names, dates and numbers are example data.

## Values
All values are in `measurements/` with their tokens; the spec wins over the export, measurements win over pictures. Frames are drawn at 1710×1112 (MacBook Air 15) unless the table says otherwise.

## Changes to SPEC
None.

## New components
None: built from the Settings page layout, the list rows, the windows and the fields that exist.

## Open points
None.

---

## Built

- **Where to see it:** Settings › Company, an office's page, noddo's card.
- **Differs from the design:**
  - noddo's card keeps up to 100 people and counts the rest.
  - While the way asks no office, the hint under the office's field says so: "Your company doesn’t give holidays by office now. This is used if you switch to By office."
- **Laid over its frames** at 1710 × 1112. **Not compared:** noddo's cards in the chat (25a, 25b), which need the live model; 1470 × 956.
