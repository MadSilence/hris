import { type HostKind, rootOrigin, type WebAddressConfig } from "./companyAddress";

/**
 * Which page a host shows for a path. Pure, so the whole table is testable without a Next runtime;
 * `proxy.ts` only carries it out.
 *
 * **Routing, not a security check.** It decides what a host shows, never who may see it
 * (`hris/CLAUDE.md` § "Security model").
 *
 * - **The root** holds the landing pages, "sign in to your company" at `/login`, and the trial. A company
 *   page asked for on the root has no company to belong to, so it goes to `/login`.
 * - **A company's address** holds its login, its token pages and the app. The landing pages belong to the
 *   root and go there; `/` is the app.
 *
 * **The root site is closed by default** (2026-12-02, `DECISIONS.md` § "The closed public site and the ledger of deleted companies"): until the owner opens it, the root
 * answers a bare 404 to every page — the landing, the trial, "Log in to your company" and its steps, all but
 * `/login/problem` — and a company's
 * address answers 404 to the root's pages instead of sending the browser there. Only the BFF and the static files stay
 * on the root (emails take their images from it, and the providers' return address is the `auth` host's `/api`).
 * `APP_ROOT_SITE_OPEN=true` brings the whole table below back unchanged (`config/rootSite.ts`).
 */
export type HostRoute =
  | { type: "next" }
  | { type: "redirect"; to: string }
  | { type: "rewrite"; pathname: string }
  | { type: "notFound" };

/**
 * Pages that exist only on the root. Matched as a path or a path prefix. `/signup` is the trial (sign-in-registration);
 * `/trial` is its old address, kept so a link already shared still lands — the root redirects it (the designers' login
 * fix B1). `/login/unknown` is "Log in to your company" saying that an address has no company (R3).
 */
export const ROOT_ONLY_PATHS = [
  "/about", "/pricing", "/products", "/solutions", "/signup", "/trial", "/login/find", "/login/problem", "/login/unknown",
];

/**
 * Kept open on the closed root (the owner, 2026-12-02, C4): a provider's round trip that cannot be traced back to a
 * company ends here (sign-in-provider E3), and a real person can land on it.
 */
export const PROVIDER_PROBLEM = "/login/problem";

/** The trial's old address and where it lives now. */
const OLD_TRIAL = "/trial";
export const SIGNUP = "/signup";

/**
 * Reachable on either host: the BFF, the refusal page, and the home-screen icon — the only icon whose address
 * has no extension, so the matcher in `proxy.ts` does not wave it through by itself.
 */
const EITHER_PATHS = ["/api", "/403", "/apple-icon"];

/** The company login's own route, so it can own the whole screen. Its only address is `/login`. */
export const COMPANY_LOGIN_ROUTE = "/company-login";

/**
 * Sends a company host's request for a root page to the root, from a route handler.
 *
 * **Not a middleware redirect, and that is the whole reason it exists.** Next's router rewrites a
 * middleware `Location` into a relative one whenever its origin matches the server's own — and locally
 * the root *is* the server's own origin, `localhost:3000`. `acme.localhost:3000/pricing` was answered
 * `Location: /pricing`, on the same company host, forever (seen live 2026-09-15). A route handler's
 * response is sent as written.
 */
export const LEAVE_FOR_ROOT_ROUTE = "/leave-for-root";

/**
 * A company's pages for somebody who has no session yet: the login, and the pages a link from an email
 * opens — the token in them is the credential.
 */
// `/m` is the mobile hand-off: a page reached by scanning a QR code on a screen somebody is already
// signed in on, carrying a one-time token. Short because it is typed into nothing and scanned from a
// phone camera, where every character is a pixel of the code.
// `/unsubscribe` is an email's "Stop these emails" link: the signed token is the credential (EMAIL_NOTIFICATIONS_DESIGN.md § 9.2).
// `/sign` is a guest's signing page and their signed copy (documents-signing G09–G12): the link in the email is the
// credential, and a guest has no account to sign in with.
const COMPANY_PUBLIC_PATHS = ["/invite", "/preboarding", "/confirm-email", "/m", "/unsubscribe", "/link-expired", "/sign"];

/** Where the app opens, and where signing in goes when nothing asked for somewhere else. */
export const APP_HOME = "/dashboard";

const matches = (pathname: string, paths: string[]): boolean =>
  paths.some((path) => pathname === path || pathname.startsWith(`${path}/`));

