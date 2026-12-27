# noddo — package for Petya, 26 Dec 2026 (evening)

Everything Ulia decided on 26 Dec after the morning package (`noddo-for-petya-2026-12-26.zip`, already with you). It also replaces the separate answers zip, which was not sent.

## Start here
0. `ERRORS_LOGS_UNDO_UX_AUDIT_RESULT.md` — the answer to your errors / Undo / Logs brief, with Ulia's decisions. Put it beside the brief.
1. `FIXES.md` — every fix and task:
   - "Rules that hold everywhere" (new ones in bold);
   - § 0 Fix first (two raw React errors, false empty states);
   - § A the errors / Undo / Logs audit with Ulia's answers;
   - § B Time off: a broken rule — the backend task;
   - § C the answers to your 19 questions;
   - § D the small drawings from your "Still to draw" list;
   - § E the table of new screens; § F what is not in this package.
2. The numbered folders, one per area, each with the full set:

| Folder | What |
|---|---|
| `1-time-off-rules` | "They can still ask" / "Stop the request", Request anyway, Approve anyway, Home card |
| `2-errors-and-undo` | file over the limit, Home could not load, somebody else saved, Save your changes?, Delete profile |
| `3-answers-26-dec` | Re-hire earlier service, fields as on the profile, Clear, Your data, limit warning |
| `4-lifecycle-link-page` | welcome message, first-day plan, who you'll meet, the Link page window, empty fields, toggle 36 × 22 |
| `5-fields-with-slash` | "/" inserts a field in Forms, Documents and Agents & flows; empty-field rules |
| `6-home-calendar-counter` | Time off widget without a policy, "5 days", holiday card, the character counter |

   In each folder:
   - `screens/spec.md`: what each frame is, every rule and every word.
   - `screens/export/*.html`: the board frame as a standalone page (CSS in `export/assets/`).
   - `screens/images/*.png`: the frame at its board size, 1×. `renders-2x/`: the same at 2×.
   - `measurements/*.md` and `.json`: every element with position, size, font, colour and its token, background, border, radius, padding, gap, shadow and Hugeicons name.
   - `components/`: the changed components cropped at 2×, with computed values.
   - `screens/words.md`: every string on each frame.
   - `icons/`: every Hugeicons icon used, as SVG (stroke 1.75).
   - `FIXES-<area>.md`: which codes from `FIXES.md` belong here.
3. `tokens.css` / `tokens.json`: the tokens from `styles/noddo/`.
4. `tools/overlay.html`: lays the board PNG over your screenshot (opacity / difference).

## The 1:1 rule
Take a screenshot of your build in the same state at the frame's size (most are 1710×1112; Documents and Home error frames 1440×932 / 1440×900) and lay it over the board PNG with `tools/overlay.html`. There should be no difference.
- Measurements win over pictures; the spec wins over the export.
- Check every state at 1710×1112, 1470×956 and 1440×932, with and without the AI panel.
- After your round, Ulia's checker re-tests everything live.

## Checked before it went in
The frames are exactly as Ulia approved them; only the dates follow the newest rule ("Fri, 4 Dec"). Pictures and measurements are made with the product fonts (Inter, Inter Tight). Sizes and colors that are not in SPEC or tokens.css are as approved: build them as measured.

## Notes on the pictures
- Some frames show an older sidebar (for example "Processes", "Automations") or no AI tab. Neither is a change: build the sidebar and the AI tab as shipped.
- Some frames show older hand-drawn icons: `icons/ICONS-TO-USE.md` names the Hugeicons one for each.
- Sample people, names and numbers are examples. "HR Admin" in Agents & flows is the sample company's own role name.
- `words.md` lists board labels at the top of some frames; they are not product text.
