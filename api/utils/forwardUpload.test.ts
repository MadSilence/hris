/** @jest-environment node */
import { NextRequest } from "next/server";
import { withErrorMiddleware } from "@/api/middleware/errorMiddleware";
import { forwardUpload } from "./forwardUpload";

jest.mock("next/headers", () => ({
  cookies: async () => ({ get: () => ({ value: "tok" }) }),
  headers: async () => new Map([["x-forwarded-for", "203.0.113.7"], ["user-agent", "Mozilla/5.0"]]),
}));
jest.mock("@/config/publicConfig", () => ({ __esModule: true, default: { backendUrl: "http://api.test", auth: { jwksUri: "http://api.test/jwks" } } }));

const upload = withErrorMiddleware(async (req) => forwardUpload(req, "/forms/files/header"));
const request = () => {
  const body = new FormData();
  body.append("file", new Blob(["x"]), "x.png");
  return new NextRequest("http://acme.test/api/forms/files/header", { method: "POST", body });
};

describe("forwardUpload", () => {
  const fetchMock = jest.fn();
  beforeEach(() => {
    fetchMock.mockReset();
    global.fetch = fetchMock;
    jest.spyOn(console, "error").mockImplementation(() => undefined);
  });

  it("hands back the backend's refusal with its status and request id", async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ code: "E00413" }), { status: 422, headers: { "Content-Type": "application/json", "X-Request-Id": "req-1" } }),
    );
    const response = await upload(request(), undefined);
    expect(response.status).toBe(422);
    expect(response.headers.get("X-Request-Id")).toBe("req-1");
    expect(await response.json()).toEqual({ code: "E00413" });
  });

  // The journal says who uploaded from where.
  it("says whose browser it is and where they are", async () => {
    process.env.APP_PROXY_HOPS = "1";
    fetchMock.mockResolvedValue(new Response("{}"));
    await upload(request(), undefined);
    delete process.env.APP_PROXY_HOPS;
    const { headers, body } = fetchMock.mock.calls[0][1];
    expect(headers.get("Authorization")).toBe("Bearer tok");
    expect(headers.get("X-Forwarded-For")).toBe("203.0.113.7");
    expect(headers.get("User-Agent")).toBe("Mozilla/5.0");
    // The boundary is fetch's to write.
    expect(headers.get("Content-Type")).toBeNull();
    expect(body.get("file")).toBeTruthy();
  });

  const cutShort = (length: string) =>
    new NextRequest("http://acme.test/api/forms/files/header", {
      method: "POST",
      headers: { "Content-Type": "multipart/form-data; boundary=x", "Content-Length": length },
      body: "--x\r\nContent-Disposition: form-data; name=\"file\"; filename=\"a.pdf\"\r\n\r\nabc",
    });

  it("says a body cut at the proxy's ceiling is too large, and any other broken one that it did not arrive whole", async () => {
    const tooLarge = await upload(cutShort(String(27 * 1024 * 1024)), undefined);
    expect(tooLarge.status).toBe(422);
    expect(await tooLarge.json()).toMatchObject({ code: "E00413" });

    expect(await (await upload(cutShort("90"), undefined)).json()).toMatchObject({ code: "E00414" });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("answers as every other route when the backend is out of reach", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"));
    const response = await upload(request(), undefined);
    expect(response.status).toBe(503);
    expect(await response.json()).toMatchObject({ code: "E00503" });
  });
});
