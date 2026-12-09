# noddo — the AI package (9 Dec 2026)

Everything about AI in one package: the sidebar, Agents & flows (the renamed Automations), the Chat screen, the AI panel on the right, the tab that opens it, the product-wide standard for a page while the panel is open, fixes to built screens, the product decisions about agents, and questions for you.

**Start with `RULES.md`, then `6-fixes-built-screens/FIXES.md`, then the folders in order.**

## The 1:1 rule
Every screen ships as HTML + PNG + spec + words + measured values. A screenshot of the built screen, taken at the frame's size, laid over the board PNG (`tools/overlay.html`) shows no difference.

- **Frames are 1710 × 1112** (MacBook Air 15 — the main size). A few are 1440 × 932 (Air 13) or 1280 × 800; each spec says which. Check every state at 1710 × 1112 and at 1440 × 932.
- **Measurements win over pictures; the spec wins over the export HTML.** `measurements/<frame>.md` lists every element: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, and the Hugeicons name of every icon (stroke 1.75).
- The export HTML uses the boards' own class names. Rebuild with the product's components (`design/rules/DESIGN_SYSTEM.md` § 5); the HTML is the reference for values, not code to paste.

## What is inside
| Folder | What | Frames |
|---|---|---|
| `RULES.md` | Product-wide rules that are new or changed in this package | — |
| `DECISIONS-agents.md` | The ten product decisions about agents (all decided) | — |
| `QUESTIONS.md` | Questions for code, and the answer to Q-47 | — |
| `1-sidebar/` | The approved sidebar | 1 |
| `2-agents-and-flows/` | Agents & flows: list, Activity, New agent or flow, agent made in chat, agent page, every state | 22 |
| `3-chat-screen/` | The Chat screen (the sidebar's Chat item) | 9 |
| `4-ai-panel/` | The AI panel on the right, the tab that opens it, "Ask noddo" on a selection | 27 |
| `5-page-with-panel-open/` | The standard: what every page does while the panel is open, with examples on real screens | 26 |
| `6-fixes-built-screens/` | `FIXES.md` — what changes on screens that are already built, and two bugs | — |
| `tools/overlay.html` | Board PNG over your screenshot: opacity and difference | — |

Each screen folder: `spec.md`, `words.md`, `export/` (HTML + `assets/` CSS), `images/` (PNG 1×), `renders-2x/`, `measurements/`.

## Rules that hold everywhere (unchanged, as a reminder)
- Buttons are never disabled. An option that does not apply is left out of a menu.
- Empty states sit in the centre of the free area. Lists have no frame — rows divided by hairlines.
- Sentence case, US English, toasts without a period. A wording approved once is used word for word everywhere ("Open in Calendar", "Templates" — never "Library").
- Sample names and data in the frames are examples.

## Not in this package
- **Slack and MCP screens.** You are designing those; send design a task when you want screens.
- **Home, Company hub and the Automations editor are not redrawn** — `FIXES.md` § 1 says the few things that change there (Home: "+" and the microphone in the expanded box, the header ring; hub: plain search; editor: "+" and the microphone).
- The AI entry on the person profile: no header button; the tab on the right edge covers it.
- Document template editor, Notifications, Attendance, Reviews, Forms, Public profile — later rounds.

After your round, Ulia's checker re-tests live at both sizes.
