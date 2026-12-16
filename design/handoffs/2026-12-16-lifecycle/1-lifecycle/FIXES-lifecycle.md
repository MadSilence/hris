# Lifecycle — what to build and what to change (16 Dec 2026)

Everything here was drawn on Ulia's board "Lifecycle" and approved by her (green Done under every frame). Rejected directions are not in this package. Each screen folder has `spec.md` (status: ready), `words.md`, the exports and pictures; `measurements/` has every element of every frame with its token and Hugeicons name; `components/` has crops at 2× with computed values.

Checked: every frame at its board size (1710×1112 = MacBook Air 15; A13-1/A13-2 at 1470×956 = Air 13; phones 375/390), as an admin, as a line manager with VIEW over their reports (MV-1, MV-2), as the new hire (Home block, link page), as the person doing a task (PR-TW-A-tasks).

## Words, product-wide
- Toasts have no period. US spelling ("canceled"). Sentence case. A string approved once is reused word for word.
- No pronouns next to a person's name in fields: "John Davis · line manager" (not "her line manager"); the template row reads "Line manager by default". Pronouns stay only in sentences about the person ("Her tasks before the first day…").
- "Finished", not "Completed", for a process (status, tab, group heading, automation wording "A process is finished").

## § 0 Fix first — behaviour
1. **Preboarding is not a process any more.** Two processes: Onboarding and Offboarding. While the new person has no account, their own tasks before day 1 are on the link page; once they log in, what's left is in Tasks. Remove the preboarding type, the rule "one preboarding per person, ever", `ProcessLine` kind "preboarding", the token `--process-preboarding` and the Ocean blue on processes. (lifecycle-start-process, lifecycle-page, lifecycle-outside, lifecycle-link-page)
2. **Remove the confidential process** — `LifecycleProcess.confidential`, the narrowing in `TaskAccess`, `ConfidentialTerminations` — and the "Keep it quiet until it's announced" option in End employment. Offboardings follow ordinary access rights.
3. **No archive for processes.** Remove "Archive process" (menu, API action, any archived filter for processes). Archive exists only for templates.
4. **Templates:** a template with processes is never deletable — Delete is not offered in its menu (T5); a never-used one offers Delete with a confirmation (TA-1, TA-3). Archive confirms (TA-2). Duplicate opens the copy at once (TA-5).
5. **Due date on a day off** moves to the doing person's working day before (work schedule + public holidays); Day 1 and last-day tasks never move; hand-set dates stay; keep the original to show "Moved from {date}: a day off for {name}" (WD-1, WD-2).
6. **Start date / last day moved:** nothing moves until "Move tasks"; "Keep dates" closes the banner (PR-S1, OF-P2). Replaces the single "Recalculate dates".
7. **Mentor** (new): an optional person picked when a process starts; tasks for the Mentor row go to them; with no mentor and mentor tasks in the template, Start shows the warning and "Mentor's tasks": give them to the onboarding manager (default) or don't add them (MN-1…MN-4).

## § 1 Changes to screens already built
| Screen (repo folder) | Now → must be | Board frame |
|---|---|---|
| home-processes (HW09) | Preboarding row → "Onboarding · starts {d Mon}" (Large "Starts {d Mon}"), green bar; "{n} onboarding" counts planned ones; subtitle "Onboarding and offboarding in progress: who is where, and what is late." | lifecycle-outside/FX-1 |
| profile-tasks (TG11, TG14) | Preboarding line → onboarding line (green, Login03, "Onboarding · starts …"); with no account: "Her tasks are on her link page" + open-page icon | FX-2, FX-3 |
| profile-header (AQ-08) | "Start preboarding" → "Start onboarding"; Draft and Joining menus as FX-4/FX-5; **no Edit button in the header**; primary "Invite" / "Resend invitation" | FX-4, FX-5 |
| Task window everywhere (TaskDialog) | One structure, 560 / radius 24 / padding 32: process icon + source · ×; title 24/30; description; facts Due · About / Who does it; Due and Who does it changeable for whoever runs the process; Cancel task (ghost red) · Mark done | lifecycle-process-page/PR-TW-A, PR-T2, PR-T3, PR-TW-A-tasks |
| Add a task (profile, Tasks page, process) | Title (required) + Description (optional, 80 high) + Who does it · Due; in a process the hint "Its person hears about it at once." | PR-A1 |
| flow-send-a-form (Agents & flows step) | Pencil button → questions under the field, "Show all {n} questions", "Edit a copy" (new-tab icon) with the hint on its own line | flow-send-a-form/FB-1, FB-2 |
| Lifecycle questionnaire task | Old card with "Edit form · Choose another" / "and N more" → variant B | lifecycle-questionnaire-task |
| report-overdue-tasks | Description: onboarding and offboarding tasks only (drop "preboarding") | — (words only) |
| Every Lifecycle frame | Icons are Hugeicons only (names in measurements); an earlier export with hand-drawn chevrons/ticks is superseded | all |

## § 2 New screens (build from the specs)
| Folder | Frames | Spec |
|---|---|---|
| lifecycle-page | 23 | screens/lifecycle-page/spec.md |
| lifecycle-outside | 5 | screens/lifecycle-outside/spec.md |
| lifecycle-template-editor | 28 | screens/lifecycle-template-editor/spec.md |
| lifecycle-questionnaire-task | 4 | screens/lifecycle-questionnaire-task/spec.md |
| lifecycle-start-process | 15 | screens/lifecycle-start-process/spec.md |
| lifecycle-process-page | 35 | screens/lifecycle-process-page/spec.md |
| lifecycle-home-block | 6 | screens/lifecycle-home-block/spec.md |
| lifecycle-link-page | 16 | screens/lifecycle-link-page/spec.md |
| lifecycle-emails | 4 | screens/lifecycle-emails/spec.md |
| lifecycle-offboarding | 4 | screens/lifecycle-offboarding/spec.md |
| flow-send-a-form | 2 | screens/flow-send-a-form/spec.md |

## Changes to SPEC (exceptions Ulia approved as drawn)
- "On the link page" chip and the link-page line: #EAF0FD / #2342A0 (former preboarding blue).
- Start a process window 760 wide.
- The public link page keeps round (pill) buttons.
