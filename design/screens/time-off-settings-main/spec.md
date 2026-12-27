---
status: built
screen: time-off-settings-main
owner: Ulia
updated: 2026-12-23
---

# Settings › Time off — the main page

## What it is for
An admin opens Settings › Time off to see every time off policy the company has, grouped by category, and to add one. A new company does not start empty: it finds ready drafts made from the law of its country and only has to check them and turn them on.

## Where it lives
Settings › Time off. Under the title a switch **Policies / Busy times** (see `time-off-busy-times`). Inside Policies: the category tabs (pills with icon and count; most used first, the rest under More) and the policies of the picked category. Header action: **Add policy** (primary, top right). Whoever may see but not change time off settings gets the page without Add policy (frame 8).

## Frames
Approved by Ulia on the board "noddo · Time off", 21–22 Dec 2026. Board codes (1, 9c, BT1, LW2, H3…) are the first part of each board title below. Each frame: `export/<frame>.html`, `images/<frame>.png` (1710 × 1112), 2× in `../../renders-2x/time-off-settings-main/`, every element measured in `../../measurements/time-off-settings-main/<frame>.md`.

| Frame | What it shows (board title) |
|---|---|
| `TT-19e-FirstDraftsByCat` | 1 · Drafts from the country’s law, by category; note on top |
| `TT-19f-FirstDraftsParental` | 1b · Another category: its drafts live there, marked Draft |
| `TT-19g-EmptyAfterRemove` | 1c · After “start from scratch”: three ways to start, centred |
| `TT-19h-EmptyDescribeAI` | 1d · “Or describe it to noddo AI” opens the AI panel |
| `TT-19i-PickCountry` | 1e · “Pick another country”: where you have people, then Show all countries |
| `TT-19k-AllCountries` | 1e2 · Show all countries: every country we have, A to Z, with a search |
| `TT-19l-AllCountriesEnd` | 1e3 · … scrolled to the end |
| `TT-19j-CountrySetDE` | 1f · A country opened: pick its policies; they come as drafts |
| `TR-02-Vacation` | 2 · Vacation, policies working · hover |
| `TR-03-Sick` | 3 · Sick: no-limit policies |
| `TR-04-Many` | 4 · Many policies and a long name |
| `TR-05-Empty` | 5 · A category with no policies |
| `TR-06-Loading` | 6 · Loading |
| `TR-07-Error` | 7 · Could not load |
| `TR-08-ViewOnly` | 8 · View only: no Add policy |
| `TR-09-AIPanel` | 9 · With the AI panel open |
| `TT-01d-ManyCategories` | 1d · Main page with many categories |
| `TT-18e-ListLoading` | S10 · Policies list loading |
| `TT-18g-ListError` | S12 · Couldn’t load the policies list |
| `TT-21b-ListArchived` | S14 · Archived policies: the Archived chip by the tabs is on (accent, ×) |
| `TT-21e-ListWithAI` | S17 · Policies list with noddo AI |

## Layout
- **Title row:** "Time off" centred in the accent text, Add policy on the right.
- **Category tabs:** the product's segmented pills, each with its category icon and the number of policies.
- **Policy rows** in one card with hairline rows (no frame around a table): colour dot · name · Draft chip when it is a draft · three figures (amount with its unit under it · people · when it renews) · chevron. The whole row opens the policy page.
- **"Archived {n}"**: a quiet line under the list; in the archived view the Archived chip sits at the right of the category tabs (accent-muted fill, accent text, ×).
- **First visit (1, 1b):** the note on top — round country flag, "Your policies from Lithuania’s law are ready", "6 drafts, sorted by category. Open each one, check it, then turn it on. Nobody sees a draft.", third line "Not what you need? Pick another country or start from scratch." (the two links in the accent). The note sits 24 under the category tabs. Each draft lives in its own category, marked Draft.
- **After "start from scratch" (1c):** centred — the time-off illustration, "No time off policies yet", "How would you like to start?", three cards (From a country’s law · From a noddo template · From scratch) and the link "Or describe it to noddo AI", which opens the AI panel (1d).
- **Pick another country (1e):** a window with the countries where the company has people as tiles (round flag, name, "{n} policies", chevron), then the quiet accent link **Show all countries**. It opens the full list (1e2, 1e3): "All countries {n}", a search field on the right, the same tiles three in a row, A to Z; the list scrolls inside the window.
- **A country opened (1f):** its whole set with checkboxes; "Add {n} policies". They come as drafts next to the ones already there.

