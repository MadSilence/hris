---
status: built
screen: first-time-hints
owner: Ulia
updated: 2026-12-30
---

# First-time hints

> Frames, words and measurements: `design/handoffs/2026-12-30/4-hints/`. Paths below are from there.

## What it is for
A small card that shows one non-obvious thing the first time a person is at that place. Never for what people open the page to do anyway.

## Where it lives
On the pages below. Not on phones.

## Rules
1. Each hint shows **once per person**, only to somebody who hasn't used the thing yet, the first time they are at that place. Remember it on the account, not in the browser.
2. **No limit per day.** One at a time on a screen.
3. It closes with Got it, or when the person uses the thing it points at. A click elsewhere doesn't close it, and doesn't block anything either: the page works as usual, there is no dimming. *(proposed)*
4. Never over an open window, except a hint about something inside that window (20, 23, 25, 29).
5. Only for somebody who may use the thing. No right, no hint.
6. The line runs only over empty space and never crosses words. When the window is too small for that, move the card; when there is still no room, don't show the hint this time. *(proposed)*
7. 19 and 20 are two steps: 20 shows only when the window was opened right after 19.
8. 22 ships only once Search finds people by skill.

## The card
| Part | Value |
|---|---|
| Card | white, 1.5 solid accent, radius 20, padding 16 20 16 22 |
| Glow | `box-shadow: 0 0 12px accent 15%, 0 0 32px accent 13%, 0 0 64px accent 9%`, on the card only |
| Title | Inter Tight 600 18/24, letter-spacing −0.02em, text-primary |
| Text | Inter 400 14/20, text-secondary, 4 under the title |
| Got it | primary button, 36 high. Beside the text on a wide card, under it on a narrow one (gap 24 beside) |
| Target | outline 2 solid accent, no glow, the target's own radius plus the gap |
| Line | accent, 1.75, round ends, an open arrow head at the target |
Everything reads the accent tokens, so it takes the company's color (13 shows violet).

**Motion (SPEC § 11):** the card fades in with the shared popover motion; the line has no motion of its own.
**Accessibility:** `role="status"`, focus stays where it was, Got it is reachable with Tab, Esc closes the card. The line is decorative. *(proposed)*

## Every hint
The column "When it shows" is *proposed*; rules 1 and 2 are Ulia's.

