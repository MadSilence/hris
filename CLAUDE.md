# Frontend Project Overview

This is the frontend of a SaaS HRIS application.

Tech stack:

- Next.js (App Router)
- React (Server + Client Components)
- TypeScript
- TanStack Query (feature modules)
- SWR (auth/user/company providers — legacy global state)
- The noddo design system: `styles/noddo/` (SPEC, tokens — never edited by hand), `styles/globals.css` (the
  only stylesheet), Desact — our Radix kit in `components/desact/` — and Hugeicons. How it fits together:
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

# Core Principles

- Prefer existing patterns over creating new abstractions
- Keep components small and focused
- Do not introduce new UI libraries
- Avoid unnecessary re-renders or overuse of state
- Keep styling consistent with existing Tailwind conventions
- Minimize changes — avoid touching unrelated files

---

# Project Structure (important mental model)

- app/ → routes (Next.js App Router)
- components/
  - desact/ → the kit: buttons, fields, overlays, `Icon`, `NodRing`, `InlineAlert`/`Banner`, `FieldError`
  - ui/ → the app's shared pieces on top of it (`StatusBadge`, `TagChip`, `FilterChip`, `Stepper`…)
  - brand/, illustrations/ → the noddo wordmark and the ring illustrations
  - modules/ → domain modules (settings, organization, etc.) ← **follow this for new features**
  - layout/ → layout components (Sidebar, SettingsPageHeader, etc.)
  - auth/ → PermissionGate, PermissionsContext, AccessDenied
  - providers/ → global providers (auth, permissions, etc.)
  - hooks/ → global hooks (useCurrentUser, useUser)
  - clients/ → InternalApiClient (typed HTTP wrapper)
  - ui/Canvas → shared canvas states for the org-structure screens (`CanvasLoading`, `CanvasMessage`)
- lib/ → shared utilities (`cn`, `date`, `formatBytes`)
- models/ → domain TypeScript types
- api/ → server-side HRIS API client

---

# Data Fetching

## Feature modules → TanStack Query

All new feature code should use TanStack Query:

- `useQuery` for reads
- `useMutation` for mutations
- Centralize query keys per module (e.g. `publicHolidaysQueryKeys.ts`)
- Expose cache invalidation as a standalone hook (e.g. `useInvalidateDepartmentsQuery`)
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
                                            hrisApi<Domain>Client   ← domain URLs + DTOs
                                            hrisApiClient (base)    ← transport, Bearer, authn, error-shape
                                                    Java (hris-api)
