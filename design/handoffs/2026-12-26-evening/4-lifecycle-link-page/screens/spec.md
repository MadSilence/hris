---
status: ready
screen: lifecycle-link-page-and-empty-fields
owner: Ulia
updated: 2026-12-26
---

# Lifecycle — the new hire's link page: welcome message, first-day plan, who you'll meet

**Added 26 Dec 2026 — approved by Ulia.** Board "Lifecycle". Every frame has Done.

| Frame | Page | Size |
|---|---|---|
| LK1-Page … LK6-Phone, LK15-PageLong, LK16-PhoneDone | 5 · Preboarding page | 1710 wide (phone 390), full height |
| LK7-Editor … LK14-WindowLong, LK17-InsertField, LK18-TaskField, SWA-Prefs | 2 · Template editor | 1710×1112 |
| LK19-ProcessEdit, LK20-ProcessPeople, LK23-ProcessWaits, LK24-TaskEmpty, LK25-TaskFill | 4 · A process | 1710×1112 |
| LK21-StartEmpty | 3 · Start a process | 1710×1112 |

## What it is for
Before the first day, the new person sees a page behind a link (approved 16 Dec). The company can now add three things to it, each optional: a welcome message, a first-day plan, and the people they will meet.

## Where it lives
- The onboarding template editor: a **Link page** button on the right of the header (LK7) opens the window "Link page" (720 wide).
- A running process: ⋯ › **Edit link page** opens the same window with real people (LK19, LK20).
- The link page itself (LK1–LK6, LK15, LK16).

## The window "Link page" (LK8–LK14, LK17, LK20)
- Three sections, each with a toggle (36 × 22, see Changes to SPEC); **all three are off at first**. Nothing on = the page as approved on 16 Dec.
- **Welcome message:** text up to 300 characters, counter "{n} / 300" under the field at its bottom right corner (12/16 tertiary), typing stops at the limit. "/" inserts a field (LK17; see package 5). **Signed by**: a role, a person or the company (LK10).
- **First-day plan:** rows of time · what · where; "Add time".
- **Who you'll meet:** when switched on, it starts with Line manager · Mentor · Team lead · Teammates (LK12); each is removed with ×; "Add" adds a role or a person (LK11). Name + role or job title only, **no contacts**.
- Big team: **at most six people are filled in**, line manager, mentor and team lead included, then teammates; more can be added by hand. A person who is both line manager and team lead shows once; a role with nobody in it is left out.
- Done closes the window; the template saves itself. Errors on Done (LK13): "Write a message or turn it off", "Say what happens at this time", "Add someone or turn it off".
- Long texts (LK14): the window scrolls, Done stays in view.
- On a process (LK20) the window has real people and no "/" hint (the text goes to one person).

## The link page (LK1–LK6, LK15, LK16)
- LK1 everything on; LK2 no people (signed "Everyone at {Company}", the plan is the same list full width); LK3 no plan (people in a row); LK4 only the message; LK6 phone.
- The first-day plan always looks the same: a list of times.
- When every task is done (LK5, phone LK16): message, then First day + Who you'll meet, then "You’re all done", then the tasks.
- Long texts: LK15.

## Process ⋯ menu (LK19)
Edit link page (PencilEdit02) · Send {First name} the link again — Finish process · Change onboarding manager · Cancel process — Delete process.

## An empty field (LK21, LK23–LK25)
Starting a process is never blocked by an empty field.
- **Start a process (LK21):** the empty fields the template uses are offered in the window, in two columns, at most four (Job title, Department, Office, Line manager); none is required. Hint "The welcome message uses these. You can fill them in later." What is picked is saved on the profile.
- **Started without them (LK23):** the link page shows no welcome message until they are filled in. The process page says "The welcome message isn’t on the page yet, {Office and Job title} are empty" + Fill in (opens Personal info). Once filled, the message appears by itself.
- **A task that uses an empty field (LK24, LK25):** a token "Add office" with a chevron in its place; pressing it opens the list, the pick goes into the text and onto the profile. Someone who may not edit that field sees a grey "no office yet" instead.

## Backend tasks
- On the onboarding template, copied to the process: welcome message (text, signed by: role / person / company), first-day plan (time, what, where), who you'll meet (roles and people), each with its on/off.
- The link page DTO returns **only what is switched on**, and for people only name + role or job title (the 16 Dec security boundary still holds for everything else).
- Fields in the message and in Lifecycle task descriptions (new: Lifecycle tasks don't support fields today): firstName, lastName, fullName, startDate, managerName, companyName, jobTitle, office, department (not lastWorkingDay). Same names as `automations/engine/Placeholders.java`.
- Resend the link; save fields picked in Start a process and in a task onto the profile.

## Words
words.md, frame by frame.

## Values
measurements/*.md and .json.

## Changes to SPEC
- **Toggle 36 × 22** (Ulia, 26 Dec, final), knob 18, 2 inside the pill, on = accent — everywhere in the product (`components/desact/switch.tsx`, now 32 × 20; SPEC "Toggle 32×20"). Frame SWA-Prefs shows it.
- **Link page hero sizes** — "Welcome, {First name}" 96, the day count 132 (64 on the phone), section titles 36: as drawn and approved on 26 Dec; outside SPEC's type scale (the page is the welcome, not an app screen).
- **Tints** as drawn and approved by Ulia; keep the values, don't move them to the nearest token: the day-count tile and icon circles on the link page #F8F3F4; the Day 1 column #F3FAF6 on a process and #FBF8F9 in the template editor; an overdue card #FFFBF3 with a #E3AA48 border; done ticks #4BAE76.
- The 300-character limit is Claude's proposal; Ulia asked for "something sensible".

## New components
None beyond the toggle size.

## Open questions
None.
