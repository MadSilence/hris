---
slug: integrations
title: Connecting noddo with other tools
summary: See your time off and public holidays in your own calendar, and let people log in with your company's account provider.
audience: [employee, manager, admin]
routes: ["/preferences", "/settings/tech/login-and-sso", "/settings/time/public-holidays/*"]
keywords: [integrations, connect, google calendar, outlook, apple calendar, calendar link, subscribe, single sign-on, sso, okta, scim]
updated: 2026-12-31
---

This is what you can connect today.

## Your time off in your own calendar

1. Open [My preferences](/preferences) and find **Calendar**.
2. Leave **Add my team’s time off** on to see your team's days there too, or switch it off.
3. Choose **Get my link**, then **Copy link**. For security, the link is shown only once.
4. Add it to your calendar app. noddo shows the steps for **Google Calendar**, **Outlook** and **Apple Calendar**.

Your public holidays come with it. The calendar follows every change in noddo by itself. Google can take up to a day to show one.

Anyone with the link can see what's in it, so don't pass it on. If it got into the wrong hands, choose **Create a new link**: the old one stops working, and you add the new one to your calendar app again.

## Public holidays in your calendar

Open a holiday calendar in Settings, under [Public holidays](/settings/time/public-holidays), and copy **Link to subscribe**. Paste it into Google Calendar, Outlook or Apple Calendar to see those holidays there. See [Public holidays](/help/public-holidays).

## Log in with your company's account

A System Owner can connect an account provider, so people log in to noddo with the account they already use at work. In Settings, open [Login and SSO](/settings/tech/login-and-sso) and go to **Single sign-on**:

- **Google Workspace**: approve once in Google.
- **Microsoft 365**: approve once in Microsoft.
- Okta, Entra or any other OpenID or SAML provider: enter the provider's address and the details it gives you, then choose **Test connection**.

More about logging in is in [Company address and sign-in](/help/company-address-and-sign-in).

## Keep people in step with the provider

On the same tab, the provider can link the people already in noddo by their email, block and unblock them, and send groups. It never adds or deletes a person, and never changes a name or an email.

To set it up, switch on **Let the identity provider link people and push groups**, copy the **SCIM base URL**, choose **Issue token**, and paste both into the provider. The token is shown only once. To replace it later, issue a second one, switch the provider over, then choose **Revoke** on the old one.

## Moving data in and out

For a one-time move from another system, use [Import people](/help/import-people). To take data out, see [Exporting people](/help/export).
