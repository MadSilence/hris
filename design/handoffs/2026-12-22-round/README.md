# noddo — package for Petya, 22 Dec 2026

Start here. Everything in this archive is approved by Ulia (each frame has a green Done on its board). Build it **1:1**: a screenshot of the built screen at the frame size over the frame's PNG (`tools/overlay.html`) shows no difference.

## What's inside
| Folder | What |
|---|---|
| `FIXES.md` | § 0 fix first (security: RR-1, RR-2), § 1 product-wide rules (DS-1 dropdown = search, AP-1 plus on create buttons, AI-1 AI over dialogs, SB-1 floating save bar, EB-1 profile Edit button, HUB-1, the access model), § 2 new screens, § 3 not in this package |
| `1-settings-home` | Settings home — 9 states |
| `2-settings-company` | Settings › Company — 9 states |
| `3-settings-offices-legal-entities` | Offices and legal entities — 13 states |
| `4-settings-departments` | Departments — 15 states |
| `5-org-chart` | Org chart: find my department, edit mode, show a team — 6 |
| `6-settings-teams` | Teams — 11 states |
| `7-settings-job-catalog` | Job catalog — 15 states |
| `8-settings-profile-fields` | Profile fields — 45 states incl. every field type and the save bar |
| `9-settings-roles-and-access` | Roles and access — 29 states + `ROLE-RULES.md` (the access model) + `HUB-RIGHTS.md` |
| `10-profile-edit-and-save` | Profile Edit button and edit-mode save bar — 4 |
| `tokens.css`, `tokens.json` | the design tokens (same as styles/noddo) |
| `tools/overlay.html` | board PNG vs your screenshot: opacity + difference |

Each feature folder: `screens/<screen>/spec.md` (from SCREEN_SPEC_TEMPLATE; status), `words.md` (every string), `export/*.html` (standalone frames, open in a browser), `images/*.png` (1× at frame size); `renders-2x/` (2×); `measurements/` (every element of every frame: position, size, font, colour with its token, background, border, radius, padding, gap, shadow, Hugeicons name — `.md` table + `.json`); `icons/ICONS.md`.

## Rules
- **Spec wins over the export; measurements win over pictures; FIXES rules win over older frames** (e.g. AP-1 plus icon — most frames predate it).
- Frames are drawn at **1710×1112** (MacBook Air 15); check every state at 1710×1112 and 1470×956. Tall frames are whole pages.
- The **sidebar in the frames is a stand-in** — build with the real sidebar and its current order.
- Not icons to rebuild: the AI tab and help button on the right edge (`ap-ear`, `ap-sup` — the shipped 9 Dec design), empty-state illustrations (`div.il`), org chart lines — measurements mark them "custom".
- Words: noddo voice & tone guide; US English; sentence case; toasts without a period; an approved string is reused word for word.
- Ulia's checker re-tests live after the round.

## Not in this package
Login and SSO and the rest of Security, the Data group, feature settings, Subscription, Time off.
