/** @jest-environment node */
import fs from "node:fs";
import path from "node:path";
import { unstable_doesMiddlewareMatch } from "next/experimental/testing/server";
import { NextRequest } from "next/server";

import { config, proxy } from "./proxy";

/** Whether Next runs the proxy for an address: its own matching, over the matcher it is given. */
const seen = (address: string): boolean => unstable_doesMiddlewareMatch({ config, url: address });

const publicFiles = (dir: string, prefix = ""): string[] =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? publicFiles(path.join(dir, entry.name), `${prefix}/${entry.name}`) : [`${prefix}/${entry.name}`]);

describe("the addresses the proxy sees", () => {
  it.each([
    "/", "/login", "/dashboard", "/organization/people/a.b", "/organization/people/a.png", "/settings/roles/x.y/z",
    "/leave-for-root/a.b", "/a.b", "/icon.svg/a", "/brand", "/emails/a.b", "/apple-icon",
    "/api/me", "/api/scim/v2/Users/a.b",
  ])("%s goes through it", (address) => {
    expect(seen(address)).toBe(true);
  });

  it.each([
    "/_next/static/chunks/main.js", "/_next/static/media/font.woff2", "/_next/image?url=%2Fa.png&w=64&q=75",
    "/uploads/avatars/a.png", "/uploads/a", "/icon.svg", "/icon.svg?icon.123.svg", "/manifest.webmanifest",
    "/email/rings/own/a.png",
    "/.well-known/oauth-protected-resource/api/mcp", "/.well-known/oauth-authorization-server",
  ])("%s does not", (address) => {
    expect(seen(address)).toBe(false);
  });

  it("no file of public/ goes through it", () => {
    const files = publicFiles(path.join(__dirname, "public"));
    expect(files.length).toBeGreaterThan(100);
    expect(files.filter(seen)).toEqual([]);
  });
});

describe("an address with a dot", () => {
  const ask = (address: string, cookie?: string) =>
    proxy(new NextRequest(`http://localhost:3000${address}`, {
      headers: { host: "acme.localhost:3000", ...(cookie ? { cookie } : {}) },
    }));

  it("signed out, is sent to the login and back", () => {
    expect(ask("/organization/people/a.b").headers.get("location"))
      .toBe("http://acme.localhost:3000/login?next=%2Forganization%2Fpeople%2Fa.b");
  });

  it("in the API, is let through", () => {
    const response = ask("/api/scim/v2/Users/a.b");
    expect(response.headers.get("location")).toBeNull();
    expect(response.headers.get("x-middleware-next")).toBe("1");
  });
});

describe("a write sent by another company's page", () => {
  const send = (address: string, origin: string) =>
    proxy(new NextRequest(`http://localhost:3000${address}`, { method: "POST", headers: { host: "acme.localhost:3000", origin } }));

  it("is refused before it reaches the route", async () => {
    const response = send("/api/me", "http://other.localhost:3000");
    expect(response.status).toBe(403);
    expect(await response.json()).toEqual({ status: 403, code: "E00403" });
  });

  it("goes through from the company's own page", () => {
    expect(send("/api/me", "http://acme.localhost:3000").headers.get("x-middleware-next")).toBe("1");
  });
});
