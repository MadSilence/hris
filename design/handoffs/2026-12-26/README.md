# noddo — package for Petya, 26 Dec 2026

The live check of everything you shipped 21–24 Dec, Ulia's review of the built Settings, her decisions on 26 Dec, and the 8 new screens she approved for them.

## Start here
1. `FIXES.md` — every fix:
   - "Rules that hold everywhere" first;
   - **§ 0 Fix first**: broken behaviour, data, the demo banner;
   - § 1 by screen;
   - § 2 the table of new screens;
   - § 3 what is not in this package.
2. The numbered folders, one per area, each with the full set:
   - `screens/spec.md`: what each frame is, every rule and every word. Status per frame.
   - `screens/export/*.html`: the board frame as a standalone page. Open it in a browser; the CSS is in `export/assets/`.
   - `screens/images/*.png`: the frame at its board size (1710×1112), 1×.
   - `renders-2x/`: the same at 2×.
   - `measurements/*.md` and `.json`: every element, with position, size, font, colour and its token, background, border, radius, padding, gap, shadow and Hugeicons name.
   - `components/`: the component that changed, cropped at 2×, with its computed values.
   - `screens/words.md`: every string on each frame.
   - `icons/`: every Hugeicons icon used on the frames, as SVG (stroke 1.75).
   - `FIXES-<area>.md`: the codes from `FIXES.md` that belong to this area.
   - `compare/` (Settings, Time off): the live product next to the decision.
3. `compare/`: the live product now, next to the decision (NF-1, TO-3, PH-5, CNT-1).
4. `tokens.css` / `tokens.json`: the tokens from `styles/noddo/`.
5. `tools/overlay.html`: lays the board PNG over your screenshot (opacity / difference).

## The 1:1 rule
The frames are drawn at a fixed 1710×1112 (MacBook Air 15). Take a screenshot of your build in the same state at 1710×1112 and lay it over the board PNG with `tools/overlay.html`. There should be no difference.
- Measurements win over pictures; the spec wins over the export.
- Check every state at 1710×1112, 1470×956, 1440×932 and 1280×800, with and without the AI panel.
- After your round, Ulia's checker re-tests everything live.

## Notes on the pictures
- **The sidebar** in the frames is the board's copy: Forms is missing, and the Inbox count is an example. Build the sidebar as shipped.
- Sample people and numbers are examples.
- `2-time-off/TO-PAR-Years` words.md starts with "2 · Vacation, policies working · hover": a hidden board label, not product text.

## Not in this package
See `FIXES.md` § 3: the pages Ulia hasn't designed yet (Logs, Login and SSO, Working hours, Pay periods, Data and privacy, Document categories, Import and export, Templates, Subscription, Notifications) and the tests that need a real company or a stopped server.
