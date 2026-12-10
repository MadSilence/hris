# Voice input and the Chat start — fixes found live (10 Dec 2026, Ulia, Chat screen in the sandbox)

Applies to every AI box with the microphone (Chat, AI panel, Home expanded box, editor AI window). Frames: `screens/chat-start/` — CE1, CE4 (Done 10 Dec), P09 (voice, Done 9 Dec, for reference).

## V1 · The language is not recognised (§ 0, functional)
Ulia dictated in Russian; the box wrote English words ("But you wouldn't"). The recogniser is fixed to English.
- Must: recognise the language the person actually speaks, with no setting to pick first. A person may speak a different language from the app's language, and switch between messages.
- Way (for code to choose): a transcription service with automatic language detection (e.g. a Whisper-type model on the server), or at least start the browser recogniser with the person's app language and browser languages instead of a hard-coded en-US. Automatic detection is the expected result.
- The words stay in the language spoken; noddo answers in that language too.

## V2 · The waveform does not move (medium, functional)
While dictating, the bars stand still (a fixed picture). Must: the bars follow the live microphone level (the input's volume, e.g. read through an audio analyser on the mic stream), moving from right to left as in P09 / N8; silence = low flat bars. The pulsing dot and the timer stay as drawn.

## V3 · The Chat start box differs from the approved frame (medium, visual)
- Built: flat box. Must: the soft shadow (`--shadow-2`, 1 px `--gray-100` border, radius 20); hover and typing: border `--accent-ring`, never a grey fill.
- Built: a spark at the bottom left of the box, "+" moved to the right next to the microphone. Approved (N1j / CH1, CE1): "+" at the bottom left, the microphone and Send at the right, no spark inside the box (the spark sits beside the greeting only). Same as AI2 in `1-fixes`.

## V4 · Empty Chat start (decided 10 Dec)
- Target: "For you today" (N1j / CE4) under the box.
- Until it is built, or when it has nothing for this person: four cards of what noddo can do (CE1), 2 × 2 under the box, each an accent-subtle icon tile 40 + a title + a real example in grey. A click puts the example into the box (not sent). Cards: Find anyone / "Who in Design is out next week?" · Get it done / "Request 3 days off in January" · Build a report / "Headcount by team, as of today" · Make an agent / "Tell me when someone’s probation ends".
- The empty chats column shows one quiet line: "Your chats will appear here."
- Measured values: `measurements/chat-start/`.

## V5 · Rule for every AI answer and suggestion
noddo's AI is on the company's side: it never suggests how a person can get more for themselves at the company's cost (bridge days to stretch leave, timing sick days, maxing allowances, gaming approvals). It answers plain questions about the person's own data honestly. Applies to chat answers, "For you today", suggestions and examples.
