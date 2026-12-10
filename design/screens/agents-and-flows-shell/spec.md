---
status: built
screen: agents-and-flows (the whole outer shell, round 2) + the AI field
owner: Ulia
updated: 2026-12-10
---

# Agents & flows — the whole shell, and one AI field everywhere

Adds to `design/screens/agents-and-flows/spec.md` (9 Dec). Approved by Ulia on 10 Dec, every frame here carries a green "Done" on the board "Automation screens" › ★ New — for review. **The flow editor (canvas) is not touched.** Frames are 1710 × 1112 (AF-15: 1440 × 932). Pictures: `screens/agents-and-flows/images/`, pages: `…/export/`, every element measured: `measurements/` (position, size, font, colour with its token, radius, padding, shadow, Hugeicons name), 2× renders: `renders-2x/`.

The page margins follow the product rule (48, `PAGE-MARGINS-PRODUCT-WIDE`); the frames show 32 as the 9 Dec A1-1 did — build 48.

## 1. The list (AF-0 … AF-5, AF-16b, AF-17)
- **Filter row** (AF-0): Search 260 × 36 · chips **All · ✦ Agents · Flows** (32 high, radius pill, 1 px `--gray-200`; selected `--accent-muted` #E9DCE0 fill and border, text `--accent-text`) · at the **right end** a quiet link **"Archived 2"** (Archive02Icon 16, 13/18 500 `--text-secondary`, count `--text-tertiary`). No Status, no Starts when (AG4).
- **Archived opened** (AF-4): the link becomes the accent-muted pill "Archived 2 ×"; the kind chips hide; the cards are the archived ones: status pill **Archived** (Mist, Archive02Icon 14), last block "**Archived** · 3 Sep" / "Archived by {full name}. Its history stays." ⋯ = **Unarchive · Duplicate · History**. × or the pill takes you back.
- **Card ⋯** (AF-1, `RowActionsMenu`, 184 wide, items 32, icons 16 `--text-tertiary`, hover `--accent-subtle` with accent text and icon): turned-on agent or flow — **Edit · Duplicate · Pause · History · Change owner · Archive** (Turn on instead of Pause when paused). A draft (AF-2) — **Edit · Duplicate · Change owner · line · Delete** (red, `RowActionDestructive`). Archive is not destructive: no line, no red.
- **Archive** (AF-3, `ConfirmActionModal` 400): "Archive {name}?" / "It stops right away and moves to Archived. Its history stays. You can unarchive it later." / Cancel · **Archive** (primary). Delete of a draft keeps the built dialog (H5 words).
- **Draft card** (AF-2): status pill **Draft** (white, 1 px dashed `--status-draft-border` #9C9CA3, `--status-draft-text`); last block "**Draft** · edited 2 days ago" / "Not turned on yet."
- **Owner on Company only** (AF-16b): on the Company tab every card shows the owner's avatar 24 at the right end of the "what starts it" line; hover → tooltip (Ink, radius 10, 12/16) "{full name} · Owner" (the "· Owner" part `--gray-350`). Mine shows no avatar.
- **Templates tab** (AF-5): Search · category chips **All · Onboarding · People · Celebrations · Compliance · Time off · Offboarding** (selected accent-muted) · the template cards of "New agent or flow" (N1) three in a row, gap 16, card radius 16, padding 16; "✦ Agent" mark on agent templates. A card opens as templates do now.
- **Mine empty while the company has some** (AF-17): tabs stay (Mine 0); no search row; centred scene M 200 (the agents scene of ST-2b), "You have no agents or flows yet" / "Make one, or look at what runs for the company." / **+ Create** (primary 36, Add icon as the header's Create). ST-2b (the big empty page with the AI field) shows only when the company has none at all.

## 2. Activity (AF-6 … AF-15)
- **Where:** tab row = Mine · Company · Templates in the track, a hairline, then **Activity**. When Activity is open it is the **accent-muted pill** (32 high, #E9DCE0, `--accent-text`) — replaces "accent text only" of ACT-3.
- **Toolbar:** Search 260 · chips **All 1,284 · Needs attention 2 · Waiting 5 · Next 7 days 14** (count 400 `--text-tertiary`, accent on the selected) · at the **right end** **✦ Agents · Flows** (pick one to show only those; none picked = both). No Filters, no "All automations".
- **Table** (`DataTable`, no frame, no bottom fade): columns **Person** (avatar 28 + name 14/20 500 + what 12/16 `--text-tertiary`) · **Agent or flow** (AiMagicIcon 16 accent for an agent / FlashIcon 16 `--text-tertiary` for a flow + name, cut with …) · **When** (14/20; "Today, 10:12", "Fri, 4 Dec") · **Status** (`StatusBadge`: In progress, Waiting, Failed, Done, Scheduled, Skipped) + **See why** (secondary sm 32, right) on a failed run. Header 36, rows 60, hairline `--border-divider`. Widths by content, Person and Agent or flow give up room first; never equal columns (PL1 rule).
- **Needs attention** (AF-7): failed runs, each with See why. **Next 7 days** (AF-8): what is going to run, status **Scheduled**, the time when there is one.
- **History of one** (AF-9): card ⋯ → History opens Activity with a removable chip **"{name} ×"** (accent-muted) after Search; the counts are that one's; the Agent or flow column hides; no Agents · Flows chips.
- **States:** loading (AF-10: header row stays, skeleton rows radius 8) · nothing yet (AF-11: no toolbar; scene M 200 "Nothing has run yet" / "When an agent or a flow runs, you'll see it here.") · search found nothing (AF-12: "Nothing called “{query}”" / "Try a different word.", the field's × clears) · a chip left nothing (AF-13: "Nothing needs attention" / "Every run went through." / **Show all**) · could not load (AF-14: ErrorState something-broke, "We couldn't load the activity" / "Agents and flows keep running. Try again in a moment." / **Try again**) · 1440 × 932 (AF-15: same columns, long names cut with …).
- Rows open what they open today (the run). Who sees what: as Activity today.

## 3. One AI field everywhere (AG2-AI-FIELD-states + the corrected frames)
Corrected on the board: B3, B4, F2-1, F2-1b, F2-1c, F2-2, F2-3, ST-8, ST-9, ST-10, ST-11 (compact), N1 and ST-2b (big). Same rule as AI2 in `1-fixes`:
- white, 1 px `--gray-100`, radius 20, `--shadow-2` at rest; **hover and typing: border `--accent-ring`** (#B78B98 on Wine), shadow stays, never a grey fill;
- bottom row: **"+" (Attach a file) on the left** · the hint when the screen has one · space · **microphone** · the main button last (Send 40, radius 12, `--accent`; or "Draft with AI" 32 with no icon);
- **no spark inside the box**;
- big box padding 16 10 10 18, text 15/22, at least 56 high; compact 8 8 8 14, row 1 the context chip, row 2 "+" · placeholder · mic · Send.

## Words
`words.md`.

## Changes to SPEC
None new. The card, kind mark and Activity are built from existing parts (`StatusBadge`, `DataTable`, `RowActionsMenu`, `ConfirmActionModal`, `EmptyState`, `ErrorState`, `FilterChip`). The selected-chip and selected-Activity look (`--accent-muted`) is the product rule of 9 Dec.

## Not in this package
The editor; an agent made in a chat as it runs (only in the development preview); Login & SSO settings (to be designed).

---

## Built
Built 10 Dec, not yet seen live. Differences from the frames:
- Search keeps the list's shared 240 × 32 field on all three tabs (the frames draw 260 × 36), so the tabs match.
- Templates show no "✦ Agent" mark: every template the server ships is a flow.
- Activity's Agents chip shows "No agents match" until agents run on the server; every row is a flow today.
- The Archive confirmation keeps one clause between your sentences when requests wait on a manager
  ("N requests waiting on a manager stay as they are…"); without such requests it is your text exactly.
- Column widths in Activity are fixed shares (35 · 30 · 14 · 21 %), never equal.
