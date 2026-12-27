---
status: ready
screen: errors-and-undo-audit-26-dec
owner: Ulia
updated: 2026-12-26
---

# Errors, Undo, Logs — the screens Ulia drew after the audit

**Added 26 Dec 2026 — approved by Ulia.** The audit items (bugs and behaviour) are in `../FIXES.md` § A, already with her answers. Every frame below has a green Done.

| Frame | Board › page | Size | Audit |
|---|---|---|---|
| UP-Big-B | noddo · Documents › ★ New — for review | 1440×932 | A5 |
| HE-B | Home dashboard › ★ New — for review | 1440×900 | A4 |
| SC-A | noddo · Settings › ★ New · for review | 1710×1112 | A3 |
| SG2a-TwoButtons | noddo · Settings › ★ New · for review | 1710×1112 | A6 (discard) |
| DP-A | noddo · Profile › ★ New · for review | 1710×1112 | C7 |

## 1 · A file over the limit (UP-Big-B)
- **Where:** Upload documents window (profile Documents and the Documents page).
- The limit shows before anything is picked: "up to 20 MB each" under "Drop more files" (12/16 tertiary). 20 MB is the backend limit for Documents.
- A file over the limit is checked when it is added, not after uploading. Its row: warning icon + "Over 20 MB — not added" in `--status-declined-text`, × removes the row. The other files upload. The counter above the list says "3 files · 1 can’t be uploaded".
- Fields stay live while uploading (never disabled). Never technical text (React #441 today).

## 2 · Nothing on Home could load (HE-B)
- One card in place of all widgets, centred in the content area, like the People page error: the approved error illustration, "We couldn’t load your home" / "Nothing is lost. Try again in a moment." / Try again.
- One widget failing alone keeps its own error card with the same words ("We couldn’t load {thing}" / "Nothing is lost. Try again in a moment." / Try again).
- A widget whose data failed never shows its empty state ("No leave scheduled", "No agents or flows yet" today).
- After ~10 s of loading, show the error state instead of a 15 s skeleton.

## 3 · Somebody else saved (SC-A)
- Every Settings page that saves with Save: when the save meets a newer version, a Mist banner above the card: "Somebody else saved this page. Your changes are kept below." (two sentences, both periods stay). Your changes stay in the fields; Save keeps yours.
- Replaces "Reload and try again".

## 4 · Save your changes? (SG2a) — one window product-wide
- Leaving any page or window with unsaved changes asks: title "Save your changes?", grey line "You have {n} unsaved changes" (one change: "You have 1 unsaved change"), buttons **Don’t save · Save**; × closes and keeps editing.
- Replaces both live wordings ("Discard 3 changes? / They won't be saved." and "Discard changes? / What you changed here will be lost.") and the profile's Discard window (also on Public profile, UY5 in package 6 — use this window there).

## 5 · Delete profile (DP-A)
- From the profile ⋯. Title "Delete {Full name}?", line "This can’t be undone. These go with the profile:".
- Then one line per thing that really exists, each with its Hugeicons icon (stroke 1.75): file-02 "{n} documents", calendar-03 "{n} time off requests", money-03 "Salary history", note-01 "{n} notes". A count of 0 is left out. No internal words ("assignment records", "journal").
- Buttons Cancel · **Delete profile** (danger fill). No type-to-confirm.
- After: toast "{Full name} deleted", no Undo (as decided).

## Words (decided 26 Dec, not drawn)
| Where | Text |
|---|---|
| A list with an Archived chip, everything archived | No active {things} / All of them are archived |
| The same, nothing ever made | No {things} yet (as now) |
| Agents & flows, a flow that is off: badge, button | Off · Turn on |
| Off flow, editing strip | This flow is off. Changes apply once it’s turned on again |
| Undo card after turning off | Flow turned off · Undo |
| Required field cleared | Add a work email / Add {field name} |

"Paused" leaves flows.

## Values
measurements/*.md and .json.

## Changes to SPEC
- Profile card headers behind the window (DP-A) keep the pale accent tint, as drawn and approved by Ulia; keep the values, don't move them to the nearest token.

## New components
None.

## Not in this package
- How Logs show a deleted person (name or "Deleted person"): waits for Ulia's Logs design. Until then, the personal values in a deleted person's log lines are removed (audit C7).
- The Undo card that names the act, the "could not load" family, the stale-approve notice: come with the Notifications design.
