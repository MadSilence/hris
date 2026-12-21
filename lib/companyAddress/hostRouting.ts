import { type HostKind, rootOrigin, type WebAddressConfig } from "./companyAddress";

/**
 * Which page a host shows for a path — pure; `proxy.ts` carries it out. Routing, not a security check. The root site
 * is closed by default: 404 to every page but `/login/problem`; only the BFF and static files stay on the root.
 * `APP_ROOT_SITE_OPEN=true` opens it.
 */
export type HostRoute =
  | { type: "next" }
  | { type: "redirect"; to: string }
  | { type: "rewrite"; pathname: string }
  | { type: "notFound" };

/**
 * Pages that exist only on the root. Matched as a path or a path prefix. `/signup` is the trial;
 * `/trial` is its old address, kept so a link already shared still lands — the root redirects it. `/login/unknown` is "Log in to your company" saying that an address has no company.
 */
export const ROOT_ONLY_PATHS = [
  "/about", "/pricing", "/products", "/solutions", "/signup", "/trial", "/login/find", "/login/problem", "/login/unknown",
];

/**
 * Kept open on the closed root: a provider's round trip that cannot be traced back to a
 * company ends here, and a real person can land on it.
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
 * Sends a company host's request for a root page to the root, from a route handler. Not a middleware redirect: Next
 * turns a middleware `Location` on its own origin into a relative one, and locally the root is that origin
 * (`localhost:3000`), so `acme.localhost:3000/pricing` would redirect to itself forever.
 */
export const LEAVE_FOR_ROOT_ROUTE = "/leave-for-root";

/**
 * A company's pages for somebody with no session: the login, and pages opened from an email, a QR code or a public link, where the
 * token is the credential (`/m` is short because every character is a pixel of the code).
 */
const COMPANY_PUBLIC_PATHS = ["/invite", "/joining", "/form-link", "/confirm-email", "/m", "/unsubscribe", "/link-expired", "/sign", "/report-link"];

/** Where the app opens, and where signing in goes when nothing asked for somewhere else. */
export const APP_HOME = "/dashboard";

const matches = (pathname: string, paths: string[]): boolean =>
  paths.some((path) => pathname === path || pathname.startsWith(`${path}/`));

/**
 * `to` of a redirect is always a path on the same host. `hasSession` is cookie presence, not validity — it only stops
 * the shell rendering for somebody plainly signed out; validity stays the backend's answer.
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
 * Where signing in goes: the page that sent the person, if a plain path in this app; otherwise home. Anything that
 * could name another host is refused, or the login becomes an open redirect under the company's address.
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
