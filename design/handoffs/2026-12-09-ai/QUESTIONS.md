# Questions for code, and one answer (AI package, 9 Dec 2026)

## Answer — Q-47 (template card line 2, automations-start)
Take the code's lines. The new dialog (`2-agents-and-flows/` AG2-N1) is a copy of the built New automation dialog, so the second line of a template card says what the template really does. Agent templates add the "✦ Agent" mark; nothing else changes on the card.

## Questions — please answer in QUESTIONS.md in the repo
1. **What noddo sees on a page.** The panel's chip says "About: People · 20", "About: 3 people selected", "About: Agents & flows". What can code actually hand to AI for a page: the list as filtered, the filters, the selection, the open record? Is there a page where it cannot?
2. **Which actions noddo may draft.** P06 shows a drafted message; the design assumes any action is drafted and nothing happens until the person presses the button. Which actions exist at the start (send a message, create a task, request time off, change a team…)? The list decides what P15 ("noddo can't do this — here is where you can") says.
3. **"For you today"** on the Chat start (N1j): where do these come from — the same engine as agents, or its own? How many at most?
4. **Chat search** (Q1, Q2): does it search message text or names only? The design shows the match highlighted inside a message.
5. **The AI step.** Can the current automations engine run an AI step, and what does it cost per employee per month?
6. **What an agent can watch.** Which events and data are available already: time-off requests, document expiry dates, signatures, tasks, hours?
7. **A personal agent with its creator's rights** (decision 3) — automations run with the owner's rights today. Is the personal case possible as is?
8. **Undo after an agent's action** — what does it need, and for which actions is it possible? The design shows "Undo" on the record line (AG2-B3).
9. **MCP = the chat's actions** (decision 10): is the chat's set of allowed actions one list that MCP can reuse as is?
10. **One message a day** (decision 6): can an agent's findings be gathered into one message, with "waits for your yes" sent at once? Design's answer on timing: the gathered message goes out at the start of the person's working day (their time zone, the company's working hours).
11. **The panel under 1360 wide** is 360: the field's placeholder "Ask, search or tell noddo what to do" is cut with an ellipsis there. Fine for design; say if you would rather have a shorter placeholder for that width.
