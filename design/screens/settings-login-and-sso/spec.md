---
status: built
screen: settings-login-and-sso
owner: Ulia
updated: 2026-12-31
---

# Settings › Login and SSO

Added 2026-12-31 — approved by Ulia (every frame here has a green Done on board "noddo · Settings").

## What it is for
An admin chooses how people log in, how two-step login works, how long people stay logged in, and connects single sign-on.

## Where it lives
Settings › Security › Login and SSO; tabs Login · Single sign-on. Opens with the role row "Login and SSO" alone (task of 22 Dec).

## Layout
**Login tab** (SS8):
- How people log in: one row per way (Password, the connected provider) with its own switch, level with the heading. Switched here — no link to the other tab.
- Two-step login: "Required for" Nobody / Administrators / Everyone, each with a grey line (SL2: "Two-step login is each person’s own choice", "System owners and people who manage settings", "Asked to set it up at the next login"); hint "{n} people · {n} haven’t set it up · See who". "On the same device, ask for the code again": Every time / After 7 days / After 14 days / After 30 days / After 90 days (SL3), hint "System owners are asked every time". When Required for = Nobody this row is **not shown** and the hint reads "Each person decides whether to use it" (SL5).
- Staying logged in: "Log out people who haven’t used noddo for" 1 day / 3 days / **1 week (default)** / 2 weeks / 30 days, hint "Everyone logs in again after 30 days anyway" — shown under the field also while the list is open (SL4).
- Save row inside the sheet.
**Single sign-on tab**:
- Nothing connected (SS12): "Connect single sign-on" / "People log in to noddo with their work account" and three cards: Google Workspace ("Approve once in Google"), Microsoft 365 ("Approve once in Microsoft"), Another provider ("Okta, Entra or any OpenID or SAML provider").
- Google / Microsoft clicked: their own window opens, the page says "Finish in the Google window · Cancel" (SN2); back connected — the provider row with Connected, Test connection, Remove, and one choice "Who logs in with Google" (SN3).
- Another provider: one field "Provider address" + Read (SN4); after Read noddo recognises it and shows what to copy and paste — Redirect URI, Client ID, Client secret, Secret expires on (SN5).
- Okta connected (SS9): provider row on top; "Who logs in with Okta"; technical parts folded into rows (Connection, Login page and sessions, Trust, Sync people, Groups and roles); a row opens **in place** (SS10).

Rules for every Settings page (Ulia, 17–31 Dec):
- Settings pages never autosave. Save is always shown and just says "Save"; saving shows the nodding ring inside the button, then "All changes are saved." beside it.
- Top-left is the nested trail of the whole path (Settings › …); Settings titles keep their own big custom size in the accent colour — never resize them.
- Every button that creates something starts with the plus icon (add-01). Every dropdown field is its own search.
- Windows open centred and close with the × only — no Cancel button (WX-1 in FIXES.md); × / Esc / a click outside closes at once, no "Save your changes?" on top of a window.
- Success toasts: green check, no period.
- Empty, nothing-found and error states sit in the centre of the free area (of the page or of the sheet, as drawn). "Couldn't load": only the message, and Try again is the primary (accent) button.
- View only: the page as is without the actions the person can't do (never a disabled button); values as text, field names lighter (tertiary) than values.
- With the AI panel open the content re-centres in the space left; widgets never stretch.
- Lists: one header row with column names written once; hairline rows, no line above the first row or under the last.

## States
Every state is a frame: standalone HTML in `export/`, a 1× picture in `images/`, a 2× render in `../../renders-2x/settings-login-and-sso/`, every element measured in `../../measurements/settings-login-and-sso/` (position, size, font, colour + token, background, border, radius, padding, gap, shadow, Hugeicons name).

