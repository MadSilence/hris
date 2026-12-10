# Fixes — Chat screen and voice input (found live in the sandbox, 10 Dec 2026)

Checked by Ulia on the live Chat screen (Local Sandbox, desktop). Frames for the new start: `screens/chat-start/` (S01, S02), board "noddo · Where AI lives" › Chat screen › CE1, CE4 (Done).

## § 0 Fix first
1. **Voice: the language is not recognised.** Dictated Russian came out as English words ("But you wouldn't"). Must: recognise the language the person speaks with no setting to pick — a person may speak a language other than the app's, and switch between messages. Automatic language detection (e.g. a Whisper-type transcription on the server) is the expected result; at minimum the browser recogniser starts with the person's app and browser languages, never a hard-coded en-US. The words stay in the language spoken; noddo answers in it.
2. **Voice: the waveform does not move.** Must follow the live microphone level (an audio analyser on the mic stream), moving right to left as in ai-panel P09; silence = low flat bars. Dot and timer as drawn.

## § 1 Differences on the Chat start (built → must be)
| Now | Must be | Ref |
|---|---|---|
| The start box is flat | soft shadow `shadow-2`, 1 px `--gray-100` border, radius 20 | chat N1j, S01 |
| A spark at the box's bottom left, "+" moved right next to the microphone | "+" at the bottom left; microphone and Send at the right; no spark inside the box (the spark sits beside the greeting only) | chat N1j, S01 |
| With no chats and no "For you today" items the page is the greeting and the box only | see § 2 | S01 |

## § 2 Decided — the start when there is nothing to show (Ulia, 10 Dec)
| Board | File | What |
|---|---|---|
| Chat screen › CE1 | `screens/chat-start/export/S01-Start-nothing-yet.html` | Until "For you today" is built, or when it has nothing for this person: four cards under the box, 2 × 2, gap 12. Card: white, 1 px `--gray-100`, radius 16, padding 16, gap 14; icon tile 40 (`--accent-subtle`, radius 12, icon 20 `--accent-text`); title 14/20 600; example 13/18 tertiary. A click puts the example into the box (not sent). Cards: **Find anyone** / "Who in Design is out next week?" (`UserSearch01Icon`) · **Get it done** / "Request 3 days off in January" (`Calendar03Icon`) · **Build a report** / "Headcount by team, as of today" (`ChartHistogramIcon`) · **Make an agent** / "Tell me when someone’s probation ends" (`FlashIcon`). The empty chats column shows one line "Your chats will appear here." 13/18 tertiary, 20 under Search chats. |
| Chat screen › CE4 | `screens/chat-start/export/S02-Start-for-you-today.html` | Once "For you today" works it replaces the four cards (as chat N1j); it can always be filled from what everyone has: the person's own time off ("14.5 days of annual leave" / "Days you can still take this year." / Request time off), who's out this week, what waits in their Inbox. |

## Rule for every AI answer and suggestion
noddo's AI is on the company's side: it never suggests how a person can get more for themselves at the company's cost (bridge days to stretch leave, timing sick days, maxing allowances, getting round approvals). It answers plain questions about the person's own data honestly. "For you today" never offers "best deals". Full text: `../RULES-ai-voice.md`.
