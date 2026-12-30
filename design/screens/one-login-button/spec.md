---
status: built
screen: one-login-button
owner: Ulia
updated: 2026-12-30
---

# One button: Google or Microsoft

> Frames, words and measurements: `design/handoffs/2026-12-30/2-one-login-button/`. Paths below are from there.

## What it is for
A company uses Google or Microsoft, not both. People see only the one their company uses. After a forgotten password noddo offers to connect it.

## Where it lives
Company login, invitation, the login preview in Appearance, My preferences, and a new page right after a password reset.

## Frames
| # | Screen | When | File |
|---|---|---|---|
| 1 | After a reset, Google | A page of its own right after the first login with the new password | `01-RG-1a-after-a-reset-google` |
| 2 | After a reset, phone |  | `02-RG-2a-after-a-reset-phone` |
| 3 | After a reset, Microsoft |  | `03-RG-1f-after-a-reset-microsoft` |
| 4 | After a reset, both | Only when noddo can’t tell | `04-RG-1g-after-a-reset-both` |
| 5 | Company login, both | Only when noddo can’t tell | `05-RC2-Both-company-login-both` |
| 6 | Company login |  | `06-RC2-Desktop-company-login` |
| 7 | Company login, phone |  | `07-RC2-Phone-company-login-phone` |
| 8 | Company login with single sign-on |  | `08-RC3-Desktop-company-login-with-single-sign-on` |
| 9 | Company login with Entra | Only “Log in with your company account” | `09-RC3-Entra-company-login-with-entra` |
| 10 | Company login with single sign-on, phone |  | `10-RC3-Phone-company-login-with-single-sign-on-phone` |
| 11 | Company login C8 |  | `11-RC8-Desktop-company-login-c8` |
| 12 | Company login C8, phone |  | `12-RC8-Phone-company-login-c8-phone` |
| 13 | Company login, states of the field and errors |  | `13-RC9-States-company-login-states-of-the-field-and-errors` |
| 14 | Company login, link offered after the third wrong password |  | `14-RC9r-OfferReset-company-login-link-offered-after-the-third-wrong-password` |
| 15 | Invitation, both | Only when noddo can’t tell | `15-RG1-Both-invitation-both` |
| 16 | Invitation |  | `16-RG1-Desktop-invitation` |
| 17 | Invitation, phone |  | `17-RG1-Phone-invitation-phone` |
| 18 | Invitation, states |  | `18-RG1-States-invitation-states` |
| 19 | Invitation G2 |  | `19-RG2-Desktop-invitation-g2` |
| 20 | Invitation G2, phone |  | `20-RG2-Phone-invitation-g2-phone` |
| 21 | Appearance preview, login page |  | `21-L1-Login-appearance-preview-login-page` |
| 22 | Appearance preview, Basil |  | `22-L2-Teal-Login-appearance-preview-basil` |
| 23 | Appearance preview, light background |  | `23-L7-Light-Login-appearance-preview-light-background` |

Frames 5–22 are the approved login and invitation screens with one button instead of two; nothing else on them changed.

## Rules
1. **How noddo knows.** The company's own single sign-on, if it is set up: Google Workspace means Google; Microsoft 365 or Entra means Microsoft. Otherwise (no single sign-on, or Okta and others): where the mail of the domains of its people's work emails is hosted (their MX records); free mail addresses don't count. Checked when the company is created and again now and then, never while a page loads.
2. **Can't tell** (another host, several domains with different answers, only free mail addresses): both, Google first. Frames 4, 5 and 15. **While anybody in the company has the other provider connected**, everybody sees both (Ulia).
3. The rule only hides a button. An account that is already connected keeps working and stays visible in My preferences.
4. With Entra there is only "Log in with your company account"; neither Google nor Microsoft under it.
5. noddo's own pages where the company isn't known yet (registration, the root login) keep both.

## The offer after a reset (1–4)
- Shown right after the first login with the new password, only if the company allows Google or Microsoft login and the person has none connected. Closed without a choice, it is shown once more at the next login, then never (Ulia).
- Connect Google: the provider's own page, then Home. Keep using my password: Home. Never shown again after either.
- The provider's page failed or was closed: the person is on this page again with the alert of frame 19 above the button, "We couldn’t connect your Google account. Try again, or create a password" without its last part: "We couldn’t connect your Google account. Try again". *(proposed)*
- No rings run here: a reset is not a celebration.

## States
| State | Frame |
|---|---|
| Google / Microsoft / both | 1, 3, 4 |
| Phone | 2, 7, 10, 12, 17, 20 |
| Errors, loading, wrong password | 13, 14, 18, 19 |

## Actions
Nothing here confirms.

## Changes to SPEC
None.

## Words
`words.md`: every string of every frame. Strings that are not in `messages/en` word for word stand on lines of their own.

## Values
`measurements/`: every element of every frame with its token. Components are the product's own (`rules/DESIGN_SYSTEM.md` § 5) unless named under "New components".

## Open questions
None.

---

## Built
- **Where to see it:** the company login, an invitation, Appearance › Login page, *My preferences* › Ways to log in; the offer: *Forgot password*, set a new one, log in (`/connect-account`).
- **Differs from the design:**
  - The offer has one more sentence, for an account somebody else here uses: "This Google account is already used by someone else here. Try another one".
  - The Appearance preview shows Google and Microsoft only, never the company's own SSO button.
  - The hint reads 12 characters, not the 8 of the frames: `password-12-characters`.
- **Images of the real screen:** none yet; walked by the assistant beside the frames at 1710.
