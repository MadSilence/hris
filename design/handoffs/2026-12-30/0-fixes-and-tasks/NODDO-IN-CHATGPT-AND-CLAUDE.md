# noddo in the ChatGPT app store, then in Claude's directory

A task from Ulia, 30 Dec 2026. ChatGPT first, because it is the priority; Claude later.

## Why
Integrations answers "my app isn't here" with the person's own AI: noddo is added to ChatGPT or Claude over MCP, the missing app is added there too, and the AI uses both. In a store it is one Connect button. Without a store the person pastes an address by hand.

## What noddo-api has (checked at 63825fb)
- The OAuth part: authorize, consent, token, the metadata documents; clients are identified by their metadata document (CIMD), no dynamic registration. `app.oauth.enabled` is false until the consent screen is designed.
- `/api/mcp` is named only as the audience of the tokens. No controller serves it in this repo: the MCP server with its tools was not found.
- The address is per company: `https://{company}.noddo.so/api/mcp`.

## To do before submitting
1. Build the MCP server with its tools. An AI reads as its person and proposes changes; the person applies them in noddo.
2. One public address for every company (for example `https://mcp.noddo.so`), with the company chosen at login. ChatGPT's listing connects one server per plugin; its guide points per-customer addresses to a separate template path. Claude accepts per-customer addresses only for listings with the Verified label. Tokens are bound to the company's address today, so this changes the OAuth part.
3. The consent screen (Ulia draws it).
4. A test company with sample data and a login that needs no two-step code, email code or magic link: reviewers log in by themselves.
5. Every tool has a title and says whether it only reads or changes something.

## ChatGPT
- Verify the business in the OpenAI Platform organization settings. The verified name is shown as the publisher. Ulia or Petya does this.
- An owner submits, or a member with the Apps Management Write role.
- Submit a ZIP at platform.openai.com/plugins: the server address, OAuth (`client.mode: cimd` fits what is built), logo, texts.
- Domain check: a token as plain text at `/.well-known/openai-apps-challenge`.
- Five test prompts that should work, three that should be refused, a video walkthrough, release notes; website, support, privacy policy and terms links.
- To confirm: a third-party guide (OpenApps, Oct 2026) says a project with EU data residency can't submit MCP plugins, a global one is needed. The part of OpenAI's page about this was not read.
- Time: OpenAI gives none. The same guide measured a median of about 15 days from creating the entry to live.
- Source: https://developers.openai.com/plugins/deploy/submission

## Claude, later
- claude.ai/directory/manage, any paid plan. Needs OAuth 2.0, tool titles and read/change marks, documentation and privacy links, icon, test account.
- Source: https://claude.com/docs/connectors/building/submission
