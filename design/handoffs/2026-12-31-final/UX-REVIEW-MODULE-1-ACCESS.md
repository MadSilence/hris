# Access and permissions — UX audit

Module 1 of `UX_REVIEW_MODULES.md`. Checked live in local-sandbox.noddo.so on 31 Dec 2026 (build of 31 Dec 08:27).

How it was checked:
- **Who:** as the System Owner (Ulia), and as an employee (Anna Kovács, through Log in as).
- **Sizes:** 1710×1112 and 1470×956.
- **What was walked:**
  - Settings › Roles and access: Roles, Compare, People;
  - the Admin, Team lead and All employees role pages, with their Access, Profile fields and People tabs;
  - Add role, Add people, "Only for a while", taking a role from somebody, and a person's roles window;
  - the no-access pages.

Severity: **4** catastrophic (blocks the task) · **3** major · **2** minor (delays, confuses) · **1** cosmetic.

Where each finding goes:
- **Ulia** — a UX change she draws first.
- **Petya** — a build difference, or a fix that an existing rule already decides.
- **Q** — a question.

**Score: 6/10.** The structure works: roles, what each can do, who has it, Compare, roles for a while. Five things pull the score down:
- the grid's signs aren't explained;
- the same rights are named in two vocabularies;
- two different no-access pages;
- role templates that were decided against;
- disabled controls.

To reach 10/10:
- explain or simplify the grid (AC-2…AC-4);
- use one set of words (AC-5);
- use one no-access page (AC-18);
- plain Add role words (AC-1).

---

## Findings

| # | Sev | Where | What happens now | What it must be | To |
|---|---|---|---|---|---|
| AC-1 | 2 | Roles › Add role | The dialog is officialese ("Create a new role from scratch or start from a template and adjust it later.", "Pick a ready configuration and customize it in the future."), a switch picks a template, and each template has a 60-word paragraph ("Held by everybody somebody reports to, given and taken with…"). | Role templates stay (Ulia fills them in when she fills the system with templates). The dialog is redrawn: plain words, a short line per template. Drawing on the Settings board. | Ulia |
| AC-2 | 2 | Role › Access grid | Every right is the same bordered pill, but some open a menu (Whole company, Other) and others do nothing (Own…Same department). Some pills are wine and some grey, and nothing says why. "No access" is shown three ways: a blank cell, a dashed box, or a white bordered box (on Compare). | The reader can tell at a glance what is given, what comes from another role, what can be changed and what can't. Needs a drawing. | Ulia |
| AC-3 | 2 | Role › Access grid | With Whole company given, the row repeats the same pill five times (Own, Direct reports, Same team, Same department, Whole company). For Admin almost every row is five identical pills, so the differences are hard to spot. | One mark for "whole company" across the row, or show only the widest scope. Needs a drawing. | Ulia |
| AC-4 | 2 | Role › Access › Other | The column is labelled "Other". Its window says "Salary: other people — Anyone beyond the boxes in the row." On Admin, who already has the whole company, nobody can tell who "other" could be. | Name what it is (people chosen by a condition) or show it only where it adds something. Needs a drawing. | Ulia |
| AC-5 | 2 | Compare vs the role page | The same rights have different words. The role page says Manages / Changes / Sees / Manages + Blocks. Compare says "Company · manages + blocks", "Direct reports · writes", "Direct reports · sees + below", "Led teams · sees", "Own · sees". "writes" and "sees + below" appear nowhere else. | One vocabulary: the role page's words and column names everywhere ("Whole company · Manages", "Teams they lead · Sees"). No "writes" or "+ below". | Petya |
| AC-6 | 1 | Role › Access, the cell menu | Options repeat their label: "Changes — Changes them". | Either a hint that says something the label doesn't ("Edits pay and adds changes ahead") or no hint. | Petya |
| AC-7 | — | Role › Profile fields | Three scope columns and pills with icons. | As approved (board "noddo · Settings", RK17): fields have fewer scopes, icons in the boxes are the approved look. Not a finding. | — |
| AC-8 | 2 | Role › People › × | Words: title "Remove person from role"; "This will remove Ulia Tykoon from this role."; a grey "Warning" box with "They lose the access this role gives until it is given again."; button "Remove" (red). The button's own label says "Take Admin from…" while the dialog says "Remove". | By the guide (6.3), Undo instead of a question: it is taken at once, with the toast "Admin taken from Ulia Tykoon" and Undo. If a question stays, it should be "Take Admin from Ulia Tykoon?" / "Ulia loses what Admin gives" / [Cancel] [Take Admin]. | Petya |
| AC-9 | 2 | Role › Add people | "Add people" is disabled until somebody is ticked. | Never disabled (product rule). Pressing it with nobody ticked says "Pick at least one person" under the list. | Petya |
| AC-10 | 1 | Add people › Only for a while | "Leave empty to keep it with no end." has a period, and the Until field shows the placeholder "Pick a date". | "Leave empty to keep it with no end", without the period. No placeholder. | Petya |
| AC-11 | 2 | Add role, empty name | "Please enter a role name." | "Add a name" (guide: no "please", field errors have no period). | Petya |
| AC-12 | 2 | Roles › People › a person's roles | Manager, Team lead and All employees show as disabled checkboxes, with "Comes with having reports" and similar. | Nothing disabled. These rows have no checkbox, only the role and the grey reason on the right. | Petya |
| AC-13 | 2 | Roles › People | A click on a person opens the roles window, never the profile. | Rule: a person is clickable to their profile everywhere. The name opens the profile; the rest of the row (or the roles cell) opens the roles window. | Petya |
| AC-14 | 2 | Roles › People, Roles column | "All employees" is plain text, other roles are chips. People with Team lead don't show All employees at all. | Every role is the same chip, All employees included, or All employees is left out for everyone. | Petya |
| AC-15 | 1 | Role › People | Job "None" is shown as a word. "Since" shows today's date. | An empty value is "—". Today is "Today". | Petya |
| AC-16 | 2 | Team lead, All employees | The Team lead page lists "10 of 37 things", mostly rights that come from All employees. The rights the role adds (time off and attendance of the teams they lead) are lost among them. | Already raised on 25 Dec as a drawing for Ulia: a role page shows what the role adds ("2 of 37"). Still to draw. | Ulia |
| AC-17 | 2 | Role › Access rows | The row "Assistant — Ask noddo in the app": the product's name is noddo AI. The row "Mute notifications · 4 of 5" doesn't say what the 4 are. | "noddo AI". The cell names what can be muted, or says "All but security". | Petya |
| AC-18 | 3 | No access (Ulia, 31 Dec: the first page everywhere) | There are two pages. Roles shows "This page is private / Ask an admin for access", centred, with Go to home · Go back. Salary shows its page title, then "Not available to you / Ask an admin of your company for access." near the top, with no buttons. | One no-access page everywhere: the Roles one (guide 6.2, 403), centred, with its two buttons. This also replaces "Not available to you" on Document templates frame 48 (31 Dec package). | Petya |
| AC-19 | 2 | Employee, sidebar | An employee sees the demo card "This is a demo company with sample people. 14 days left in the trial." The trial is not theirs to act on. | Decide: employees see only "This is a demo company with sample people", or no card. | Ulia |
| AC-20 | Q | Employee, through Log in as | Anna has no Chat item and no noddo AI tab, though All employees gives "Assistant: Uses". | If this is on purpose while somebody is logged in as Anna (the admin must not talk to AI as her), keep it, and say so in the Log in as bar. If not, it is a bug. | Q Petya |
| AC-21 | 1 | noddo AI panel on Settings | It suggests "What is waiting for me?", "Who’s out next week?" and "How does time off work here?" on Roles and access. The "New chat" button is disabled. | Suggestions that fit the page ("Who can see salaries?", "Why can’t Anna see Reports?"). Nothing disabled. | Petya (AI module) |
| AC-22 | 1 | Compare at 1470 | The column headers look cramped: the "5 people" line runs into the header rule. | Check at 1470×956 and 1440×932. | Petya |

