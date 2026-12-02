import { NextResponse, type NextRequest } from "next/server";

import { parseHost, requestHost, routeForHost } from "@/lib/companyAddress";
import { rootSiteOpen } from "@/config/rootSite";
import { contentSecurityPolicy, createNonce, NONCE_HEADER } from "@/lib/security";

// The session's own cookies — `sessionCookies.ts`. The marker is not one: a script can remove it.
import { SESSION_COOKIES } from "@/config/security/sessionCookieNames";

/**
 * Routes a request by the host it came to — the root, or a company's own address — and sends somebody
 * plainly signed out to the login before an app page renders. The table and the reasons are in
 * `lib/companyAddress/hostRouting.ts`; this only carries it out.
 *
 * **Routing, not a security check** (`hris/CLAUDE.md` § "Security model"). It looks at whether a session
 * cookie exists, never at what it holds.
 *
 * It also gives every page its Content Security Policy with a fresh nonce (`lib/security`): the policy goes on
 * the request, where Next reads the nonce and stamps its own scripts with it, and on the response, where the
 * browser enforces it. That is transport hardening, like a header — it decides nothing about permissions.
 */
export function proxy(request: NextRequest) {
  const rootDomain = process.env.APP_ROOT_DOMAIN || "localhost:3000";
  const { pathname, search } = request.nextUrl;
  const hasSession = SESSION_COOKIES.some((name) => Boolean(request.cookies.get(name)?.value));
  const route = routeForHost(
    parseHost(requestHost(request.headers), rootDomain), pathname, search, hasSession, rootSiteOpen(),
  );

  switch (route.type) {
    case "notFound":
      // A bare 404, not the app's not-found page: a closed root shows a stranger nothing of the product.
      return new NextResponse("Not Found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
    case "redirect":
      // Always a path on this same host. Behind a proxy `request.url` names the server's own address
      // (localhost:3000), so the origin is built from the host the browser asked for.
      return NextResponse.redirect(new URL(route.to, publicOrigin(request)));
    case "rewrite": {
      const url = request.nextUrl.clone();
      url.pathname = route.pathname;
      return withPolicy((headers) => NextResponse.rewrite(url, { request: { headers } }), request);
    }
    default:
      return withPolicy((headers) => NextResponse.next({ request: { headers } }), request);
  }
}

const withPolicy = (respond: (requestHeaders: Headers) => NextResponse, request: NextRequest): NextResponse => {
  const nonce = createNonce();
  const policy = contentSecurityPolicy(nonce, process.env.NODE_ENV === "development" ? "development" : "production");
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(NONCE_HEADER, nonce);
  requestHeaders.set("Content-Security-Policy", policy);
  const response = respond(requestHeaders);
  response.headers.set("Content-Security-Policy", policy);
  return response;
};

const publicOrigin = (request: NextRequest): string => {
  const host = requestHost(request.headers);
  return host ? `${process.env.APP_SCHEME || "http"}://${host}` : request.url;
};

export const config = {
  // Everything but Next's own assets, uploaded files (`app/uploads` passes them to the backend on every host, signed in
  // or not — R3) and files with an extension (icons, fonts, images).
  matcher: ["/((?!_next/|uploads/|.*\\..*).*)"],
};
