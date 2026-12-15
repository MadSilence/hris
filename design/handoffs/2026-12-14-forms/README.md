# Forms — the whole feature (new)

Approved by Ulia on 14 Dec 2026, board "Forms". Nothing here is built yet. 86 frames.

## Read in this order
1. `CHANGES-TO-SPEC.md` — colours, the star, the tinted page, icons.
2. `TASKS-forms.md` — what the code side has to add.
3. `screens/<name>/spec.md`, in the order a person goes through it:
   `forms-page` → `forms-sent` → `forms-editor` → `forms-preview` → `forms-send` → `forms-emails` → `forms-fill-in` → `forms-fill-in-phone` → `forms-answers` → `forms-profile-tab` → `forms-ai-draft`.

## What is in each screen folder
- `export/*.html` — the board frame as a standalone page (open it in a browser at 1710 × 1112; the phone folder at 390 × 844);
- `images/*.png` — the same frame, 1×; `../renders-2x/` — 2×;
- `spec.md`, `words.md`;
- `../measurements/<screen>/*.md|json` — every element: position, size, font, colour with its token, border, radius, padding, gap, shadow, Hugeicons name;
- `../components/` — each component cropped at 2× with its computed values (`index.html` is the gallery).

Frames ending in `-ai` show the page with noddo AI open — one per type of screen. Every other screen follows the same rule (board "Automation screens", S0/S0b).

Frames named D… were drawn last (delete confirm, errors, the closed form, Number / Date / File answers, the phone, Everyone, the reminder with no due date, the own empty tab); each is listed in its screen's spec.
