jest.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined }),
  headers: async () => new Map(),
}));

import { callerHeaders, proxyHopsFromEnv } from "@/api/clients/hrisApiClient/hrisApiClient";

const incoming = (values: Record<string, string>) => ({
  get: (name: string) => values[name] ?? null,
});

describe("callerHeaders", () => {
  it("sends the address our one proxy saw, and the user agent", () => {
    expect(callerHeaders(incoming({
      "x-forwarded-for": "203.0.113.7",
      "user-agent": "Mozilla/5.0",
    }), 1)).toEqual({
      "X-Forwarded-For": "203.0.113.7",
      "User-Agent": "Mozilla/5.0",
    });
  });

  it("drops what the caller wrote in front of our proxy's entry (HARDENING_PLAN 1.2)", () => {
    expect(callerHeaders(incoming({ "x-forwarded-for": "1.2.3.4, 203.0.113.7" }), 1))
      .toEqual({ "X-Forwarded-For": "203.0.113.7" });
  });

  it("behind two proxies, takes the address the farther one saw", () => {
    expect(callerHeaders(incoming({ "x-forwarded-for": "1.2.3.4, 203.0.113.7, 10.0.0.5" }), 2))
      .toEqual({ "X-Forwarded-For": "203.0.113.7" });
  });

  it("with no proxy of ours trusts nothing in the header — the browser may have written all of it", () => {
    expect(callerHeaders(incoming({ "x-forwarded-for": "1.2.3.4", "user-agent": "Mozilla/5.0" }), 0))
      .toEqual({ "User-Agent": "Mozilla/5.0" });
  });

  it("a chain shorter than the proxies we have was not made by them, and is not sent", () => {
    expect(callerHeaders(incoming({ "x-forwarded-for": "1.2.3.4" }), 2)).toEqual({});
  });

  it("sends nothing it does not have — outside a request there is nobody to speak for", () => {
    expect(callerHeaders(null, 1)).toEqual({});
    expect(callerHeaders(incoming({}), 1)).toEqual({});
  });
});

describe("proxyHopsFromEnv", () => {
  const saved = process.env.APP_PROXY_HOPS;
  afterEach(() => {
    if (saved === undefined) delete process.env.APP_PROXY_HOPS;
    else process.env.APP_PROXY_HOPS = saved;
  });

  it.each([
    [undefined, 0],
    ["", 0],
    ["0", 0],
    ["1", 1],
    ["2", 2],
    ["-1", 0],
    ["1.5", 0],
    ["many", 0],
  ])("reads %p as %p", (value, hops) => {
    if (value === undefined) delete process.env.APP_PROXY_HOPS;
    else process.env.APP_PROXY_HOPS = value;
    expect(proxyHopsFromEnv()).toBe(hops);
  });
});