```

**Always present (shared trunk, below the seam):**
- `hrisApiClient` (base) — one per app. Transport to Java, cookie→Bearer, auth-token check, error
  normalization. Cross-cutting authn/error handling lives HERE, so every path inherits it for free.
- `hrisApi<Domain>Client` — one per domain. Knows backend URLs + DTOs only. No business logic.
- `hrisApi<Domain>Service` — one per domain. The convergence point of all transports.

**Transport-specific (above the seam):**
- **Route handler + `*Routes` controller** — exists **only for client-component reads**.
- **`InternalApiClient`** — the **only** browser→`/api` client for reads. Maps HTTP → typed
  exceptions and dispatches `hris:forbidden`. Never use raw `fetch` to hit `/api`.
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

A company lives at `<subdomain>.<root>`; the root holds the landing site, "sign in to your company" and
the trial (`(claude)/technical_documentation/COMPANY_ADDRESSES.md`).

- **Read the host through `lib/companyAddress`** (`parseHost`, `requestHost`) — on the server via
  `currentCompanySubdomain()` in `api/modules/companyAddress`. Never take the company from a request body.
- **`proxy.ts` routes by host; it is not a security check** (Next 16's name for the middleware; it runs on Node, not the Edge). Its table is `hostRouting.ts`. It also
  sends a request with **no session cookie at all** to `/login?next=…` before an app page renders —
  presence only; whether a token is good stays the backend's answer. The login follows `next` only
  through `safeReturnPath`.
- **Every call to Java carries the caller's address and `User-Agent`** (`hrisApiClient.callerHeaders`); Java believes
  them only from `APP_TRUSTED_PROXIES`. The address is the one **our own proxy** appended to `X-Forwarded-For` —
  `APP_PROXY_HOPS` says how many stand in front of Next; what the browser wrote is never forwarded, and with no proxy
  (unset, as locally) no address is sent at all (HARDENING_PLAN 1.2).
- **Browser calls stay relative** (`/api/…`). An absolute origin is a different origin on every company.
- **Two Next traps, both met live:** a proxy (middleware) redirect to the server's own origin (locally the root)
  is turned into a relative one — leave for the root through `/leave-for-root/<path>`; and a route
  handler's `request.url` is the URL *before* a proxy rewrite.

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
  refuse with 402 (`NotEntitledError`), never 403. The demo banner and the hidden invite button are UX on top of it
  (`(claude)/development_plan/DEMO_PLAN.md`).

---

# Server Actions

- Used for **mutations** (see canonical paths above). Go `action → service` directly — do not add a
  route handler for a mutation.
- Always return `{ status, data?, errorMessage? }` — **never throw to the UI**. Throwing belongs in
  the react-query hook that wraps the action, not in the action itself (see
  `audience/assignment/hooks/useAssignment.ts` — `unwrap()` turns an ERROR envelope into a rejected
  mutation, which is what react-query needs).
- **Do not write your own error handling.** `toActionError(error)` from `lib/errors/withActionError`
  is the middle for mutations, the mirror of `withErrorMiddleware` on the read path. Every export of a
  `"use server"` file must be a declared `async function`, so the shape is:

```ts
export async function archiveOfficeAction(input: ArchiveOfficeActionInput): Promise<ActionResult<void>> {
  try {
    return { status: ActionStatus.SUCCESS, data: await officeService.archive(input) };
  } catch (error) {
    return toActionError(error, "archiveOfficeAction");
  }
}
```

- **`export const x = withActionError(...)` does not work in a `"use server"` file.** tsc, eslint
  and jest all pass it; Next refuses it at request time with "Server Actions must be async
  functions", and the page importing it answers 500.

- The envelope it returns is the old one plus `code`, `fieldErrors` and `requestId`. The extra
  fields are optional, so a caller that only reads `status` and `errorMessage` keeps working.
- **Never write a user-facing sentence in an action.** `errorMessage` is filled from the `errors`
  catalogue (`messages/<locale>/errors.json`, read by `lib/errors/errorMessages`) by the backend's error code,
  in the request's language — which is why `toActionError` is async; the backend's own `message` is technical
  and is not shown. Adding an error: `(claude)/technical_documentation/ERRORS.md` → "Как заводится новая ошибка".

---

# Known Issues — Do Not Copy These Patterns

The following areas are incomplete or inconsistent. Do not use them as references:

- **Two components named `DeleteUserAvatarModal`.** The shared one was deleted in the cleanup; the
  live one is declared **inside** `UpdateUserAvatarModal.tsx`. Do not add a second component with the
  name of an existing one — module resolution will not warn you.
- **A file and a folder with the same name shadow each other.** `models/userTable.ts` won over
  `models/userTable/` (both declared `ColumnItem`); the folder was unreachable and is gone. TypeScript
  resolves the file first and says nothing.

---

# Words on a screen (i18n)

Every user-visible string comes from a catalogue — `messages/<locale>/<area>.json`, English the source,
Russian beside it (`(claude)/technical_documentation/I18N.md`):

- **No word in a component.** `useTranslations("area")` in a client component, `await getTranslations("area")`
  in a server one; config arrays and schemas hold keys or take `t`. Keys are typed — an unknown key fails `tsc`.
- **ICU only**: named arguments, `{count, plural, …}` for every count (Russian has four forms), `t.rich` for
  bold and links. Never glue a sentence from pieces.
- **A new key goes into `en` and `ru` together.** `test/catalogues.test.ts` parses every message and compares
  the arguments; `test/i18nLiterals/` is the ratchet — a file may not gain literal text, and
  `npm run i18n:baseline` tightens it after extraction.
- **Dates and numbers** go through `lib/date.ts`, never through a message — during render through the page's language:
  `useDateFormatter()` / `useDisplayLocale()` in a client component, `language: languageOf(await getLocale())` in a
  server one. The bare `formatDisplayDate` / `displayLocale()` guess the language from the browser and are for event
  handlers only: on the server they write English into a Russian page.
- **Company content is never translated** — a policy's name is data. Tests read English through the real
  catalogue (`test/nextIntl.tsx`); no provider needed. The pseudo-locale is the cookie `hris_pseudo_locale=1`.

---

# Conventions

- **Imports go through the folder when it has an `index.ts`.** 460 imports already do; the barrels
  that were missing or empty have been filled in. Do not import a file directly past an existing
  barrel, and do not leave an `index.ts` empty — an empty barrel makes `import … from "@/…/Folder"`
  silently resolve to nothing.
- **Binary upload/download is a server action + BFF service.** There is no route-handler layer for
  avatars or the company logo; the ones that existed were never wired to a `route.ts` and were
  removed. (Document up/download is the exception and keeps its route handler — it streams.)
- **Holiday days are read as a list and written a whole year at a time.** Per-day
  create/update/rename/delete was removed on both sides of the stack; use
  `replacePublicHolidayYearAction`. See `(claude)/technical_documentation/PUBLIC_HOLIDAYS.md` — step 5.
- **Shared helpers live in `lib/`.** `lib/date.ts` (`dateToISO` / `isoToDate` / `partsToISO` — all
  local-time, never `toISOString()`), `lib/formatBytes.ts`, `models/timeOff/formatDayAmount.ts`.
  Check there before writing another one-line formatter.
- **`@typescript-eslint/no-unused-vars` is an `error`.** A binding that is deliberately unused gets a
  leading underscore.

---

# Showing a failure

The rule is in `DECISIONS.md` → "Ошибки — единая политика". In practice:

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
- If form is dirty → show confirm cancel modal using `ConfirmCancelModal`

## Forms

- Use **Formik + Yup** — these are the dominant patterns in this codebase
- Keep validation simple and consistent
- Show clear error messages

## Tables / Lists

- Use skeleton loaders during initial fetch
- Keep layout stable during loading
- Avoid layout shift

## Settings Pages

- Always use:
  - `SettingsPageHeader`
  - `PageDescription` (where present in nearby modules)
- No side padding of the page's own: the shell's margin (48, 32 under 1280) is the left line every page starts on
  (PM1, `DESIGN_SYSTEM.md` § 7); keep a proper vertical rhythm
- **Placement of `SettingsPageHeader`** varies: some modules render it inside the presentational Component, others place it directly in the
  `app/` page file. When unsure, inspect the closest similar settings module and match its placement.

---

# Styling Rules

- Use Tailwind utility classes. Avoid inline styles.
- Keep `className` readable (no excessive chaining).
- Tailwind only — the last `.module.css` files went in the redesign. Colours, type, radii and shadows are the
  system's roles (`text-secondary`, `bg-subtle`, `text-body`, `rounded-card`, `shadow-popover`…); a raw HEX lives
  only in `components/brand/` and the accent code.
- Sentence case for every label (`(claude)/technical_documentation/ui/NAMING.md`); an ellipsis is `…`.
- Before building new UI, inspect nearby modules and match their spacing, borders, typography, hover states, rounded corners, and layout style.
- Do not introduce new visual language or redesign patterns unless explicitly requested.

---

# Testing

- Use Jest + React Testing Library
- Prefer testing behavior, not implementation
- Mock:
  - useMutation
  - useQueryClient
  - server actions
- **No `any`, in tests either.** `test/types.ts` covers the usual mock boundaries:
  `CapturedReactQueryOptions` (the options a hook hands react-query), `MockedFormProps` (a form
  double), and `partialMock<T>({...})` for a stand-in that fills in only the fields under test —
  unlike `any` it still checks the fields you do write.
- Build fat request/response fixtures from `test/fixtures/` rather than inline literals. Types like
  `CreateTimeOffPolicyRequest` carry ~25 required fields and grow; inline copies rot silently.
- `jest.mock("<path>")` must name the **same specifier the test imports from**. A near-miss (casing,
  a missing path segment) silently applies no mock and the suite fails somewhere unrelated.

---

# Before Making Changes

When working on a task:

1. Find a similar **working** implementation in `components/modules/`
2. Reuse the same structure and patterns
3. List files to be changed
4. Keep changes minimal and localized

---

# When Making Changes

Keep the diff to the task: leave unrelated code and public API names as they are, and follow the
existing naming conventions.

---

# Performance / Cost Awareness

- Do not scan the entire repository unless necessary
- Prefer reading only relevant files
- Use the existing docs first: the root `CLAUDE.md` routes to the one you need under `(claude)/`

---

# Common Workflows

## New Settings Page

1. Create route in `app/`
2. Add `SettingsPageHeader` + `PageDescription` (check a nearby module for placement)
3. Create container component in `components/modules/settings/modules/<domain>/`
4. Add hooks / actions if needed (TanStack Query)
5. Add UI components
6. Add tests

## New Modal

1. Use Dialog
2. Add Formik form with Yup schema
3. Handle dirty state with `ConfirmCancelModal`
4. Connect mutation via `useMutation`

## Data Feature

1. Pick the transport per the **API Communication — Canonical Paths** section:
   - read → route handler + `InternalApiClient`; mutation → server action (`action → service`)
2. Add the BFF pieces below the seam if missing (`hrisApi<Domain>Service` → client → base)
3. Create React Query hook (`useQuery` for reads / `useMutation` wrapping the action)
4. Use in container, connect UI
5. Handle loading + error + empty states

---

# Important Constraints

- Do not introduce new dependencies without the owner's approval. Approved: `@hugeicons/react` and
  `@hugeicons/core-free-icons`, the design system's icons (2026-11-03); `qrcode` (plus
  its types), for the QR code beside the avatar — it runs in the browser because the backend should
  not produce an image it does not store; and `@xyflow/react` (React Flow), for the org chart, the
  department and team canvases and the lifecycle template canvas
  (`components/modules/lifecycle/templates/canvas`). Positions on the template canvas are derived from
  the tasks, never stored. `next-intl` (2026-11-04) for the message catalogues, and
  `@formatjs/icu-messageformat-parser` (dev) for the test that parses them. TipTap (2026-11-12, the owner's CH5), for
  the company hub's editors (`components/modules/hub/document`): `@tiptap/core`, `@tiptap/react`, `@tiptap/pm`,
  `@tiptap/starter-kit`, `@tiptap/extension-link`, `-table`, `-highlight`, `@tiptap/extensions` (placeholder) and
  `@tiptap/suggestion` — **MIT only**: each package's licence was checked on install, and the paid or
  collaboration-bound pieces (drag handle, slash commands) are written in the module instead, as is the image node (a
  hub file id, never a `src`). A body is rendered from its JSON by `HubDocumentView`, never as HTML.
  `@sentry/nextjs` (2026-12-05, the owner's P10 — `HARDENING_PLAN.md` 7.10; MIT): errors only, set up in
  `lib/monitoring`, `instrumentation.ts` and `components/providers/SentryBrowser` — no tracing, no session replay, and
  the browser's events go through `/api/monitoring`, never to sentry.io from the page.
- Do not break existing UI patterns
- Do not bypass `InternalApiClient` with raw `fetch` in feature modules
- Always match existing architecture in `components/modules/`

---

# If Uncertain

Ask:

- "Is there an existing pattern for this?"
- "Should I follow an existing module?"

Check a known-good reference module (e.g. `publicHolidays`, `legalEntity`, `roles/RoleDetailsContainer`) rather than an incomplete one.

Never invent a completely new pattern without checking.

---

# Good Reference Modules

Prefer copying patterns from:

- publicHolidays → best example of full feature (queries, mutations, UI)
- legalEntity → good settings page structure
- roles/RoleDetailsContainer → complex module with modals and tables

Avoid using incomplete modules as reference.

---

# Git / Branching Rules

- Always work directly on the `main`/`master` branch.
- Do not create new branches.
- Do not switch to feature branches.
- Do not create merge requests or pull requests.
- Do not commit automatically — only commit when explicitly asked.
- Before editing, check the current branch and report it.
- If not on `main`/`master`, ask before switching, or switch only if explicitly instructed.

