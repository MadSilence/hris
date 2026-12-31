import { NextResponse, type NextRequest } from "next/server";

import { parseHost, requestHost, routeForHost } from "@/lib/companyAddress";
import { rootSiteOpen } from "@/config/rootSite";
import { errorCodes } from "@/lib/errors/codes";
import { contentSecurityPolicy, createNonce, isForeignWrite, NONCE_HEADER } from "@/lib/security";

// The session's own cookies — `sessionCookies.ts`. The marker is not one: a script can remove it.
import { SESSION_COOKIES } from "@/config/security/sessionCookieNames";

/**
 * Routes a request by host (`lib/companyAddress/hostRouting.ts`) and sends somebody plainly signed out to the login.
 * Routing, not a security check: it looks at whether a session cookie exists, never at what it holds. Also sets each
 * page's CSP with a fresh nonce, and refuses a write to the API sent by a page of another host (`lib/security`).
 */
export function proxy(request: NextRequest) {
  const rootDomain = process.env.APP_ROOT_DOMAIN || "localhost:3000";
  const { pathname, search } = request.nextUrl;
  if (isForeignWrite({ method: request.method, pathname, headers: request.headers })) {
    return NextResponse.json({ status: 403, code: errorCodes.common.ACCESS_DENIED }, { status: 403 });
  }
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
  // Everything but Next's own assets, the uploads route, the machine-read `/.well-known/`, the folders of `public/` and
  // the icon and the manifest. Each is named: an address in the app may hold a dot. A new folder in `public/` joins here.
  matcher: [
    "/((?!_next/|uploads/|\\.well-known/|brand/|email/|flags/|sample-avatars/|icon\\.svg$|manifest\\.webmanifest$).*)",
  ],
};
