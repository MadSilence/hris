---
status: built
screen: chat-start (the Chat screen with no chat open) + voice input in every AI box
owner: Ulia
updated: 2026-12-10
---

# Chat start — the box, the empty start, and voice

Adds to `screens/chat/` (N1j / CH1). Written on the code side from Ulia's two fix lists of 10 Dec
(`handoffs/2026-12-10-fixes/VOICE-INPUT-FIXES.md`, `handoffs/2026-12-10-ai-answers/CHAT-FIXES.md`); every frame here
is approved ("Done") on the board "noddo · Where AI lives" › Chat screen (CE1 = S01, CE4 = S02). Values:
`measurements/`. Pictures: `images/`. Pages: `export/`.

## The box
The Chat start box is the big AI field of `screens/agents-and-flows-shell/spec.md` § 3: white, 1 px `--gray-100`,
radius 20, `--shadow-2`; hover and typing: border `--accent-ring`, never a grey fill. Bottom row: "+" (Attach a
file) on the left · space · microphone · Send. No spark inside the box — the spark sits beside the greeting only.
720 × 124.

## When there is nothing to show (S01)
Until "For you today" is built, or when it has nothing for this person: four cards under the box, 2 × 2, gap 12.
Card: white, 1 px `--gray-100`, radius 16, padding 16, gap 14; icon tile 40 (`--accent-subtle`, radius 12, icon 20
`--accent-text`); title 14/20 600; example 13/18 `--text-tertiary`. A click puts the example into the box — it is
not sent.

| Title | Example | Icon |
|---|---|---|
| Find anyone | Who in Design is out next week? | `UserSearch01Icon` |
| Get it done | Request 3 days off in January | `Calendar03Icon` |
| Build a report | Headcount by team, as of today | `ChartHistogramIcon` |
| Make an agent | Tell me when someone’s probation ends | `FlashIcon` |

The empty chats column shows one line "Your chats will appear here." 13/18 `--text-tertiary`, 20 under Search chats.

## For you today (S02)
Once it works it replaces the four cards (as chat N1j). It can always be filled from what everyone has: the
person's own time off ("14.5 days of annual leave" / "Days you can still take this year." / Request time off), who
is out this week, what waits in their Inbox. It never offers "best deals" — noddo's AI is on the company's side.

## Voice (every AI box with a microphone)
- **Language:** the words are recognised in the language the person speaks, with no setting to pick; the text stays
  in that language and noddo answers in it.
- **Waveform:** the bars follow the live microphone level, moving right to left as in ai-panel P09; silence = low
  flat bars. The pulsing dot and the timer as drawn.

## States
| State | What |
|---|---|
| Nothing yet | S01 |
| Something for you | S02 |
| Dictating | ai-panel P09 |
| Loading, error | the Chat screen's own (`screens/chat/`) |

## Words
`words.md`.

## Changes to SPEC
None.

---

## Built
Built 10 Dec, not yet seen live. Differences:
- S02 "For you today" is not built; the four cards show whenever it has nothing, which today is always.
- The voice listens in the browser's first language, then the app's: the browser's recogniser cannot detect a
  language. Any-language recognition is an open question between the owners.
- The listening dot does not pulse: the system has no pulse motion yet.
- Home's closed box keeps its own look with the spark; the expanded box follows the field rule.
