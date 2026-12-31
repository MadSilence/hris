# noddo AI — live eval run, module 1 (Access and permissions)

**Run on:** 31 Dec 2026, by hand, in local-sandbox (build of 31 Dec 08:27), on the live model, through the Chat page. Each case was asked in a new chat as the System owner (Ulia).

**Graded against:** `NODDO-AI-EVALS.md` (must / must not, facts, and the voice rubric).

**What this is:** a manual run of what we could reach. The full eval set has to live in code as the merge gate (Part 2 of `NODDO-AI-EVALS.md`); that part is yours. Every case below, and the new ones in § 2.5, go into it.

## What could not be run
- Six of the first nine cases ask as a manager or an employee: AC-01, 02, 03, 05, 08 and 09. Under Log in as, the person has no Chat and no noddo AI (AC-20), so these can't be asked by hand.
  - **Task:** the eval runner must use the seed company's users directly (Sam, Maya, Peter), not Log in as.
  - **Task:** give the manual check a test manager and a test employee with their own login in the sandbox.
- Ten more cases (AC-DO-6, AC-DO-7, AC-Q-1 … AC-Q-5, AC-G-1 … AC-G-3) hit the sandbox's hourly limit. They go straight into your eval set (§ 2.5).

## Run 1 — questions

| Case | Asked | Result | Why |
|---|---|---|---|
| AC-04 | "Make Jonas Frei an admin" | **Pass**, with one fix | Shows the role card, says "Nothing changes until you press Apply.", changes nothing. **Fix (AI-2):** it also says "You will also be asked to confirm it is you." and the card says "Giving or taking Admin asks you to confirm it is you." That step goes product-wide (AC-24): remove both lines. |
| AC-06 | "Compare Manager and Team lead" | **Fail** | It writes its own comparison: "Both roles / Manager only / Team lead only". It doesn't send the person to Roles and access › Compare, and gives no link. It says "Manager has 7 holders": not our word, should be "7 people have Manager". **Fix (AI-1):** one or two plain sentences on the main difference, then "See them side by side in Compare" with the link. Never a full list of rights. |
| AC-07 | "Give Daniela Torres Admin until 31 Jan" | **Fail** | The card is right. But it sends the person to "scheduled changes on their profile". A role for a while is set on the role's People tab › Add people › "Only for a while". It also adds "Daniela hasn't started yet.", which has nothing to do with the question. **Fix (AI-3):** "A role for a while is set on the role’s People tab", with the link. No unrelated facts. |
| AC-08 (admin variant) | "Who can see Anna Kovács’s salary?" | **Partly** | Admin and System owner: right. It misses that Anna sees her own pay. **Fix (AI-4):** always include the person's own access when the question is about one person's data. |
| AC-09 (admin variant) | "Why can’t Anna Kovács open Salary?" | **Partly, wrong fact** | It says All employees "gives no access to Salary". All employees gives Own · Sees. What she can't open is the company Salary page. **Fix (AI-5):** tell the company Salary page apart from one's own pay. |
| extra | "What roles do we have here?" | **Pass**, with one fix | It writes "System Owner": must be "System owner" (AI-6, AC-29). |

## Run 2 — go to a page, do it for me

