# Fixes and product-wide rules — package of 22 Dec 2026

Checked against the boards "noddo · Settings" and "noddo · Profile" (every frame with a green Done) at 1710×1112. Words: noddo voice & tone guide; US English; sentence case; toasts without a period; an approved string is reused word for word.

## § 0 Fix first (security)
- **RR-1 · Nobody gives more than they have.** Only System owners can do anything; others with Manages on Roles and access change only roles below them, never give more than they have, never change their own role. → `9-settings-roles-and-access/ROLE-RULES.md`.
- **RR-2 · Log in as someone else.** Never as someone with more rights; out of the box only System owners and Admins have it. → same file.

## § 1 Product-wide
- **DS-1 · A dropdown field is its own search.** Every select in the product: click → the list opens and the cursor is in the field; type to filter; while open the field shows a search icon, "Find a {thing}" and an up arrow; never a separate search row inside the list; special choices stay at the bottom under a divider. Reference picture: board "noddo · Time off", frame TT-01b (Category) — comes with the Time off package.
- **AP-1 · "Add …" buttons carry a plus.** Every Settings button that **creates** an item starts with `add-01` (Add01Icon, 18, stroke 1.75): Add office, Add legal entity, Add department, Add team, Add family, Add section, Add role, Add levels… — header and empty-state buttons alike. Buttons that don't create an item get none: Save, Try again, Send, Invite, and **Add people** (it adds existing people, it creates nothing). Most frames in this package were drawn before this rule (21 Dec) and show these buttons without the icon, or with another one (PlusSignIcon / AddIcon on the roles frames, LayersIcon on "Add levels" in JR7) — **the rule wins: add01 on every create button.**
- **AI-1 · noddo AI stays usable over dialogs.** With a centred dialog open the dim covers the page but not the AI tab: it stays white and clickable above the dim. Opening it slides the panel in while the dialog stays open (panel above the dim); the dialog re-centres in the space left, ≥ 32 px from the panel. In a dialog noddo AI knows where the person is (context chip) and can offer to fill in the current step; the person still presses the button. Not for screens where AI works its own way (Reports editor, Agents & flows). Reference picture comes with the Time off package (board "noddo · Time off", frame 16).
- **SB-1 · The floating save bar (long pages only).** Ordinary settings pages keep the Save row inside the card. Long pages — Profile fields, Roles and access, a profile in edit mode — use one floating bar:
  - a white **rectangle**, radius 14 (`--radius-canvas-bar`), 1 px border, shadow-3, 56 high, 28 from the bottom of the window, centred under the page's card (on the profile: under the card, not under the side contents list);
  - left to right: **Cancel** (ghost: no fill or border, 14/20 400, secondary) · **"{n} changes"** (14/20 500, secondary) · **Save** (primary, the usual button radius). "1 change" / "{n} changes";
  - Settings pages: shown only while there are unsaved changes. Profile in edit mode: shown from Edit (Cancel leaves edit mode); the count appears after the first change;
  - the page scrolls under it. From the bar's vertical middle to the bottom of the window, across the content area, the page is **blurred**: a 56-high strip, `backdrop-filter: blur(16px)`, page colour at 72 %, top edge feathered (mask from transparent to solid at 60 %). Not a glass panel. Changes to SPEC: the only backdrop blur in the product.
  - scrolled to the end, the page keeps room under the card so the bar sits in a normal gap below it and covers nothing (SP7e).
  References: SP7d, SP7e (Profile fields), RK08c, RK02b (roles), QA04, QA05, QE1b (profile).
- **EB-1 · The profile's Edit button** becomes a rectangle: radius 14 (`--radius-canvas-bar`), white, 1 px border, shadow-3, 48 high, same place bottom right (right 40, bottom 28). Reference QA02b.
- **HUB-1 · Company hub rights.** → `9-settings-roles-and-access/HUB-RIGHTS.md` (HUB.CONTENT goes; MANAGE added to News and Handbook; the Editors list in Manage hub › Settings goes).
- **RR-3…RR-7 · The access model** (rows, levels, Own column, always-true rules, Other people). → `ROLE-RULES.md`.

## § 2 New screens (all approved by Ulia)
| Folder | Screen | Frames |
|---|---|---|
| 1-settings-home | Settings home | N01–N09 |
| 2-settings-company | Settings › Company | C01–C09 |
| 3-settings-offices-legal-entities | Offices and legal entities | O01–O13 |
| 4-settings-departments | Departments | D1f, D1e, D1b, D6, D6b, D4, D4c, D4d, D8b, D8, D7, D9–D12 |
| 5-org-chart | Org chart: find my department, edit, show a team | OC1, OC2, OC3, OC3b, OT2, OT2b |
| 6-settings-teams | Teams | TA4, TE, TF1–TF9 |
| 7-settings-job-catalog | Job catalog | JR1–JR16 |
| 8-settings-profile-fields | Profile fields | PF1, PV2, PF2a, PF3, PT00–PT18, PT06b, PC-ListA, PC-ProfileA, PS1–PS5, PM1, PM1b, PM2, PQ1–PQ6, PH1, PH4, PH4c, SP7d, SP7e |
| 9-settings-roles-and-access | Roles and access | RA0, RA0b, RK01–RK19, RK02b, RK02d, RK05c, RK06b, RK07c/d/e, RK08c, RA4 |
| 10-profile-edit-and-save | Profile Edit button and save bar | QA02b, QA04, QA05, QE1b |

## § 3 Not in this package
- Login and SSO, Data and privacy, Logs, Data group, feature settings, Subscription — not designed yet.
- Time off (its own round and package).
