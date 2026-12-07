# Brief: Integrations, outside AI clients and webhooks

**From the owner's side, 2026-12-06. Input for drawing, not a spec.** The engine behind these screens is built and
tested through the API. Nothing is drawn yet. Each screen is still drawn into `screens/<name>/spec.md` by
`../HANDOFF.md`, and nothing is built before its spec says `status: ready`.

How to read it: the same as `SCREENS_BRIEF.md`.
- **What exists**: built; the screen can show it today.
- **Decided**: the owner's answers; draw to them.
- **States to draw**: every state the code can produce.
- **> Note for the designer**: a call left to you.

## What exists

Four screens, in this order of need.

### 1 · Settings → Integrations (the directory)

Behind the permission **Integrations** (`SETTINGS.INTEGRATIONS`, Manage only). System Owner and Admin hold it.

**Three company switches.** Each is off until an administrator turns it on. Each is journalled, and each is asked of
the company's plan first; a plan without the module answers "not in your plan".
- **The assistant** (in-app; the assistant itself comes later).
- **Outside AI clients** (Claude, ChatGPT, Copilot connecting over MCP). Turning it off ends every connected
  client's session at once.
- **Webhooks.** Turning it off stops every delivery. Nothing that happens while it is off is sent later, and
  deliveries already queued are dropped.

**Connections to other services** (Slack, Teams, Google, Microsoft later):
- A list with the provider, who connected it, when, and its state: working, or **broken** (the provider refused
  its token).
- Disconnect.
- No provider can be connected yet. The list exists so the first one has a place.

> Note for the designer: the market's pattern is a directory of tiles: an icon, a name, one line, a state. A switch
> or a "Connect" button sits on each tile. We have three switches and an empty connections list today. Draw the
> directory so it reads well with three entries and with twenty.

### 2 · The consent screen (`/oauth/authorize`)

What a person sees when an outside AI client asks to act as them. A bare version is built behind a flag, never
shipped. It is on the login card's layout (`AuthSplit`).

The person is already signed in on the company's address. MFA and SSO apply as on any sign-in.

The screen shows:
- the client's name;
- the company;
- what it may do:
  - read what the person can see;
  - propose changes the person applies themselves in noddo;
  - change nothing on its own;
- where they go back to (the client's host);
- **Allow** and **Don't allow**;
- a line that it can be ended later in their sessions.

The wording is built; draw over it.

**A broken request** (an unknown client, or a return address it never registered) has nowhere safe to send the
person back to. It is said on the page itself: "This connection request doesn't work".

### 3 · Connected clients in Sessions (Preferences → Logged-in sessions)

A connected client is listed among the person's sessions:
- an icon for an app rather than a computer;
- "{client} · {host}", e.g. "Claude · claude.ai";
- "Outside AI client" where a browser session says "Password" or "Google";
- logged in, last active;
- **Log out** ends it, like a device.

An administrator sees the same rows on the person's account dialog.

Built as a minimal row. A spec may restyle it.

### 4 · Webhook endpoints and their log (inside the directory)

An endpoint is:
- a URL (https; local and reserved addresses are refused);
- a description;
- the events it subscribes to, picked from the public catalogue of 20 events, in five families: person, time off,
  signature, process, review cycle;
- enabled or disabled.

What can be done with an endpoint:
- **Create.** The signing secret is shown **once**, at creation, and never again.
- **Rotate the secret.** The old one keeps working for 24 hours.
- **Edit, disable, delete.**
- **The delivery log**, kept 30 days:
  - each event sent: its type, when, the attempts, the last answer's status;
  - its state: pending, sent, failed or dropped;
  - **Redeliver** on any row.

Delivery is retried on a schedule: 1 minute, 5 minutes, 30 minutes, 2 hours, 5 hours, 10 hours, 10 hours.

An endpoint is **switched off by itself** when both of these hold:
- it has failed 15 times in a row;
- it has not succeeded for a day.

The person who created it is told: in the inbox, and by email as a mandatory notice.

The event catalogue's fields are a reference page developers read (`PUBLIC_EVENTS.md` on the owner's side). It is
generated from the code.

## Decided

- **A broadcast shows only what everyone in the company may see** (8.3). An event carries ids, names and dates.
  Never a reason, a note, an amount or a document's title. Time off is always "Time off", not its type.
- **A demo company sends nothing outside.** Its log stays empty: nothing is written, not even a dropped row.
- **An outside AI client never writes.** It reads as its person and proposes. The person applies a proposal in
  noddo, from a link the client gives them. That card is not drawn yet; it comes with the assistant.

## States to draw

**The directory:**
- a switch on, and a switch off;
- a switch refused by the plan;
- an empty connections list;
- a connection broken.

**The consent screen:**
- the normal request;
- a broken request;
- the moment after Allow, while the person is sent back.

**Sessions:**
- a client among browsers.

**Webhooks:**
- no endpoints;
- an endpoint created, with its secret shown once;
- an endpoint disabled by hand;
- an endpoint disabled because it was failing;
- the log:
  - empty;
  - with a failed row;
  - with a dropped row (the switch went off while it was being retried).

**The inbox:**
- "An app was connected to your account";
- "An integration stopped working".
