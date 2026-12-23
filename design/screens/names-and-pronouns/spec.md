---
status: built
screen: names-and-pronouns
owner: Ulia
updated: 2026-12-23
---

# Preferred name and pronouns (Q-79)

Frames P1 (pronouns in the profile header) and P2 (where each name shows). Decided by Ulia 8 Dec.

## What changes
- **Profile header:** the pronouns follow the name right after it, 8 px apart, on the name's baseline — 16/24 400 `--text-tertiary` ("Kate Wilson she/her").
- **Pronouns field:** a select with she/her · he/him · they/them, a divider, Write your own; optional. Set in Personal info and in Finish your profile. The Personal info tab layout itself comes in a later round — place the fields as today.
- **Preferred name** everywhere people are listed or mentioned: People, pickers, mentions, Home, the calendar, Who's out, notifications, emails. **Preferred name + pronouns** in the profile header; notifications follow the pronouns ("They’ll" when not set).
- **No tooltip on names** — only when a name is cut with "…" (TruncatedText), and then the whole preferred name only.
- **Legal name:** documents and signing, salary and pay periods, and Personal info for those who may see it. An admin can change the legal name; the preferred name and pronouns are the person's own.
- **Exports:** first name, preferred name and pronouns as separate columns.

---

## Built
- **Profile header:** the display name, then the pronouns 8 apart on its baseline, 16/24 400 tertiary; no tooltip.
- **Pronouns field** (`components/ui/PronounsField`): she/her · he/him · they/them · Prefer not to say · Other, then Not set; no text field (LI-1). *Prefer not to say* and *Other* are not written beside the name. In Personal info and Finish your profile, where the fields were. "Not set" is in the menu, so the pronouns can be cleared; the draw has no such item.
- **Two names:** `models/user/personName` (`displayName`, `givenName`, `legalName`) and `PersonName` on the server. People, pickers, mentions, Home, the calendar, Who's out, the org chart, team and department lists, notifications and emails show the preferred name; documents and signing, salary and pay periods, exports and the journal keep the legal name. Search finds a person by either.
- **Who writes them:** only the person — an admin's Personal info shows them read-only, bulk edit and the People table do not offer them, and the import no longer takes them.
- **Notifications** that say "their/them" about a named person (an account locked, an invitation not sent, approvals delegated) follow the pronouns, in the app and in the email; "they" when not set, *Prefer not to say* or *Other*.
- **Exports:** a people export puts the preferred name and the pronouns in their own columns beside the first name.
- **Tooltip:** a name gets one only when cut (TruncatedText), with the whole display name.
- Not built: the captions under First name and Preferred name ("As in documents and payroll", "What people call you…") wait for the Personal info round; the "She’ll be back Mon, 14 Dec." line — no notification says when a person is back today.