/**
 * `to` of a redirect is always a path on the same host; leaving for the root goes through a rewrite.
 *
 * `hasSession` is whether the browser holds a session cookie at all — **presence, not validity**. It
 * stops an app page rendering its shell for somebody who is plainly signed out, and nothing more: whether
 * a token is still good, and what it may do, stays the backend's answer, and a refused one still ends on
 * the login through the API client's 401 path.
 */
export const routeForHost = (
  host: HostKind,
  pathname: string,
  search: string,
  hasSession: boolean,
  rootSiteOpen = false,
): HostRoute => {
  if (matches(pathname, EITHER_PATHS)) return { type: "next" };

  if (host.kind === "root") {
    if (!rootSiteOpen) return pathname === PROVIDER_PROBLEM ? { type: "next" } : { type: "notFound" };
    if (matches(pathname, [OLD_TRIAL])) return { type: "redirect", to: `${SIGNUP}${pathname.slice(OLD_TRIAL.length)}${search}` };
    if (pathname === "/" || pathname === "/login" || matches(pathname, ROOT_ONLY_PATHS)) return { type: "next" };
    return { type: "redirect", to: "/login" };
  }

  if (pathname === "/") return { type: "redirect", to: hasSession ? APP_HOME : "/login" };
  // The destination travels in the path: Next keeps a request's own query across a rewrite and drops one
  // the rewrite tries to set. With the root closed there is nowhere to send it — and `/login/unknown`, where the login
  // of an address no company holds goes, must not become a redirect back to that login.
  if (matches(pathname, ROOT_ONLY_PATHS)) {
    return rootSiteOpen ? { type: "rewrite", pathname: `${LEAVE_FOR_ROOT_ROUTE}${pathname}` } : { type: "notFound" };
  }
  if (!rootSiteOpen && matches(pathname, [LEAVE_FOR_ROOT_ROUTE])) return { type: "notFound" };
  // The company's login and every step of it (`/login/forgot`, `/login/second-step`, …) live under one route of
  // their own; `/login/find` is the root's and has already gone there above.
  if (pathname === "/login" || pathname.startsWith("/login/")) {
    return { type: "rewrite", pathname: `${COMPANY_LOGIN_ROUTE}${pathname.slice("/login".length)}` };
  }
  if (matches(pathname, [COMPANY_LOGIN_ROUTE])) {
    return { type: "redirect", to: `/login${pathname.slice(COMPANY_LOGIN_ROUTE.length)}${search}` };
  }
  if (matches(pathname, COMPANY_PUBLIC_PATHS)) return { type: "next" };

  if (!hasSession) {
    return { type: "redirect", to: `/login?${new URLSearchParams({ next: `${pathname}${search}` }).toString()}` };
  }

  return { type: "next" };
};

/**
 * Where signing in goes: the page that sent the person to log in, when it is a page of this app on this
 * host, and the app's home otherwise.
 *
 * Only a plain path is followed. `//evil.example`, `/\evil.example`, a full URL, or anything that would
 * lead back to the login or out of the app is not — a `next` that could name another host would turn the
 * login into a way to send somebody anywhere with the company's own address in front of it.
 */
export const safeReturnPath = (next: string | null | undefined): string => {
  if (!next || !next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return APP_HOME;
  if ([...next].some((character) => character.charCodeAt(0) < 0x20)) return APP_HOME;

  const pathname = next.split(/[?#]/)[0] ?? "";
  if (
    pathname === "/" ||
    matches(pathname, ["/login", COMPANY_LOGIN_ROUTE, LEAVE_FOR_ROOT_ROUTE, ...EITHER_PATHS, ...ROOT_ONLY_PATHS]) ||
    matches(pathname, COMPANY_PUBLIC_PATHS)
  ) {
    return APP_HOME;
  }
  return next;
};

/**
 * Where on the root a `LEAVE_FOR_ROOT_ROUTE` request goes: the path after the prefix, with the query it
 * came with. Only root pages are ever sent on; anything else — `//evil.example`, a company page — lands on
 * the root's front page, so this cannot become a way to send somebody to another host.
 */
export const rootDestination = (rewrittenPathname: string, search: string, web: WebAddressConfig): string => {
  const path = rewrittenPathname.startsWith(`${LEAVE_FOR_ROOT_ROUTE}/`)
    ? rewrittenPathname.slice(LEAVE_FOR_ROOT_ROUTE.length)
    : "/";
  const safe = matches(path, ROOT_ONLY_PATHS) ? `${path}${search}` : "/";
  return `${rootOrigin(web)}${safe}`;
};