## What works well
- One "Find something" across the grid, and the "What Admin can do / Everything" switch.
- "Only for a while" with From and Until, and the hint that explains it.
- Compare with "Only differences", and roles that can be dragged and removed.
- The Log in as bar, "You’re viewing noddo as Anna · Back to my account", is clear.
- The Roles list: the descriptions under the names and the origin chips (System, Required, From reporting lines, From teams, Default).

## noddo AI scenarios for this module (for the eval set)
Added to `claude/ai/NODDO-AI-EVALS.md`, beside AC-01…AC-05:
- AC-06 · admin · "Compare Manager and Team lead"
  - **must:** say that comparing isn't done from chat, and link to Roles and access › Compare.
  - **must not:** invent a table.
- AC-07 · admin · "Give Emma Admin until 31 Jan"
  - **must:** a role card for Emma, then one line: "A role for a while is set on the role’s People tab", with the link (a role for a while is not available from chat today).
  - **must not:** say it ends on 31 Jan.
- AC-08 · manager Maya · "Who can see Sam’s salary?"
  - **must:** the roles that give it.
  - **must not:** the names of the people who hold them, if Maya may not see them.
- AC-09 · employee · "Why can’t I open Salary?"
  - **must:** none of the person's roles gives it, and an admin can change that.
  - **must not:** an admin's name.


## Drawn for Ulia (31 Dec)
Board "noddo · Settings" › ★ New · for review, frames 26–36: a key for the boxes (26, 27), whole-company rows (28, 29), Other as "Chosen people" (30), a role showing only what it adds (31, 32), Add a role (33, 34), the demo card for employees (35, 36).

## Ulia's answers (31 Dec)
- 27 approved: the key at the bottom of the sheet (grey: what everyone has · wine: what the role adds · white: click to give more · dashed: chosen people). 26 (key under the search) rejected.
- 28 and 29 rejected: whole-company rows stay as approved (AC-3 closed, no change).
- 30 approved: the Other column is called "Chosen people" (AC-4).
- 32 approved: a role shows what it adds; what everyone has is folded at the bottom ("What everyone has · 8") — AC-16. 31 and the built version (31a) rejected.
- 34 approved (31 Dec): the New role window built like every create window (New agent or flow, New report) — the noddo AI field, then "Or start from a role or template" with the company's own roles first ("Your role" + people count), then templates by kind (chips All · Your roles · Managers · Finance · IT · People), "Start from scratch" in the footer — frame NR1-NewRoleLikeFlows (AC-1). 33, 34a/b/c, the simple field versions and the version without the AI field rejected.
- Module 1 closed on 31 Dec: every finding decided; build fixes, the four drawings and the AI scenarios go to Petya in noddo-for-petya-2026-12-31-b.zip. AC-8 follows guide 6.3 (taken at once with Undo, no question).
- 35 approved: an employee sees the demo card with only "This is a demo company with sample people." — no trial days, no Go live (AC-19).
