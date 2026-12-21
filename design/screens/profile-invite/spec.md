---
status: built
screen: profile-invite
owner: Ulia
updated: 2026-12-21
package: Ulia's package of 21 Dec, not kept
---

# Invite a draft person from the profile header

Board: "noddo · People" › page "review" (all frames below have a green Done sticky).
Sidebar in the pictures may be an older copy: build the sidebar as shipped.
The product-wide rules R-1 … R-7 are in `../../rules/`. The frames below were removed once built; they are in Ulia's archive of 21 Dec.

## Frames
- `AP-A1-InviteButton` — `images/AP-A1-InviteButton.png`, 2× `renders-2x/AP-A1-InviteButton@2x.png`, page `export/AP-A1-InviteButton.html`, values `measurements/AP-A1-InviteButton.md`
- `AP-A2-InviteNoEmail` — `images/AP-A2-InviteNoEmail.png`, 2× `renders-2x/AP-A2-InviteNoEmail@2x.png`, page `export/AP-A2-InviteNoEmail.html`, values `measurements/AP-A2-InviteNoEmail.md`
- `AP-A3-InviteSent` — `images/AP-A3-InviteSent.png`, 2× `renders-2x/AP-A3-InviteSent@2x.png`, page `export/AP-A3-InviteSent.html`, values `measurements/AP-A3-InviteSent.md`
- `AP-A4-InviteBadEmail` — `images/AP-A4-InviteBadEmail.png`, 2× `renders-2x/AP-A4-InviteBadEmail@2x.png`, page `export/AP-A4-InviteBadEmail.html`, values `measurements/AP-A4-InviteBadEmail.md`

The measurements win over the picture; this spec wins over the export.

## AP-A1 · Invite a draft person (work email known) — status: ready
Added 21 Dec — approved by Ulia (fixes AP-1: a draft profile had no way to invite).
- **Where:** a draft person's profile header (status "Not invited"). The header's primary button is **Invite** (primary 36, `SentIcon` 16). Before: no invite action at all.
- **Click Invite** → a centred dialog — the product's simple window (title Inter Tight 22/30 600; exact sizes in `measurements/AP-A1-InviteButton.md`). The scrim (Ink 32 %) covers **the whole screen, the sidebar too**.
- Title "Invite {First name}". Body 14/20 text-secondary: "We’ll send the invite to **{work email}**. She sets her password and logs in; her profile stops being a draft." (pronoun from the profile; "They set their…" when none is set).
- Footer: Cancel (secondary) · **Send invite** (primary, `SentIcon` 16). **No ✕ in the corner**, because the footer has Cancel (Q-111, 21 Dec). Click outside closes; Esc closes.
- **Error sending:** the product's standard error toast with Retry; the dialog stays open.
- Words: "Invite" · "Invite {First name}" · "We’ll send the invite to {email}. She sets her password and logs in; her profile stops being a draft." (pronoun from the profile; "They set their…" when none is set) · "Cancel" · "Send invite".

## AP-A2 · Invite a draft person with no work email — status: ready
- Same dialog, no ✕; the body says "{First name} has no work email yet. Add it and we’ll send her the invite." then the field **Work email** (placeholder "name@{company domain}"), focused.
- On send, the email is saved to the profile's Work email field and the invite goes out (AP-A3).

## AP-A3 · Invite sent — status: ready
Added 21 Dec — approved by Ulia.
- The dialog closes. The status pill beside the name changes from **Draft** to **Invited** (shared status chip: `--status-pending-bg`, `--status-pending-text`, `Mail01Icon` 14).
- The header's primary button becomes **Resend invitation** (`SentIcon` 16) — as in profile-header spec ("Invite / Resend invitation is the main button while the person has no account").
- Success toast bottom-left of the page (24 from the sidebar and the bottom): `CheckmarkCircle02Icon` 20 in `--status-approved-icon` + "Invite sent to {First name}" 14/20, no period, no action.

## AP-A4 · Not a valid email — status: ready
Added 21 Dec — approved by Ulia.
- Send invite with an invalid or empty work email → the field border turns `--danger`; under it, 6 below: `AlertCircleIcon` 16 + the login's string word for word, 13/18 `--danger`, gap 6: "Enter a valid email, like anna@company.com." (empty field: "Enter your email.", also the login's).
- The dialog stays open; typing clears the error.

## Changes to SPEC
None.

## Built
- **Where to see it:** A draft's profile › Invite.
- **Differs from the design:** "Send now / On a date" stays below the field, not drawn; the email placeholder takes the inviter's domain.
- **Images of the real screen:** owed — built and tested, never run; pictured at the round's walk.
