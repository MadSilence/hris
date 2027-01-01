# Frontend Project Overview

This is the frontend of a SaaS HRIS application.

Tech stack:

- Next.js (App Router)
- React (Server + Client Components)
- TypeScript
- TanStack Query (feature modules)
- SWR (auth/user/company providers — legacy global state)
- The noddo design system: `styles/noddo/` (SPEC, tokens — never edited by hand), `styles/globals.css` (the
  only stylesheet, but for the page of a document: `styles/documentPage.css`, a copy of the server's), Desact — our Radix kit in `components/desact/` — and Hugeicons. How it fits together:
  `(claude)/technical_documentation/ui/DESIGN_SYSTEM.md`. Read `styles/noddo/SPEC.md` before building UI.
- Work with the designers goes through `design/` (`design/README.md`, `design/HANDOFF.md`): a screen is built
  only from `design/screens/<name>/spec.md` with `status: ready`, and when built its "Built" section is filled.
  `design/rules/` is generated — `node design/sync-rules.mjs`, never a hand edit.
- Tailwind utility classes — **only the system's**: Tailwind's own palette, sizes, radii and shadows are switched
  off, and `test/designSystemGuard.test.ts` fails on them

Architecture:

- Pages (routes) are thin and mostly compose containers
- Business logic lives in hooks and server actions
- UI is built using reusable components from Desact
- Data fetching is done via custom API client + React Query or SWR (see below)
- Server actions return:
  { status: "SUCCESS" | "ERROR", data?, errorMessage? }

---

# Project Structure (important mental model)

- app/ → routes (Next.js App Router)
- components/
  - desact/ → the kit: buttons, fields, overlays, `Icon`, `NodRing`, `InlineAlert`/`Banner`, `FieldError`
  - ui/ → the app's shared pieces on top of it (`StatusBadge`, `TagChip`, `FilterChip`, `StepRing`, `Canvas` —
    the org-structure screens' canvas tools…)
  - brand/, illustrations/ → the noddo wordmark and the ring illustrations
  - modules/ → domain modules (settings, organization, etc.) ← **follow this for new features**
  - layout/ → layout components (Sidebar, SettingsPageHeader, etc.)
  - auth/ → PermissionGate, PermissionsContext, AccessDenied
  - providers/ → global providers (auth, permissions, etc.)
  - hooks/ → hooks and small reads several modules use (useUser, useRoles, useTeams, useDocumentCategories…)
  - clients/ → InternalApiClient (typed HTTP wrapper)
- lib/ → shared utilities (`cn`, `date`, `formatBytes`); `lib/errors/` holds the refusal classes (`exceptions.ts`),
  `lib/queryKeys/` the query keys and invalidations several modules need
- models/ → domain TypeScript types, and the pure models the server-side code reads too
- api/ → server-side HRIS API client

Imports go down: `components/modules/` → `components/{ui,hooks,providers,…}`, `api/` → `lib/`, `models/`. What two modules
share moves below them rather than being imported across. `test/moduleCycles/` lists the exceptions — modules that import each
other, the size of the largest ring, shared code that imports a screen's module — and its lists only get shorter.

---

# Data Fetching

## Feature modules → TanStack Query

All new feature code should use TanStack Query:

- `useQuery` for reads
- `useMutation` for mutations
- Centralize query keys per module (e.g. `publicHolidaysQueryKeys.ts`); a key another module invalidates goes to `lib/queryKeys/`
- Expose cache invalidation as a standalone hook (e.g. `useInvalidateHolidays`)
- Do not fetch data directly inside components if a hook exists

## Global providers → SWR (legacy)

The auth/user/company providers (`CurrentUserProvider`, `CompanyDataProvider`, `UserProvider`, `useCurrentUser`, `useUser`) use SWR. Do not
migrate or change these unless specifically tasked. Do not mix `swr.mutate` with TanStack Query cache.

---

# API Communication — Canonical Paths (source of truth)

The frontend talks to the Java backend (`hris-api`) through a BFF layer in `api/`. The BFF is a
translator, **not** the source of truth — Java owns the data and the authorization.

## The seam: `service`

Everything **at or below the service is shared** by every transport; everything **above the service
is transport-specific**. Business logic, DTO↔model mapping, and multi-call composition live in the
**service** and nowhere else.

```
  RSC (page.tsx) ─────────────────────────────┐  (direct call, no HTTP)
  client mutation ─▶ server action ────────────┤
  client read ─▶ InternalApiClient ─▶ route.ts ─▶ controller ─┤
                                    ══════════ SEAM ══════════
                                    hrisApi<Domain>Service   ← business logic / mapping / envelope
                                            hrisApi<Domain>Client   ← domain URLs + DTOs, only where it does more
                                            hrisApiClient (base)    ← transport, Bearer, authn, error-shape
                                                    Java (hris-api)
```

**Always present (shared trunk, below the seam):**
- `hrisApiClient` (base) — one per app. Transport to Java, cookie→Bearer, auth-token check, error
  normalization. Cross-cutting authn/error handling lives HERE, so every path inherits it for free.
- `hrisApi<Domain>Client` — only where a domain's requests need shaping of their own. Knows backend URLs + DTOs, no business
  logic. A client that would only pass calls on is not written: the service calls `hrisApiClient` itself.
- `hrisApi<Domain>Service` — one per domain. The convergence point of all transports.

**Transport-specific (above the seam):**
- **Route handler + `*Routes` controller** — exists **only for client-component reads**.
- **`InternalApiClient`** — the **only** browser→`/api` client for reads. Maps HTTP → typed
  exceptions and dispatches `hris:forbidden`. Never use raw `fetch` to hit `/api`. A read sent
  as POST (a search, a report's run) is `query()`, so a refusal stays in its own region.
- **Server action (`"use server"`)** — exists **only for mutations**. It *replaces* the
  InternalApiClient + route.ts + controller trio; a mutation goes `action → service` directly.

## Transport by purpose (not by domain)

| Scenario | Canonical path |
|----------|----------------|
| Mutation (create/update/delete) | **server action** → service → client → base. Returns `{status, data?, errorMessage?}` |
| Read from a client component | **route handler** + `InternalApiClient` + react-query `useQuery` |
| Read from an RSC (server component) | **service directly** (no HTTP, no action) |
| Binary / streaming (documents up/download) | route handler (only transport that can stream) |
| Auth cookie flows (login/logout/register/impersonate) | route handler (must set cookies) |

**Guard (`apiRequestWrapper` = auth + error-shaping):** every route handler should be wrapped with it
**except** deliberately-bespoke ones, which stay bare by design: auth cookie flows, `health`, and raw
proxies that need custom passthrough (`me/access` — ETag/304, `documents/.../upload` — streamed
multipart). New route handlers default to wrapped.

## The host is the company

A company lives at `<subdomain>.<root>`. Read the host through `lib/companyAddress` (on the server
`currentCompanySubdomain()`), never take the company from a request body, and keep browser calls relative
(`/api/…`). Anything touching `proxy.ts`, redirects, caller addresses or proxy hops: read
`(claude)/technical_documentation/COMPANY_ADDRESSES.md` first — two Next traps there were met live.

## Security model (do not add a third check)

- **UI gating** (`PermissionGate`, hide/disable buttons) = **UX only, zero security**. Action and
  route endpoints are publicly reachable; a crafted request bypasses the UI entirely.
- **Authentication** (valid token) = cheap fail-fast in the base client. Not authorization.
- **Authorization** (may this user do this action) = **Java `AccessEngine` only — the single security
  boundary.** A server action running "on the server" does NOT authorize its caller.
- Do **not** enforce privileges in the BFF layer. A second copy of the permission model drifts from
  Java. The gating pair is `PermissionGate` (UX) + Java (enforcement) — nothing in between.
- **The commercial gate is not a third check.** `EntitlementService` / `SubscriptionWriteGuard` (gate 1, the write
  lock) and `FeatureGate` (gate 2, a module the company's plan does not give — `BIL00001`; one plan gives every module
  today) in Java answer "has this company paid, is its trial still running, does its plan include this" — no actor, no
  role, the same answer for everyone in the company — and
  refuse with 402 (`NotEntitledError`), never 403. The demo card and the hidden invite button are UX on top of it
  (`(claude)/technical_documentation/DEMO_AND_GO_LIVE.md`).

---

# Server Actions

- Used for **mutations** (see canonical paths above). Go `action → service` directly — do not add a
  route handler for a mutation.
- Always return `{ status, data?, errorMessage? }` — **never throw to the UI**. Throwing belongs in
  the react-query hook that wraps the action, not in the action itself (see
  `lib/errors/unwrapAction.ts` — it turns an ERROR envelope into an `ActionError` and a rejected
  mutation, which is what react-query needs).
- **Do not write your own error handling.** `runAction` from `lib/errors/withActionError`
  is the middle for mutations, the mirror of `withErrorMiddleware` on the read path. Every export of a
  `"use server"` file must be a declared `async function`, so the shape is:

```ts
export async function archiveOfficeAction(input: ArchiveOfficeActionInput): Promise<ActionResult<void>> {
  return runAction("archiveOfficeAction", () => officeService.archive(input));
}
```

- **An exported `const` does not work in a `"use server"` file,** however it is made. tsc, eslint
  and jest all pass it; Next refuses it at request time with "Server Actions must be async
  functions", and the page importing it answers 500.
- **A code a screen branches on is named in `lib/errors/codes.ts`,** by the backend's own constant — never a bare
  `"E00409"`. "Somebody else saved first" is `isSavedElsewhere(refusal)`.

- The envelope it returns is the old one plus `code`, `fieldErrors` and `requestId`. The extra
  fields are optional, so a caller that only reads `status` and `errorMessage` keeps working.
- **Never write a user-facing sentence in an action.** `errorMessage` is filled from the `errors`
  catalogue (`messages/<locale>/errors.json`, read by `lib/errors/errorMessages`) by the backend's error code,
  in the request's language — which is why `toActionError` is async; the backend's own `message` is technical
  and is not shown. Adding an error: `(claude)/technical_documentation/ERRORS.md` → "How a new error is added".

---

# Two naming traps nothing warns about

- **Do not give a component the name of an existing one** — module resolution will not warn you.
  (`DeleteUserAvatarModal` lives inside `UpdateUserAvatarModal.tsx`; there is no second one.)
- **Do not give a file and a folder the same name.** TypeScript resolves the file first and the
  folder becomes unreachable, silently.

---

# Words on a screen (i18n)

Every user-visible string comes from a catalogue — `messages/<locale>/<area>.json`, English the source and, for
now, the only one (`(claude)/technical_documentation/I18N.md`):

- **No word in a component.** `useTranslations("area")` in a client component, `await getTranslations("area")`
  in a server one; config arrays and schemas hold keys or take `t`. Keys are typed — an unknown key fails `tsc`.
- **ICU only**: named arguments, `{count, plural, …}` for every count (the Slavic languages on the list have four forms), `t.rich` for
  bold and links. Never glue a sentence from pieces.
- **A new key goes into `en`, and into every translation that exists.** `test/catalogues.test.ts` parses every message and compares
  the arguments; `test/i18nLiterals/` fails on any literal text in a component.
- **Dates and numbers** go through `lib/date.ts`, never through a message — during render through the page's language:
  `useDateFormatter()` / `useDisplayLocale()` in a client component, `language: languageOf(await getLocale())` in a
  server one. The bare `formatDisplayDate` / `displayLocale()` guess the language from the browser and are for event
  handlers only: on the server they write English into a page in another language.
- **Company content is never translated** — a policy's name is data. Tests read English through the real
  catalogue (`test/nextIntl.tsx`); no provider needed. The pseudo-locale is the cookie `hris_pseudo_locale=1`.

---

# Conventions

- **Imports go through the folder when it has an `index.ts`.** Do not import a file directly past an
  existing barrel, and do not leave an `index.ts` empty — an empty barrel makes `import … from "@/…/Folder"`
  silently resolve to nothing.
- **Binary upload/download is a server action + BFF service** — no route handler for avatars or the
  company logo. Document up/download is the exception and keeps its route handler: it streams.
- **Shared helpers live in `lib/`.** `lib/date.ts` (`dateToISO` / `isoToDate` / `partsToISO` — all
  local-time, never `toISOString()`; **today is `isoToday()` / `localToday()`**, the reader's zone and not the browser's), `lib/formatBytes.ts`, `models/timeOff/formatDayAmount.ts`.
  Check there before writing another one-line formatter.
- **`@typescript-eslint/no-unused-vars` is an `error`.** A binding that is deliberately unused gets a
  leading underscore.
- **Styling** is Tailwind with the system's roles only, no inline styles, no `.module.css`; the rules and the
  owner's exceptions (page margin, rhythm) are `(claude)/technical_documentation/ui/DESIGN_SYSTEM.md` §§ "Tailwind
  knows only the system" and "The owner's exceptions to SPEC"; labels per `ui/NAMING.md`.

---

# Showing a failure

The rule is in `DECISIONS.md` § "Error handling". In practice:

| What happened | Where it goes |
|---|---|
| Input the user can fix | `<FormError>` inside the form — it stays open, with what was typed |
| A refusal on an action whose dialog has closed | `showError(error)` / `showActionError(result)` — the sliding card |
| A read that failed (a list, a panel, a tab) | `<ErrorState error={error} />` in the region that did not load |
| A 403 on a whole page | `<AccessDenied/>` |
| Anything thrown during render | `app/(app)/error.tsx`, or `<ErrorBoundary>` around a subtree |

Two things that are easy to get wrong:

- **Validation never goes in a card.** It belongs next to its field; a card slides away before the
  reader works out which field it meant.
- **An early `return` for an error must sit below every hook.** React counts hooks per render, so an
  error return above them changes the count and breaks their order. `PeopleTableContainer` carries
  the comment that explains it.

---

# UI / UX Patterns

## Modals

- Always use Dialog (Desact / Radix)
- Support:
  - ESC to close
  - ENTER to submit
- A window with something typed gets `unsaved` on its `DialogContent`: Cancel and × still close at once, a click outside
  does nothing. Only a page asks *Save your changes?* — `ConfirmCancelModal` with `onSaveAction`
  (`(claude)/technical_documentation/ui/ACTIONS_AND_MENUS.md` § 7, "Closing a window", "Leaving a page with changes")

## Forms

- Use **Formik + Yup** — these are the dominant patterns in this codebase
- Where each error shows is **Showing a failure** above

## Tables / Lists

- Use skeleton loaders during the initial fetch, sized so the layout does not shift when data arrives

## Settings Pages

- A route in `app/`, its container in `components/modules/settings/modules/<domain>/`.
- Always use `SettingsPageHeader` and `PageDescription` (where present in nearby modules); no side padding of
  the page's own — the shell's margin is the line every page starts on.
- **Placement of `SettingsPageHeader`** varies: some modules render it inside the presentational Component, others place it directly in the
  `app/` page file. When unsure, inspect the closest similar settings module and match its placement.

---

# Testing

Jest + React Testing Library.

- **A test guards behaviour.** One that mocks the only thing the code calls and checks it was called restates the
  code: do not write it for a pass-through service, route, action or mutation hook.

- **No `any`, in tests either.** `test/types.ts` covers the usual mock boundaries:
  `CapturedReactQueryOptions` (the options a hook hands react-query), `MockedFormProps` (a form
  double), and `partialMock<T>({...})` for a stand-in that fills in only the fields under test —
  unlike `any` it still checks the fields you do write.
- Build fat request/response fixtures from `test/fixtures/` rather than inline literals. Types like
  `CreateTimeOffPolicyRequest` carry ~25 required fields and grow; inline copies rot silently.
- `jest.mock("<path>")` must name the **same specifier the test imports from**. A near-miss (casing,
  a missing path segment) silently applies no mock and the suite fails somewhere unrelated.

---

# Important Constraints

- **No new dependency or UI library without the owner's approval.** What is approved, and on what terms, is
  `(claude)/DECISIONS.md` § "Frontend platform, performance and hardening".
- Do not break existing UI patterns
- Do not bypass `InternalApiClient` with raw `fetch` in feature modules
- Always match existing architecture in `components/modules/`

---

# Reference modules

Before inventing a pattern, check whether one of these already has it — copy from them, not from an
incomplete module:

- publicHolidays → best example of full feature (queries, mutations, UI)
- legalEntity → good settings page structure
- roles/RoleDetailsContainer → complex module with modals and tables

---

# Git / Branching Rules

- Work directly on `main`/`master`: no new branches, no merge or pull requests. Before editing, check the
  current branch and report it; if it is not `main`/`master`, ask before switching.
- Do not commit automatically — only commit when explicitly asked.
