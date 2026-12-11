# noddo for Petya — Attendance · 10 Dec 2026

Start here. Everything in this archive is approved by Ulia (each frame has a Done sticky on the board "noddo · Attendance"). Nothing is left to decide in design or wording, except the one ⚠ below.

## The 1:1 rule
Build each screen so that a screenshot of the app, at the frame's size, laid over the board PNG (`tools/overlay.html`) shows no difference. Frames are 1710 × 1112 (MacBook Air 15) unless the index says otherwise; check every state at 1710 × 1112 and 1470 × 956.

## What's inside
```
README.md                  this file
1-attendance/
  README.md                the five screens, what to build first
  PRODUCT-WIDE.md          Filter as a pill · system email sender noddo · two-digit clock hours
  TASKS-attendance.md      what the code must add (Remind, the tab, copy a day, saved views, My time…)
  screens/<screen>/        spec.md (status ready) · words.md · export/*.html (+ assets) · images/*.png (1×)
  measurements/<screen>/   every element of every frame: box, font, colour with its token, bg, border, radius, padding, gap, shadow, Hugeicons name (.md table + .json)
  renders-2x/<screen>/     each frame at 2×
  components/              42 component crops at 2× with computed values (INDEX.md)
  icons/ICONS.md           every icon by Hugeicons name, with where it is used
  illustrations/           the scenes used
  tokens.css · tokens.json the package tokens these frames use
  frames-index.json        every frame: screen, file, width, height, board title
tools/overlay.html         board PNG vs screenshot: opacity and difference
```

## Rules everywhere
- Measurements win over pictures; the spec wins over the export; the export is a reference picture, never a source of values that contradict SPEC.
- Every string is in `words.md` exactly as drawn (English, sentence case, US spelling). Toasts have no period. Durations are H:MM ("8:00"); clock times have two-digit hours ("09:00").
- Never a disabled button; an option that doesn't apply is left out.
- Ulia's checker re-tests the live screens after this round.

## ⚠ Your call
- The sender address of system emails: `no-reply@noddo.so` (as built and drawn) or `hello@noddo.so` (voice guide § 10.2). Ulia leans to no-reply. Details: `1-attendance/PRODUCT-WIDE.md` § 2.

## Not in this package
- The overtime pay setting — parked until the company settings are designed.
- The AI draft cards from Chat and anything else listed for later — they come in their own package.
