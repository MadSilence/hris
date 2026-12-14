# 3-screens — drawn and approved 12–14 Dec

One folder per answer in `screens/`. The table with answer ids and statuses is in `../2-fixes/FIXES-2026-12-14.md` § 2.

- `screens/<name>/spec.md` — what to build, states, actions, words, backend needs. Status `ready` or `draft` (two interim Settings screens).
- `screens/<name>/words.md` — every string on the frames.
- `screens/<name>/export/*.html` — the frame as a page (uses `assets/`). A reference picture only.
- `screens/<name>/images/*.png` — the frame at 1×, at the size it was drawn.
- `measurements/<name>/*.md|json` — every element: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, icon name. The sidebar is left out (it doesn't change).
- `renders-2x/` — the same frames at 2×.
- `components/` — crops of the new and changed parts with their computed values. Open `components/index.html`.
- `icons.md` — every icon on these frames by its Hugeicons name.

Each frame shows a real screen with one change on it. Build the change the spec names; the rest of the screen is the approved one and is not re-specified here. Where a frame was drawn before a later answer (the legend on two Attendance frames still says "Holiday"), the spec says which answer wins.
