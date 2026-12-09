# noddo — for Petya, 8 Dec 2026

Start here. Everything inside is decided by Ulia (product) — nothing is open.

## The 1:1 rule
Build each screen so that a screenshot of the same state, taken at the frame's own size, laid over the board PNG with `tools/overlay.html`, shows **no difference**.
- App screens are drawn at **1710×1112** (MacBook Air 15). Check them there **and** at 1440×932 / 1470×956.
- Documents frames (D1–D4) and the answer sheets (K, A1, N1, P2, G1) are 1440 wide.
- **Measurements win over pictures; the spec wins over the export.** The export is a reference picture, never a source of values that contradict SPEC (those are listed under "Changes to SPEC" in the spec).
- Ulia's checker re-tests live after your round.

## What's inside
```
1-answers-q75-q80/
  ANSWERS.md            — the answer to every question Q-75 … Q-80 (DQ-23 … DQ-26). Read first.
  RULE-DATE-PICKING.md  — new product-wide rule: how picked days look on every month grid
  screens/<feature>/    — export/ (HTML), images/ (PNG 1×), spec.md, words.md
     time-off-half-days      H1, H2, H4          (Q-75)
     colours-and-statuses    K1, K2, K3          (Q-76, answer sheets)
     fields-accessibility    A9, A1              (Q-77)
     notes-weekday           N1                  (Q-80)
     names-and-pronouns      P1, P2              (Q-79)
     small-groups            G1                  (Q-79)
     trial-and-subscription  Trial01 … Trial11   (Q-79 — a NEW feature: Settings › Subscription, asking for more time, NeetoCal)
  measurements/<feature>/ — every element of every frame: position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name
  renders-2x/<feature>/   — 2× pictures
2-documents-move-new-folder/
  FIXES-documents.md    — drag an uploaded file into a folder; a new folder while uploading
  screens/documents-tab/  D1 … D4
  measurements/, renders-2x/
tools/overlay.html      — board PNG vs your screenshot: opacity + difference
```

## Rules that hold everywhere
- Buttons are never disabled. Empty states centred. Selection = checkbox on the left. Toasts have no period. US English, sentence case.
- A date with its weekday has a comma ("Thu, 17 Dec"). Weekday only for dates in the current year (Q-80).
- A status, tag or chart series is never told apart by colour alone — always icon + word / label (Q-76).
- Icons are Hugeicons, stroke 1.75 — names are in the measurements (`iconName`).
- Every picked day range follows `RULE-DATE-PICKING.md`.

## Not in this package
- Preboarding (Q-79) — later, Ulia designs it separately.
- The trial-ended screen — a separate round.
- The Personal info tab layout — a separate round (only the pronouns / preferred-name fields and rules are here).
