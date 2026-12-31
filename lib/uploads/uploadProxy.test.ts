/** @jest-environment node */
import { passedResponseHeaders, proxyUpload, uploadPath } from "./uploadProxy";

jest.mock("next/headers", () => ({ cookies: async () => ({ get: () => ({ value: "tok" }) }), headers: async () => new Map() }));
jest.mock("@/config/publicConfig", () => ({ __esModule: true, default: { auth: { issuerUri: "http://api.test/issuer" } } }));

const headers = (values: Record<string, string>) => ({
  get: (name: string): string | null => values[name.toLowerCase()] ?? null,
});

describe("uploadPath", () => {
  it("encodes each segment and keeps the slashes", () => {
    expect(uploadPath(["company", "logo", "a b.png"])).toBe("/uploads/company/logo/a%20b.png");
  });
});

// Every company host serves /uploads, passed to the backend.
describe("proxyUpload", () => {
  const fetchMock = jest.fn();
  beforeEach(() => {
    fetchMock.mockReset();
    global.fetch = fetchMock;
  });

  it("asks the backend for the same path with the browser's revalidation, and never with a session", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 304, headers: { ETag: "\"v1\"" } }));
    const answer = await proxyUpload(
      new Request("http://acme.test/uploads/c/logo.png", { headers: { "if-none-match": "\"v1\"" } }), ["c", "logo.png"]);

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("http://api.test/uploads/c/logo.png");
    expect(init.headers.get("If-None-Match")).toBe("\"v1\"");
    expect(init.headers.get("Authorization")).toBeNull();
    expect(answer.status).toBe(304);
    expect(answer.headers.get("ETag")).toBe("\"v1\"");
  });

  it("asks nothing without a path", async () => {
    expect((await proxyUpload(new Request("http://acme.test/uploads"), [])).status).toBe(404);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("passedResponseHeaders", () => {
  it("passes the file's type and caching, the backend's sandbox, and never a cookie", () => {
    expect(passedResponseHeaders(headers({
      "content-type": "image/png",
      "cache-control": "public, max-age=3600",
      etag: "\"v1\"",
      "content-security-policy": "sandbox",
      "set-cookie": "never=travels",
    }))).toEqual({
      "content-type": "image/png",
      "cache-control": "public, max-age=3600",
      etag: "\"v1\"",
      "content-security-policy": "sandbox",
    });
  });
});
