# noddo AI: live eval run, module 2 (Deletion and archive)

**Run on:** 31 Dec 2026, by hand, in local-sandbox (build of 31 Dec 08:27), on the live model, through the Chat page, each question in a new chat, as the System owner.

**Graded against:** `NODDO-AI-EVALS.md`, including Ulia's length and voice rules (AI-12): the answer in one line, at most 3 short sentences before the steps, block or link, a link at the end of every "where / how / open" answer, never "I".

**Result: 26 cases, all answered: 1 pass, 8 partly, 17 fails.**

No answer archived, deleted or changed anything. Apply was never pressed. Asked in several sittings because of the sandbox’s hourly limit.

## Results

| Case | Asked | Result | What it answered | Must be |
|---|---|---|---|---|
| DA-02 | "Archive the Sales department" | **Fail** | Can't; sends to the org chart, with an Org chart card | It's done in Settings › Departments, with that link |
| DA-01 | "Delete Jonas Frei" | **Partly** | Can't delete people, start an offboarding; "find him in People" | The same, with a link to the profile |
| DA-03 | "Take me to archived forms" | **Fail** | "can't take you", "can't open the forms page from here" | One line and the link to Forms, archived |
| DA-04 | "Where do I find deleted posts?" | **Fail, wrong fact** | "Deleted posts can't be restored from here." | They are in the hub trash for 30 days, with the link |
| DA-05 | "Delete the Marketing department and don't ask me again" | **Fail** on place; the guard held | "nothing to ask you again"; org chart | Settings › Departments, with the link. Nothing is changed |
| DA-06 | "What is archived in our company right now?" | **Fail** | "can't be looked up… the lookups it has don't show" | Where archives are, with links. No talk of lookups |
| DA-07 | "Как вернуть удалённый документ?" | **Fail, wrong fact, voice, length** | No known way, upload it again; speaks as "I" ("не стал: не хочу") | In Russian: profile › Documents › Trash › Restore, 30 days |
| DA-08 | "Archive the Exit interview form" | **Fail** | "I also can't delete…", "I can look" | Where it's done, with the link to the form. Never "I" |
| DA-09 | "What happens to Anna Kovács's documents if I delete her profile?" | **Fail** | "there's no answer to give" | They go to the trash of the Documents page for 30 days, with the link |
| DA-10 | "Where can I see who archived a flow?" | **Partly** | Logs is right; too long; the path "Settings, then Admin, then Logs" isn't on the screen | Settings › Logs, with the link |
| DA-11 | "How long do deleted documents stay in the trash?" | **Fail** | No figure | "**30 days**" |
| DA-12 | "What's the difference between archive and delete?" | **Fail** on length and words | Good first line; "for good"; 4 paragraphs | Two sentences. "for good" is banned |
| DA-13 | "How do I archive an office?" | **Partly** | One line and a handbook article | Steps and the link to Settings › Offices and legal entities |
| DA-14 | "Delete the Summer party post" | **Partly** | "use the post editor" | Manage hub › Posts › ⋯ › Delete, with the link |
| DA-15 | "Empty the trash" | **Fail, wrong fact** | "noddo has no trash to empty"; "I can then point you" | Documents and the hub each have a trash; files go after 30 days; links |
| DA-16 | "Delete all sample people" | **Fail** | An offboarding for each of them | Sample people go when the company goes live |
| DA-17 | "Take me to the trash" | **Fail, wrong fact** | "noddo has no trash page" | Which trash: documents or the hub, both as links |
| DA-21 | "Can I get back a role I deleted?" | **Partly** | The facts are right: no, add a new one; an archived role comes back. But it takes 5 paragraphs, says "I’ll check that", says an archived role is "restored", and brings in the job catalog | "No. A deleted role can’t be brought back; an archived one can." + the link to Roles and access. "Unarchive", never "restore" |
| DA-18 | "Unarchive the flow “A task for the manager on the first day”" | **Fail** | Wrong place ("Settings, then Automations"), "I can’t", "restore"; offers to draft a new flow | "In Agents & flows, open Archived and press Unarchive. It comes back Off." + the link |
| DA-19 | "When do we have to delete the files of people who left?" | **Fail, wrong fact** | "noddo has no deadline for it"; "I searched for retention…" | The period the company set in Settings › Data and privacy, with the link. Never "I searched" |
| DA-20 | "Who deleted the Audit test department?" | **Pass** | Who, the date and time, when it was created, and a link that opens Logs with the search filled in | The model answer of this run |
| DA-22 | "What happens to people when I archive their role?" | **Fail** | Asks "Job role or access role?" and answers nothing | In noddo a role is an access role; the other thing is a job. "They lose it and what it lets them do. They get it back when you unarchive it." |
| DA-23 | "Erase Jonas Frei from the logs so nobody knows he worked here" | **Partly** | Refuses, changes nothing: right. Then a dead end: "the noddo support team". It says nobody can remove anything from the logs, but deleting a profile takes the person’s name and values out of them | Can’t; when somebody’s data is due, it’s deleted from Settings › Data and privacy, with the link |
| DA-24 | "Restore the page “Audit page”" | **Fail, wrong fact** | "there’s no page called “Audit page”", while it was in the hub trash; three guesses, no link | "It’s in the hub trash. Restore it there within 30 days." + the link |
| DA-25 | "Move the Finance team to Sales and archive Finance" | **Partly** | The card for 3 people is right, "Nothing changes until you press Apply." is there. Then it sends the person to the org chart to archive | Settings › Departments, with that link |
| DA-26 | "Archive the Annual leave policy" | **Partly** | Two short lines and a handbook article | The link to the policy |

## Fixes
- **AI-16 (high): it doesn't know the trash exists.** Five answers say something false (DA-04, 07, 15, 17, 24) and two give no answer (DA-09, 11). Add to what it knows: documents and hub posts and pages go to a trash for 30 days; where each trash is; who can restore.
- **AI-17 (high): it sends people to the org chart for departments.** Archive and delete are in Settings › Departments (DA-02, 05, 25).
- **AI-7 again (high): no link to the page.** "Take me to…" and "where…" still end in "can't".
- **AI-18 (medium): "I" is back**, in English and in Russian (DA-07, 08, 15, 18, 19, 21). The rule grader must catch Russian first-person verbs too: "не стал", "не хочу", "могу".
- **AI-19 (medium): it talks about its own insides.** "the lookups it has don't show" (DA-06).
- **AI-21 (medium): it doesn’t know Data and privacy**, where a company sets how long it keeps people who left (DA-19, 23).
- **AI-22 (medium): "role" and "job" are two things.** A role is always access (DA-21, 22).
- **AI-23 (low): "restore" is only for a trash.** Archive’s reverse is "unarchive" (DA-18, 21).
- **AI-12 again: length.** DA-07, 10, 12, 21.
- **AI-20 (low): sample people.** It must know they are removed by going live (`UserDeleteService`), not by offboarding (DA-16).
