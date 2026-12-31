import { requestHost } from "@/lib/companyAddress/companyAddress";

const READING = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * Writing routes another origin may call. None of them reads the session cookie to act, so a page that forges a call
 * gains nothing. Whatever else comes from outside is not here because it needs no exception: identity providers return
 * with a GET, and webhooks go to the backend's own address.
 */
export const OUTSIDE_CALLERS: { path: string; below?: true; why: string }[] = [
  { path: "/api/auth/saml/acs", why: "The identity provider's page posts its signed answer through the browser." },
  { path: "/api/scim/v2", below: true, why: "The identity provider's server writes with its own bearer token." },
  { path: "/api/mcp", why: "An outside AI client, some of them in a browser, writes with its own bearer token." },
  { path: "/api/oauth/token", why: "An outside client trades its one-time code and verifier for a token." },
];

const mayComeFromOutside = (pathname: string): boolean =>
  OUTSIDE_CALLERS.some(({ path, below }) => pathname === path || (below === true && pathname.startsWith(`${path}/`)));

const isApi = (pathname: string): boolean => {
  try {
    return decodeURIComponent(pathname).startsWith("/api/");
  } catch {
    return true;
  }
};

/** Both read as URLs, so letter case and a default port do not tell them apart. */
const sameHost = (origin: string, own: string): boolean => {
  try {
    const { protocol, host } = new URL(origin);
    return host === new URL(`${protocol}//${own}`).host;
  } catch {
    return false;
  }
};

/**
 * Whether a writing call to `/api` was sent by a page of another host, a neighbouring company's address included: the
 * session cookie travels with it, so the browser's own word on who asked is the only sign. A call that says nothing is
 * let through — a server, which holds no reader's cookie. Pages are not looked at: Next checks its server actions.
 */
export const isForeignWrite = (request: { method: string; pathname: string; headers: Headers }): boolean => {
  if (READING.has(request.method.toUpperCase()) || !isApi(request.pathname) || mayComeFromOutside(request.pathname)) {
    return false;
  }
  const site = request.headers.get("sec-fetch-site");
  if (site && site !== "same-origin" && site !== "none") return true;
  const origin = request.headers.get("origin");
  if (!origin) return false;
  // A page that sends no referrer posts its own form with the origin "null"; only the browser can vouch for it.
  if (origin === "null") return site !== "same-origin";
  const own = requestHost(request.headers);
  return !own || !sameHost(origin, own);
};
