/**
 * A call that meets an expired access token renews it with the refresh cookie, writes the new cookies and is made once
 * more — where cookies can be written. Where they cannot (a server component), nothing is traded: the browser's
 * refresh token must not be spent behind its back.
 */
const jar = new Map<string, string>();
let writable = true;
const setCalls: { name: string; value: string }[] = [];

jest.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { value: jar.get(name) } : undefined),
    set: (c: { name: string; value: string }) => {
      if (!writable) throw new Error("Cookies can only be modified in a Server Action or Route Handler");
      setCalls.push({ name: c.name, value: c.value });
      jar.set(c.name, c.value);
    },
  }),
  headers: async () => new Map(),
}));

import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import { ACCESS_COOKIE, REFRESH_COOKIE } from "@/config/security/sessionCookieNames";

/** Just what the client reads of a `Response` — jsdom has none, and the shared setup needs jsdom. */
type FakeResponse = { status: number; ok: boolean; headers: { get(n: string): string | null }; json(): Promise<unknown>; text(): Promise<string>; clone(): FakeResponse };
const json = (status: number, body: unknown, extra: Record<string, string> = {}): FakeResponse => {
  const all: Record<string, string> = { "content-type": "application/json", ...extra };
  const make = (): FakeResponse => ({
    status,
    ok: status >= 200 && status < 300,
    headers: { get: (n: string) => all[n.toLowerCase()] ?? null },
    json: async () => body,
    text: async () => JSON.stringify(body),
    clone: make,
  });
  return make();
};

describe("renewing an expired access token inside a server call", () => {
  const fetchMock = jest.fn();

  beforeEach(() => {
    jar.clear();
    setCalls.length = 0;
    writable = true;
    jar.set(ACCESS_COOKIE, "old-access");
    jar.set(REFRESH_COOKIE, "refresh-1");
    fetchMock.mockReset();
    global.fetch = fetchMock as unknown as typeof fetch;
  });

  it("renews, writes the new cookies and makes the call once more", async () => {
    fetchMock
      .mockResolvedValueOnce(json(401, { code: "TOKEN_INVALID" }))
      .mockResolvedValueOnce(json(200, { accessToken: "new-access" }, { "set-cookie": `${REFRESH_COOKIE}=refresh-2; Path=/; HttpOnly` }))
      .mockResolvedValueOnce(json(200, { id: "env-1" }));

    await expect(hrisApiClient.post<{ id: string }>("/documents/envelopes/env-1/cancel", { reason: null })).resolves.toEqual({ id: "env-1" });

    expect(fetchMock).toHaveBeenCalledTimes(3);
    expect(String(fetchMock.mock.calls[1][0])).toMatch(/\/auth\/refresh$/);
    const retried = new Headers(fetchMock.mock.calls[2][1].headers);
    expect(retried.get("Authorization")).toBe("Bearer new-access");
    expect(jar.get(ACCESS_COOKIE)).toBe("new-access");
    expect(jar.get(REFRESH_COOKIE)).toBe("refresh-2");
  });

  it("renews a token minted before the person's own access changed, so a poll keeps going", async () => {
    // A refresh token of its own: one renewal per token is shared for a few seconds.
    jar.set(REFRESH_COOKIE, "refresh-perm");
    fetchMock
      .mockResolvedValueOnce(json(401, { code: "PERM_HASH_MISMATCH" }))
      .mockResolvedValueOnce(json(200, { accessToken: "new-access" }, { "set-cookie": `${REFRESH_COOKIE}=refresh-2; Path=/; HttpOnly` }))
      .mockResolvedValueOnce(json(200, { status: "RUNNING" }));

    await expect(hrisApiClient.get<{ status: string }>("/assignment/jobs/job-1")).resolves.toEqual({ status: "RUNNING" });
    expect(new Headers(fetchMock.mock.calls[2][1].headers).get("Authorization")).toBe("Bearer new-access");
  });

  it("two calls sharing one renewal both hand the browser the new pair, never the old token", async () => {
    jar.set(REFRESH_COOKIE, "refresh-shared");
    let refreshed: (answer: FakeResponse) => void = () => undefined;
    const tried = new Set<string>();
    fetchMock.mockImplementation((url: string) => {
      if (String(url).endsWith("/auth/refresh")) return new Promise((resolve) => { refreshed = resolve; });
      if (tried.has(String(url))) return Promise.resolve(json(200, { ok: true }));
      tried.add(String(url));
      return Promise.resolve(json(401, { code: "PERM_HASH_MISMATCH" }));
    });

    const calls = Promise.all([hrisApiClient.get("/company"), hrisApiClient.get("/me/settings")]);
    await new Promise((resolve) => setTimeout(resolve, 20));
    refreshed(json(200, { accessToken: "new-access" }, { "set-cookie": `${REFRESH_COOKIE}=refresh-2; Path=/; HttpOnly` }));
    await calls;

    expect(fetchMock.mock.calls.filter(([url]) => String(url).endsWith("/auth/refresh"))).toHaveLength(1);
    expect(setCalls.filter((c) => c.name === ACCESS_COOKIE).map((c) => c.value)).toEqual(["new-access", "new-access"]);
    expect(setCalls.filter((c) => c.name === REFRESH_COOKIE).map((c) => c.value)).toEqual(["refresh-2", "refresh-2"]);
  });

  it("a renewal lost to another one says so, and leaves the browser's token as that one wrote it", async () => {
    jar.set(REFRESH_COOKIE, "refresh-raced");
    fetchMock
      .mockResolvedValueOnce(json(401, { code: "TOKEN_INVALID" }))
      .mockResolvedValueOnce(json(401, { code: "REFRESH_RACE" }));

    await expect(hrisApiClient.get("/users/me")).rejects.toMatchObject({ status: 401, code: "REFRESH_RACE" });
    expect(setCalls.filter((c) => c.name === ACCESS_COOKIE)).toEqual([]);
  });

  it("a server that fails to renew is a failure, not the end of the session", async () => {
    jar.set(REFRESH_COOKIE, "refresh-broken");
    fetchMock
      .mockResolvedValueOnce(json(401, { code: "TOKEN_INVALID" }))
      .mockResolvedValueOnce(json(500, { code: "E00000" }));

    await expect(hrisApiClient.get("/users/me")).rejects.toMatchObject({ status: 500 });
  });

  it("a renewal refused for good answers the first refusal", async () => {
    jar.set(REFRESH_COOKIE, "refresh-dead");
    fetchMock
      .mockResolvedValueOnce(json(401, { code: "TOKEN_INVALID" }))
      .mockResolvedValueOnce(json(401, { code: "REFRESH_INVALID" }));

    await expect(hrisApiClient.get("/users/me")).rejects.toMatchObject({ status: 401, code: "TOKEN_INVALID" });
  });

  it("where cookies cannot be written, trades nothing and answers the 401", async () => {
    writable = false;
    fetchMock.mockResolvedValueOnce(json(401, { code: "TOKEN_INVALID" }));

    await expect(hrisApiClient.get("/users/me")).rejects.toMatchObject({ status: 401 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(jar.get(REFRESH_COOKIE)).toBe("refresh-1");
  });

  it("another 401 — not an expired token — is not retried", async () => {
    fetchMock.mockResolvedValueOnce(json(401, { code: "SESSION_REVOKED" }));

    await expect(hrisApiClient.get("/users/me")).rejects.toMatchObject({ status: 401 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