| Frame | State | Image |
|---|---|---|
| SS8-LoginTab | Login tab — the ways to log in sit level with their heading | `images/SS8-LoginTab.png` |
| SL2-RequiredOpen | Two-step login — “Required for” opened | `images/SL2-RequiredOpen.png` |
| SL3-AskOpen | Two-step login — “ask for the code again” opened | `images/SL3-AskOpen.png` |
| SL5-Nobody | Two-step login required for nobody — the code question is not shown | `images/SL5-Nobody.png` |
| SL4-IdleOpen | Staying logged in — opened: 1 day, 3 days, 1 week (default), 2 weeks, 30 days | `images/SL4-IdleOpen.png` |
| SL6-ViewOnly | View only — field names lighter, values below them | `images/SL6-ViewOnly.png` |
| SL7-Loading | Loading — the page’s own shape | `images/SL7-Loading.png` |
| SL9-Error | Couldn’t load | `images/SL9-Error.png` |
| SL8-AIPanel | AI panel open | `images/SL8-AIPanel.png` |
| SS12-SSONone | Single sign-on — nothing connected: pick a provider | `images/SS12-SSONone.png` |
| SN2-GoogleWait | Google Workspace or Microsoft 365 clicked — their own window opens; noddo waits | `images/SN2-GoogleWait.png` |
| SN3-GoogleDone | Back from Google — connected; one choice left: who logs in with it | `images/SN3-GoogleDone.png` |
| SN4-OtherAddress | Another provider clicked — one field: the provider’s address | `images/SN4-OtherAddress.png` |
| SN5-OtherRead | Read pressed — noddo recognizes the provider and shows what to copy and paste | `images/SN5-OtherRead.png` |
| SS9-SSOTab | Okta connected — the technical parts folded into rows | `images/SS9-SSOTab.png` |
| SS10-SSOOpen | A row opens in place (picked over the window) | `images/SS10-SSOOpen.png` |

## Actions
| Action | Where | What happens | Confirms? |
|---|---|---|---|
| A way's switch | Login tab | turns that way on/off for the company | no |
| Required for | Login tab | dropdown (SL2) | no |
| Provider card | SSO tab | Google/Microsoft: their window; Another provider: the address field | no |
| Read | Provider address | recognises the provider, shows the fields to copy | no |
| A folded row | SSO tab | opens in place | no |
| Remove | provider row | as built (Remove single sign-on? window) | yes |

## Words
Every string: `words.md`. Reuse word for word.

## Values
In `measurements/` with their tokens; spec wins over export, measurements win over pictures. Frames are 1710×1112 (MacBook Air 15); tall frames are whole pages. Check at 1440×932 and 1470×956 too.

## Changes to SPEC
None.

## Open questions
None.

## Note on the sidebar in the pictures
Build with the product's real sidebar and its current order.

---

## Built
- **Where to see it:** Settings › Login and SSO; the second tab has its own address, `?tab=sso`.
- **Differs from the design:**
  - **The switches are the one setting there was** (off, beside the password, instead of it): the last way on stays on and says so. Turning Password off first says who is logged out. Emailed codes and personal Google and Microsoft follow Password. System owners keep theirs.
  - **90 days is not offered** between codes: it waits for the owners.
  - **System owners with two-step login are still asked for the code** when it is required for Nobody.
  - **An old idle time stays in the list**, in hours. 1 week is the start for new companies only.
  - **No waiting state (SN2):** Google and Microsoft open in the same tab and come back to it. A card is shown only where the installation can connect that provider.
  - **"Checked today" is left out**: the last test is not kept.
  - **Google and Microsoft have the folded rows too**, without Connection: how long a login lasts, trust, sync.
  - **"Who logs in" shows Cancel and Save once changed**, as the rows do: a settings page never saves by itself. It has a third choice, Nobody.
  - **See who** opens a window with the people and Close. It is shown for the saved rule, not for one being picked.
  - **Raising the rule** says that it logs out the people who have not set two-step login up.
  - **View only (SL6) is not built**: the right to this page is to manage it or nothing. The parts only a System owner changes say so when pressed.
- Walked in a browser at 1440 wide, not laid over its frames.