| # | Place | When it shows | Title | Text | File |
|---|---|---|---|---|---|
| 1 | The AI tab, on the person’s own Time off | First visit to their own Time off, never used noddo AI | Question about days off? | Ask noddo right here, on any page | `01-HN-01b-noddo-ai` |
| 2 | Search in the sidebar | Second day, never used Search. ⌘K on a Mac, Ctrl K elsewhere, the same as in the Search row; on a tablet leave that sentence out | Find anything in noddo | People, teams, news, pages and more. ⌘K opens it from anywhere | `02-HN-02-search` |
| 3 | Search on Company hub | First visit to Company hub | Looking for a rule or a how-to? | Search the news and the handbook together | `03-HN-05-company-hub-search` |
| 4 | Edit home on Home | After a week, never edited Home | Make Home yours | Add, move or hide widgets | `04-HN-06-edit-home` |
| 5 | Approve in Waiting on you | The first request that waits for this person | Lena is waiting for your yes | Answer here, or skip it to decide later | `05-HN-07-first-approval` |
| 6 | “{n} people off today” on Calendar | First visit to Calendar with somebody off today | Who’s off today? | One click shows only the people who are out | `06-HN-08-off-today` |
| 7 | Save as a view in Organization | The first time a filter is on, no saved view yet | Keep this list one click away | Save the filters as a view, and it stays right here. You can share it too | `07-HN-09-save-as-a-view` |
| 8 | The own avatar on the org chart | First visit to the org chart | Lost in the chart? | This button brings you back to yourself | `08-HN-10-find-me` |
| 9 | The ready Lifecycle template | First visit to Lifecycle, Templates; nothing started yet and the ready onboarding template is there | Your first process is ready | Open it, change anything you like, and start it for a new person | `09-HN-11-ready-template` |
| 10 | ⋯ of a report | The second time the same report is opened, nothing pinned | Keep it on top | Pin a report you open often, right from this menu | `10-HN-13-pin-a-report` |
| 11 | Expiring on Documents | First visit to Documents with at least one expiring document | Nothing runs out unnoticed | Passports and permits that end soon are kept here | `11-HN-15-expiring-documents` |
| 12 | Test run in the flow editor | The first own flow is ready and was never test run | Try it first | Run it on one person and check every step before you turn it on | `12-HN-16-test-run` |
| 13 | Same as frame 7, in violet | Shows that the hint takes the company’s accent | Keep this list one click away | Save the filters as a view, and it stays right here. You can share it too | `13-HN-17-a-company-with-its-own-color` |
| 14 | Request on somebody’s Documents tab | First visit to another person’s Documents | Need a passport or a permit? | Ask for it here. The task closes once it’s uploaded | `14-HN-18-request-a-document` |
| 15 | Copy to other days on Attendance | The first day is logged | Same hours every day? | Copy this day to any others, no typing | `15-HN-19-copy-a-day` |
| 16 | Edit on the org chart | A visit to the org chart by somebody who may change managers, after Find me was shown | Someone has a new manager? | Turn on editing and drag them across | `16-HN-20-change-a-manager` |
| 17 | Ask noddo in the selection bar | The first time people are picked in the list | Ask about just these three | noddo AI works with the people you picked | `17-HN-21-ask-noddo-about-picked-people` |
| 18 | Profile field in the question types | The first time the question types are opened | Save the answer to the profile | Pick this, ask for a home address, and it lands in the person’s profile | `18-HN-22-profile-field-in-a-form` |
| 19 | Create on Agents & flows | First visit, no flow made yet | Let noddo AI build it | Press Create and say what should happen, in your own words (1 of 2) | `19-HN-23-describe-a-flow-step-1` |
| 20 | Draft with AI in the window | Only when the window was opened right after step 1 | Write it, then press here | Say it as you’d tell a colleague. noddo AI drafts the rest (2 of 2) | `20-HN-26-describe-a-flow-step-2` |
| 21 | Record your name on the own Public profile, in edit | First edit of the own Public profile, no recording | Hear it said right | Record your name, and it plays on your profile | `21-HN-24-record-your-name` |
| 22 | A skill on a Public profile | First visit to a profile with skills. Only once Search finds skills | Who else knows Figma? | Click a skill to see everyone who has it, or type it in Search | `22-HN-25-find-people-by-skill` |
| 23 | ⋯ of an open report | The same report opened several times and not on Home | Look at this report often? | Open this menu and add it to your Home | `23-HN-27-a-report-on-home` |
| 24 | The link row in My preferences | First visit to My preferences, link never copied | Time off in your calendar | Add this link to Google or Outlook | `24-HN-28-your-own-calendar` |
| 25 | Dates of a role | The first time a role is being given | Just for a while? | Set the dates, and the access ends by itself | `25-HN-31-a-role-for-a-while` |
| 26 | Compare on Roles | First visit to Roles with more than two roles | What’s the difference? | Put up to four roles side by side | `26-HN-32-compare-roles` |
| 27 | Must read in the page editor | First handbook page this person edits | Need a yes from everyone? | Turn this on and see who read it and agreed | `27-HN-34-must-read` |
| 28 | Share on Calendar | A view, a filter or other dates are set | Show it just like this | The link keeps your view, filters and dates | `28-HN-36-share-the-calendar` |
| 29 | Public link in the Share window | First time the Share window is open | For someone outside Acme? | Make a link that closes on the day you pick | `29-HN-37-public-link` |
| 30 | ⋯ on a profile | Admins only, first visit to another person’s profile | See noddo the way Peter does | Open this menu and pick “Log in as Peter Clark” | `30-HN-38-log-in-as` |

## Changes to SPEC (confirmed by Ulia, 30 Dec)
- § 7: the glow of the hint card.

## New components
**Hint**: anchor, side, title, text, step (optional "1 of 2"). One component for all.

## States
Loading, empty, error: a hint shows only once its page has loaded and its target is there; otherwise it doesn't show and is not counted as seen.

## Words
`words.md`: every string of every frame. Strings that are not in `messages/en` word for word stand on lines of their own.

## Values
`measurements/`: every element of every frame with its token. Components are the product's own (`rules/DESIGN_SYSTEM.md` § 5) unless named under "New components".

## Open questions
None.

---

## Built

- **Where to see it:** on the pages of the table: `components/modules/hints` (the list `catalogue.ts`, the card `host/HintHost.tsx`).
- **Differs from the design:**
  - **Row 13 is not a hint:** it is the colour sample.
  - **5, for somebody with one request:** "Answer here, right on Home": there is no Skip without a second card.
  - **2** waits until the hints of the page itself are closed, so Search doesn’t speak over them.
  - **7** shows in People only, the frame’s page; the other lists have the same button without a hint.
  - **9** points at the ready onboarding template; without one there is no hint.
  - **24** points at *Get link*, as the link does not exist before it is pressed.
  - **30** names the person as the menu row does, by first name.
  - **A target that is not fully on the screen** gets no hint this time, and it is not counted as seen.
  - **While an administrator is logged in as somebody** no hint shows and none is used up.
- **Images of the real screen:** none yet; walked by the assistant beside the frames at 1710.
