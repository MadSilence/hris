/** @jest-environment node */
import { NextRequest } from "next/server";
import { GET } from "./route";

let token: string | undefined = "tok";
jest.mock("next/headers", () => ({
  cookies: async () => ({ get: () => (token ? { value: token } : undefined) }),
  headers: async () => new Map([["user-agent", "Mozilla/5.0"]]),
}));
jest.mock("@/config/publicConfig", () => ({ __esModule: true, default: { backendUrl: "http://inner.api:8081", auth: { jwksUri: "http://inner.api:8081/jwks" } } }));

const fetchMock = jest.fn();
const ask = (headers: Record<string, string> = {}) =>
  GET(new NextRequest("http://acme.test/api/me/access", { headers }), undefined);

beforeEach(() => {
  token = "tok";
  fetchMock.mockReset();
  global.fetch = fetchMock;
});

describe("GET /api/me/access", () => {
  it("asks with the caller's ETag and hands 304 back with it", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 304, headers: { ETag: "\"v2\"" } }));
    const answer = await ask({ "if-none-match": "\"v2\"" });

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://inner.api:8081/me/access");
    expect(init.headers.get("If-None-Match")).toBe("\"v2\"");
    expect(init.headers.get("Authorization")).toBe("Bearer tok");
    expect(init.headers.get("User-Agent")).toBe("Mozilla/5.0");
    expect(answer.status).toBe(304);
    expect(answer.headers.get("ETag")).toBe("\"v2\"");
  });

  it("hands the rights back with their ETag, and a refusal with its status and request id", async () => {
    fetchMock.mockResolvedValue(new Response("{\"admin\":true}", { headers: { ETag: "\"v3\"", "Content-Type": "application/json" } }));
    const rights = await ask();
    expect(rights.headers.get("ETag")).toBe("\"v3\"");
    expect(await rights.json()).toEqual({ admin: true });

    fetchMock.mockResolvedValue(new Response("{\"code\":\"X\"}", { status: 403, headers: { "X-Request-Id": "req-1" } }));
    const refused = await ask();
    expect(refused.status).toBe(403);
    expect(refused.headers.get("X-Request-Id")).toBe("req-1");
  });

  it("never tells the browser where the server is", async () => {
    jest.spyOn(console, "error").mockImplementation(() => undefined);
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));
    const answer = await ask();
    expect(answer.status).toBe(503);
    const body = await answer.text();
    expect(body).toContain("E00503");
    expect(body).not.toContain("inner.api");
  });

  it("asks nobody when signed out", async () => {
    token = undefined;
    expect((await ask()).status).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
