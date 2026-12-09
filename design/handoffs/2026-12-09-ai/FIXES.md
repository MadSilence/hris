# FIXES — screens that are already built (AI package, 9 Dec 2026)

Checked in the live sandbox on 8 Dec at 1710 × 1112 (MacBook Air 15), as an admin. "Now" is what is built; "Must be" is the approved design. Frame names point into this package.

## § 0 Fix first — broken behaviour

**B1. Home › "Waiting on you": the front card is tilted.**
Now: the card shown first sits at an angle (seen with "1 of 1" too). Picture: `bugs/home-waiting-tilted-card.png`.
Must be: the card that is showing right now is **always straight** — with one card or many. Only the cards behind it form the stack. When the next card comes to the front it straightens.

**B2. Home › "Waiting on you": the toast lands on the card stack.**
Now: after Approve, "Time off approved · Undo" appears on top of the widget's card stack. Picture: `bugs/home-waiting-toast.png`.
Must be: the shared toast in its normal place on the page (no period, with Undo). The widget goes straight to the next card, or to its empty state, with no leftover card under the toast.

## § 1 Differences, by screen

**F1. Person profile — the tab bar is as wide as the page, not as wide as its tabs.**
Now: the bar with Public profile · Personal info · Documents · Time off · Salary · Attendance · Forms · Reviews · Tasks · Notes is only as wide as the tabs inside it.
Must be: the bar spans the whole content width, from the left page margin to the right one, so it separates the header from the tab's content across the page. Values (frames `5-page-with-panel-open/` STD-S6a, STD-S10a, STD-S11a):
- bar: full content width (1406 at 1710 × 1112: x 272 → 1678), height 36, radius 999, background `--surface-mist` (#F3F3F5), padding 4, gap 4; 40 under the header, 40 above the tab's content;
- tabs keep their own width and sit from the left: height 28, padding 0 12, radius 999, 14/20 500, `--text-secondary`; the open tab `--accent-muted` fill, `--accent-text`.
- With the AI panel open the bar is still full width of the narrower page and the tab padding goes 12 → 9 (STD-S6b, S10b, S11b).

**F2. Every page — remove the "✦ AI" button from the page header.**
Now: a "✦ AI" button at the right end of page headers.
Must be: no AI button in any page header. The way in is the tab on the right edge (`RULES.md` § 2, `4-ai-panel/` EH-1 … EH-5). The person profile header gets no AI button either.

**F3. Sidebar — names and one new item.** (`1-sidebar/`)
Now: … Attendance, Company hub, Documents, Processes, Reviews, Reports, Automations.
Must be: … Attendance, **Salary**, Company hub, Documents, **Lifecycle**, Reviews, Reports, **Agents & flows**. Page titles, breadcrumbs and empty states take the new names.

**F4. Automations list → Agents & flows.** (`2-agents-and-flows/`)
- Title "Agents & flows", sub-line "Work that runs by itself, and agents that keep an eye on things for you."
- Tabs **Mine · Company · Templates**, a hairline, **Activity** (AG2-A1-1, AG2-ACT-3). No separate Templates section.
- The card is new (AG2-A1-1; long name, failed run, paused — AG2-ST-6). It replaces the built automation card for flows as well.
- **Create** opens the dialog "New agent or flow" (AG2-N1) — it replaces the Create menu. It is the built New automation dialog with these differences only: the title; 960 × 836 centred (three rows of templates show, a soft fade under them — never more than three rows on screen); the "✦ Agent" mark on agent templates; "+" and the microphone in the field.
- Empty (AG2-ST-2b) is the built empty Automations with the new words; no tabs, search or filters while there is nothing.
- "Draft with AI" (in the dialog and in the empty state) opens the AI panel on the right; the agent or flow is made in that chat (AG2-F2-1 … F2-3).

**F5. Home — the AI box stays; the ring in the header moves.**
The AI box on Home stays exactly as built (it is the quick launcher: search, quick actions, ask; the tab on the right edge is the chat with its history — they do not duplicate each other). Enter still opens the Chat screen with the question.

One addition to the box: **when it is expanded (focused), its field gets "+" (attach a file) and the microphone before the send button** — the same two controls as in the panel's field (`4-ai-panel/` P03, P09, P10). **Collapsed, the box has neither** — it stays as it is now.

The ring behind the header is wrong on wide windows. Pictures: `home-ring/HM-5a-ring-as-built.html` (now) and `home-ring/HM-6-ring-fixed.html` (must be), both 1710 × 1112; the page in them is the handed Home design in the built layout, shown as an image.
- Now: the ring is tied to the right edge of the band (the window), while "My profile" and the AI box sit in the content column (1200, centred). On a wide window the column moves to the centre, the ring stays in the corner, and "My profile" lands on the ring; on the far right only a strip of the ring shows.
- Must be: **the ring is tied to the content column.** Its centre is **17 px to the left of the column's right edge and 33 px below the top of the band**, at every window width. Size and stroke stay as built (measured from a screenshot, so approximate: radius to the middle of the stroke about 255, stroke about 82, i.e. outer radius about 296; colour and opacity as built). The band still runs the full width and clips the ring at its top; the cards cover its lower part as now.
- Result: "My profile" and the box always sit the same way against the ring; on a very wide window there is plain band to the right of the ring.
- This replaces the ring numbers in `design/screens/home/spec.md` ("ring 600 box, r 200, stroke 80, at right −180 / top −200"): Ulia chose the ring as built, moved.
(Ulia, 9 Dec.)

**F6. Company hub — no AI in the search box.**
Now: an "ask" box with the spark.
Must be: a plain search field, "Search pages and news" (as on `5-page-with-panel-open/` STD-S3a). The same on the handbook page: plain search. AI on these pages is reached by the tab, like everywhere.

**F7. Automations editor (canvas) — one small addition, nothing else.**
The AI stays where it is and as it is: the AI node on top of the vertical tool stack, its own window. The only change: add **"+" (attach a file) and the microphone** to that window's field, before the send button — the same two controls as in the panel's field (`4-ai-panel/` P03, P09, P10). The tab on the right edge is not added on the canvas. (Ulia, 9 Dec.)

**F8. One wording for "see it where it lives".**
"Open in the calendar" → **"Open in Calendar"**. Same pattern: "Open in Documents", "Open in Chat".

**F9. Long file and document names — cut in the middle.** `RULES.md` § 7.

**F10. Selection bars — add "Ask noddo".** `RULES.md` § 4, frames G1, G2. People first; then every list with a selection bar (Documents section and profile tab, Salary, Tasks).

## § 2 New screens in this package
| What | Folder | Spec |
|---|---|---|
| Sidebar | `1-sidebar/` | `spec.md` |
| Agents & flows — list, Activity, dialog, chat creation, agent page, states | `2-agents-and-flows/` | `spec.md` |
| Chat screen | `3-chat-screen/` | `spec.md` |
| AI panel, the tab, Ask noddo on a selection | `4-ai-panel/` | `spec.md` |
| A page with the panel open — the standard and examples | `5-page-with-panel-open/` | `STANDARD.md` |
