/** @jest-environment node */
import fs from "node:fs";
import path from "node:path";

import { isForeignWrite, OUTSIDE_CALLERS } from "./crossOrigin";

const HOST = "acme.noddo.test";
const write = (pathname: string, headers: Record<string, string>, method = "POST") =>
  isForeignWrite({ method, pathname, headers: new Headers({ host: HOST, ...headers }) });

const NEIGHBOUR = { origin: "https://other.noddo.test", "sec-fetch-site": "same-site" };

describe("a write to the API", () => {
  it.each([
    ["a neighbouring company's page", NEIGHBOUR],
    ["another site's page", { origin: "https://evil.example", "sec-fetch-site": "cross-site" }],
    ["a neighbour in a browser that sends no Sec-Fetch-Site", { origin: "https://other.noddo.test" }],
    ["a neighbour whose origin is hidden", { "sec-fetch-site": "same-site" }],
    ["a sandboxed page", { origin: "null" }],
    ["the same name on another port", { origin: `https://${HOST}:8443` }],
    ["an origin that cannot be read", { origin: "acme" }],
  ])("from %s is refused", (_who, headers) => {
    for (const method of ["POST", "PUT", "PATCH", "DELETE"]) expect(write("/api/me", headers, method)).toBe(true);
  });

  it.each<[string, Record<string, string>]>([
    ["our own page", { origin: `https://${HOST}`, "sec-fetch-site": "same-origin" }],
    ["our own page in a browser that sends no Sec-Fetch-Site", { origin: `https://${HOST.toUpperCase()}:443` }],
    ["our own form on a page that sends no referrer", { origin: "null", "sec-fetch-site": "same-origin" }],
    ["our own page behind a proxy", { host: "10.0.0.5:3000", "x-forwarded-host": HOST, origin: `https://${HOST}` }],
    ["a server, which names no origin", {}],
  ])("from %s is let through", (_who, headers) => {
    expect(write("/api/me", headers)).toBe(false);
  });

  it("is still a write to the API when its address is written with escapes", () => {
    expect(write("/%61pi/me", NEIGHBOUR)).toBe(true);
  });
});

it("reading, and a page's own server action, are not its business", () => {
  for (const method of ["GET", "HEAD", "OPTIONS"]) expect(write("/api/me", NEIGHBOUR, method)).toBe(false);
  expect(write("/m/sign/abc", NEIGHBOUR)).toBe(false);
});

describe("those who may call from outside", () => {
  it.each(["/api/auth/saml/acs", "/api/scim/v2/Users/1", "/api/mcp", "/api/oauth/token"])("%s", (pathname) => {
    expect(write(pathname, { origin: "https://login.example", "sec-fetch-site": "cross-site" })).toBe(false);
  });

  it("an address that only begins like one of them is refused", () => {
    for (const pathname of ["/api/mcp/x", "/api/mcp-other", "/api/scim/v20/Users", "/api/auth/saml/acs/x"]) {
      expect(write(pathname, NEIGHBOUR)).toBe(true);
    }
  });

  it("each is a route that exists, and every route with CORS headers is among them", () => {
    const api = path.join(__dirname, "../../app/api");
    const routes = (fs.readdirSync(api, { recursive: true }) as string[])
      .filter((file) => path.basename(file) === "route.ts")
      .map((file) => file.replaceAll("\\", "/"));
    const addressOf = (file: string) => `/api/${file.replace(/\/route\.ts$/, "")}`;
    for (const { path: listed } of OUTSIDE_CALLERS) {
      expect(routes.map(addressOf).some((one) => one === listed || one.startsWith(`${listed}/`))).toBe(true);
    }
    const withCors = routes.filter((file) => /CORS|Access-Control-Allow-Origin/.test(fs.readFileSync(path.join(api, file), "utf8")));
    expect(withCors.length).toBeGreaterThan(0);
    for (const file of withCors) expect(OUTSIDE_CALLERS.map((one) => one.path)).toContain(addressOf(file));
  });
});
