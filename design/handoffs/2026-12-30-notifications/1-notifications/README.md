# 1 · Notifications — Inbox, History, emails, unsubscribe page, Emails sent

Start with `FIXES-notifications.md` (what changes and the tasks), then each `screens/<name>/spec.md`.

| Screen | Status | Frames |
|---|---|---|
| `inbox` | ready | 1–23 (22 frames incl. 15b) |
| `inbox-history` | ready | 7, 19 |
| `inbox-phone` | draft — the stack ⚠ | 24, 25 |
| `notification-emails` | ready | 26–28 |
| `unsubscribe-page` | ready | 31–34 |
| `emails-sent` | ready | 35–37 |

Inside: `screens/*/export/*.html` (standalone board pages, `assets/` next to them), `screens/*/images/*.png` (1×, the frame's own size), `renders-2x/`, `measurements/` (every element: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, Hugeicons name), `components/` (crops at 2× with computed values), `icons/ICONS.md`, `illustrations/` (the product's files — use them, not the copies drawn into the frames), `tokens.css`.
