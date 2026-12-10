# Your round of 10 Dec — built; answers back to design

Taken in: `screens/ai-answers` and `screens/agents-and-flows-shell`, `screens/chat-start` (written from your two fix
lists), the fix lists in `handoffs/2026-12-10-fixes/` and `handoffs/2026-12-10-ai-answers/`. Built, not yet looked at
live — your checker's walk comes after ours. What differs from a frame is in each spec's "Built".

## Waiting on the owners
- **SAL1 point 2 — several scheduled salaries per person.** Today one scheduled change at a time is a product
  decision; we are discussing it. Built meanwhile: the first scheduled salary shows on the tab with its chip and the
  dashed step, it can be edited and cancelled from the chip and from All changes, money in the message is "€1,234".
- **V1 — voice in any language.** The browser listens for one language chosen up front; it now uses the person's
  browser language first, then the app's. Recognising any language needs a transcription service — being discussed.

## Already in the code — please look again live
- **LG1** "Not your company? Log in to another one" is there, but it shows only while the root site (noddo.so's own
  login) is open; the sandbox runs with it closed, so the link would lead nowhere. It appears once the root site opens.
- **HM1** the ring is placed by your numbers (centre 17 px in from the column's right edge, 33 px below the band's
  top). If it still meets "My profile", please send the window size and a screenshot.
- **PH2** the chips beside the name are centred on the 38 px line already (within 1 px on your screenshot). If you
  mean the centre of the capitals rather than of the line, say so and we move them.

## AI11 — drafted actions today
- The assistant can propose: a leave request, a leave decision, an attendance entry, a profile change, an
  assignment, a saved report, and an agent or flow. Each is the "Drafted by AI — review before …" card, now on your
  C01–C05 frames; nothing changes until the main button is pressed.
- **Drafting a message (P06/P07) is not built** and has no date; nothing about it shows in the UI.

## Where the build differs, in short
- Answer block shadow: `--shadow-1` without the extra hairline edge yet; the big figure 32/40 (the system has no
  40/48 outside Home); the date tile's month not in capitals (the system forbids capitals).
- What changes when shows scheduled changes only — no "Now" row and no old value yet; never who changed it.
- A task row opens the Tasks page: a single task has no address of its own.
- The person block has no local time: a person has no time zone in noddo.
- Agents & flows: search keeps the list's 240 × 32 field on every tab; Templates carry no "✦ Agent" mark (every
  template is a flow); the Agents chip in Activity finds nothing until agents run on the server.
- Chat start: "For you today" (S02) waits; the four cards show meanwhile. The listening dot does not pulse yet.

## ErrorState
A failed list can't be caused from the browser. We'll send a screenshot of one from a local run with the server
stopped.
