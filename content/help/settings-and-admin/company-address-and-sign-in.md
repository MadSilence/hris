---
slug: company-address-and-sign-in
title: Company address and sign-in
summary: Your company's own login address, the ways to log in, two-step login, and the login security an administrator sets.
audience: [employee, manager, admin]
routes: ["/settings/tech/login-and-sso", "/settings/general/company"]
keywords: [login, sign in, log in, address, subdomain, password, two-step, 2fa, authenticator, sessions, security]
updated: 2026-12-31
---

## Your company's address

Every company in noddo has its own web address, made from the company name when it was registered. Everyone in your company logs in there. The address cannot be changed later.

To find it, go to Settings, then [Company](/settings/general/company), and look for **Login address**. Select **Copy** to copy the full login link to share with your colleagues. Bookmark it: it is the quickest way back in.

## Logging in

The login page shows your company's name and logo. You can log in with:

- your work email and password, or
- **Email me a login code**, which sends a six-digit code to your work email. No password needed.

Your login page may offer more buttons, such as signing in with Google or Microsoft, if they are set up for your company. If you forgot your password, choose **Forgot password?** and we email you a link that works for one hour.

## Two-step login

Two-step login asks for a code from an authenticator app on your phone after your password, so a stolen password alone does not get anyone in.

1. Open [My preferences](/preferences) and find **Two-step login**.
2. Select **Set up**, scan the QR code with an authenticator app, and type the code it shows.
3. Save your backup codes somewhere safe. Each works once, if you lose your phone.

At login you can tick **Remember this device**, so that browser is not asked again for a while. Under **Remembered devices** you can forget any of them. If you lose both your phone and your backup codes, ask an administrator to reset your two-step login.

**Logged-in sessions** in your preferences lists every browser you are logged in on. Log out of one, or choose **Log out everywhere else**.

## For administrators: login security

In Settings, open [Login and SSO](/settings/tech/login-and-sso). On the **Login** tab you choose:

- **How people log in**: a switch for the password and, once a provider is connected, one for it. At least one stays on. Turning **Password** off logs out everyone who logged in with one, except the System Owners.
- **Two-step login**, **Required for**: **Nobody**, **Administrators** or **Everyone**. Administrators means System Owners and everyone who can manage settings, block people or act as somebody else. **See who** shows each person and whether they have set it up. People who have not are asked to at their next login.
- **On the same device, ask for the code again**: every time, or after 7, 14 or 30 days. System Owners are asked every time.
- **Log out people who haven't used noddo for**: from 1 day to 30 days. However active, everyone logs in again after 30 days.

Nothing changes until you select **Save**.

On the **Single sign-on** tab a System Owner connects Google Workspace, Microsoft 365 or another provider, so people log in with their work account.

Only System Owners, and people whose role includes **Login and SSO**, see this page and can change these. You will be asked to confirm it is you first.

Related: [Roles and access](/help/roles-and-permissions), [Preferences](/help/preferences).
