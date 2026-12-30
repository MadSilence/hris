# noddo for Petya — Notifications, 30 Dec 2026

**The 1:1 rule:** a screenshot of your build at the frame's size laid over the board PNG (`tools/overlay.html`, "Difference") shows nothing. Measurements win over pictures; a spec wins over its export.

## What's inside
- `1-notifications/` — the new Inbox (Waiting on you + updates, Clear, History), the phone inbox, the notification emails (a request email, the daily email), the unsubscribe page, and Emails sent on a profile. Start with `1-notifications/FIXES-notifications.md`.
- `index.json` — every frame: screen, file, width, height, board title.
- `tools/overlay.html` — board PNG vs your screenshot.

## Rules everywhere
- Check every state at 1710 × 1112 and 1470 × 956; phones at 375 / 390.
- Icons: Hugeicons free, Stroke Rounded, stroke 1.75 — names in the measurements and `icons/ICONS.md`.
- Toasts without a period; US spelling; first names in sentences; "Log in", never "sign in".
- Nothing disabled: an action that does not apply is left out.
- Ulia's checker re-tests live after the round.

## Not in this package
Settings › Notifications (the company catalogue) — designed with Settings. ⚠ The phone stack (frame 25) is not approved yet — build the phone list only.
