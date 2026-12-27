---
status: built
screen: time-off-policy-page
owner: Ulia
updated: 2026-12-23
---

# A policy’s page — Rules, Approval, People

## What it is for
Everything about one policy: its rules as plain sentences, who approves, who has it. An admin changes a rule, turns the policy on or off, duplicates or archives it, and manages its people here.

## Where it lives
Settings › Time off › a policy. Tabs **Rules · Approval · People**. Header: colour dot, name, status chip (On = approved pill with a dot; Draft = dashed chip; Archived). On: icon buttons Duplicate (Copy01) and Archive (Archive02) with light tooltips, then **Turn off** (secondary). Draft: Duplicate, Delete draft (Delete02), then **Turn on** (primary). No ⋯ menu.

## Frames
Approved by Ulia on the board "noddo · Time off", 21–22 Dec 2026. Board codes (1, 9c, BT1, LW2, H3…) are the first part of each board title below. Each frame: `export/<frame>.html`, `images/<frame>.png` (1710 × 1112), 2× in `../../renders-2x/time-off-policy-page/`, every element measured in `../../measurements/time-off-policy-page/<frame>.md`.

| Frame | What it shows (board title) |
|---|---|
| `TT-03-PolicyX` | 9 · Policy page: figures + each setting as a sentence, Change on the row |
| `TT-03d-PolicyMenu` | 9c · Turn off outside, ⋯ has Duplicate and Archive |
| `TT-03f-TurnOff` | 9d · Turn off asks first |
| `TT-03b-PolicyXOther` | 10 · Policy page: a draft with no limit |
| `TT-03e-TurnOn` | 10a · Turn on asks first |
| `TT-25c-RowHover` | E3 · The whole row is clickable (hover); Change stays |
| `TT-05-ChangeWindow` | 11 · Change opens the policy on that step; steps above switch freely; Cancel / Save |
| `TT-05b-ChangeEdited` | 11b · Changed on two steps: a dot on each, the count by Save |
| `TT-05c-SaveImpact` | 11c · Save asks first when people have the policy |
| `TT-05d-Discard` | 11d · Closing with changes asks first |
| `TT-25a-EditSaveDraft` | E1 · Editing a policy that is on: Save as draft |
| `TT-25b-PendingChanges` | E2 · Back on the policy: changes not live yet, changed steps marked |
| `TT-22c-ArchivePolicy` | M2 · Archive a policy asks first |
| `TT-22d-PolicyArchived` | M3 · An archived policy: read only, Unarchive |
| `TT-22e-DeleteDraft` | M4 · Delete a draft asks first |
| `TT-22f-Duplicate` | M5 · Duplicate: name the copy |
| `TT-22g-DuplicateDone` | M5b · The copy opens as a draft |
| `TT-12-PolicyApproval` | 10b · Approval tab: one rule for everyone |
| `TT-12d-PolicyApprovalAuto` | 10b2 · Approval tab: auto-approved for everyone |
| `TT-12e-PolicyApprovalMany` | 10b3 · Approval tab: for everyone, three people one after another |
| `TT-12b-PolicyApprovalGroups` | 10c · Approval tab: rules for some people — a row opens its rule |
| `TT-12c-PolicyApprovalOpen` | 10d · A rule, step 1: who it’s for — everyone who matches |
| `TT-12f-RuleWhoPick` | 10d-b · A rule, step 1: who it’s for — pick people |
| `TT-12g-RuleHow` | 10d-c · A rule, step 2: how they approve |
| `TT-12i-AddApproverDown` | 10d-d · Add a person: a menu opens down from the button, over the window edge; nothing moves |
| `TT-16-PolicyPeople` | 10e · People tab: as every people list in Settings; Add people in the search row; × removes one |
| `TT-16e-PersonMenu` | 10f · Tick people → Adjust balance or Remove for all of them |
| `TT-22a-AdjustMany` | M1 · Adjust balance for ticked people |
| `TT-22b-AdjustManyDone` | M1b · Balances adjusted |
| `TT-16d-RemovePerson` | 10g · × on Anna: remove her, from a last day |
| `TT-16c-PeopleEmpty` | 10i · People tab: no one yet (a draft) |
| `TT-16b-AddPeople` | 10h · Add people: pick people by hand |
| `TT-16h-AddFilterOpen` | 10h-a · Add people: Filter opens the product filter |
| `TT-16i-AddFiltered` | 10h-b · Add people: filtered — chips, Pick all |
| `TT-16g-AddMatch` | 10h3 · Everyone who matches — a rule that keeps working |
| `TT-16j-AddMatchMany` | 10h3-b · Everyone who matches — many conditions |
| `TT-16k-AddMatchSeeWho` | 10h3-c · See who: the people it reaches, with a search |
| `TT-17a-PolicyLoading` | S1 · Loading: real header and tabs, skeleton figures and rows |
| `TT-17b-PolicyError` | S2 · Couldn’t load: only the message |
| `TT-17c-PolicyViewOnly` | S3 · Can see, can’t change |
| `TT-17d-PolicyLongName` | S4 · A long name: two lines, then …; dot before the first word, On after the last; actions centred on the name |
| `TT-17e-PolicyWithAI` | S5 · With noddo AI open |
| `TT-18a-PeopleLoading` | S6 · People tab loading |
| `TT-18b-PeopleNoResults` | S7 · People tab: search found nothing |
| `TT-18c-PeopleViewOnly` | S8 · People tab, can see, can’t change |
| `TT-18d-ApprovalViewOnly` | S9 · Approval tab, can see, can’t change: the rules as text |
| `TT-21a-ApprovalLoading` | S13 · Approval tab loading |
| `TT-21d-PeopleWithAI` | S16 · People tab with noddo AI |
| `TT-39a-PolicyLastChanged` | H1 · Under the rules: who changed it last and when, with “See what changed” |
| `TT-39b-WhatChanged` | H2 · “See what changed”: every change, newest first, who and when |
| `TT-39c-WhatChangedMany` | H3 · A long history scrolls inside the window |
| `TT-39d-WhatChangedLoading` | H4 · Loading |
| `TT-39e-WhatChangedError` | H5 · Couldn’t load |
| `TT-39f-LastChangedViewOnly` | H6 · Can see, can’t change: the line without the link |

