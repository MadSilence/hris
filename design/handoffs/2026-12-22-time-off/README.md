# noddo for Petya — Time off · 22 Dec 2026

The whole Time off feature as approved by Ulia on the board "noddo · Time off" on 21–22 Dec 2026: 161 frames, ten screens, every one ready — nothing here is a draft. Start with this file, then `1-time-off/TASKS-time-off.md`, then each screen's `spec.md`.

## The 1 : 1 rule
A screen is done when a screenshot of the real screen at 1710 × 1112, laid over the frame's PNG in `tools/overlay.html`, shows no difference. Sample names, dates and numbers are sample data.

- **Measurements win over pictures; the spec wins over the export.** The export HTML is a reference picture, never a source of values.
- Check every state at 1710 × 1112 (MacBook Air 15) and at 1470 × 956 (Air 13).
- Ulia's checker re-tests live after the round.

## What is inside
```
1-time-off/
  TASKS-time-off.md        what the product must get for this design (tasks, not questions)
  icons.md                 every icon by its Hugeicons name
  tokens.css               the tokens the frames were drawn with
  screens/<screen>/
    spec.md                from SCREEN_SPEC_TEMPLATE; status ready
    words.md               every string of every frame
    export/<frame>.html    the frame as a standalone page (assets/ next to it)
    images/<frame>.png     1710 × 1112, 1×
  measurements/<screen>/<frame>.md   every element: position, size, font, colour with its token, border, radius, padding, gap, shadow, icon name
  renders-2x/<screen>/<frame>@2x.png
  components/<screen>/<frame>-window@2x.png   every window cropped at 2×
tools/overlay.html         frame PNG over a screenshot: opacity and difference
```

| Screen | Frames | Status |
|---|---|---|
| `time-off-settings-main` | 21 | ready |
| `time-off-policy-wizard` | 36 | ready |
| `time-off-policy-page` | 54 | ready |
| `time-off-categories` | 6 | ready |
| `time-off-doctors-note` | 7 | ready |
| `time-off-emails` | 3 | ready |
| `time-off-sick-pay` | 4 | ready |
| `time-off-busy-times` | 19 | ready |
| `time-off-assign-policy` | 5 | ready |
| `time-off-law-changed` | 6 | ready |

## Rules that hold on every screen here
- **Windows on a small screen (product rule, decided 22 Dec).** Windows are drawn for a MacBook Air 15. A window that fits the screen at full size is never scaled. A window that does not fit (taller than the screen minus 48) is made smaller in proportion to the screen: scale = screen width ÷ 1710 — 86 % on a MacBook Air 13 (1470 × 956). Everything inside scales together (text 14 → 12, fields, gaps, icons); the page behind it is not scaled; no scroll. Lower limit 80 %: under that the window stays at 80 % and its body scrolls, header and footer fixed. The AI tab, toasts and menus opened from the page are not scaled. One place for it: the shared Dialog. Five Time off windows need it on an Air 13 and are drawn that way (frames `TT-38a…e`, 1470 × 956 inside the 1710 × 1112 picture): Add a busy time with "Only a few" (923, 969 high at full size), Time at work with every rule (902, 914), the opened sick leave with both lines (942).
- **Periods (product rule, decided 22 Dec).** A line that is one sentence has no period: descriptions, hints, notes, empty states, tooltips, lines in windows, rule lines, the save pill ("All changes are saved"). Field errors never end with a period ("Add a name"). Several sentences together keep their periods, the last one too ("Nothing is lost. Try again in a moment."). Toasts, buttons, labels, headings, chips: no period, as before. Emails keep normal punctuation. The frames and `words.md` already follow this; the voice & tone guide is updated. The rest of the product gets it with the next fixes package.
- **The policy's colour dot sits right before the policy's name in every dialog title** ("Delete ● Sick leave?").
- **Buttons are never disabled**; what does not apply is left out. No ⋯ menu with one action. Windows open centred; footers are built as drawn on each frame.
- **No framed tables**: hairline rows.
- **Tooltips are light** (the app tooltip), never black.
- **Hints only where a setting is unclear.** A wizard step's picture cards always stay.
- **A list of people in Settings** looks like the policy's People tab: one card, "Find a person" in the table's head, Add people (secondary, plus) on the right of the same row.
- **Words:** US spelling; "Remove", never "Take off" (a person from a policy); an approved string is reused word for word.
- **Pictures in emails carry no words, letters or numbers** — noddo is translated, pictures are not.
- **Never circles of different sizes next to each other, and no fields of many small dots**, in any picture.
- **Icons:** Hugeicons Stroke Rounded only, by the names in `icons.md`.

## Not in this package
- Importing balances and past time off (its own place in Settings, later).
- Sick pay by percent that changes by day (after the country research).
- The Inbox note for the no-limit heads-up (when the Inbox design is approved).
- The real policy sets for each country (next iteration, with Ulia).
- Public holidays — a separate feature and package.
- AI-panel versions of every screen: the panel is drawn on the frames where it matters (S5, S16, S17, 9, 14, 1d); elsewhere it behaves as on every page.