## States
| State | What the reader sees | Image |
|---|---|---|
| Loading | Real title, tabs as skeleton pills, skeleton rows | TR-06-Loading, TT-18e-ListLoading |
| Empty (nothing yet) | A category with no policies: its own empty state. No policies at all: the three ways to start | TR-05-Empty, TT-19g-EmptyAfterRemove |
| No results | Country search finds nothing: the product NoResults, words as approved for Documents — "Nothing called “{query}”" / "Try a different word"; the × in the field clears it | — (standard component) |
| Error | Only the message and Try again | TR-07-Error, TT-18g-ListError |
| No permission | View only: no Add policy; rows still open | TR-08-ViewOnly |
| Normal | Policies of a category | TR-02-Vacation, TR-03-Sick |
| Long content | Many policies, a long name, many categories | TR-04-Many, TT-01d-ManyCategories |
| First visit | Drafts from the country’s law | TT-19e-FirstDraftsByCat, TT-19f-FirstDraftsParental |
| With noddo AI | The panel open on the right | TR-09-AIPanel, TT-21e-ListWithAI, TT-19h-EmptyDescribeAI |
| Archived | Archived policies of the category | TT-21b-ListArchived |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Add policy | Header | Opens the Add policy window (`time-off-policy-wizard`, frame 1) | No |
| A row | List | Opens the policy page | No |
| Pick another country | First-visit note | Opens 1e | No |
| Show all countries | 1e | Opens the full list in the same window | No |
| A country | 1e / 1e2 | Opens its set (1f) | No |
| Add {n} policies | 1f | Adds them as drafts; the window closes | No |
| start from scratch | First-visit note | Removes the untouched drafts; the page shows 1c | Yes — the product confirm for removing drafts |
| Archived {n} | Under the list | Shows the archived policies; the chip or its × goes back | No |

## Words
Every string of every frame is in `words.md` next to this spec, word for word from the frames.

## Values
Exact values of every element (position, size, font, colour with its token, border, radius, padding, gap, shadow, icon by Hugeicons name): `measurements/time-off-settings-main/<frame>.md`. Measurements win over pictures; this spec wins over the export.

## Changes to SPEC
- **Country flags** (round, 28 in tiles, 56 in the note): flag images are not in SPEC and not in Hugeicons. New asset kind — one round flag per country.
- The policy colour dot (16 with an 8 core) as on the Calendar.

## New components
- **CountryTile** — flag, name, "{n} policies", chevron; used in the template picker (F2), here and in Public holidays.
- **StartCard** — the three "how would you like to start" cards.

## Notes
The country list has 37 countries: Albania, Austria, Belgium, Bulgaria, Croatia, Cyprus, Czechia, Denmark, Estonia, Finland, France, Georgia, Germany, Greece, Hungary, Ireland, Italy, Latvia, Lithuania, Luxembourg, Malta, Moldova, Montenegro, Netherlands, Norway, Poland, Portugal, Romania, Serbia, Slovakia, Slovenia, Spain, Sweden, Switzerland, Ukraine, United Kingdom, United States. Decided by Ulia on 22 Dec: no Russia, Belarus, Armenia, Azerbaijan, Kazakhstan, Kyrgyzstan, Tajikistan, Turkmenistan, Uzbekistan, Iceland; Kosovo, North Macedonia, Bosnia and Herzegovina not at first. Every country in the list has its set ready at launch — no placeholders. The policies inside the sample sets (names, numbers of days) are sample data; the real sets come from the country research.

## Open questions
None in `QUESTIONS.md`. What the product must get for this screen is in `../../TASKS-time-off.md`.

---

## Built
- **Where to see it:** Settings › Time off. Code: `components/modules/settings/modules/time/timeOff/timeOffPolicies/components/TimeOffMain/`.
- **Figures:** leave given once in calendar days reads in whole years (360 days) or weeks, with *once* under it.
- **Differs from the design:** no link to describe a policy to noddo; the template *Just the law* says that unused days follow the law, since laws differ; *Teams in several countries* and *Just the law* lead to the countries. The header is TT-26h’s everywhere. Export stays as a small icon.
- **Images of the real screen:** none yet.
