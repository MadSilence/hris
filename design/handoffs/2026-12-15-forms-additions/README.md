# Forms — additions and changes to the 14 Dec package

Approved by Ulia on 15 Dec 2026, board "Forms". The 14 Dec Forms package stays valid; this adds what was missing and changes a few things in it. 49 frames.

## Read in this order
1. `CHANGES-forms.md` — what is different from 14 Dec, "was → must be".
2. `TASKS-forms.md` — what the code side has to add (on top of the 14 Dec tasks).
3. `screens/<name>/spec.md`.

## Folders
| Folder | New or changed |
|---|---|
| `forms-archive` | **New.** Archive, Unarchive, the delete rule (replaces the 14 Dec delete rule) |
| `forms-new-joiner`, `forms-new-joiner-phone` | **New.** The form for a person with no account yet |
| `forms-home-card` | **New.** The form as a card in Waiting on you |
| `forms-send` | **New frames.** Pick a form; See who |
| `forms-sent` | **New frame.** No results |
| `forms-answers` | **New frame.** Anonymous, fewer than 3 answers |
| `forms-editor` | **New:** category, type menu, header picture states. **Replaced:** the Z frames (strip order) |
| `forms-page` | **Replaced:** cards (icon at the top, one line), the menu |
| `forms-preview`, `forms-fill-in` | **Replaced:** Submit on the left |

A frame with the same name as one in the 14 Dec package replaces it. Every other 14 Dec frame stays as it was, except two small things described in `CHANGES-forms.md` § 4 (no fade) that touch them without a new picture.

Each screen folder: `export/*.html` (open at 1710 × 1112; phone 390 × 844; the Home card 1710 × 1520), `images/*.png` 1×, `../renders-2x/` 2×, `spec.md`, `words.md`, `../measurements/<screen>/`, `../components/` (gallery: `components/index.html`).
