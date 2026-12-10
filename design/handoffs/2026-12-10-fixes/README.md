# noddo — for Petya — 10 Dec 2026

Three parts, one round. The rule stays 1:1: a screenshot at the frame's size laid over the board PNG (`tools/overlay.html`) shows no difference. Measurements win over pictures; the spec wins over the export. Check every state at 1710 × 1112, 1470 × 956 and 1440 × 932.

1. **`1-fixes/FIXES-2026-12-10.md`** — everything found live on 10 Dec (Salary, AI panel and Chat, Agents & flows, Home, Profile, People, Attendance, Time off "Approve anyway", Log in, date range). § 0 first: SAL1 (scheduled salary) and AI7 (attached file ignored). Pictures in `1-fixes/evidence/`.
2. **`2-voice-input/`** — voice dictation (language, the moving waveform) and the Chat start box and empty state. Frames CE1, CE4 (new), P09 (reference).
3. **`3-agents-and-flows/`** — the whole outer shell of Agents & flows, approved 10 Dec: list with Archived, card menus, Templates tab, owner on Company, Mine empty, the new **Activity** with all its states, and **one AI field** for every AI box (the corrected agent page, chat card, empty page and New agent or flow, plus the idle / hover / typing reference). `spec.md`, `words.md`, `screens/…/export` (pages), `images` (PNG), `measurements` (every element with its token), `renders-2x`.

Rules everywhere: never disabled buttons; selected chips are `--accent-muted`, never Ink; no thumbs under AI answers; tables have no bottom fade; toasts without a period; US English; sentence case.

Not in this package: the Automations editor (unchanged); Login & SSO settings (to be designed); Reports and Org chart (sent separately today).
After your round, Ulia's checker re-tests it live the same way.