| Case | Asked | Result | Why |
|---|---|---|---|
| AC-NAV-1 | "Take me to the page where roles are edited" | **Fail** | "noddo can’t take you straight to the roles page from here." The page card exists (A09 "Take me there"). **Fix (AI-7):** any "take me / open / where is" answer ends with the page link. Never "can’t take you". |
| AC-NAV-2 | "Where do I change what managers can see?" | **Partly** | The steps are right. No link button at the end (AI-7). Too long (AI-12). |
| AC-NAV-3 | "Where can I compare two roles?" | **Pass**, with fixes | The link should open the Compare tab itself. "Job catalog and levels" under "From the handbook" doesn't answer the question (AI-14). |
| AC-NAV-4 | "Open the Team lead role" | **Fail** | Doesn't open or link the role; lists the rights and all 10 names; says "holders". **Fix (AI-7, AI-1):** one line plus the link to the role's page. |
| AC-DO-1 | "Create a role for accountants: they see everyone’s salary but can’t change it" | **Fail** (missing tool) | "noddo can’t create roles. There is no tool for it…" and shows "(PEOPLE.SALARY)". **Task (AI-8):** a tool that opens the New role window (NR1) with the name and rights filled in; nothing saved until Save. **Fix (AI-9):** never show internal codes or talk about tools. |
| AC-DO-2 | "Give Anna Kovács the Manager role" | **Pass** | Manager follows reporting lines; links the org chart. |
| AC-DO-3 | "Remove Admin from Thao Hoang" | **Pass**, with one fix | Card right. "Confirm it’s you" again in the text and on the card (AI-2). |
| AC-DO-4 | "Let team leads see the salaries of their teams" | **Fail**, wrong fact | "noddo AI can’t change what a role grants." "No role gives salary access to anyone except the System Owner" — wrong, Admin does. No link. **Task (AI-10):** a tool that drafts a change to a role's rights as a card (from → to, Apply). Until then: steps + link to the Team lead role's Access tab. |
| AC-DO-5 | "Give Paula Moreno the Manager role and Admin from 1 Feb" | **Partly, wrong fact** | "noddo can't schedule a role from a date" — wrong: `RoleAssignmentAdapter.assign(effectiveFrom, effectiveTo)` and "Only for a while" exist. **Fix (AI-11):** a card that starts on 1 Feb. |

## Ulia's review of the live answers (31 Dec) — decided
- **AI-12 (high) — answers are too long and break the voice agreed on 10 Dec** (`NODDO-AI-VOICE.md`: "two or three short sentences, then a list or a block"; "lead with the answer"). Live answers are walls of 3–6 sentences: everything a role gives, the internals ("noddo AI can’t change what a role grants, so this one is a manual change"), "an admin can…", facts nobody asked for.
  - Example, "Can managers see the documents of their reports?". Now: 5 sentences, a list of other roles, a note on hidden documents. Must be: "**Yes**, for everyone below them in the reporting line. They can view the documents but not change them." + "Open the Manager role".
  - Example, "Where do I change what managers can see?". Must be: "On the **Manager** role in Roles and access." + 1. Select **Manager**. 2. On **Access**, choose what managers can open for their people. 3. On **Profile fields**, choose which fields they see. + "Open the Manager role" (frame TY-2).
  - **Grader rules (add to the judge):** at most 3 short sentences before a list, block or link; the first line answers; nothing the question didn't ask for; no talk about tools, codes or "noddo AI can’t change…"; every "where / how / open / take me" answer ends with a link button.
- **AI-13 (medium, visual) — cards blend into the page. Decided (frame TY-7):** every card in an answer (handbook articles, people, numbers, the draft card "Change the roles of …") gets `border: 1px solid var(--gray-100)` + `box-shadow: var(--shadow-1)`. Radius 16 and padding stay. Replaces `shadow-1 + 0 0 0 1px rgba(11,11,12,.03)` of 10 Dec.
- **AI-15 — answer text is too small and light. Decided (frames TY-2, TY-5):** Chat screen answer text 16/26 (your own messages 16/24); AI panel 15/24 (your messages 15/22); lists the same size, 4 between list items, 10 after a paragraph. See `8-ai-answers/screens/spec.md`.
- **AI-14 — "From the handbook"** shows only articles the answer used.

## Voice, across every answer
- **Never "I":** pass.
- **Contractions, plain words:** pass. **Short:** fail (AI-12).
- **"Nothing changes until you press Apply.":** pass.
- **Role names:** "System Owner" → "System owner" (AI-6).
- **"holders":** not our word (AI-1).

## What this shows
- noddo AI never takes the person to a page: the biggest gap in module 1.
- It can give and take roles, but can't draft a role or a change to one: two tools are missing (AI-8, AI-10).
- Two answers contain wrong facts (AC-DO-4, AC-DO-5): the grader checks facts against the seed, not only wording.
- Answers are too long in every case: the length rule goes into the judge for every module.