## Layout
- **Rules (9, 10, E3):** the figure strip (counted: days a year · when their year starts · days that carry over · Paid/Unpaid; no limit: "∞ No limit" · Paid/Unpaid · the heads-up limit), then one list: step icon · step name · the rule as a sentence (Inter Tight 500 16/28, values as accent-subtle chips, not clickable) · Change. The whole row is clickable (hover accent-subtle). Rows: Days, Balance, Requests, Changes, Time at work, Name and look.
- **Change (11–11d, E1, E2):** opens the policy window on that step; the step names on top are tabs (no Check); a changed step gets an accent dot. Footer: **Cancel on the left; on the right "{n} changes" (tertiary), Save as draft, Save.** Save on a policy people have asks first (11c). Closing with changes asks first (11d). Saved as a draft (E2): back on the page a line "2 changes not live yet · Days, Balance. People still get the rules they have now." with Discard · Review and save; changed rows carry an accent dot + "Changed · not live yet".
- **Turn on / Turn off / Archive / Delete draft / Duplicate** all ask first (10a, 9d, M2, M4, M5). **In every dialog whose title names a policy, its colour dot sits right before the policy's name** ("Delete ● Sick leave?"). Archive says what happens as short lines with icons. Archived page (M3): read only, a grey line who archived it and when, header action Unarchive (it comes back as a draft).
- **Approval (10b–10d-d):** a settings sheet. "For everyone": the two picture cards Someone approves / Auto-approved; the approvers as hairline rows with "+ Add a person" as the last line; from two approvers "How they approve: One after another / All of them, any order / Some of them". "For some people": rules as rows (icon · name · summary · ×); a row opens its rule in a two-step window (1 who it is for — Everyone who matches / Pick people; 2 how they approve). "Add a person" opens a menu down from the button, over the window's edge: Find a person; "Based on the person" (Their manager · Their manager’s manager · Department lead); "People". Save row at the sheet's foot.
- **People (10e–10i, M1):** as every people list in Settings — one card, "Find a person" in the table's head with **Add people** (secondary, plus) on the right of the same row; Person · Since · Days left ("12 days · 4 used" / "waits until 2 Mar") · × (tooltip "Remove from this policy", opening above). Ticked rows → the selection bar in the search row's place: "3 selected · Select all 34 … Adjust balance | Remove". Add people (720): switch Pick people / Everyone who matches; Find a person + Filter (the product filter); "They get it from [Today]". Everyone who matches is a rule that keeps working.
- **A draft saved half-way (D1, D2, in the wizard folder):** note "4 of 6 steps set up. Continue setup picks up at Changes."; rows not reached say "Not set up yet"; header primary **Continue setup** instead of Turn on.

