---
status: ready
screen: home-time-off-no-policy-calendar-length-counter
owner: Ulia
updated: 2026-12-26
---

# Home Time off widget without a policy · Calendar length and holiday name · Character counter

**Added 26 Dec 2026 — approved by Ulia.** Every frame has Done.

| Frame | Board › page | Size |
|---|---|---|
| HT1-NotSetUp, HT2-NotAssigned, HT3-Sizes | Home dashboard › Ready for handoff | 1710×1112 (HT3 1328×1520) |
| CU1-Days, CH1-Hover | noddo · Calendar › Company calendar | 1710×1112 |
| US2-Edit, US3-AddSkill, UT4-RecordNone, UT5-Recording, UX1-MicBlocked, UX2-LightEdit, UY1-LevelMenu … UY5-Discard, UZ1-BasedInMenu | noddo · Profile › Public profile | 1710×1112 |

## 1 · Home, Time off widget without a policy (HT1–HT3)
- No policies in the company, the viewer may manage time off: "Time off isn’t set up yet" / "Choose the policies once, and everyone can request time off" / **Set up time off** → Settings › Time off.
- Policies exist, the viewer has none and may assign: "No time off policy yet" / "Assign one to yourself, and your days show up here" / **Assign policy** → the approved Assign a policy window.
- Everyone else: the same words, no button. Title spelled "No time off policy yet", as on the profile (Home had "time-off").
- Without a policy, Next time off is left out (home-widgets § 3), and the AI box loses the "Request time off" chip.
- Every size: HT3.

## 2 · Calendar (CU1, CH1)
- Length: "5 days" on the pill and on the leave card ("5 days · back Mon, 23 Nov"), on the company calendar and on the profile's Time off tab alike.
- Holiday name in Month: pointing at a holiday shows a small card centred under the day, 268 wide: the holiday's name, then "Thursday, 26 November · Full day". Same card as in Public holidays (PH-17). Nothing is written in the cell. Week view keeps the name in the cell.

## 3 · Character counter (product-wide)
- Under the field, at its bottom right corner, 12/16 tertiary, everywhere. If a button stands there, the counter goes to the left of the button and never touches it.
- Public profile › About moves there (US2 … UZ1 changed in place).
- On these frames only the counter is new. **UY5's discard window is replaced by the product-wide "Save your changes?" (package 2, SG2a).**

## Words
words.md, frame by frame.

## Values
measurements/*.md and .json.

## Changes to SPEC
- **Leave colors** come from `design/screens/leave-colours/spec.md` in your repo (Ocean, Teal, Berry, Bronze, Gray…). They are not in tokens.css; keep them, don't move them to the nearest token.
- A holiday cell and the Public profile's edit area keep the pale accent tint, as drawn and approved by Ulia; keep the values, don't move them to the nearest token. Values: measurements.
- Home's leave bar for a long leave fades out at its right end, as on the built Home.

## Open questions
None.
