/**
 * @jest-environment node
 *
 * A save and the browser's own renewal meeting the same refresh token, against a backend that rotates it as Java does:
 * the first trade wins and a second one with the spent token is `REFRESH_RACE`.
 */
import { NextRequest } from "next/server";

import { ACCESS_COOKIE, REFRESH_COOKIE } from "@/config/security/sessionCookieNames";

let mockJar = new Map<string, string>();
jest.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (mockJar.has(name) ? { value: mockJar.get(name) } : undefined),
    set: (c: { name: string; value: string }) => void mockJar.set(c.name, c.value),
  }),
  headers: async () => new Headers({ referer: "https://acme.noddo.so/people" }),
}));
const mockRedirect = jest.fn();
jest.mock("next/navigation", () => ({ redirect: (to: string) => { mockRedirect(to); throw new Error("NEXT_REDIRECT"); } }));

/** Route handlers and server actions are bundled apart: each side gets its own copy of every module. */
const bundle = <T,>(load: () => T): T => {
  let loaded: T | undefined;
  jest.isolateModules(() => { loaded = load(); });
  return loaded as T;
};
/* eslint-disable @typescript-eslint/no-require-imports -- an import would share one copy */
const route = bundle(() => require("@/app/api/auth/refresh/route") as typeof import("@/app/api/auth/refresh/route"));
const action = bundle(() => ({
  ...(require("@/lib/errors/withActionError") as typeof import("@/lib/errors/withActionError")),
  ...(require("@/api/clients/hrisApiClient/hrisApiClient") as typeof import("@/api/clients/hrisApiClient/hrisApiClient")),
}));
/* eslint-enable @typescript-eslint/no-require-imports */

const answer = (status: number, body: unknown, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", ...headers } });

let live: string;
let trades: number;
const backend = async (url: string, init: RequestInit) => {
  const sent = new Headers(init.headers);
  await new Promise((resolve) => setTimeout(resolve, 5));
  if (String(url).endsWith("/auth/refresh")) {
    trades += 1;
    if (sent.get("Cookie") !== `${REFRESH_COOKIE}=${live}`) return answer(401, { code: "REFRESH_RACE" });
    live = `${live}+`;
    return answer(200, { accessToken: `access of ${live}` }, { "set-cookie": `${REFRESH_COOKIE}=${live}; Path=/; HttpOnly` });
  }
  return sent.get("Authorization") === `Bearer access of ${live}` ? answer(200, { saved: true }) : answer(401, { code: "TOKEN_INVALID" });
};

const start = (token: string) => {
  live = token;
  trades = 0;
  mockJar = new Map([[ACCESS_COOKIE, "expired"], [REFRESH_COOKIE, token]]);
  global.fetch = jest.fn(backend) as unknown as typeof fetch;
};
const browserRenews = () => route.POST(new NextRequest("https://acme.noddo.so/api/auth/refresh", { method: "POST" }), undefined);
const save = () => action.runAction("save", () => action.hrisApiClient.post("/users/1", { firstName: "Anna" }));

describe("a save that meets the browser's own renewal", () => {
  it.each([
    ["at the same moment", async () => Promise.all([browserRenews(), save()])],
    ["just after it", async () => [await browserRenews(), await save()] as const],
  ])("goes through %s, on one trade and one pair", async (when, meet) => {
    start(`token ${when}`);
    // The browser sent both with the cookies it had: the route answers with new ones, it does not touch these.
    const [renewed, saved] = await meet();

    expect(trades).toBe(1);
    expect(renewed.status).toBe(200);
    expect(renewed.headers.get("set-cookie")).toContain(encodeURIComponent(live));
    expect(saved).toMatchObject({ status: "SUCCESS", data: { saved: true } });
    expect(mockJar.get(REFRESH_COOKIE)).toBe(live);
    expect(mockRedirect).not.toHaveBeenCalled();
  });

  it("asks to try again when another server traded the token, and leaves the session alone", async () => {
    start("traded elsewhere");
    live = "the other server's token";

    await expect(save()).resolves.toMatchObject({ status: "ERROR", code: "REFRESH_RACE", errorMessage: "That didn’t go through. Try again." });
    expect(mockRedirect).not.toHaveBeenCalled();
    expect(mockJar.get(REFRESH_COOKIE)).toBe("traded elsewhere");
  });
});