## States
| State | What the reader sees | Image |
|---|---|---|
| Loading | Real header and tabs, skeleton figures and rows | TT-17a-PolicyLoading, TT-18a-PeopleLoading, TT-21a-ApprovalLoading |
| Empty | People tab of a draft: nobody yet | TT-16c-PeopleEmpty |
| No results | People search: "No one called “Zoe”" / "Try a different word" | TT-18b-PeopleNoResults |
| Error | Only the message, no tabs | TT-17b-PolicyError |
| No permission | Can see, cannot change: no header actions, no Change, no checkboxes or ×, the approval rules as text | TT-17c-PolicyViewOnly, TT-18c-PeopleViewOnly, TT-18d-ApprovalViewOnly |
| Normal |  | TT-03-PolicyX, TT-12-PolicyApproval, TT-16-PolicyPeople |
| Long content | A long name: two lines then …; the dot before the first word, the chip after the last; actions centred on the name. Many conditions | TT-17d-PolicyLongName, TT-16j-AddMatchMany, TT-12e-PolicyApprovalMany |
| With noddo AI |  | TT-17e-PolicyWithAI, TT-21d-PeopleWithAI |
| Who changed it last | Under the rules list, 14 below the card: "Last changed on 18 Dec by Lena Novak · See what changed" — 13/18, text-tertiary, the link in accent-text 500. No line until the policy has a first change. View only: the line without the link | TT-39a-PolicyLastChanged, TT-39f-LastChangedViewOnly |
| What changed (window, 560) | Title "What changed in ● Annual leave". Every change, newest first: avatar 24, full name (14/20 500), date (tertiary); under it one row per changed rule — the rule’s name as on the Rules tab (tertiary, 120 column) · old value struck through → new value in 600, worded as the value chips of the Rules tab; the first entry is "Policy · Turned on". Hairline between changes. No footer, × closes. A long history scrolls inside the window. Loading: three skeleton entries. Error: the broken-ring illustration, "We couldn’t load the changes" / "Nothing is lost. Try again in a moment." / Try again | TT-39b-WhatChanged, TT-39c-WhatChangedMany, TT-39d-WhatChangedLoading, TT-39e-WhatChangedError |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| Change / a row | Rules | Opens the policy window on that step | No |
| Save | Change window | Saves every changed step at once | Yes, when people have the policy (11c) |
| Save as draft | Change window | Keeps the changes not live (E2) | No |
| Turn on / Turn off | Header |  | Yes (10a, 9d) |
| Duplicate | Header | Asks only for a name; the copy opens as a draft, toast "Copy made" | Yes (M5) |
| Archive | Header | Settles requests, removes it from people | Yes (M2) |
| Delete draft | Header of a draft nobody ever had |  | Yes, red (M4) |
| × | People row | Remove from a last day | Yes (10g) |
| Adjust balance | Selection bar | The profile’s Adjust for all ticked people, each "Now → After"; toast "Balances adjusted for 3 people" | No — the window is the confirm (M1) |
| Add people | People | Opens the window | No |
| See what changed | The line under the rules | Opens What changed. Only for people who may change time off settings | No |

## Words
Every string of every frame is in `words.md` next to this spec, word for word from the frames.

## Values
Exact values of every element (position, size, font, colour with its token, border, radius, padding, gap, shadow, icon by Hugeicons name): `measurements/time-off-policy-page/<frame>.md`. Measurements win over pictures; this spec wins over the export.

## Changes to SPEC
None beyond the policy dot.

## New components
- **Rule sentence row** (icon, step, sentence with value chips, Change).
- **Approval sheet** and the two-step rule window.

## Notes
Frame 9c's title on the board still says "⋯ has Duplicate and Archive": the frame itself shows the decided header — two icon buttons and Turn off, no ⋯.
Overlap of approval rules: "Someone in two rules: picked people come first, then the older rule."
A person belongs to one department (decided) — see the tasks.

## Open questions
None in `QUESTIONS.md`. What the product must get for this screen is in `../../TASKS-time-off.md`.

---

## Built
- **Where to see it:** Settings › Time off › a policy. Code: `PolicyDetailContainer/`.
- **Figures:** leave given once in calendar days reads in whole years (360 days) or weeks. Requests say what a broken rule does.
- **Below the limit:** a note under the Balance rule says how many waiting requests go lower than the policy allows, with a link to those the reader may open.
- **Differs from the design:** no *Turn off*, no page of a country’s policy. The archive window keeps the line that approved leave stands. The fallback role is still on the Approval tab. *Not live yet* is seen only by whoever may change the settings.
- **Images of the real screen:** none yet.
- *Approval*: Somebody else’s save in between: the banner "Somebody else saved this page. Your changes are kept below." above the card, the fields left alone take their values, and the next *Save* goes over theirs. The policy window: Leaving with changes asks *Save your changes?* · "You have {n} unsaved changes" · Don’t save · Save. A new policy is saved as a draft from there.
